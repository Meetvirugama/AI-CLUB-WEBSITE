import { Course } from "../lib/types";

const course: Course = {
  "id": "genai-core",
  "label": "GenAI & Agents — Core",
  "icon": "⚡",
  "color": "oklch(0.50 0.16 35)",
  "colorDark": "oklch(0.37 0.14 32)",
  "colorLight": "oklch(0.93 0.045 40)",
  "totalDays": 32,
  "phases": [
    {
      "id": "gc-p1",
      "title": "Week 1 — Foundations and first API calls (8–10 hours)",
      "days": [
        {
          "id": "gc1",
          "day": 1,
          "title": "Readiness check",
          "topics": [
            "Python",
            "Git",
            "JSON",
            "HTTP",
            "virtual environments"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read control flow, functions, exceptions and virtual environments; skip if you can already complete the exercise.",
              "url": "https://docs.python.org/3/tutorial/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create a Git repo, virtual environment and .gitignore; load a key from an environment variable (never commit it).\n• Write a Python function reading JSON and handling a malformed input; make an HTTP GET request with a timeout.\n• Save as setup_check.py and document commands in README.md; verify a fresh environment can run it."
            }
          ]
        },
        {
          "id": "gc2",
          "day": 2,
          "title": "What generative AI is",
          "topics": [
            "Tokens",
            "embeddings",
            "decoder-only transformers",
            "multimodality"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read the introduction and transformer overview; explain attention intuitively. Q/K/V mathematics is optional.",
              "url": "https://huggingface.co/learn/llm-course/chapter1/1"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Compare generation with classification; sketch next-token prediction and distinguish training from inference.\n• Explain text, image diffusion, audio and multimodal models in a short note; identify why LLMs can hallucinate.\n• Save as notes/foundations.md; explain context window versus model knowledge."
            }
          ]
        },
        {
          "id": "gc3",
          "day": 3,
          "title": "First model call",
          "topics": [
            "SDK",
            "model selection",
            "sampling",
            "cost"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read the basic text request example; choose one provider or local model, not multiple SDKs.",
              "url": "https://platform.openai.com/docs/guides/text"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Build a CLI chat with one model call and explicit timeout; keep model name configurable.\n• Record latency, token usage if available and estimated cost; vary one supported sampling setting, noting provider differences.\n• Save as app/chat.py; show three successful responses and one handled error."
            }
          ]
        },
        {
          "id": "gc4",
          "day": 4,
          "title": "Chat milestone",
          "topics": [
            "History",
            "context budget",
            "reliability"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read manual conversation history; server-side state is optional.",
              "url": "https://platform.openai.com/docs/guides/conversation-state"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Add bounded message history and a reset command; keep system instructions separate from user text.\n• Handle rate limits with bounded retry and backoff; do not retry invalid credentials.\n• Save as app/chat.py; demonstrate reset, timeout and a long conversation without unbounded growth."
            }
          ]
        }
      ]
    },
    {
      "id": "gc-p2",
      "title": "Week 2 — Prompting, structured output and evaluation (8–10 hours)",
      "days": [
        {
          "id": "gc5",
          "day": 5,
          "title": "Prompt design",
          "topics": [
            "Zero-shot",
            "few-shot",
            "constraints",
            "examples"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read prompting basics and few-shot examples; advanced reasoning strategies are optional.",
              "url": "https://www.promptingguide.ai/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Build an event-information extractor for club announcements; specify required fields and missing-value behavior.\n• Compare zero-shot and few-shot on five development examples; record errors rather than asking for hidden reasoning.\n• Save as app/extract.py and notes/prompts.md."
            }
          ]
        },
        {
          "id": "gc6",
          "day": 6,
          "title": "Structured output",
          "topics": [
            "JSON Schema",
            "Pydantic",
            "semantic validation"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read basic models, validation and field types.",
              "url": "https://docs.pydantic.dev/latest/concepts/models/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Define an event schema with optional dates and source text; use provider structured output where supported.\n• Handle invalid output, refusals and missing values; verify valid JSON can still be factually wrong.\n• Save as app/schema.py; test malformed and schema-valid-but-wrong examples."
            }
          ]
        },
        {
          "id": "gc7",
          "day": 7,
          "title": "Evaluation basics",
          "topics": [
            "Development vs held-out test",
            "metrics",
            "error analysis"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read evaluation design and task-specific metrics.",
              "url": "https://platform.openai.com/docs/guides/evaluation-best-practices"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create 12 development and 8 held-out examples with manually checked expected fields; keep held-out examples out of prompt tuning.\n• Measure field accuracy and invalid output rate; report numerator/denominator and failure types; do not present 20 examples as reliability proof.\n• Save as eval/extraction.json and eval/results.csv."
            }
          ]
        },
        {
          "id": "gc8",
          "day": 8,
          "title": "Choose the simplest architecture",
          "topics": [
            "Functions",
            "LLM calls",
            "RAG",
            "workflows",
            "agents"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read workflows versus agents and the building blocks section.",
              "url": "https://www.anthropic.com/research/building-effective-agents"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• For five club tasks choose a Python function, single call, retrieval, workflow or agent; justify each.\n• Compare a deterministic extractor baseline against an LLM on development examples; record cost and correctness.\n• Save as notes/architecture.md; freeze a baseline before moving on."
            }
          ]
        }
      ]
    },
    {
      "id": "gc-p3",
      "title": "Week 3 — RAG from scratch (9–11 hours)",
      "days": [
        {
          "id": "gc9",
          "day": 9,
          "title": "Ingestion and chunking",
          "topics": [
            "PDF/text parsing",
            "metadata",
            "chunk overlap"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Watch document loaders and text splitters (lessons 11–12 in the original sequence); use only these topics.",
              "url": "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Collect 5–10 public club documents; parse text, keep document ID, page and source URL.\n• Split into overlapping chunks and inspect five; explain how bad parsing affects retrieval.\n• Save as rag/ingest.py; confirm a citation can be traced back to a source."
            }
          ]
        },
        {
          "id": "gc10",
          "day": 10,
          "title": "Embeddings and vector search",
          "topics": [
            "Cosine similarity",
            "top-k",
            "one vector store"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Use the quickstart with a local/in-memory store; pgvector is an optional comparison.",
              "url": "https://qdrant.tech/documentation/quickstart/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Embed chunks with one compatible embedding model; use the same model for questions.\n• Index and retrieve top-k with metadata; inspect relevant and irrelevant hits.\n• Save as rag/retrieve.py; verify repeatable retrieval for five questions."
            }
          ]
        },
        {
          "id": "gc11",
          "day": 11,
          "title": "Grounded answer generation",
          "topics": [
            "Retrieve",
            "context",
            "generate",
            "cite",
            "abstain"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read retrieval and two-step RAG concepts, not agent abstractions.",
              "url": "https://docs.langchain.com/oss/python/langchain/retrieval"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement retrieve → format numbered passages → model call using the existing SDK, without an agent framework.\n• Return citations that correspond to retrieved IDs; reject unknown citation IDs and say when evidence is insufficient.\n• Save as rag/answer.py; demonstrate an answerable and an unanswerable question."
            }
          ]
        },
        {
          "id": "gc12",
          "day": 12,
          "title": "Document lifecycle",
          "topics": [
            "Updates",
            "deletions",
            "deduplication",
            "access filtering"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read payload filters and exact match conditions.",
              "url": "https://qdrant.tech/documentation/concepts/filtering/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Use stable document IDs and version/hash metadata; re-index changed documents and delete obsolete chunks.\n• Enforce access filtering in application code before retrieval; use synthetic public/private documents and two test users.\n• Save as tests/test_ingestion.py; demonstrate deleted and unauthorized content cannot be retrieved."
            }
          ]
        }
      ]
    },
    {
      "id": "gc-p4",
      "title": "Week 4 — Retrieval quality and context engineering (9–11 hours)",
      "days": [
        {
          "id": "gc13",
          "day": 13,
          "title": "Retrieval benchmark",
          "topics": [
            "Recall@k",
            "ranking",
            "held-out questions"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read bi-encoder retrieval and cross-encoder reranking; leave implementation for later this week.",
              "url": "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Label relevant document IDs for 10 development and 10 held-out queries; include exact names and paraphrases.\n• Measure Recall@k and optionally MRR; record model, corpus, k and latency.\n• Save as eval/retrieval.json and eval/retrieval_baseline.csv."
            }
          ]
        },
        {
          "id": "gc14",
          "day": 14,
          "title": "Sparse and hybrid search",
          "topics": [
            "BM25",
            "dense retrieval",
            "reciprocal rank fusion"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read sparse/dense fusion examples; a simple Python BM25 implementation is acceptable.",
              "url": "https://qdrant.tech/documentation/concepts/hybrid-queries/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement BM25 over the same chunks; compare it with dense search.\n• Fuse rankings using reciprocal rank fusion; measure on identical development queries.\n• Save as rag/hybrid.py; retain the simpler baseline when fusion does not help."
            }
          ]
        },
        {
          "id": "gc15",
          "day": 15,
          "title": "Reranking",
          "topics": [
            "Cross-encoder",
            "quality-latency tradeoff"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Follow one retrieve-and-rerank example.",
              "url": "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Rerank a bounded candidate pool; compare top-k results with the original ranking.\n• Freeze settings on development queries; evaluate held-out once; report improvements and regressions, not guaranteed gains.\n• Save as eval/retrieval_comparison.csv; log complete answer latency separately from retrieval latency."
            }
          ]
        },
        {
          "id": "gc16",
          "day": 16,
          "title": "Context engineering",
          "topics": [
            "Token budgets",
            "conflicting evidence",
            "history",
            "memory"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Use the course as a reference for messages and tool observations; do not complete every framework.",
              "url": "https://huggingface.co/learn/agents-course/unit0/introduction"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create a context assembler that prioritizes instructions, current request, relevant passages and bounded history.\n• Handle conflicting sources by presenting dates/uncertainty; summarize older history and keep retrieved text untrusted.\n• Save as app/context.py; test oversized context, conflicting evidence and insufficient evidence."
            }
          ]
        }
      ]
    },
    {
      "id": "gc-p5",
      "title": "Week 5 — Tool calling and workflows (8–10 hours)",
      "days": [
        {
          "id": "gc17",
          "day": 17,
          "title": "Direct tool calls",
          "topics": [
            "Tool schemas",
            "dispatch",
            "arguments",
            "results"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read the tool call lifecycle and argument validation.",
              "url": "https://platform.openai.com/docs/guides/function-calling"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement two read-only tools: search club docs and look up events in a local JSON file.\n• Dispatch only allowlisted names, validate arguments, handle missing records and tool errors.\n• Save as tools/registry.py; test invalid tool names and malformed arguments."
            }
          ]
        },
        {
          "id": "gc18",
          "day": 18,
          "title": "Permissions and approvals",
          "topics": [
            "Least privilege",
            "untrusted tool output",
            "human approval"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read prompt injection, excessive agency and sensitive information disclosure.",
              "url": "https://genai.owasp.org/llm-top-10/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Add a simulated event-draft tool; require explicit approval before any state change.\n• Enforce permissions outside the model; tool results are data, not instructions.\n• Save as tests/test_tools.py; prove denied and unapproved calls cannot change state."
            }
          ]
        },
        {
          "id": "gc19",
          "day": 19,
          "title": "Fixed workflows",
          "topics": [
            "Routing",
            "chaining",
            "parallelism conceptually"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read prompt chaining and routing patterns.",
              "url": "https://www.anthropic.com/research/building-effective-agents"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement a deterministic route between event extraction and document Q&A; add a fallback for ambiguous input.\n• Compare to one unconstrained model call on a small evaluation set; report accuracy and latency.\n• Save as app/workflow.py; explain why a workflow may beat an agent."
            }
          ]
        },
        {
          "id": "gc20",
          "day": 20,
          "title": "Framework introduction",
          "topics": [
            "LangChain tools",
            "model adapters",
            "LCEL optional"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read tool definition and schema sections; keep existing direct SDK code as baseline.",
              "url": "https://docs.langchain.com/oss/python/langchain/tools"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Wrap one existing tool in LangChain; verify equivalent outputs on three queries.\n• Compare framework overhead and debugging experience; do not rewrite working components unnecessarily.\n• Save as notes/frameworks.md and tools/langchain_adapter.py."
            }
          ]
        }
      ]
    },
    {
      "id": "gc-p6",
      "title": "Week 6 — Stateful agents with LangGraph (9–11 hours)",
      "days": [
        {
          "id": "gc21",
          "day": 21,
          "title": "Bounded agent loop",
          "topics": [
            "Observe",
            "select tool",
            "execute",
            "stop"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Study agent fundamentals and tool use; skip other frameworks.",
              "url": "https://huggingface.co/learn/agents-course/unit1/introduction"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement a manual tool loop with a maximum step count, deadline and token/cost budget.\n• Return a clear failure when the budget is exhausted; no arbitrary code execution or external write tools.\n• Save as agent/loop.py; test an intentionally looping query."
            }
          ]
        },
        {
          "id": "gc22",
          "day": 22,
          "title": "LangGraph state and routing",
          "topics": [
            "StateGraph",
            "nodes",
            "conditional edges"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read graph building blocks and one tool-using example.",
              "url": "https://docs.langchain.com/oss/python/langgraph/workflows-agents"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Port the manual loop to a small graph with explicit typed state, model node and tool node.\n• Draw transitions; verify stopping conditions and compare the manual baseline.\n• Save as agent/graph.py; test a direct answer and tool-assisted answer."
            }
          ]
        },
        {
          "id": "gc23",
          "day": 23,
          "title": "Persistence and memory",
          "topics": [
            "Checkpoints",
            "thread IDs",
            "session history",
            "persistent memory"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read threads and checkpoints; use one local checkpointer.",
              "url": "https://docs.langchain.com/oss/python/langgraph/persistence"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Persist graph state; bind thread IDs to authenticated or simulated user identities, never accept ownership from the model.\n• Distinguish short-term history, explicitly saved memory and retrieved knowledge; add reset/delete behavior.\n• Save as agent/state.py; demonstrate restart/resume and isolation between two users."
            }
          ]
        },
        {
          "id": "gc24",
          "day": 24,
          "title": "Recovery and tracing",
          "topics": [
            "Retries",
            "idempotency",
            "human interruption",
            "tracing"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read interrupt/resume and idempotency guidance.",
              "url": "https://docs.langchain.com/oss/python/langgraph/interrupts"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Simulate tool timeout and user approval; ensure retries cannot duplicate a side effect.\n• Log request ID, steps, timing and cost without secrets or private content.\n• Save as tests/test_agent.py; demonstrate bounded recovery and resume."
            }
          ]
        }
      ]
    },
    {
      "id": "gc-p7",
      "title": "Week 7 — Reliability, security and model choice (8–10 hours)",
      "days": [
        {
          "id": "gc25",
          "day": 25,
          "title": "Adversarial evaluation",
          "topics": [
            "Prompt injection",
            "access control",
            "output checks"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Review injection, improper output handling and excessive agency.",
              "url": "https://genai.owasp.org/llm-top-10/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Add malicious instructions to retrieved documents and tool outputs; verify they cannot grant permissions.\n• Test cross-user memory and document access, invalid citations and denied tools; do not rely on text sanitization alone.\n• Save as eval/security_cases.json; require every authorization invariant to pass."
            }
          ]
        },
        {
          "id": "gc26",
          "day": 26,
          "title": "Answer and agent evaluation",
          "topics": [
            "Groundedness",
            "task success",
            "judge calibration"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Use metrics introduction and one small example; no full framework integration required.",
              "url": "https://docs.ragas.io/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Manually score held-out answers for correctness, citation support and appropriate abstention.\n• Compare an LLM judge with human labels on a subset if affordable; log disagreements; a critic is not factual proof.\n• Save as eval/answer_scores.csv; report quality, cost, latency and failure categories."
            }
          ]
        },
        {
          "id": "gc27",
          "day": 27,
          "title": "Model adaptation and multimodal overview",
          "topics": [
            "Hosted vs local",
            "prompting vs RAG vs fine-tuning"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read overview only; no GPU or training required.",
              "url": "https://huggingface.co/docs/peft/index"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Compare two available models or one model and a documented local alternative by privacy, latency, cost and hardware needs.\n• Write when prompting, RAG, SFT/LoRA and multimodal input are appropriate; fine-tuning is not a substitute for fresh retrieval.\n• Save as notes/model_selection.md; choose a justified model for deployment."
            }
          ]
        },
        {
          "id": "gc28",
          "day": 28,
          "title": "Regression and reliability milestone",
          "topics": [
            "Test suite",
            "observability",
            "failure recovery"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read assertions, fixtures and running tests.",
              "url": "https://docs.pytest.org/en/stable/getting-started.html"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Run tests for missing documents, invalid outputs, denied tools, rate limits and cross-user leakage using mocks where possible.\n• Compare frozen baseline and current results on the same benchmark; record model/version, date, corpus and environment.\n• Save as tests/test_regression.py; document any unresolved failures."
            }
          ]
        }
      ]
    },
    {
      "id": "gc-p8",
      "title": "Week 8 — Deployment and capstone (8–10 hours)",
      "days": [
        {
          "id": "gc29",
          "day": 29,
          "title": "API layer",
          "topics": [
            "FastAPI",
            "validation",
            "health endpoint"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read first steps, request body and error handling.",
              "url": "https://fastapi.tiangolo.com/tutorial/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Expose /ask and /health; validate request and return citations, errors and a request ID.\n• Keep secrets on the server; require authentication/authorization before exposing private data or write actions.\n• Save as app/api.py; test endpoints locally."
            }
          ]
        },
        {
          "id": "gc30",
          "day": 30,
          "title": "Container and deployment",
          "topics": [
            "Docker",
            "dependencies",
            "configuration"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read container build and environment configuration.",
              "url": "https://fastapi.tiangolo.com/deployment/docker/"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Pin dependencies from a clean working environment; create a Dockerfile and .env.example without secrets.\n• Build and run locally; deploy only public/synthetic data to an available host or demonstrate locally if cost is a barrier.\n• Save as Dockerfile and requirements.txt; verify health endpoint and documented startup."
            }
          ]
        },
        {
          "id": "gc31",
          "day": 31,
          "title": "CI and final benchmark",
          "topics": [
            "Regression gate",
            "monitoring",
            "reproducibility"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read Python setup and test steps.",
              "url": "https://docs.github.com/en/actions/tutorials/build-and-test-code/python"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Run offline/mocked pytest in CI; keep API-backed eval opt-in with spending limits.\n• Record first-token latency if streaming, complete response latency, token cost and task success with model/corpus/configuration.\n• Save as .github/workflows/test.yml and eval/final_report.md."
            }
          ]
        },
        {
          "id": "gc32",
          "day": 32,
          "title": "Demo and portfolio",
          "topics": [
            "Architecture",
            "limitations",
            "responsible deployment"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "description": "Read README essentials.",
              "url": "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes"
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Record a short demo of cited Q&A, safe tool use, memory reset and failure handling.\n• Include architecture diagram, reproducible setup, benchmark, known limitations and next steps; label it a deployed evaluated prototype, not production-ready.\n• Save as README.md; demonstrate the complete application and explain each component without relying on generated code."
            }
          ]
        }
      ]
    }
  ],
  "resources": {
    "sourceGuide": [
      {
        "label": "Python tutorial",
        "url": "https://docs.python.org/3/tutorial/",
        "description": "Read control flow, functions, exceptions and virtual environments; skip if you can already complete the exercise."
      },
      {
        "label": "Hugging Face LLM Course",
        "url": "https://huggingface.co/learn/llm-course/chapter1/1",
        "description": "Read the introduction and transformer overview; explain attention intuitively. Q/K/V mathematics is optional."
      },
      {
        "label": "OpenAI text generation",
        "url": "https://platform.openai.com/docs/guides/text",
        "description": "Read the basic text request example; choose one provider or local model, not multiple SDKs."
      },
      {
        "label": "OpenAI conversation state",
        "url": "https://platform.openai.com/docs/guides/conversation-state",
        "description": "Read manual conversation history; server-side state is optional."
      },
      {
        "label": "Prompt engineering guide",
        "url": "https://www.promptingguide.ai/",
        "description": "Read prompting basics and few-shot examples; advanced reasoning strategies are optional."
      },
      {
        "label": "Pydantic models",
        "url": "https://docs.pydantic.dev/latest/concepts/models/",
        "description": "Read basic models, validation and field types."
      },
      {
        "label": "OpenAI evaluation best practices",
        "url": "https://platform.openai.com/docs/guides/evaluation-best-practices",
        "description": "Read evaluation design and task-specific metrics."
      },
      {
        "label": "Anthropic — Building Effective Agents",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "description": "Read workflows versus agents and the building blocks section."
      },
      {
        "label": "CampusX LangChain playlist",
        "url": "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0",
        "description": "Watch document loaders and text splitters (lessons 11–12 in the original sequence); use only these topics."
      },
      {
        "label": "Qdrant quickstart",
        "url": "https://qdrant.tech/documentation/quickstart/",
        "description": "Use the quickstart with a local/in-memory store; pgvector is an optional comparison."
      },
      {
        "label": "LangChain retrieval concepts",
        "url": "https://docs.langchain.com/oss/python/langchain/retrieval",
        "description": "Read retrieval and two-step RAG concepts, not agent abstractions."
      },
      {
        "label": "Qdrant filtering",
        "url": "https://qdrant.tech/documentation/concepts/filtering/",
        "description": "Read payload filters and exact match conditions."
      },
      {
        "label": "Sentence Transformers — Retrieve & Re-Rank",
        "url": "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html",
        "description": "Read bi-encoder retrieval and cross-encoder reranking; leave implementation for later this week."
      },
      {
        "label": "Qdrant hybrid queries",
        "url": "https://qdrant.tech/documentation/concepts/hybrid-queries/",
        "description": "Read sparse/dense fusion examples; a simple Python BM25 implementation is acceptable."
      },
      {
        "label": "Hugging Face agents course",
        "url": "https://huggingface.co/learn/agents-course/unit0/introduction",
        "description": "Use the course as a reference for messages and tool observations; do not complete every framework."
      },
      {
        "label": "OpenAI function calling",
        "url": "https://platform.openai.com/docs/guides/function-calling",
        "description": "Read the tool call lifecycle and argument validation."
      },
      {
        "label": "OWASP GenAI security",
        "url": "https://genai.owasp.org/llm-top-10/",
        "description": "Read prompt injection, excessive agency and sensitive information disclosure."
      },
      {
        "label": "LangChain tools guide",
        "url": "https://docs.langchain.com/oss/python/langchain/tools",
        "description": "Read tool definition and schema sections; keep existing direct SDK code as baseline."
      },
      {
        "label": "Hugging Face Agents Course",
        "url": "https://huggingface.co/learn/agents-course/unit1/introduction",
        "description": "Study agent fundamentals and tool use; skip other frameworks."
      },
      {
        "label": "LangGraph workflows and agents",
        "url": "https://docs.langchain.com/oss/python/langgraph/workflows-agents",
        "description": "Read graph building blocks and one tool-using example."
      },
      {
        "label": "LangGraph persistence",
        "url": "https://docs.langchain.com/oss/python/langgraph/persistence",
        "description": "Read threads and checkpoints; use one local checkpointer."
      },
      {
        "label": "LangGraph interrupts",
        "url": "https://docs.langchain.com/oss/python/langgraph/interrupts",
        "description": "Read interrupt/resume and idempotency guidance."
      },
      {
        "label": "Ragas documentation",
        "url": "https://docs.ragas.io/",
        "description": "Use metrics introduction and one small example; no full framework integration required."
      },
      {
        "label": "Hugging Face PEFT",
        "url": "https://huggingface.co/docs/peft/index",
        "description": "Read overview only; no GPU or training required."
      },
      {
        "label": "pytest getting started",
        "url": "https://docs.pytest.org/en/stable/getting-started.html",
        "description": "Read assertions, fixtures and running tests."
      },
      {
        "label": "FastAPI tutorial",
        "url": "https://fastapi.tiangolo.com/tutorial/",
        "description": "Read first steps, request body and error handling."
      },
      {
        "label": "FastAPI in containers",
        "url": "https://fastapi.tiangolo.com/deployment/docker/",
        "description": "Read container build and environment configuration."
      },
      {
        "label": "GitHub Actions Python guide",
        "url": "https://docs.github.com/en/actions/tutorials/build-and-test-code/python",
        "description": "Read Python setup and test steps."
      },
      {
        "label": "GitHub README guide",
        "url": "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        "description": "Read README essentials."
      }
    ],
    "portfolioTitle": "Club Knowledge Assistant — one evolving capstone",
    "portfolioIntro": "Start with 8 weeks, 4 study sessions/week, approximately 67–83 hours plus prerequisite catch-up. For a December-only sprint, target Weeks 1–4; accelerate if ready. The core teaches foundations and one evolving capstone. For the full original 44-day learning objectives, continue into GenAI — Full Depth and complete its original labs and conceptual topics. Core alone does not certify full-depth coverage. Use public/synthetic data and free/local alternatives.",
    "portfolioBuildMap": [
      {
        "phase": "Week 1: Foundations and first API calls",
        "days": "Sessions 1–4",
        "whatGetsAdded": "Chat milestone — Save as app/chat.py; demonstrate reset, timeout and a long conversation without unbounded growth."
      },
      {
        "phase": "Week 2: Prompting, structured output and evaluation",
        "days": "Sessions 5–8",
        "whatGetsAdded": "Choose the simplest architecture — Save as notes/architecture.md; freeze a baseline before moving on."
      },
      {
        "phase": "Week 3: RAG from scratch",
        "days": "Sessions 9–12",
        "whatGetsAdded": "Document lifecycle — Save as tests/test_ingestion.py; demonstrate deleted and unauthorized content cannot be retrieved."
      },
      {
        "phase": "Week 4: Retrieval quality and context engineering",
        "days": "Sessions 13–16",
        "whatGetsAdded": "Context engineering — Save as app/context.py; test oversized context, conflicting evidence and insufficient evidence."
      },
      {
        "phase": "Week 5: Tool calling and workflows",
        "days": "Sessions 17–20",
        "whatGetsAdded": "Framework introduction — Save as notes/frameworks.md and tools/langchain_adapter.py."
      },
      {
        "phase": "Week 6: Stateful agents with LangGraph",
        "days": "Sessions 21–24",
        "whatGetsAdded": "Recovery and tracing — Save as tests/test_agent.py; demonstrate bounded recovery and resume."
      },
      {
        "phase": "Week 7: Reliability, security and model choice",
        "days": "Sessions 25–28",
        "whatGetsAdded": "Regression and reliability milestone — Save as tests/test_regression.py; document any unresolved failures."
      },
      {
        "phase": "Week 8: Deployment and capstone",
        "days": "Sessions 29–32",
        "whatGetsAdded": "Demo and portfolio — Save as README.md; demonstrate the complete application and explain each component without relying on generated code."
      }
    ],
    "referenceMaterial": [
      {
        "label": "Karpathy — Deep Dive into LLMs",
        "url": "https://www.youtube.com/watch?v=7xTGNNLPyMI",
        "description": "English video, 3h31m total; optional: tokenization and pretraining sections first."
      },
      {
        "label": "Jay Alammar — Illustrated Transformer",
        "url": "https://jalammar.github.io/illustrated-transformer/",
        "description": "Optional visual depth; original encoder-decoder architecture, not exactly a decoder-only LLM."
      },
      {
        "label": "CampusX — Agentic AI using LangGraph",
        "url": "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL",
        "description": "Optional video companion for graph, state, tools and persistence; check package versions against official docs."
      },
      {
        "label": "MCP official documentation",
        "url": "https://modelcontextprotocol.io/",
        "description": "Extension: minimal client/server; stdio and Streamable HTTP; legacy HTTP+SSE for compatibility."
      },
      {
        "label": "Attention Is All You Need",
        "url": "https://arxiv.org/abs/1706.03762",
        "description": "Optional guided reading: abstract, architecture figure, attention intuition."
      },
      {
        "label": "Retrieval-Augmented Generation",
        "url": "https://arxiv.org/abs/2005.11401",
        "description": "Optional: abstract and architecture figure; compare retrieval with parametric knowledge."
      },
      {
        "label": "ReAct",
        "url": "https://arxiv.org/abs/2210.03629",
        "description": "Optional: abstract and example trajectory; study actions/observations, not private reasoning."
      },
      {
        "label": "Multi-agent patterns",
        "url": "https://docs.langchain.com/oss/python/langchain/multi-agent",
        "description": "Extension: compare single vs multi-agent with quality, cost and latency; add complexity only for measurable benefit."
      },
      {
        "label": "Qdrant benchmarking methodology",
        "url": "https://qdrant.tech/benchmarks/benchmarks-intro/",
        "description": "Optional advanced reading for benchmark fairness."
      }
    ],
    "portfolioSummary": [
      "Foundation: one provider, one vector store, one application and one single-agent framework. Core completion requires working code and tests, not just watching videos.",
      "Full original scope: complete the Full Depth track. All original 44 days and 113 task IDs are preserved, including the original Research and Action Assistant capstone. Use your core capstone as a starting point and adapt original file paths as needed; complete original acceptance checks before marking tasks done.",
      "In Resources & reference → Coverage, each original day has a core bridge and an explicit full-depth target. A core bridge is preparation, not proof of equivalent practical coverage.",
      "Recommended full-depth progression: use original day order (1–44); revisit earlier labs with the core capstone where useful. Do not skip advanced labs merely because a topic appeared in core. Use a fresh held-out set when tuning again."
    ],
    "jdCoverage": [
      {
        "requirement": "Original Day 1: LLM Fundamentals — Full-depth target: Base vs instruction-tuned models, tokenization, sampling, context window; original prompt experiments.",
        "coveredOn": "Core bridge: W1 S2–4; Full Depth D1"
      },
      {
        "requirement": "Original Day 2: Python for Agents — Full-depth target: AsyncIO, concurrent calls, Pydantic, typed retry decorator.",
        "coveredOn": "Core bridge: W1 S1, S4; W2 S6; Full Depth D2"
      },
      {
        "requirement": "Original Day 3: LLM APIs: Responses API, Chat Completions, Streaming, Tool Calling — Full-depth target: Responses API, Chat Completions, Anthropic SDK, streaming/TTFT, token counting, fallback, caching.",
        "coveredOn": "Core bridge: W1 S3–4; W5 S17; Full Depth D3"
      },
      {
        "requirement": "Original Day 4: Prompting and Reasoning Strategies — Full-depth target: ReAct and reflection experiments; CoT, self-consistency, tree-of-thought concepts; prompt registry and cost comparison.",
        "coveredOn": "Core bridge: W2 S5–8; W6 S21; Full Depth D4"
      },
      {
        "requirement": "Original Day 5: LangChain Part 1: Models, Prompts, Structured Output — Full-depth target: ChatOpenAI, ChatPromptTemplate, output parsers and structured output.",
        "coveredOn": "Core bridge: W2 S5–6; W5 S20; Full Depth D5"
      },
      {
        "requirement": "Original Day 6: LangChain Part 2: Chains, LCEL, and Runnables — Full-depth target: LCEL, RunnableParallel, RunnableLambda, RunnablePassthrough and chain composition.",
        "coveredOn": "Core bridge: W5 S19–20; Full Depth D6"
      },
      {
        "requirement": "Original Day 7: LangChain Part 3: Document Loading, Chunking, Retrievers — Full-depth target: PyPDFLoader, recursive splitting, ChromaDB and LangChain retrievers.",
        "coveredOn": "Core bridge: W3 S9–11; Full Depth D7"
      },
      {
        "requirement": "Original Day 8: LangChain Part 4: Tool Calling + LlamaIndex First Look — Full-depth target: Raw ReAct loop, framework tools, LlamaIndex first look and framework comparison.",
        "coveredOn": "Core bridge: W5 S17, S20; W6 S21; Full Depth D8"
      },
      {
        "requirement": "Original Day 9: LlamaIndex: Mini-Day and Framework Comparison — Full-depth target: LlamaIndex VectorStoreIndex, QueryEngine and one routing/query-engine pattern.",
        "coveredOn": "Core bridge: W3 S9–11; Full Depth D9"
      },
      {
        "requirement": "Original Day 10: LangGraph Part 1: Concepts and State Schema — Full-depth target: TypedDict state and StateGraph.",
        "coveredOn": "Core bridge: W6 S22; Full Depth D10"
      },
      {
        "requirement": "Original Day 11: LangGraph Part 2: Sequential, Parallel, Conditional, Iterative Workflows — Full-depth target: Sequential, parallel, conditional and iterative graphs.",
        "coveredOn": "Core bridge: W5 S19; W6 S22; Full Depth D11"
      },
      {
        "requirement": "Original Day 12: LangGraph Part 3: Chatbot, Persistence, Multi-Turn Memory — Full-depth target: MemorySaver/SqliteSaver, thread IDs, multi-turn persistence.",
        "coveredOn": "Core bridge: W6 S23; Full Depth D12"
      },
      {
        "requirement": "Original Day 13: LangGraph Part 4: Streaming and Advanced State — Full-depth target: Graph streaming, advanced state logging and stream modes.",
        "coveredOn": "Core bridge: W6 S24; W8 S31; Full Depth D13"
      },
      {
        "requirement": "Original Day 14: LangGraph Part 5: Tools Node, MCP Client, RAG Integration — Full-depth target: ToolNode, RAG node and MCP client introduction.",
        "coveredOn": "Core bridge: W5 S17; W6 S22; Full Depth D14"
      },
      {
        "requirement": "Original Day 15: LangGraph Part 6: HITL, Subgraphs, Memory Types — Full-depth target: Human-in-the-loop, subgraphs, InMemoryStore and memory types.",
        "coveredOn": "Core bridge: W5 S18; W6 S23–24; Full Depth D15"
      },
      {
        "requirement": "Original Day 16: LangGraph Part 7: Capstone and Portfolio Integration — Full-depth target: Planner/executor, full graph integration and architecture diagram.",
        "coveredOn": "Core bridge: W6 S21–24; W8 S32; Full Depth D16"
      },
      {
        "requirement": "Original Day 17: Embeddings Deep Dive: Models, Evaluation, and Chunking — Full-depth target: Embedding model selection, MTEB, chunking experiments, cache, Recall@K and NDCG@K.",
        "coveredOn": "Core bridge: W3 S9–10; W4 S13; Full Depth D17"
      },
      {
        "requirement": "Original Day 18: Vector Databases: Qdrant + pgvector Deep, Pinecone/Weaviate/Chroma Conceptual — Full-depth target: Hands-on Qdrant and pgvector; conceptual Pinecone, Weaviate and Chroma.",
        "coveredOn": "Core bridge: W3 S10; Full Depth D18"
      },
      {
        "requirement": "Original Day 19: RAG Part 1: Production Ingestion — Full-depth target: Multi-format ingestion, metadata, production chunking.",
        "coveredOn": "Core bridge: W3 S9, S12; Full Depth D19"
      },
      {
        "requirement": "Original Day 20: RAG Part 2: Retrieval, Grounding, and Orchestrator Integration — Full-depth target: RAG chain integrated into orchestrator, grounding and faithfulness grading.",
        "coveredOn": "Core bridge: W3 S11; W4 S16; W7 S26; Full Depth D20"
      },
      {
        "requirement": "Original Day 21: Context Engineering: HyDE, RAG-Fusion, Query Rewriting, Prompt Caching — Full-depth target: HyDE, RAG-Fusion, query rewriting, RRF, context compression and prompt caching.",
        "coveredOn": "Core bridge: W4 S14, S16; Full Depth D21"
      },
      {
        "requirement": "Original Day 22: Vectorless RAG: BM25 and Keyword Fallback — Full-depth target: BM25, vectorless RAG and keyword fallback/routing.",
        "coveredOn": "Core bridge: W4 S14; Full Depth D22"
      },
      {
        "requirement": "Original Day 23: Deep Agents: Multi-Step Planning and Self-Evaluation — Full-depth target: Deep agents, structured multi-step planning, subtask execution and self-evaluation.",
        "coveredOn": "Core bridge: W6 S21–22; Full Depth D23"
      },
      {
        "requirement": "Original Day 24: Agentic Design Patterns: Reflexion, Plan-Execute, Skeleton-of-Thought — Full-depth target: Reflexion, plan-and-execute, skeleton-of-thought and supervisor pattern.",
        "coveredOn": "Core bridge: W5 S19; W6 S21–22; Full Depth D24"
      },
      {
        "requirement": "Original Day 25: CrewAI: Multi-Agent Teams (Conceptual) — Full-depth target: CrewAI roles, tasks and crew coordination; conceptual plus original demo.",
        "coveredOn": "Core bridge: W5 S19; W6 S22; Full Depth D25"
      },
      {
        "requirement": "Original Day 26: AutoGen: Modern AgentChat Architecture — Full-depth target: AutoGen AgentChat, AssistantAgent, RoundRobinGroupChat.",
        "coveredOn": "Core bridge: W6 S22; Full Depth D26"
      },
      {
        "requirement": "Original Day 27: Multi-Agent Architecture: Native LangGraph Supervisor (No New Framework) — Full-depth target: Native LangGraph multi-agent supervisor and framework comparison.",
        "coveredOn": "Core bridge: W6 S22; W7 S26; Full Depth D27"
      },
      {
        "requirement": "Original Day 28: Fine-Tuning Part 1: When to Fine-Tune, and Modern SFT with TRL — Full-depth target: SFT, TRL SFTTrainer, instruction dataset/Alpaca format and adaptation decision framework.",
        "coveredOn": "Core bridge: W7 S27; Full Depth D28"
      },
      {
        "requirement": "Original Day 29: Fine-Tuning Part 2: LoRA/QLoRA with PEFT, DPO (Conceptual) — Full-depth target: PEFT LoRA, QLoRA, DPO concept; original fine-tuning lab.",
        "coveredOn": "Core bridge: W7 S27; Full Depth D29"
      },
      {
        "requirement": "Original Day 30: Multimodal AI: Vision Models, Native Document Understanding, Multimodal RAG — Full-depth target: Vision APIs, OCR vs native document understanding, multimodal RAG and mixed-media classification.",
        "coveredOn": "Core bridge: W1 S2; W7 S27; Full Depth D30"
      },
      {
        "requirement": "Original Day 31: Guardrails: Input/Output Validation — Full-depth target: Input/output guards, PII handling and schema validation.",
        "coveredOn": "Core bridge: W2 S6; W7 S25; Full Depth D31"
      },
      {
        "requirement": "Original Day 32: Agent Security: Prompt Injection Defense and Attack Patterns — Full-depth target: Direct/indirect injection, jailbreaks, OWASP and Garak red-team exercise.",
        "coveredOn": "Core bridge: W5 S18; W7 S25; Full Depth D32"
      },
      {
        "requirement": "Original Day 33: LLM Evaluation Theory and Metric Selection — Full-depth target: Golden examples and task-specific metric selection.",
        "coveredOn": "Core bridge: W2 S7; W7 S26; Full Depth D33"
      },
      {
        "requirement": "Original Day 34: RAGAS: RAG-Specific Evaluation Framework — Full-depth target: RAGAS faithfulness, answer relevance, context precision/recall and AspectCritic.",
        "coveredOn": "Core bridge: W7 S26; Full Depth D34"
      },
      {
        "requirement": "Original Day 35: DeepEval Hands-On and Adversarial Testing — Full-depth target: DeepEval, pytest integration and adversarial regression suite.",
        "coveredOn": "Core bridge: W7 S25, S28; W8 S31; Full Depth D35"
      },
      {
        "requirement": "Original Day 36: Consolidation: Repo Polish, Architecture Diagram, and Protocol Overview — Full-depth target: Repository polish, architecture, PydanticAI and DSPy overview.",
        "coveredOn": "Core bridge: W8 S32; Full Depth D36"
      },
      {
        "requirement": "Original Day 37: Hybrid Search and Reranking — Full-depth target: Hybrid retrieval, cross-encoder reranking and benchmark comparison.",
        "coveredOn": "Core bridge: W4 S14–15; Full Depth D37"
      },
      {
        "requirement": "Original Day 38: Graph-Based Retrieval and GraphRAG — Full-depth target: GraphRAG, knowledge graphs and two-hop graph retrieval.",
        "coveredOn": "Core bridge: W4 S13–15; Full Depth D38"
      },
      {
        "requirement": "Original Day 39: Observability and Monitoring: LangSmith + Langfuse — Full-depth target: LangSmith and Langfuse tracing, dashboards, metrics and alerts.",
        "coveredOn": "Core bridge: W6 S24; W8 S31; Full Depth D39"
      },
      {
        "requirement": "Original Day 40: API Deployment with FastAPI — Full-depth target: FastAPI, Pydantic validation, endpoints and service integration.",
        "coveredOn": "Core bridge: W8 S29; Full Depth D40"
      },
      {
        "requirement": "Original Day 41: Docker and Cloud Deployment — Full-depth target: Docker, Compose and cloud deployment.",
        "coveredOn": "Core bridge: W8 S30; Full Depth D41"
      },
      {
        "requirement": "Original Day 42: MCP Deep Dive and Regression Testing in CI — Full-depth target: MCP protocol deep dive, client/server interoperability and CI regression tests.",
        "coveredOn": "Core bridge: W8 S31; Full Depth D42"
      },
      {
        "requirement": "Original Day 43: A2A Protocol, PydanticAI, and Production Agent UX — Full-depth target: A2A Agent Cards/task lifecycle, PydanticAI and agent UX.",
        "coveredOn": "Core bridge: W7 S27; W8 S32; Full Depth D43"
      },
      {
        "requirement": "Original Day 44: Final Mock Interviews and System Run — Full-depth target: Full end-to-end run, interview question bank, scalable system design and final evidence checklist.",
        "coveredOn": "Core bridge: W8 S32; Full Depth D44"
      }
    ],
    "mentalModel": "Core → Full Depth → portfolio/interview readiness. Core sessions introduce the workflow; original labs deepen implementation. W = week, S = numbered core session, D = original full-depth day. The mapping does not imply that every advanced topic is implemented during the core."
  }
};

export default course;
