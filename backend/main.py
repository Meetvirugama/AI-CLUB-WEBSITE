import os
import json
import logging
import asyncio
import httpx
import time
from contextlib import asynccontextmanager
from typing import Dict, List, Tuple

from fastapi import FastAPI, HTTPException, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv
from datetime import datetime, timezone

# ── Multi-provider LLM key pool ────────────────────────────────────────────
from chatbot.provider import provider_manager

# SQLAlchemy AsyncIO imports
from sqlalchemy import Column, Integer, String, Text, DateTime, select

# ── Browser security primitives ────────────────────────────────────────────
from security import (
    CSRFOriginMiddleware,
    RateLimiter,
    SecurityHeadersMiddleware,
    client_ip,
)

# ── Shared DB (engine + session factory + Base) ────────────────────────────
from db import Base, async_session, engine, get_db

# ── Auth module ────────────────────────────────────────────────────────────
from core.config import settings
from core.middleware import RequestSizeLimitMiddleware, RequestIDMiddleware
from core.errors import register_error_handlers
from auth.models import User
from auth.routes import router as auth_router

# ── Events module ──────────────────────────────────────────────────────────
from events.models import ClubEvent
from events.routes import router as events_router

# ── Forms module (Dynamic Event Form Builder) ──────────────────────────────
from forms.models import FormTemplate, FormField
from forms.routes import router as forms_router

# ── Registrations module ───────────────────────────────────────────────────
from registrations.models import (
    EventRegistration, RegistrationResponse,
    Team, TeamMember, UploadedFile,
)
from registrations.routes import router as registrations_router

# ── Final Submissions module ───────────────────────────────────────────────
from submissions.models import (  # noqa: registers tables
    SubmissionTemplate, SubmissionField,
    EventSubmission, SubmissionResponse, SubmissionFile,
)
from submissions.routes import router as submissions_router

# ── Admin Dashboard module ─────────────────────────────────────────────────
from admin.models import AuditLog

# ── Members, Projects, Resources ─────────────────────────────────────────
from members.models import ClubMember
from members.routes import router as members_router

from projects.models import ClubProject
from projects.routes import router as projects_router

from resources.models import ClubResource
from resources.routes import router as resources_router

# ── Tracks module ──────────────────────────────────────────────────────────
from auth.middleware import get_optional_user
from tracks.models import ClubTrack
from tracks.routes import router as tracks_router

# ── Achievements module ────────────────────────────────────────────────────
from achievements.models import ClubAchievement
from achievements.routes import router as achievements_router

# ── Past Events module ─────────────────────────────────────────────────────
from past_events.models import PastEvent
from past_events.routes import router as past_events_router

# ── News module ────────────────────────────────────────────────────────────
from news.models import ClubNews
from news.routes import router as news_router

# ── Homepage topics strip ──────────────────────────────────────────────────
from home_topics.models import HomeTopic  # noqa: registers table
from home_topics.routes import router as home_topics_router

# ── Weekly Veneza module ───────────────────────────────────────────────────
from weekly_veneza.models import WeeklyVenezaWeek, WeeklyVenezaResource, UserWeeklyVenezaProgress
from weekly_veneza.routes import router as weekly_veneza_router

# Roadmap (LearnPath) progress of signed-in users
from roadmap_progress.models import UserRoadmapProgress  # noqa: registers table
from roadmap_progress.routes import router as roadmap_progress_router

# Admin console API (lists with search, sort and paging; typed writes)
from admin_api.members import router as admin_members_router
from admin_api.projects import router as admin_projects_router
from admin_api.overview import router as admin_overview_router
from admin_api.news_resources import news_router as admin_news_router, resources_router as admin_resources_router
from admin_api.showcase import past_events_router as admin_past_events_router, achievements_router as admin_achievements_router
from admin_api.veneza import router as admin_veneza_router
from admin_api.home_topics import router as admin_home_topics_router
from admin_api.events import router as admin_events_router
from admin_api.registrations import router as admin_registrations_router
from admin_api.forms import router as admin_forms_router
from admin_api.submissions import router as admin_submissions_router
from admin_api.roadmap import router as admin_roadmap_router
from admin_api.analytics import router as admin_analytics_router

# ── Chatbot Analytics module ───────────────────────────────────────────────
from chatbot.analytics.models import ChatUsageEvent, ChatDailyMetric, ProviderKeyStats
from chatbot.analytics.queries import log_chat_event

# ── Chatbot RAG module ─────────────────────────────────────────────────────
from chatbot.routes import router as chatbot_router
from chatbot.rag.models import KnowledgeChunk
from chatbot.rag.routes import router as chatbot_rag_router

# ── First-party Analytics module ───────────────────────────────────────────
from analytics.models import (  # noqa: registers tables
    AnalyticsVisitor, AnalyticsSession, AnalyticsEvent, AnalyticsDaily,
)
from analytics.routes import router as analytics_router
from chatbot.rag.retriever import retrieve_relevant_chunks, format_rag_context


load_dotenv()
logging.basicConfig(level=logging.INFO)

# ── Startup/Shutdown Lifespan ──────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Validate auth configuration early so we fail fast.
    settings.validate_production()

    provider_manager.load_from_env()

    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    except Exception as e:
        logging.warning(f"Could not connect to database for table creation: {str(e)}")

    task = asyncio.create_task(keep_alive_task())
    yield
    task.cancel()

_is_production = settings.IS_PRODUCTION
app = FastAPI(
    title="AI Club DAU API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None if _is_production else "/docs",
    redoc_url=None if _is_production else "/redoc",
    openapi_url=None if _is_production else "/openapi.json",
)

# --- CENTRALIZED ERROR HANDLERS ---
register_error_handlers(app)

# --- SECURITY & UTILITY MIDDLEWARE ---
origins = settings.cors_origins

# Size limit middleware (default 50MB max body)
app.add_middleware(RequestSizeLimitMiddleware, max_upload_size=50 * 1024 * 1024)

# Middleware runs in reverse registration order, so register the outermost
# concern last: request_id wraps headers wrap CSRF wraps CORS.
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "X-Request-ID", "X-Correlation-ID"],
    expose_headers=["X-Request-ID"],
    max_age=600,
)

app.add_middleware(
    CSRFOriginMiddleware,
    allowed_origins=origins,
    cookie_name=settings.COOKIE_NAME,
)

app.add_middleware(SecurityHeadersMiddleware, is_production=_is_production)
app.add_middleware(RequestIDMiddleware)

# --- HEALTH CHECK ENDPOINTS ---
@app.get("/health", tags=["Health"])
@app.get("/api/health", tags=["Health"])
async def health_check(request: Request):
    req_id = getattr(request.state, "request_id", None)
    return {
        "status": "ok",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "request_id": req_id,
    }

# --- UPLOADS DIRECTORY SETUP ---
uploads_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "private_uploads")
os.makedirs(uploads_dir, exist_ok=True)


# ── Register routers ───────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(events_router)
app.include_router(forms_router)
app.include_router(registrations_router)
app.include_router(submissions_router)
app.include_router(admin_events_router)
app.include_router(admin_registrations_router)
app.include_router(admin_forms_router)
app.include_router(admin_submissions_router)
app.include_router(admin_roadmap_router)
app.include_router(admin_analytics_router)
app.include_router(achievements_router)
app.include_router(members_router)
app.include_router(projects_router)
app.include_router(resources_router)
app.include_router(tracks_router)
app.include_router(past_events_router)
app.include_router(news_router)
app.include_router(home_topics_router)
app.include_router(weekly_veneza_router)
app.include_router(roadmap_progress_router)
app.include_router(admin_members_router)
app.include_router(admin_projects_router)
app.include_router(admin_overview_router)
app.include_router(admin_news_router)
app.include_router(admin_resources_router)
app.include_router(admin_past_events_router)
app.include_router(admin_achievements_router)
app.include_router(admin_veneza_router)
app.include_router(admin_home_topics_router)
app.include_router(chatbot_rag_router)
app.include_router(chatbot_router)
app.include_router(analytics_router)

# ── Stats Endpoint (Navbar) ────────────────────────────────────────────────
from sqlalchemy.future import select
from sqlalchemy import func

@app.get("/api/stats")
async def get_club_stats(db=Depends(get_db)):
    events_count = await db.scalar(select(func.count(ClubEvent.id)))
    projects_count = await db.scalar(select(func.count(ClubProject.id)))
    members_count = await db.scalar(select(func.count(ClubMember.id)))
    
    return {
        "events": events_count or 0,
        "projects": projects_count or 0,
        "members": members_count or 0,
    }


# ── Startup ────────────────────────────────────────────────────────────────
async def keep_alive_task():
    render_external_url = os.getenv("RENDER_EXTERNAL_URL", "https://ai-club-website-e9zk.onrender.com")
    url = f"{render_external_url}/health"
    while True:
        await asyncio.sleep(890)
        try:
            async with httpx.AsyncClient() as client:
                await client.get(url, timeout=10)
                logging.info(f"Keep-alive ping sent to {url}")
        except asyncio.CancelledError:
            break
        except Exception as e:
            logging.error(f"Keep-alive ping failed: {e}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
