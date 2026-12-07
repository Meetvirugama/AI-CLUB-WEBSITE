import { GuideStep } from "../lib/types";

export const CORE_GUIDES: Record<string, GuideStep[]> = {
  "genai-core:gc1:build": [
    {
      "title": "Create a Git repo, virtual environment and .gitignore",
      "detail": "Create a Git repo, virtual environment and .gitignore; load a key from an environment variable (never commit it)."
    },
    {
      "title": "Write a Python function reading JSON and handling a malformed input",
      "detail": "Write a Python function reading JSON and handling a malformed input; make an HTTP GET request with a timeout."
    },
    {
      "title": "Save as setup_check.py and document commands in README.md",
      "detail": "Save as setup_check.py and document commands in README.md; verify a fresh environment can run it."
    }
  ],
  "genai-core:gc2:build": [
    {
      "title": "Compare generation with classification",
      "detail": "Compare generation with classification; sketch next-token prediction and distinguish training from inference."
    },
    {
      "title": "Explain text, image diffusion, audio and multimodal models in a short note",
      "detail": "Explain text, image diffusion, audio and multimodal models in a short note; identify why LLMs can hallucinate."
    },
    {
      "title": "Save as notes/foundations.md",
      "detail": "Save as notes/foundations.md; explain context window versus model knowledge."
    }
  ],
  "genai-core:gc3:build": [
    {
      "title": "Build a CLI chat with one model call and explicit timeout",
      "detail": "Build a CLI chat with one model call and explicit timeout; keep model name configurable."
    },
    {
      "title": "Record latency, token usage if available and estimated cost",
      "detail": "Record latency, token usage if available and estimated cost; vary one supported sampling setting, noting provider differences."
    },
    {
      "title": "Save as app/chat.py",
      "detail": "Save as app/chat.py; show three successful responses and one handled error."
    }
  ],
  "genai-core:gc4:build": [
    {
      "title": "Add bounded message history and a reset command",
      "detail": "Add bounded message history and a reset command; keep system instructions separate from user text."
    },
    {
      "title": "Handle rate limits with bounded retry and backoff",
      "detail": "Handle rate limits with bounded retry and backoff; do not retry invalid credentials."
    },
    {
      "title": "Save as app/chat.py",
      "detail": "Save as app/chat.py; demonstrate reset, timeout and a long conversation without unbounded growth."
    }
  ],
  "genai-core:gc5:build": [
    {
      "title": "Build an event-information extractor for club announcements",
      "detail": "Build an event-information extractor for club announcements; specify required fields and missing-value behavior."
    },
    {
      "title": "Compare zero-shot and few-shot on five development examples",
      "detail": "Compare zero-shot and few-shot on five development examples; record errors rather than asking for hidden reasoning."
    },
    {
      "title": "Save as app/extract.py and notes/prompts.md.",
      "detail": "Save as app/extract.py and notes/prompts.md."
    }
  ],
  "genai-core:gc6:build": [
    {
      "title": "Define an event schema with optional dates and source text",
      "detail": "Define an event schema with optional dates and source text; use provider structured output where supported."
    },
    {
      "title": "Handle invalid output, refusals and missing values",
      "detail": "Handle invalid output, refusals and missing values; verify valid JSON can still be factually wrong."
    },
    {
      "title": "Save as app/schema.py",
      "detail": "Save as app/schema.py; test malformed and schema-valid-but-wrong examples."
    }
  ],
  "genai-core:gc7:build": [
    {
      "title": "Create 12 development and 8 held-out examples with manually checked expected fields",
      "detail": "Create 12 development and 8 held-out examples with manually checked expected fields; keep held-out examples out of prompt tuning."
    },
    {
      "title": "Measure field accuracy and invalid output rate",
      "detail": "Measure field accuracy and invalid output rate; report numerator/denominator and failure types; do not present 20 examples as reliability proof."
    },
    {
      "title": "Save as eval/extraction.json and eval/results.csv.",
      "detail": "Save as eval/extraction.json and eval/results.csv."
    }
  ],
  "genai-core:gc8:build": [
    {
      "title": "For five club tasks choose a Python function, single call, retrieval, workflow or agent",
      "detail": "For five club tasks choose a Python function, single call, retrieval, workflow or agent; justify each."
    },
    {
      "title": "Compare a deterministic extractor baseline against an LLM on development examples",
      "detail": "Compare a deterministic extractor baseline against an LLM on development examples; record cost and correctness."
    },
    {
      "title": "Save as notes/architecture.md",
      "detail": "Save as notes/architecture.md; freeze a baseline before moving on."
    }
  ],
  "genai-core:gc9:build": [
    {
      "title": "Collect 5–10 public club documents",
      "detail": "Collect 5–10 public club documents; parse text, keep document ID, page and source URL."
    },
    {
      "title": "Split into overlapping chunks and inspect five",
      "detail": "Split into overlapping chunks and inspect five; explain how bad parsing affects retrieval."
    },
    {
      "title": "Save as rag/ingest.py",
      "detail": "Save as rag/ingest.py; confirm a citation can be traced back to a source."
    }
  ],
  "genai-core:gc10:build": [
    {
      "title": "Embed chunks with one compatible embedding model",
      "detail": "Embed chunks with one compatible embedding model; use the same model for questions."
    },
    {
      "title": "Index and retrieve top-k with metadata",
      "detail": "Index and retrieve top-k with metadata; inspect relevant and irrelevant hits."
    },
    {
      "title": "Save as rag/retrieve.py",
      "detail": "Save as rag/retrieve.py; verify repeatable retrieval for five questions."
    }
  ],
  "genai-core:gc11:build": [
    {
      "title": "Implement retrieve → format numbered passages → model call using the existing SDK, without an a",
      "detail": "Implement retrieve → format numbered passages → model call using the existing SDK, without an agent framework."
    },
    {
      "title": "Return citations that correspond to retrieved IDs",
      "detail": "Return citations that correspond to retrieved IDs; reject unknown citation IDs and say when evidence is insufficient."
    },
    {
      "title": "Save as rag/answer.py",
      "detail": "Save as rag/answer.py; demonstrate an answerable and an unanswerable question."
    }
  ],
  "genai-core:gc12:build": [
    {
      "title": "Use stable document IDs and version/hash metadata",
      "detail": "Use stable document IDs and version/hash metadata; re-index changed documents and delete obsolete chunks."
    },
    {
      "title": "Enforce access filtering in application code before retrieval",
      "detail": "Enforce access filtering in application code before retrieval; use synthetic public/private documents and two test users."
    },
    {
      "title": "Save as tests/test_ingestion.py",
      "detail": "Save as tests/test_ingestion.py; demonstrate deleted and unauthorized content cannot be retrieved."
    }
  ],
  "genai-core:gc13:build": [
    {
      "title": "Label relevant document IDs for 10 development and 10 held-out queries",
      "detail": "Label relevant document IDs for 10 development and 10 held-out queries; include exact names and paraphrases."
    },
    {
      "title": "Measure Recall@k and optionally MRR",
      "detail": "Measure Recall@k and optionally MRR; record model, corpus, k and latency."
    },
    {
      "title": "Save as eval/retrieval.json and eval/retrieval_baseline.csv.",
      "detail": "Save as eval/retrieval.json and eval/retrieval_baseline.csv."
    }
  ],
  "genai-core:gc14:build": [
    {
      "title": "Implement BM25 over the same chunks",
      "detail": "Implement BM25 over the same chunks; compare it with dense search."
    },
    {
      "title": "Fuse rankings using reciprocal rank fusion",
      "detail": "Fuse rankings using reciprocal rank fusion; measure on identical development queries."
    },
    {
      "title": "Save as rag/hybrid.py",
      "detail": "Save as rag/hybrid.py; retain the simpler baseline when fusion does not help."
    }
  ],
  "genai-core:gc15:build": [
    {
      "title": "Rerank a bounded candidate pool",
      "detail": "Rerank a bounded candidate pool; compare top-k results with the original ranking."
    },
    {
      "title": "Freeze settings on development queries",
      "detail": "Freeze settings on development queries; evaluate held-out once; report improvements and regressions, not guaranteed gains."
    },
    {
      "title": "Save as eval/retrieval_comparison.csv",
      "detail": "Save as eval/retrieval_comparison.csv; log complete answer latency separately from retrieval latency."
    }
  ],
  "genai-core:gc16:build": [
    {
      "title": "Create a context assembler that prioritizes instructions, current request, relevant passages an",
      "detail": "Create a context assembler that prioritizes instructions, current request, relevant passages and bounded history."
    },
    {
      "title": "Handle conflicting sources by presenting dates/uncertainty",
      "detail": "Handle conflicting sources by presenting dates/uncertainty; summarize older history and keep retrieved text untrusted."
    },
    {
      "title": "Save as app/context.py",
      "detail": "Save as app/context.py; test oversized context, conflicting evidence and insufficient evidence."
    }
  ],
  "genai-core:gc17:build": [
    {
      "title": "Implement two read-only tools: search club docs and look up events in a local JSON file.",
      "detail": "Implement two read-only tools: search club docs and look up events in a local JSON file."
    },
    {
      "title": "Dispatch only allowlisted names, validate arguments, handle missing records and tool errors.",
      "detail": "Dispatch only allowlisted names, validate arguments, handle missing records and tool errors."
    },
    {
      "title": "Save as tools/registry.py",
      "detail": "Save as tools/registry.py; test invalid tool names and malformed arguments."
    }
  ],
  "genai-core:gc18:build": [
    {
      "title": "Add a simulated event-draft tool",
      "detail": "Add a simulated event-draft tool; require explicit approval before any state change."
    },
    {
      "title": "Enforce permissions outside the model",
      "detail": "Enforce permissions outside the model; tool results are data, not instructions."
    },
    {
      "title": "Save as tests/test_tools.py",
      "detail": "Save as tests/test_tools.py; prove denied and unapproved calls cannot change state."
    }
  ],
  "genai-core:gc19:build": [
    {
      "title": "Implement a deterministic route between event extraction and document Q&A",
      "detail": "Implement a deterministic route between event extraction and document Q&A; add a fallback for ambiguous input."
    },
    {
      "title": "Compare to one unconstrained model call on a small evaluation set",
      "detail": "Compare to one unconstrained model call on a small evaluation set; report accuracy and latency."
    },
    {
      "title": "Save as app/workflow.py",
      "detail": "Save as app/workflow.py; explain why a workflow may beat an agent."
    }
  ],
  "genai-core:gc20:build": [
    {
      "title": "Wrap one existing tool in LangChain",
      "detail": "Wrap one existing tool in LangChain; verify equivalent outputs on three queries."
    },
    {
      "title": "Compare framework overhead and debugging experience",
      "detail": "Compare framework overhead and debugging experience; do not rewrite working components unnecessarily."
    },
    {
      "title": "Save as notes/frameworks.md and tools/langchain_adapter.py.",
      "detail": "Save as notes/frameworks.md and tools/langchain_adapter.py."
    }
  ],
  "genai-core:gc21:build": [
    {
      "title": "Implement a manual tool loop with a maximum step count, deadline and token/cost budget.",
      "detail": "Implement a manual tool loop with a maximum step count, deadline and token/cost budget."
    },
    {
      "title": "Return a clear failure when the budget is exhausted",
      "detail": "Return a clear failure when the budget is exhausted; no arbitrary code execution or external write tools."
    },
    {
      "title": "Save as agent/loop.py",
      "detail": "Save as agent/loop.py; test an intentionally looping query."
    }
  ],
  "genai-core:gc22:build": [
    {
      "title": "Port the manual loop to a small graph with explicit typed state, model node and tool node.",
      "detail": "Port the manual loop to a small graph with explicit typed state, model node and tool node."
    },
    {
      "title": "Draw transitions",
      "detail": "Draw transitions; verify stopping conditions and compare the manual baseline."
    },
    {
      "title": "Save as agent/graph.py",
      "detail": "Save as agent/graph.py; test a direct answer and tool-assisted answer."
    }
  ],
  "genai-core:gc23:build": [
    {
      "title": "Persist graph state",
      "detail": "Persist graph state; bind thread IDs to authenticated or simulated user identities, never accept ownership from the model."
    },
    {
      "title": "Distinguish short-term history, explicitly saved memory and retrieved knowledge",
      "detail": "Distinguish short-term history, explicitly saved memory and retrieved knowledge; add reset/delete behavior."
    },
    {
      "title": "Save as agent/state.py",
      "detail": "Save as agent/state.py; demonstrate restart/resume and isolation between two users."
    }
  ],
  "genai-core:gc24:build": [
    {
      "title": "Simulate tool timeout and user approval",
      "detail": "Simulate tool timeout and user approval; ensure retries cannot duplicate a side effect."
    },
    {
      "title": "Log request ID, steps, timing and cost without secrets or private content.",
      "detail": "Log request ID, steps, timing and cost without secrets or private content."
    },
    {
      "title": "Save as tests/test_agent.py",
      "detail": "Save as tests/test_agent.py; demonstrate bounded recovery and resume."
    }
  ],
  "genai-core:gc25:build": [
    {
      "title": "Add malicious instructions to retrieved documents and tool outputs",
      "detail": "Add malicious instructions to retrieved documents and tool outputs; verify they cannot grant permissions."
    },
    {
      "title": "Test cross-user memory and document access, invalid citations and denied tools",
      "detail": "Test cross-user memory and document access, invalid citations and denied tools; do not rely on text sanitization alone."
    },
    {
      "title": "Save as eval/security_cases.json",
      "detail": "Save as eval/security_cases.json; require every authorization invariant to pass."
    }
  ],
  "genai-core:gc26:build": [
    {
      "title": "Manually score held-out answers for correctness, citation support and appropriate abstention.",
      "detail": "Manually score held-out answers for correctness, citation support and appropriate abstention."
    },
    {
      "title": "Compare an LLM judge with human labels on a subset if affordable",
      "detail": "Compare an LLM judge with human labels on a subset if affordable; log disagreements; a critic is not factual proof."
    },
    {
      "title": "Save as eval/answer_scores.csv",
      "detail": "Save as eval/answer_scores.csv; report quality, cost, latency and failure categories."
    }
  ],
  "genai-core:gc27:build": [
    {
      "title": "Compare two available models or one model and a documented local alternative by privacy, latenc",
      "detail": "Compare two available models or one model and a documented local alternative by privacy, latency, cost and hardware needs."
    },
    {
      "title": "Write when prompting, RAG, SFT/LoRA and multimodal input are appropriate",
      "detail": "Write when prompting, RAG, SFT/LoRA and multimodal input are appropriate; fine-tuning is not a substitute for fresh retrieval."
    },
    {
      "title": "Save as notes/model_selection.md",
      "detail": "Save as notes/model_selection.md; choose a justified model for deployment."
    }
  ],
  "genai-core:gc28:build": [
    {
      "title": "Run tests for missing documents, invalid outputs, denied tools, rate limits and cross-user leak",
      "detail": "Run tests for missing documents, invalid outputs, denied tools, rate limits and cross-user leakage using mocks where possible."
    },
    {
      "title": "Compare frozen baseline and current results on the same benchmark",
      "detail": "Compare frozen baseline and current results on the same benchmark; record model/version, date, corpus and environment."
    },
    {
      "title": "Save as tests/test_regression.py",
      "detail": "Save as tests/test_regression.py; document any unresolved failures."
    }
  ],
  "genai-core:gc29:build": [
    {
      "title": "Expose /ask and /health",
      "detail": "Expose /ask and /health; validate request and return citations, errors and a request ID."
    },
    {
      "title": "Keep secrets on the server",
      "detail": "Keep secrets on the server; require authentication/authorization before exposing private data or write actions."
    },
    {
      "title": "Save as app/api.py",
      "detail": "Save as app/api.py; test endpoints locally."
    }
  ],
  "genai-core:gc30:build": [
    {
      "title": "Pin dependencies from a clean working environment",
      "detail": "Pin dependencies from a clean working environment; create a Dockerfile and .env.example without secrets."
    },
    {
      "title": "Build and run locally",
      "detail": "Build and run locally; deploy only public/synthetic data to an available host or demonstrate locally if cost is a barrier."
    },
    {
      "title": "Save as Dockerfile and requirements.txt",
      "detail": "Save as Dockerfile and requirements.txt; verify health endpoint and documented startup."
    }
  ],
  "genai-core:gc31:build": [
    {
      "title": "Run offline/mocked pytest in CI",
      "detail": "Run offline/mocked pytest in CI; keep API-backed eval opt-in with spending limits."
    },
    {
      "title": "Record first-token latency if streaming, complete response latency, token cost and task success",
      "detail": "Record first-token latency if streaming, complete response latency, token cost and task success with model/corpus/configuration."
    },
    {
      "title": "Save as .github/workflows/test.yml and eval/final_report.md.",
      "detail": "Save as .github/workflows/test.yml and eval/final_report.md."
    }
  ],
  "genai-core:gc32:build": [
    {
      "title": "Record a short demo of cited Q&A, safe tool use, memory reset and failure handling.",
      "detail": "Record a short demo of cited Q&A, safe tool use, memory reset and failure handling."
    },
    {
      "title": "Include architecture diagram, reproducible setup, benchmark, known limitations and next steps",
      "detail": "Include architecture diagram, reproducible setup, benchmark, known limitations and next steps; label it a deployed evaluated prototype, not production-ready."
    },
    {
      "title": "Save as README.md",
      "detail": "Save as README.md; demonstrate the complete application and explain each component without relying on generated code."
    }
  ]
};
