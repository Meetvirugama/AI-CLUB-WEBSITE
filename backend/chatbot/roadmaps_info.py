"""
The club's learning roadmaps, for the chatbot.

/roadmaps on the website is the LearnPath A2Z tracker (https://roadmap-one-gules.vercel.app),
whose curriculum lives in the frontend (frontend/src/learnpath). There is no roadmap table any
more, so the chatbot describes the tracks from this list. Keep it in step with
frontend/src/learnpath/summary.ts and routes.ts.
"""

LEARNPATH_TRACKS: list[dict] = [
    {
        "key": "roadmap-genai",
        "path": "/roadmaps/genai",
        "title": "GenAI & Agents — Core",
        "length": "32 sessions over 8 weeks",
        "summary": "Start here for GenAI: first LLM API calls, prompting and evaluation, RAG from scratch, "
                   "tool calling, a LangGraph agent, security and deployment, with one capstone project.",
    },
    {
        "key": "roadmap-genai-depth",
        "path": "/roadmaps/genai-depth",
        "title": "GenAI — Full Depth",
        "length": "44 days in 18 phases",
        "summary": "The full GenAI and agentic AI curriculum: LLM APIs, prompting, LangChain, LangGraph, RAG, "
                   "agents, fine-tuning, multimodal, security, evaluation and deployment.",
    },
    {
        "key": "roadmap-ml",
        "path": "/roadmaps/ml",
        "title": "ML — Core",
        "length": "32 sessions over 8 weeks",
        "summary": "Start here for machine learning: statistics and leakage, regression and pipelines, classical "
                   "algorithms, evaluation, ensembles, unsupervised learning, forecasting, NLP, SQL and deployment.",
    },
    {
        "key": "roadmap-ml-depth",
        "path": "/roadmaps/ml-depth",
        "title": "ML — Full Depth",
        "length": "53 days in 18 phases",
        "summary": "The full machine learning curriculum, including statistics, EDA, every major algorithm family, "
                   "software engineering basics and production ML tooling.",
    },
    {
        "key": "roadmap-dl",
        "path": "/roadmaps/dl",
        "title": "DL & LLMs — Core",
        "length": "32 sessions over 8 weeks",
        "summary": "Start here for deep learning: tensors and a first network, backpropagation and Micrograd, "
                   "CNNs and transfer learning, sequence models, transformers and LLMs.",
    },
    {
        "key": "roadmap-dl-depth",
        "path": "/roadmaps/dl-depth",
        "title": "DL — Full Depth",
        "length": "69 days in 19 phases",
        "summary": "The full deep learning curriculum, from math foundations and Karpathy's Micrograd to "
                   "transformers, LLMs and three portfolio projects.",
    },
    {
        "key": "roadmap-time-series",
        "path": "/roadmaps/time-series",
        "title": "Time Series Analysis & Forecasting",
        "length": "3 days in 3 phases",
        "summary": "A three-day challenge covering time-series patterns, stationarity, ACF/PACF, "
                   "classical forecasting models, diagnostics, feature engineering and ML forecasting, "
                   "with 16 video resources from Mathew K Analytics.",
    },
]

_INTRO = (
    "The Roadmaps page (/roadmaps) is the LearnPath A2Z tracker: seven day-by-day learning tracks with videos, "
    "docs and hands-on builds. GenAI, ML and DL have an 8-week Core track (start here) and a Full Depth track; Time Series is a standalone three-day challenge. "
    "Progress, notes and streaks are saved in the visitor's browser; no sign-in is needed."
)


def roadmap_context_text() -> str:
    """The roadmaps section of the chatbot's context."""
    lines = ["\n=== LEARNING ROADMAPS ===", _INTRO]
    for t in LEARNPATH_TRACKS:
        lines.append(f"- {t['title']} ({t['length']}), {t['path']}: {t['summary']}")
    return "\n".join(lines)


ROADMAP_SOURCE = {"title": "Roadmaps — LearnPath A2Z", "type": "roadmaps", "url": "/roadmaps"}
