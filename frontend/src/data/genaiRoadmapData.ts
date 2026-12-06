/**
 * GenAI + Agentic AI roadmap content.
 *
 * Design rules (keep these when editing):
 * - One application is built across all eight weeks; each week adds a milestone.
 * - `topics` and `buildTasks` are the required core (~10 hrs/week). Anything else goes in `extensions`.
 * - Every resource has a `role`, and at most one "lesson" and one "tutorial" per week.
 * - Only a handful of papers are `guided`; the rest are an optional reference library.
 * - Re-check links when editing and update GENAI_LINKS_CHECKED.
 */

export type ResourceRole = "lesson" | "tutorial" | "reference" | "optional";

export interface RoadmapResource {
  role: ResourceRole;
  kind: string;
  title: string;
  url: string;
  desc: string;
  /** What exactly to study, when not the whole thing. */
  assign?: string;
  isCampusX?: boolean;
}

export interface RoadmapPaper {
  number: number;
  title: string;
  url: string;
  notes: string;
  category?: string;
  venue?: string;
  /** Part of the required reading. Others are optional references. */
  guided?: boolean;
  /** For guided papers: which parts to read and what to look for. */
  readingGuide?: string;
}

export interface RoadmapDay {
  day: string;
  task: string;
}

export interface GenAiWeek {
  id: string;
  weekNumber: number;
  stageNumber: number;
  stageName: string;
  badge: string;
  title: string;
  description: string;
  deliverable: string;
  deliverableName: string;
  mission: string;
  accentColor: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Capstone";
  estHours: string;
  techStack: string[];
  topics: string[];
  buildTasks: string[];
  /** Optional depth. Not counted in progress. */
  extensions: string[];
  resources: RoadmapResource[];
  papers: RoadmapPaper[];
  definitionOfDone: string;
  dayPlan: RoadmapDay[];
}

export interface RoadmapStage {
  number: number;
  title: string;
  subtitle: string;
  weeks: number[];
  color: string;
  description: string;
}

export interface Prerequisite {
  title: string;
  detail: string;
  link?: { title: string; url: string };
}

export interface RoadmapExtension {
  title: string;
  when: string;
  desc: string;
  links: { title: string; url: string }[];
}

export const GENAI_LINKS_CHECKED = "Dec 2026";

export const GENAI_PROJECT = {
  name: "Club Knowledge Assistant",
  summary:
    "You build one application for the whole roadmap: an assistant that answers questions about your club's documents, events and resources. Each week adds a milestone, from a basic chat app in Week 1 to a deployed, evaluated prototype in Week 8. Pick another domain if you like; just keep it to one project.",
};

export const GENAI_PACING =
  "The eight weeks cover the required core: about 75–90 hours, or roughly 10 hours a week. Doing the optional extensions as well takes 12–16 weeks.";

export const GENAI_PREREQUISITES: Prerequisite[] = [
  {
    title: "Python basics",
    detail: "Functions, classes, lists and dicts, exceptions, reading and writing files.",
    link: { title: "The Python Tutorial", url: "https://docs.python.org/3/tutorial/" },
  },
  {
    title: "Environments and packages",
    detail: "Create a virtual environment, install packages and pin their versions in a requirements file.",
    link: { title: "Python venv docs", url: "https://docs.python.org/3/library/venv.html" },
  },
  {
    title: "HTTP APIs and JSON",
    detail: "Send a request, check the status code, parse a JSON response and handle errors.",
  },
  {
    title: "Git and GitHub",
    detail: "Clone, commit, branch and push. Keep API keys out of the repo with a .env file and .gitignore.",
    link: { title: "GitHub Hello World", url: "https://docs.github.com/en/get-started/start-your-journey/hello-world" },
  },
  {
    title: "Terminal and debugging",
    detail: "Run scripts, set environment variables, read a stack trace and step through code.",
    link: { title: "The Missing Semester (MIT)", url: "https://missing.csail.mit.edu/" },
  },
  {
    title: "Model access",
    detail: "An API key for one LLM provider with a spending limit, or a local model through Ollama.",
    link: { title: "Ollama", url: "https://ollama.com/" },
  },
];

export const GENAI_READINESS_CHECK =
  "Ready check: write a Python script that calls a public JSON API, handles a failed request, and push it to GitHub. If that takes more than an hour, spend a Week 0 on the list above first.";

export const GENAI_EXTENSIONS: RoadmapExtension[] = [
  {
    title: "Transformer internals",
    when: "After Week 1",
    desc: "Self-attention, Q/K/V matrices and multi-head attention, with the original paper's diagrams.",
    links: [
      { title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/" },
      { title: "Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" },
    ],
  },
  {
    title: "Local and open-weight models",
    when: "After Week 1",
    desc: "Run a model on your own machine and compare it with a hosted API on quality, latency, privacy and hardware cost.",
    links: [{ title: "Ollama", url: "https://ollama.com/" }],
  },
  {
    title: "Advanced RAG",
    when: "After Week 4",
    desc: "HyDE, multi-query expansion, parent–child chunking, Corrective RAG and Self-RAG. Measure each on your Week 4 benchmark before keeping it.",
    links: [
      { title: "Advanced RAG course (video)", url: "https://www.youtube.com/watch?v=_kpxLkH5vY0" },
      { title: "Qdrant: how to benchmark vector search", url: "https://qdrant.tech/benchmarks/benchmarks-intro/" },
    ],
  },
  {
    title: "Model Context Protocol (MCP)",
    when: "After Week 5",
    desc: "Expose your tools as an MCP server. Transports: stdio for local servers and Streamable HTTP for remote ones; legacy HTTP+SSE only for older clients.",
    links: [
      { title: "What is MCP?", url: "https://modelcontextprotocol.io/docs/getting-started/intro" },
      { title: "MCP transports spec", url: "https://modelcontextprotocol.io/specification/2025-06-18/basic/transports" },
    ],
  },
  {
    title: "Multi-agent systems",
    when: "After Week 7",
    desc: "Supervisor–worker and handoff patterns. Only worth it once a single agent is reliable; compare both on quality, latency and cost.",
    links: [
      { title: "LangChain multi-agent guide", url: "https://docs.langchain.com/oss/python/langchain/multi-agent" },
      { title: "LangGraph workflows and agents", url: "https://docs.langchain.com/oss/python/langgraph/workflows-agents" },
    ],
  },
  {
    title: "Fine-tuning",
    when: "After Week 8",
    desc: "Supervised fine-tuning of a small model. Compare it with prompting + RAG on your task; fine-tuning adapts behaviour and format, not changing facts.",
    links: [{ title: "Hugging Face LLM Course: Supervised Fine-Tuning", url: "https://huggingface.co/learn/llm-course/chapter11/1" }],
  },
  {
    title: "Image, audio and multimodal generation",
    when: "Any time",
    desc: "This roadmap focuses on LLM applications. For the wider GenAI field, start with diffusion models.",
    links: [{ title: "Hugging Face Diffusion Models Course", url: "https://huggingface.co/learn/diffusion-course/unit0/1" }],
  },
];

export const GENAI_ROADMAP_STAGES: RoadmapStage[] = [
  {
    number: 1,
    title: "Foundations",
    subtitle: "Weeks 1 & 2",
    weeks: [1, 2],
    color: "#22e0ff",
    description: "Set up, learn how LLMs generate text, control them with prompts and schemas, and start measuring results.",
  },
  {
    number: 2,
    title: "Retrieval & Grounding",
    subtitle: "Weeks 3 & 4",
    weeks: [3, 4],
    color: "#3ef07a",
    description: "Answer from your own documents with citations, keep the index up to date, and measure what retrieval changes actually help.",
  },
  {
    number: 3,
    title: "Tools & a Single Agent",
    subtitle: "Weeks 5 & 6",
    weeks: [5, 6],
    color: "#ff9a2e",
    description: "Give the assistant validated, permissioned tools, then turn it into a bounded, stateful agent you can trace.",
  },
  {
    number: 4,
    title: "Reliability & Shipping",
    subtitle: "Weeks 7 & 8",
    weeks: [7, 8],
    color: "#9a6bff",
    description: "Manage context, recover from failures, test security, then deploy an evaluated prototype and document its limits.",
  },
];

export const GENAI_ROADMAP_META = {
  title: "GenAI + Agentic AI",
  subtitle: "8-Week Core Roadmap",
  tagline: "Build one LLM application, from first API call to a deployed, evaluated prototype",
  description:
    "A beginner-friendly, build-first path through LLM application and agent engineering: prompting, structured outputs, RAG, tool calling, a stateful agent, security and evaluation. You grow one project all the way through, with optional extensions when you want more depth.",
  duration: "8 Weeks",
};

export const GENAI_ROADMAP_WEEKS: GenAiWeek[] = [
  {
    id: "week1",
    weekNumber: 1,
    stageNumber: 1,
    stageName: "Foundations",
    badge: "Week 01 · AI Awakening",
    title: "Setup & the LLM Mental Model",
    description: "Set up your project and learn enough about how LLMs work to use them well: tokens, context windows and sampling.",
    deliverable: "Milestone 1: Basic chat app",
    deliverableName: "Basic Chat App",
    mission: "Get a working multi-turn chat app on your machine and be able to explain, in plain words, what happens between your prompt and the model's reply.",
    accentColor: "#22e0ff",
    difficulty: "Beginner",
    estHours: "8–10 hrs",
    techStack: ["Python", "OpenAI / Anthropic SDK", "python-dotenv", "Streamlit / Gradio"],
    topics: [
      "Where LLMs fit: AI → machine learning → deep learning → generative AI (text, image, audio, multimodal) → LLMs. This roadmap focuses on LLM applications and agents.",
      "Tokens, context windows and token budgets: why limits and costs are counted in tokens.",
      "How generation works at a high level: the model scores possible next tokens and picks one at a time.",
      "Sampling controls: temperature, top-p, max tokens and stop sequences. Which controls exist varies by model and provider.",
      "Base vs instruction-tuned models, why models hallucinate, and the latency and cost trade-offs between models.",
      "Choosing a model: hosted APIs vs local/open-weight models, compared on quality, cost, latency, privacy, hardware and tool support.",
    ],
    buildTasks: [
      "Set up the project repo: virtual environment, pinned dependencies, API key in a .env file kept out of Git, and a README with run steps.",
      "Build a multi-turn chat app (terminal, Streamlit or Gradio) with a configurable system prompt and conversation history.",
      "Log tokens and latency per turn; handle empty input, timeouts, rate limits and API errors without crashing.",
      "Run the same five prompts at two temperatures and write down what changed.",
    ],
    extensions: [
      "Transformer internals: self-attention and Q/K/V with The Illustrated Transformer, then the diagrams in Attention Is All You Need.",
      "Run a small open-weight model locally with Ollama and compare it with your hosted model on the same five prompts.",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Video · Andrej Karpathy · ~1 hr",
        title: "Intro to Large Language Models",
        url: "https://www.youtube.com/watch?v=zjkBMFhNj_g",
        desc: "A clear mental model of what LLMs are, how they are trained and how they generate text.",
        assign: "Watch the whole talk. The security section at the end returns in Week 7.",
      },
      {
        role: "tutorial",
        kind: "Official docs · OpenAI",
        title: "Text generation guide",
        url: "https://developers.openai.com/api/docs/guides/text",
        desc: "Making your first requests and handling responses. Using another provider? Follow its equivalent quickstart.",
        assign: "Basic requests, instructions and multi-turn conversations.",
      },
      {
        role: "reference",
        kind: "Course · Hugging Face",
        title: "LLM Course, Chapter 1: Transformer models",
        url: "https://huggingface.co/learn/llm-course/chapter1/1",
        desc: "Conceptual reference for what Transformers are and how LLMs fit into NLP.",
      },
      {
        role: "optional",
        kind: "Visual explainer · Jay Alammar",
        title: "The Illustrated Transformer",
        url: "https://jalammar.github.io/illustrated-transformer/",
        desc: "Visual walkthrough of self-attention. It explains the original encoder–decoder Transformer; GPT-style LLMs use only the decoder part.",
      },
      {
        role: "optional",
        kind: "Video · CampusX · Orientation",
        title: "GenAI Roadmap for Beginners",
        url: "https://www.youtube.com/watch?v=pSVk-5WemQ0",
        desc: "A tour of the wider GenAI landscape, useful for orientation.",
        isCampusX: true,
      },
    ],
    papers: [
      {
        number: 1,
        title: "Attention Is All You Need",
        url: "https://arxiv.org/abs/1706.03762",
        notes: "The paper that introduced the Transformer architecture.",
        category: "Foundations",
        venue: "NeurIPS 2017",
        guided: true,
        readingGuide: "Read the abstract and introduction, and study Figure 1 and Figure 2. Skip the maths and training details. Can you say what attention lets each token do?",
      },
      {
        number: 2,
        title: "Language Models are Few-Shot Learners (GPT-3)",
        url: "https://arxiv.org/abs/2005.14165",
        notes: "Shows large models learning tasks from examples in the prompt, without retraining.",
        category: "Foundations",
        venue: "NeurIPS 2020",
      },
    ],
    definitionOfDone:
      "Your chat app runs from a fresh clone using only the README, keeps conversation history, logs tokens and latency per turn, and fails gracefully on API errors. You can explain tokens, context windows and temperature in your own words.",
    dayPlan: [
      { day: "Day 1", task: "Week 0 check, repo and environment setup" },
      { day: "Day 2", task: "Karpathy's intro talk, notes in your own words" },
      { day: "Day 3", task: "First API calls, keys and error handling" },
      { day: "Day 4", task: "Multi-turn chat with system prompt and history" },
      { day: "Day 5", task: "Token and latency logging" },
      { day: "Day 6", task: "Temperature experiments, model comparison notes" },
      { day: "Day 7", task: "README, cleanup, review with a peer" },
    ],
  },
  {
    id: "week2",
    weekNumber: 2,
    stageNumber: 1,
    stageName: "Foundations",
    badge: "Week 02 · Prompt Battle",
    title: "Prompting, Structured Outputs & Evaluation Basics",
    description: "Control the model with clear instructions and schemas, decide when an LLM is even the right tool, and measure prompt changes instead of guessing.",
    deliverable: "Milestone 2: Validated extraction",
    deliverableName: "Validated Extraction Feature",
    mission: "Add a feature that turns messy text (for example club announcements) into validated records, and show with a small test set whether your second prompt beats your first.",
    accentColor: "#3d6bff",
    difficulty: "Beginner",
    estHours: "9–11 hrs",
    techStack: ["Python", "Pydantic v2", "OpenAI / Anthropic SDK", "pytest"],
    topics: [
      "Prompt anatomy: role, context, instructions, constraints, examples, delimiters and output format.",
      "Zero-shot vs few-shot prompting, and when asking for step-by-step reasoning helps.",
      "System vs user instructions, and versioning prompts like code.",
      "Structured outputs with JSON Schema and Pydantic: validation, retries and fallbacks. Schema-valid JSON is not the same as a correct answer.",
      "Choosing the simplest architecture: a plain function, one LLM call, retrieval, a fixed workflow or an agent, and what evidence justifies each step up.",
      "Prompting vs RAG vs fine-tuning: prompts and RAG change what the model sees; fine-tuning mainly adapts behaviour and format and is not a dependable way to keep facts current.",
      "Evaluation basics: a small labelled test set, development vs held-out examples, and checking failures as well as successes.",
    ],
    buildTasks: [
      "Separate model settings, prompts and application logic in your code.",
      "Build the extraction feature: text in, Pydantic-validated record out, with a retry when validation fails.",
      "Write a short decision note: for three features you might add, would a function, one LLM call, RAG, a workflow or an agent fit best, and why?",
      "Build a 20-example test set (15 development, 5 held out). Set one target before you start, e.g. 90% of fields correct, then compare Prompt v1 and v2 on the held-out set.",
    ],
    extensions: [
      "Async batch calls with asyncio to process many inputs at once.",
      "Stream responses token by token in your chat UI.",
      "Self-consistency: sample several answers and take a majority vote, then measure whether it helps.",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Official guide · OpenAI",
        title: "Prompt engineering guide",
        url: "https://developers.openai.com/api/docs/guides/prompt-engineering",
        desc: "Clear instructions, delimiters, examples and output constraints. The ideas apply to any provider.",
      },
      {
        role: "tutorial",
        kind: "Official guide · OpenAI",
        title: "Structured Outputs",
        url: "https://developers.openai.com/api/docs/guides/structured-outputs",
        desc: "Getting schema-conforming JSON back from the model. Structured outputs shape the answer; function calling (Week 5) asks your app to act.",
      },
      {
        role: "reference",
        kind: "Documentation",
        title: "Pydantic: Get started",
        url: "https://pydantic.dev/docs/validation/latest/get-started/",
        desc: "Models, validation errors and JSON Schema generation.",
        assign: "Models, fields and handling validation errors.",
      },
      {
        role: "optional",
        kind: "Video · Corey Schafer",
        title: "AsyncIO in Python: Complete Guide",
        url: "https://www.youtube.com/watch?v=oAkLSJNr5zY",
        desc: "Async/await for running many API calls concurrently. Useful once basic calls work.",
      },
      {
        role: "optional",
        kind: "Video · CampusX",
        title: "Generative AI using LangChain: Course Introduction",
        url: "https://www.youtube.com/watch?v=_3ezSpJw2E8",
        desc: "Overview of where frameworks like LangChain fit. Orientation only.",
        isCampusX: true,
      },
    ],
    papers: [
      {
        number: 3,
        title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models",
        url: "https://arxiv.org/abs/2201.11903",
        notes: "Shows that asking for intermediate reasoning steps improves multi-step problems.",
        category: "Prompting",
        venue: "NeurIPS 2022",
      },
      {
        number: 4,
        title: "Self-Consistency Improves Chain of Thought Reasoning",
        url: "https://arxiv.org/abs/2203.11171",
        notes: "Samples several reasoning paths and takes a majority vote.",
        category: "Prompting",
        venue: "ICLR 2023",
      },
    ],
    definitionOfDone:
      "The extraction feature returns schema-valid records and retries on validation errors. You report v1 vs v2 against the target you set, on the held-out examples, and list the fields that still fail. Twenty examples is a learning exercise, not proof of reliability.",
    dayPlan: [
      { day: "Day 1", task: "Prompt anatomy and zero-shot vs few-shot tests" },
      { day: "Day 2", task: "Pydantic schema for the extraction feature" },
      { day: "Day 3", task: "Structured outputs, validation retries" },
      { day: "Day 4", task: "Architecture decision note" },
      { day: "Day 5", task: "Label 20 examples, split dev / held-out" },
      { day: "Day 6", task: "Prompt v1 vs v2 on the dev set" },
      { day: "Day 7", task: "Held-out results and failure notes" },
    ],
  },
  {
    id: "week3",
    weekNumber: 3,
    stageNumber: 2,
    stageName: "Retrieval & Grounding",
    badge: "Week 03 · Talk to Your Data",
    title: "RAG Fundamentals: Document Q&A with Citations",
    description: "Let the assistant answer from your own documents, cite where each answer came from, and keep the index correct as documents change.",
    deliverable: "Milestone 3: Cited document Q&A",
    deliverableName: "Document Q&A with Citations",
    mission: "Build retrieval yourself in plain Python with one vector store, so you understand every step before reaching for a framework.",
    accentColor: "#3ef07a",
    difficulty: "Intermediate",
    estHours: "10–12 hrs",
    techStack: ["Python", "Qdrant or pgvector", "Sentence-Transformers", "pypdf"],
    topics: [
      "The RAG pipeline: parse → clean → chunk → embed → index → retrieve → put evidence in the prompt → generate a cited answer.",
      "Parsing documents: PDF text extraction, layout problems, and metadata such as title, page and section.",
      "Chunking: fixed-size, recursive and sentence-based splitting; chunk size and overlap trade-offs.",
      "Embeddings and similarity: cosine similarity, normalisation and choosing an embedding model.",
      "Vector stores: HNSW indexes, metadata filters and collections. You need one: Qdrant or pgvector.",
      "Document lifecycle: updates, deletions, duplicate detection, source versions and re-indexing.",
      "Access filtering: in a shared app, users should only retrieve documents they are allowed to read.",
      "Grounded prompts: cite sources, and say the answer isn't in the documents instead of guessing.",
    ],
    buildTasks: [
      "Ingest a small corpus (club docs, handbooks, PDFs) with document, page and chunk-ID metadata.",
      "Implement retrieve → insert evidence into the prompt → generate a cited answer, in plain Python, with one vector store.",
      "Support re-ingesting a changed document (replacing its old chunks) and deleting one; add a visibility field and filter on it.",
      "Test 20 questions: 10 answerable, 5 ambiguous, 5 not in the corpus. Measure time to first token and full-answer latency (p50/p95), stating model, hardware and corpus size.",
    ],
    extensions: [
      "Implement the same retrieval in the other vector store and compare recall and latency.",
      "Try semantic chunking and measure whether it changes answers on your 20 questions.",
      "Rebuild the pipeline with a framework (LangChain or LlamaIndex) and compare what it hides from you.",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Video · James Briggs",
        title: "Intro to Sentence Embeddings with Transformers",
        url: "https://www.youtube.com/watch?v=WS1uVMGhlWQ",
        desc: "What embeddings are and why semantic search differs from keyword matching.",
      },
      {
        role: "tutorial",
        kind: "Docs · Sentence Transformers",
        title: "Retrieve & Re-Rank",
        url: "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html",
        desc: "Embedding-based retrieval with working code. Reranking is next week.",
        assign: "This week: the retrieval (bi-encoder) part.",
      },
      {
        role: "reference",
        kind: "Official docs · pick one",
        title: "Qdrant quickstart",
        url: "https://qdrant.tech/documentation/quickstart/",
        desc: "Collections, inserting points with payloads, and filtered search.",
      },
      {
        role: "reference",
        kind: "Official docs · pick one",
        title: "pgvector",
        url: "https://github.com/pgvector/pgvector",
        desc: "Vector columns, HNSW indexes and similarity queries in Postgres.",
      },
      {
        role: "optional",
        kind: "Video · CampusX",
        title: "Text Splitters in LangChain",
        url: "https://www.youtube.com/watch?v=SEWS9P4ODmc",
        desc: "Character, recursive and token splitting compared. Check the code against your installed LangChain version.",
        isCampusX: true,
      },
      {
        role: "optional",
        kind: "Official tutorial · LangChain · Later",
        title: "RAG with Deep Agents",
        url: "https://docs.langchain.com/oss/python/langchain/rag",
        desc: "Uses subagents and extra abstractions. Read it after you have built the basic pipeline yourself.",
      },
    ],
    papers: [
      {
        number: 5,
        title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
        url: "https://arxiv.org/abs/2005.11401",
        notes: "The paper that named RAG: combining a model with a searchable document index.",
        category: "RAG",
        venue: "NeurIPS 2020",
        guided: true,
        readingGuide: "Read the abstract, introduction and Figure 1. Skip the training details. What problem does retrieval solve that a bigger model doesn't?",
      },
      {
        number: 6,
        title: "Dense Passage Retrieval for Open-Domain Question Answering (DPR)",
        url: "https://aclanthology.org/2020.emnlp-main.550/",
        notes: "Shows dual-encoder dense retrieval beating BM25 on several QA benchmarks.",
        category: "Retrieval",
        venue: "EMNLP 2020",
      },
    ],
    definitionOfDone:
      "Answers cite document and page, the app declines questions the corpus can't answer, changed or deleted documents are reflected after re-indexing, and users can't retrieve documents above their access level. Latency is measured and reported with the setup stated.",
    dayPlan: [
      { day: "Day 1", task: "RAG pipeline overview and RAG paper guide" },
      { day: "Day 2", task: "Parsing and chunking experiments" },
      { day: "Day 3", task: "Embeddings and vector store setup" },
      { day: "Day 4", task: "Retrieve → prompt → cited answer" },
      { day: "Day 5", task: "Updates, deletions and access filtering" },
      { day: "Day 6", task: "20-question test, refusals, latency" },
      { day: "Day 7", task: "Fix failures, write up results" },
    ],
  },
  {
    id: "week4",
    weekNumber: 4,
    stageNumber: 2,
    stageName: "Retrieval & Grounding",
    badge: "Week 04 · Measure Everything",
    title: "Retrieval Evaluation, Hybrid Search & Reranking",
    description: "Build a fixed benchmark, then test whether keyword search, hybrid search and reranking actually improve your retrieval.",
    deliverable: "Milestone 4: Measured RAG",
    deliverableName: "Measured RAG Improvements",
    mission: "Measure improvements and regressions on a fixed benchmark, and choose a retrieval pipeline from evidence rather than reputation.",
    accentColor: "#ffe53d",
    difficulty: "Intermediate",
    estHours: "10–12 hrs",
    techStack: ["Python", "rank-bm25", "Cross-encoder reranker", "Ragas"],
    topics: [
      "Why retrieval fails: vocabulary mismatch, bad chunks, missing documents and distracting passages.",
      "Retrieval metrics (Recall@K, Precision@K, MRR) and answer metrics (faithfulness, relevance).",
      "BM25 keyword search, and why it catches exact terms that embeddings miss.",
      "Hybrid search: combining BM25 and dense results with Reciprocal Rank Fusion (RRF).",
      "Two-stage retrieval: fast bi-encoder retrieval, then cross-encoder reranking, and its latency cost.",
      "Fixed benchmarks: development vs held-out queries, and reporting regressions as well as improvements.",
      "LLM-as-judge: useful but fallible. Check judge scores against your own labels on a sample.",
    ],
    buildTasks: [
      "Label 30 queries with their relevant chunks: 20 for development, 10 held out.",
      "Compare four pipelines: dense only, BM25 only, hybrid (RRF), and hybrid + reranker.",
      "Score faithfulness with Ragas or your own judge, then hand-check 10 answers and note where you disagree with it.",
      "Report Recall@5, faithfulness, p50/p95 latency and cost per query on the held-out set, including queries that got worse.",
    ],
    extensions: [
      "Advanced retrieval: HyDE, multi-query expansion, parent–child chunking, Corrective RAG and Self-RAG. Keep only what improves your benchmark.",
      "Learn how vector search should be benchmarked at scale (Qdrant's methodology).",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Video · Dave Ebbelaar",
        title: "The Complete Guide to Hybrid Search in RAG",
        url: "https://www.youtube.com/watch?v=XvKiTfd6Xvo",
        desc: "BM25, embeddings and a reranker, and how they work together.",
      },
      {
        role: "tutorial",
        kind: "Docs · Sentence Transformers",
        title: "Retrieve & Re-Rank",
        url: "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html",
        desc: "Bi-encoder retrieval vs cross-encoder reranking, with code.",
        assign: "This week: the re-ranking (cross-encoder) part.",
      },
      {
        role: "reference",
        kind: "Framework docs",
        title: "Ragas documentation",
        url: "https://docs.ragas.io/en/stable/",
        desc: "Faithfulness, answer relevancy, context precision and recall. Start with the getting-started tutorial before the full docs.",
      },
      {
        role: "optional",
        kind: "Video · Sunny Savita",
        title: "Advanced RAG Course: Retrieval & Reranking Techniques",
        url: "https://www.youtube.com/watch?v=_kpxLkH5vY0",
        desc: "A long tour of advanced techniques for the extension track.",
      },
      {
        role: "optional",
        kind: "Methodology · Qdrant",
        title: "How vector search should be benchmarked",
        url: "https://qdrant.tech/benchmarks/benchmarks-intro/",
        desc: "Throughput, latency percentiles and filtering at scale. Advanced reading.",
      },
    ],
    papers: [
      {
        number: 7,
        title: "Precise Zero-Shot Dense Retrieval without Relevance Labels (HyDE)",
        url: "https://aclanthology.org/2023.acl-long.99/",
        notes: "Generates a hypothetical answer and searches with its embedding. For the advanced RAG extension.",
        category: "Retrieval",
        venue: "ACL 2023",
      },
      {
        number: 8,
        title: "RocketQA: An Optimized Training Approach to Dense Passage Retrieval",
        url: "https://aclanthology.org/2021.naacl-main.466/",
        notes: "Uses cross-encoder reranking to improve dense retriever training.",
        category: "Retrieval",
        venue: "NAACL 2021",
      },
    ],
    definitionOfDone:
      "A reproducible report on your fixed benchmark shows which pipeline you chose and why, listing improvements and regressions. Hybrid search and reranking don't help every dataset: if they didn't help yours, say so.",
    dayPlan: [
      { day: "Day 1", task: "Label 30 queries, split dev / held-out" },
      { day: "Day 2", task: "BM25 search and RRF fusion" },
      { day: "Day 3", task: "Cross-encoder reranking" },
      { day: "Day 4", task: "Ragas or judge setup" },
      { day: "Day 5", task: "Run all four pipelines" },
      { day: "Day 6", task: "Hand-check the judge, latency and cost" },
      { day: "Day 7", task: "Write the benchmark report" },
    ],
  },
  {
    id: "week5",
    weekNumber: 5,
    stageNumber: 3,
    stageName: "Tools & a Single Agent",
    badge: "Week 05 · Tool Time",
    title: "Tool Calling, Validation & Permissions",
    description: "Let the assistant call tools: fetch fresh data, compute exactly and take actions, with validated arguments and clear permissions.",
    deliverable: "Milestone 5: Two reliable tools",
    deliverableName: "Two Reliable Tools",
    mission: "Add two tools the model can call directly, validate every argument, and make sure nothing changes data without a human saying yes.",
    accentColor: "#ff9a2e",
    difficulty: "Intermediate",
    estHours: "9–11 hrs",
    techStack: ["Python", "OpenAI / Anthropic tool calling", "Pydantic v2", "HTTPX"],
    topics: [
      "When a tool beats a prompt: fresh data, exact computation, or taking an action.",
      "Tool schemas: names, descriptions, typed parameters, required fields and constraints.",
      "The tool loop: model proposes a call → app validates and checks permissions → app runs the tool → result goes back to the model → final answer.",
      "Structured outputs vs function calling: shaping the answer vs asking your app to do something.",
      "Reliability: timeouts, retries, idempotency, error messages the model can act on, and an iteration limit.",
      "Permissions: allowlists, least privilege, keeping secrets out of prompts, and human approval for anything that writes or deletes.",
      "Tool output is untrusted input: it can contain prompt-injection text.",
    ],
    buildTasks: [
      "Add two tools, e.g. (1) search your Week 3 knowledge base, (2) a read-only lookup of the events calendar or a public API.",
      "Validate every tool argument with Pydantic and return clear errors to the model.",
      "Add a confirmation step before any tool that writes or changes data, and an iteration limit on the loop.",
      "Write 10 tool tests, including invalid arguments, a timeout, and a tool result containing injected instructions.",
    ],
    extensions: [
      "MCP: expose your tools as an MCP server over stdio, then Streamable HTTP (legacy HTTP+SSE only for older clients), and compare with direct function calling.",
      "Work through Unit 1 of the Hugging Face Agents Course.",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Article · Anthropic",
        title: "Building Effective Agents",
        url: "https://www.anthropic.com/research/building-effective-agents",
        desc: "Workflows vs agents, tool design, and when added complexity is justified. Read before building tools and agents; its tooling mentions may be dated.",
      },
      {
        role: "tutorial",
        kind: "Official guide · OpenAI",
        title: "Function calling",
        url: "https://developers.openai.com/api/docs/guides/function-calling",
        desc: "Declaring tools, handling tool calls and returning results to the model.",
      },
      {
        role: "reference",
        kind: "Framework docs · LangChain",
        title: "Tools",
        url: "https://docs.langchain.com/oss/python/langchain/tools",
        desc: "How LangChain defines tools; useful before LangGraph next week.",
      },
      {
        role: "optional",
        kind: "Course · Hugging Face",
        title: "AI Agents Course",
        url: "https://huggingface.co/learn/agents-course/unit0/introduction",
        desc: "Structured lessons with exercises. You don't need every framework section.",
        assign: "Unit 1: agent fundamentals.",
      },
      {
        role: "optional",
        kind: "Official docs · MCP",
        title: "What is the Model Context Protocol?",
        url: "https://modelcontextprotocol.io/docs/getting-started/intro",
        desc: "Hosts, clients and servers; tools, resources and prompts. For the MCP extension.",
      },
    ],
    papers: [
      {
        number: 9,
        title: "Toolformer: Language Models Can Teach Themselves to Use Tools",
        url: "https://arxiv.org/abs/2302.04761",
        notes: "A model learns when and how to call APIs within its own text.",
        category: "Tools & Agents",
        venue: "NeurIPS 2023",
      },
    ],
    definitionOfDone:
      "Both tools work end to end with validated arguments, invalid input returns a useful error instead of a crash, the loop stops at its iteration limit, nothing writes data without confirmation, and your 10 tool tests pass.",
    dayPlan: [
      { day: "Day 1", task: "Building Effective Agents, tool-loop design" },
      { day: "Day 2", task: "Tool schemas and the first tool" },
      { day: "Day 3", task: "Second tool and argument validation" },
      { day: "Day 4", task: "Timeouts, retries and iteration limit" },
      { day: "Day 5", task: "Permissions and confirmation step" },
      { day: "Day 6", task: "Ten tool tests, including injection" },
      { day: "Day 7", task: "Fix failures, document the tools" },
    ],
  },
  {
    id: "week6",
    weekNumber: 6,
    stageNumber: 3,
    stageName: "Tools & a Single Agent",
    badge: "Week 06 · Agent Arena",
    title: "A Stateful Single Agent with LangGraph",
    description: "Turn the assistant into a bounded agent that plans, acts and observes, remembers conversations safely, and can be traced.",
    deliverable: "Milestone 6: Stateful agent",
    deliverableName: "Stateful Single Agent",
    mission: "Combine your retrieval and tools into one LangGraph agent with a step budget, persistence, approval gates and per-user memory isolation.",
    accentColor: "#ff4d6a",
    difficulty: "Advanced",
    estHours: "10–12 hrs",
    techStack: ["Python", "LangGraph", "SQLite / Postgres checkpointer", "LangSmith"],
    topics: [
      "Workflow vs agent: fixed steps vs the model choosing the next step. Use an agent only where that flexibility pays off.",
      "LangGraph basics: StateGraph, nodes, edges, conditional edges, typed state and reducers.",
      "The ReAct loop: reason → act → observe, with explicit stop conditions and a step budget.",
      "State and memory: thread state, checkpointers and persistent user memory, and how they differ from retrieved knowledge.",
      "Memory isolation: one user's memory and threads must never appear in another user's session.",
      "Human-in-the-loop: interrupting before sensitive actions and resuming afterwards.",
      "Tracing with LangSmith: node inputs and outputs, tokens, latency and errors.",
    ],
    buildTasks: [
      "Rebuild the assistant as a LangGraph agent using your Week 3 retrieval and Week 5 tools.",
      "Add checkpoint persistence so conversations survive a restart, with memory keyed by user and thread.",
      "Add a step limit, timeouts and an interrupt before any write action.",
      "Test memory isolation: two users, two threads, and confirm neither can see the other's data.",
      "Trace 15 realistic requests and note the slowest and most expensive steps.",
    ],
    extensions: [
      "Code execution tool: only inside a sandbox with no network, a restricted filesystem and CPU, memory and time limits.",
      "Long-term memory: store and retrieve user preferences across threads, with the same isolation tests.",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Video · CampusX",
        title: "LangGraph Core Concepts",
        url: "https://www.youtube.com/watch?v=D5KhiCDM9XQ",
        desc: "StateGraph, nodes, edges, reducers and conditional routing. Check the code against your installed LangGraph version.",
        isCampusX: true,
      },
      {
        role: "tutorial",
        kind: "Course · Hugging Face",
        title: "Agents Course: Introduction to LangGraph",
        url: "https://huggingface.co/learn/agents-course/unit2/langgraph/introduction",
        desc: "A guided LangGraph unit with exercises.",
      },
      {
        role: "reference",
        kind: "Official docs · LangGraph",
        title: "LangGraph overview",
        url: "https://docs.langchain.com/oss/python/langgraph/overview",
        desc: "Graphs, state and the core API.",
      },
      {
        role: "reference",
        kind: "Official docs · LangGraph",
        title: "Persistence",
        url: "https://docs.langchain.com/oss/python/langgraph/persistence",
        desc: "Checkpointers, threads and memory.",
      },
      {
        role: "reference",
        kind: "Official docs · LangSmith",
        title: "LangSmith Observability",
        url: "https://docs.langchain.com/langsmith/observability",
        desc: "Setting up tracing and reading runs.",
      },
    ],
    papers: [
      {
        number: 10,
        title: "ReAct: Synergizing Reasoning and Acting in Language Models",
        url: "https://arxiv.org/abs/2210.03629",
        notes: "The Thought → Action → Observation loop behind most modern agents.",
        category: "Tools & Agents",
        venue: "ICLR 2023",
        guided: true,
        readingGuide: "Read the abstract, introduction and Figure 1, then skim one example trajectory. Compare it with your own agent's traces.",
      },
      {
        number: 11,
        title: "Generative Agents: Interactive Simulacra of Human Behavior",
        url: "https://arxiv.org/abs/2304.03442",
        notes: "Memory streams, reflection and retrieval for long-running agents.",
        category: "Tools & Agents",
        venue: "UIST 2023",
      },
    ],
    definitionOfDone:
      "The agent answers multi-step questions using retrieval and tools, resumes conversations after a restart, stops at its step limit, pauses for approval before writes, keeps each user's memory separate, and every run is traceable.",
    dayPlan: [
      { day: "Day 1", task: "Workflow vs agent, ReAct paper guide" },
      { day: "Day 2", task: "StateGraph, typed state and nodes" },
      { day: "Day 3", task: "Tool loop with conditional edges" },
      { day: "Day 4", task: "Checkpointer and per-user memory" },
      { day: "Day 5", task: "Step limit, interrupts, isolation test" },
      { day: "Day 6", task: "LangSmith tracing of 15 requests" },
      { day: "Day 7", task: "Fix slow or failing steps" },
    ],
  },
  {
    id: "week7",
    weekNumber: 7,
    stageNumber: 4,
    stageName: "Reliability & Shipping",
    badge: "Week 07 · Break It First",
    title: "Context Engineering, Failure Recovery & Security",
    description: "Decide what goes into the context window, recover from failures gracefully, and attack your own app before anyone else does.",
    deliverable: "Milestone 7: Hardened assistant",
    deliverableName: "Hardened Assistant",
    mission: "Make the agent dependable: keep context within budget, degrade gracefully when things break, and document what your security tests found.",
    accentColor: "#f224c8",
    difficulty: "Advanced",
    estHours: "9–11 hrs",
    techStack: ["Python", "LangGraph", "tiktoken", "pytest"],
    topics: [
      "Context engineering: choosing which instructions, retrieved passages, history and tool results go into the context window, and in what order.",
      "Managing a full context: truncation, summarising older turns and dropping stale tool results.",
      "Conflicting evidence: when sources disagree, show and cite both instead of choosing silently.",
      "Conversation history vs persistent memory vs retrieved knowledge: what each is for.",
      "Failure recovery: retries with backoff, fallback models, partial answers and clear error messages.",
      "OWASP Top 10 for LLM apps: direct and indirect prompt injection, excessive agency, sensitive data disclosure.",
      "Defence in depth: permissions, approvals and isolation matter more than filtering text; sanitising inputs alone can't guarantee safety.",
    ],
    buildTasks: [
      "Add a context builder that enforces a token budget and summarises older turns.",
      "Add retries, a fallback model and graceful error messages.",
      "Write 15 security tests: direct injection, injection inside a document, injection in a tool result, reading another user's data, and triggering a write without approval.",
      "Fix what fails, and record anything you couldn't fix as a known limitation.",
    ],
    extensions: [
      "Multi-agent systems: build a supervisor with two specialist workers, then compare it with your single agent on quality, latency and cost.",
      "Try a second agent framework such as CrewAI and compare its mental model with LangGraph.",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Article · Anthropic",
        title: "Effective context engineering for AI agents",
        url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
        desc: "Treating the context window as a limited budget, and strategies for filling it well.",
      },
      {
        role: "reference",
        kind: "Security guide · OWASP",
        title: "OWASP Top 10 for LLM Applications",
        url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
        desc: "The main risk categories. Turn each relevant one into a test case for your app.",
      },
      {
        role: "optional",
        kind: "Video · Andrew Ng",
        title: "What's next for AI agentic workflows",
        url: "https://www.youtube.com/watch?v=sal78ACtGTc",
        desc: "Reflection, tool use, planning and multi-agent collaboration as design patterns.",
      },
      {
        role: "optional",
        kind: "Official docs · LangChain",
        title: "Multi-agent",
        url: "https://docs.langchain.com/oss/python/langchain/multi-agent",
        desc: "Multi-agent patterns, for the extension track.",
      },
      {
        role: "optional",
        kind: "Video · aiwithbrandon",
        title: "CrewAI crash course",
        url: "https://www.youtube.com/watch?v=sPzc6hMg7So",
        desc: "An alternative framework's take on agents, crews and tasks.",
      },
    ],
    papers: [
      {
        number: 12,
        title: "Lost in the Middle: How Language Models Use Long Contexts",
        url: "https://aclanthology.org/2024.tacl-1.9/",
        notes: "Models use information at the start and end of long contexts better than in the middle.",
        category: "Context & Security",
        venue: "TACL 2024",
        guided: true,
        readingGuide: "Read the abstract and look at Figure 1 and the conclusion. What does it suggest about where to put retrieved evidence?",
      },
      {
        number: 13,
        title: "The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions",
        url: "https://arxiv.org/abs/2404.13208",
        notes: "Training models to trust system instructions over untrusted content.",
        category: "Context & Security",
        venue: "arXiv 2024",
      },
      {
        number: 14,
        title: "AgentDojo: Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses",
        url: "https://arxiv.org/abs/2406.13352",
        notes: "A testbed of prompt-injection attacks and defences for tool-using agents.",
        category: "Context & Security",
        venue: "NeurIPS 2024",
      },
      {
        number: 15,
        title: "AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation",
        url: "https://www.microsoft.com/en-us/research/publication/autogen-enabling-next-gen-llm-applications-via-multi-agent-conversation/",
        notes: "Multi-agent conversation framework. For the multi-agent extension.",
        category: "Multi-Agent",
        venue: "Microsoft Research 2023",
      },
      {
        number: 16,
        title: "Mixture-of-Agents Enhances Large Language Model Capabilities",
        url: "https://arxiv.org/abs/2406.04692",
        notes: "Layers of models propose and aggregate answers. For the multi-agent extension.",
        category: "Multi-Agent",
        venue: "arXiv 2024",
      },
    ],
    definitionOfDone:
      "Long conversations stay within the token budget without losing key facts, API failures degrade gracefully, and your 15 security tests are documented with pass/fail results, fixes and known limitations.",
    dayPlan: [
      { day: "Day 1", task: "Context engineering article, Lost in the Middle" },
      { day: "Day 2", task: "Context builder with token budget" },
      { day: "Day 3", task: "Summarising history, conflicting sources" },
      { day: "Day 4", task: "Retries, fallback model, error messages" },
      { day: "Day 5", task: "OWASP reading, write security tests" },
      { day: "Day 6", task: "Run attacks, fix failures" },
      { day: "Day 7", task: "Document results and limitations" },
    ],
  },
  {
    id: "week8",
    weekNumber: 8,
    stageNumber: 4,
    stageName: "Reliability & Shipping",
    badge: "Week 08 · Ship Day",
    title: "Evaluation, Deployment & Capstone Demo",
    description: "Turn your test sets into a regression suite, deploy the assistant, and present a prototype whose strengths and limits are both documented.",
    deliverable: "Milestone 8: Deployed capstone",
    deliverableName: "Deployed, Evaluated Prototype",
    mission: "Ship a deployed, evaluated prototype: anyone can run it from the README, the evaluation results are published, and the known failure modes are stated honestly.",
    accentColor: "#9a6bff",
    difficulty: "Capstone",
    estHours: "10–12 hrs",
    techStack: ["FastAPI", "Docker", "pytest", "LangSmith / Ragas"],
    topics: [
      "Regression evaluation: one fixed test set, re-run after every prompt, model or code change.",
      "Agent metrics: task success, correct tool choice, steps per task and cost per task.",
      "Validating LLM judges against human labels before trusting them. A critic agent doesn't establish factual accuracy on its own.",
      "Serving with FastAPI: endpoints, request validation, health checks, authentication and rate limits.",
      "Docker: building an image, passing secrets through the environment, running on a fresh machine.",
      "Cost and latency controls: caching, timeouts and smaller models where quality allows.",
      "Honest documentation: architecture, threat model, evaluation results and known failure modes.",
    ],
    buildTasks: [
      "Combine earlier test sets into one regression suite of 40–50 cases, including unanswerable and adversarial ones, runnable with one command.",
      "Hand-label 15 judged answers and report how often the judge agrees with you.",
      "Serve the assistant with FastAPI behind authentication and rate limits, packaged in Docker with a health endpoint.",
      "Deploy it and write the README: architecture diagram, run steps, evaluation results and known limitations.",
      "Give a 5-minute demo that includes one failure case and how the system handles it.",
    ],
    extensions: [
      "Run the regression suite automatically in CI on every pull request.",
      "Fine-tune a small model and compare it with prompting + RAG on your task.",
      "Explore image and audio generation to see the wider GenAI field.",
    ],
    resources: [
      {
        role: "lesson",
        kind: "Official docs · LangSmith",
        title: "LangSmith Evaluation",
        url: "https://docs.langchain.com/langsmith/evaluation",
        desc: "Datasets, evaluators and comparing runs across prompt and model changes.",
      },
      {
        role: "tutorial",
        kind: "Official docs · FastAPI",
        title: "FastAPI in Containers: Docker",
        url: "https://fastapi.tiangolo.com/deployment/docker/",
        desc: "Packaging a FastAPI app in a Docker image.",
      },
      {
        role: "optional",
        kind: "Course · Hugging Face",
        title: "LLM Course: Supervised Fine-Tuning",
        url: "https://huggingface.co/learn/llm-course/chapter11/1",
        desc: "For the fine-tuning extension.",
      },
      {
        role: "optional",
        kind: "Course · Hugging Face",
        title: "Diffusion Models Course",
        url: "https://huggingface.co/learn/diffusion-course/unit0/1",
        desc: "An entry point to image generation, beyond LLMs.",
      },
    ],
    papers: [
      {
        number: 17,
        title: "RAGAS: Automated Evaluation of Retrieval Augmented Generation",
        url: "https://arxiv.org/abs/2309.15217",
        notes: "Defines automated faithfulness, answer relevance and context metrics.",
        category: "Evaluation",
        venue: "EACL 2024",
        guided: true,
        readingGuide: "Read the abstract and the metric definitions. Then compare one metric's scores with your own hand labels. Where do they disagree?",
      },
      {
        number: 18,
        title: "AgentBench: Evaluating LLMs as Agents",
        url: "https://arxiv.org/abs/2308.03688",
        notes: "A benchmark of LLMs acting as agents across multi-turn environments.",
        category: "Evaluation",
        venue: "ICLR 2024",
      },
    ],
    definitionOfDone:
      "Someone else can run your container from the README with one command. The regression suite runs and its results are in the README, the judge is checked against human labels, and the demo shows a deployed, evaluated prototype with its known limitations stated.",
    dayPlan: [
      { day: "Day 1", task: "Merge test sets into a regression suite" },
      { day: "Day 2", task: "Run evaluation, hand-check the judge" },
      { day: "Day 3", task: "FastAPI endpoints, auth and rate limits" },
      { day: "Day 4", task: "Docker image and health checks" },
      { day: "Day 5", task: "Deploy and smoke-test" },
      { day: "Day 6", task: "README, diagram and limitations" },
      { day: "Day 7", task: "Capstone demo" },
    ],
  },
];
