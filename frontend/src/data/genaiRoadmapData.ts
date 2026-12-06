/**
 * GenAI + Agentic AI roadmap: the 44-day "Full Depth" curriculum from LearnPath A2Z
 * (https://roadmap-one-gules.vercel.app), credited on the page.
 *
 * Generated from the LearnPath PDF export. Changes from the original:
 * - Lines clipped in the PDF were completed or trimmed (days 11, 18, 20–22, 24, 26, 29, 30, 32, 39, 44).
 * - Redirected doc links point at their new addresses; Day 1's Karpathy video link was added.
 * - Removed videos (days 3, 24, 29, 34) link to a YouTube search for the same title.
 *
 * Each block is one checkbox ("task"). Progress keys are `lp-d<day>-b<index>`: keep block order stable.
 */

export type LpBlockKind = "video" | "docs" | "handson";

export interface LpBlock {
  kind: LpBlockKind;
  /** Chip label, e.g. "Video 2" or "Hands-on (~1h)". */
  label: string;
  /** Video/docs description. */
  text?: string;
  /** Hands-on steps. */
  items?: string[];
  url?: string;
  /** Shown next to the link when it isn't the original resource. */
  linkNote?: string;
}

export interface LpDay {
  day: number;
  title: string;
  isNew?: boolean;
  blocks: LpBlock[];
  tags: string[];
}

export interface LpPhase {
  number: number;
  title: string;
  /** e.g. "Days 5–8"; empty for Phase 0. */
  span: string;
  days: LpDay[];
}

export const GENAI_ROADMAP_META = {
  title: "GenAI + Agentic AI",
  track: "GenAI — Full Depth",
  source: { name: "LearnPath A2Z", url: "https://roadmap-one-gules.vercel.app/" },
  intro:
    "Complete these labs for the full learning scope: one day at a time, video first, then the hands-on build. Every day adds to the same project, so keep your repo from Day 1.",
};

export const GENAI_PHASES: LpPhase[] = [
  {
    number: 0,
    title: "Foundations",
    span: "",
    days: [
      {
        day: 1,
        title: "LLM Fundamentals",
        blocks: [
          { kind: "video", label: "Video 1", text: "Andrej Karpathy — Deep Dive into LLMs like ChatGPT (3h31m, 1.5x speed — absorb, don't code along)", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI" },
          { kind: "video", label: "Video 2", text: "Prompt Engineering Full Course | From Beginner to Pro", url: "https://www.youtube.com/watch?v=YhRfgYH_AoU" },
          { kind: "handson", label: "Hands-on", items: [
              "Write 5 few-shot prompts (2–3 examples each) and 5 chain-of-thought prompts — note the accuracy difference on the same task",
              "Wrap one prompt in XML tags (<task>, <examples>, <constraints>, <output_format>) — compare output structure",
              "Write notes/llm_mental_model.md: what is a token? temperature? context window? base vs instruction-tuned model?",
              "Save as prompts/day1_experiments.py",
            ] },
        ],
        tags: ["Tokens", "Temperature", "Context Window", "Base vs Instruction-tuned"],
      },
      {
        day: 2,
        title: "Python for Agents",
        blocks: [
          { kind: "video", label: "Video 1", text: "Corey Schafer — Python AsyncIO, Complete Guide", url: "https://www.youtube.com/watch?v=oAkLSJNr5zY" },
          { kind: "video", label: "Video 2", text: "NeuralNine — Pydantic Tutorial: Solving Python's Biggest Problem", url: "https://www.youtube.com/watch?v=XIdQ6gO3Anc" },
          { kind: "handson", label: "Hands-on", items: [
              "Write an async function calling an LLM API; wrap in asyncio.gather() to fire 3 calls concurrently — time vs sequential",
              "Define a Pydantic BaseModel for an LLM response (answer, confidence, sources); validate output and handle ValidationError",
              "Write a type-annotated retry_with_backoff(fn, max_retries=3) decorator using asyncio + exponential backoff — you'll reuse this throughout the project",
              "Save as utils/llm_async.py, utils/response_schema.py, utils/retry.py",
            ] },
        ],
        tags: ["AsyncIO", "Pydantic", "Retry with Backoff"],
      },
    ],
  },
  {
    number: 1,
    title: "LLM API Fundamentals",
    span: "Day 3",
    days: [
      {
        day: 3,
        title: "LLM APIs: Responses API, Chat Completions, Streaming, Tool Calling",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "freeCodeCamp — OpenAI API Crash Course — watch only the core sections on chat completions, parameters, and streaming (~1h); skim Anthropic docs: Messages API (~10m). The video predates the Responses API — treat it as teaching request/response mechanics, then apply the same ideas to the newer endpoint below", url: "https://www.youtube.com/results?search_query=freeCodeCamp+%E2%80%94+OpenAI+API+Crash+Course", linkNote: "Original video was removed; this searches YouTube for it" },
          { kind: "docs", label: "Docs (primary)", text: "OpenAI — Migrate to the Responses API. As of 2026 this is OpenAI's recommended endpoint for agentic workflows (better cache utilization, built-in tools, stateful multi-turn) — Chat Completions remains supported but is now the secondary/legacy-compatible path", url: "https://developers.openai.com/api/docs/guides/migrate-to-responses" },
          { kind: "docs", label: "Docs", text: "Anthropic docs: Messages API", url: "https://platform.claude.com/docs/en/api/messages" },
          { kind: "handson", label: "Hands-on (~1.75h — content-dense day)", items: [
              "OpenAI Responses API (primary): call client.responses.create(model=..., input=...); inspect output_text vs the raw polymorphic output array; note this is what you should default to for any new agentic code from here on",
              "OpenAI Chat Completions (secondary): call client.chat.completions.create() once, side by side — note the messages/choices shape so you can still read it when a library (e.g. LangChain) defaults to it internally",
              "Anthropic SDK: call client.messages.create(); note structural differences from both OpenAI shapes",
              "Streaming: implement streaming for the Responses API and Anthropic — print tokens as they arrive, measure timeto-first-token",
              "Structured output: use the Responses API's structured output support and .with_structured_output() (LangChain) to guarantee JSON",
              "Token counting: use tiktoken to implement count_tokens(messages, model) -> int for cost estimation",
              "Reliability engineering (this is the part most tutorials skip): add a request timeout to every call; implement retry_with_backoff for RateLimitError/APIConnectionError/APIStatusError; generate and log a request ID per call; log token count + estimated cost per call; implement a simple model_fallback(primary, backup) that retries on a cheaper/different model if the primary fails twice",
              "Prompt caching (optional today): mark a large system prompt with cache_control ephemeral and verify cache hits reduce cost — if short on time, defer this specific item to Day 21",
              "Save as utils/llm_clients.py with call_responses(), call_chat_completions(), call_anthropic(), stream_response(), count_tokens(), retry_with_backoff(), model_fallback()",
            ] },
        ],
        tags: ["OpenAI Responses API", "OpenAI Chat Completions", "Anthropic SDK", "Streaming", "Reliability Engineering"],
      },
    ],
  },
  {
    number: 2,
    title: "Advanced Prompt Engineering",
    span: "Day 4",
    days: [
      {
        day: 4,
        title: "Prompting and Reasoning Strategies",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "CoT Vs Self Consistency Vs Tree Of Thought Prompting Explained | Key Reasoning Differences (~20m) — watch for concepts across all techniques; you will only implement a subset below", url: "https://www.youtube.com/watch?v=yNxcdiDSlu0" },
          { kind: "handson", label: "Hands-on (right-sized — 3 implementations, not 7)", items: [
              "Learn conceptually only (no implementation today): zero-shot vs few-shot, Self-Consistency, Tree of Thought — you should be able to explain each in an interview, but implementing all of these plus the three below in one sitting isn't realistic in 2–3 hours",
              "Implement 1 — Structured output: force every response through a Pydantic schema; test with 3 different query types and confirm it never breaks",
              "Implement 2 — ReAct / tool loop: Thought Action Observation Thought wrapping a real tool call; test with 3 queries",
              "Implement 3 — one verification/reflection loop: feed back a wrong answer + \"What went wrong? Try again\"; show the second attempt improves",
              "Run a small comparison experiment: same question through (a) plain prompt, (b) prompt+structured output, (c) prompt+tool, (d) prompt+verifier — record accuracy, latency, and token cost for each in a table. This table is more useful evidence of understanding than seven separate untested implementations",
              "System prompt design: write a production-grade system prompt with role, constraints, output format, and negative examples",
              "Prompt versioning: build a prompts/ directory with system_v1.txt, system_v2.txt and a PromptRegistry class to load by version",
              "Write notes/advanced_prompting.md: ToT vs CoT vs Self-Consistency (conceptual understanding from the video) plus your actual accuracy/cost/latency table for the 3 implemented techniques",
              "Save as prompts/techniques.py, prompts/registry.py, and prompts/strategy_comparison.csv",
            ] },
        ],
        tags: ["Structured Output", "ReAct (Implemented)", "Reflection Loop (Implemented)", "CoT/Self-Consistency/ToT (Conceptual)"],
      },
    ],
  },
  {
    number: 3,
    title: "LangChain",
    span: "Days 5–8",
    days: [
      {
        day: 5,
        title: "LangChain Part 1: Models, Prompts, Structured Output",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LC Videos 1–5 (intro, models, prompts, structured output, output parsers)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
          { kind: "handson", label: "Hands-on", items: [
              "Set up environment; install langchain, langchain-openai, langchain-anthropic, python-dotenv",
              "Call a ChatOpenAI model and inspect the raw AIMessage",
              "Build a ChatPromptTemplate with a system role and {user_question} variable; invoke with 3 different questions",
              "Define a Pydantic ResearchResult(summary, key_points); use .with_structured_output() to fill it",
              "Save as langchain_basics/models_prompts.py",
            ] },
        ],
        tags: ["ChatOpenAI", "ChatPromptTemplate", "with_structured_output()"],
      },
      {
        day: 6,
        title: "LangChain Part 2: Chains, LCEL, and Runnables",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LC Videos 6–10 (output parsers, LCEL chains, RunnableParallel, RunnableLambda, RunnablePassthrough)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
          { kind: "handson", label: "Hands-on", items: [
              "Build a 3-step LCEL chain: prompt | model | StrOutputParser() — invoke and inspect",
              "Extend to a parallel chain: one branch summarises, another extracts keywords — use RunnableParallel",
              "Add a RunnableLambda that logs intermediate state before the next step",
              "Test all chains on the same input; compare outputs",
              "Save as langchain_basics/chains.py",
            ] },
        ],
        tags: ["LCEL", "RunnableParallel", "RunnableLambda"],
      },
      {
        day: 7,
        title: "LangChain Part 3: Document Loading, Chunking, Retrievers",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LC Videos 11–15 (document loaders, text splitters, vector stores, retrievers)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
          { kind: "handson", label: "Hands-on", items: [
              "Load a PDF with PyPDFLoader; split with RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50) — print first 5 chunks",
              "Embed with OpenAIEmbeddings; store in ChromaDB; run .similarity_search(\"your question\", k=3)",
              "Wrap as a retriever and test .invoke() — this becomes your Day 19 RAG node",
              "Save as rag/document_pipeline.py",
            ] },
        ],
        tags: ["PyPDFLoader", "RecursiveCharacterTextSplitter", "ChromaDB"],
      },
      {
        day: 8,
        title: "LangChain Part 4: Tool Calling + LlamaIndex First Look",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LC Videos 16–18 (tool calling with @tool, bind_tools(), end-to-end agent)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
          { kind: "docs", label: "Docs", text: "LlamaIndex — Getting Started in 5 minutes (docs, not video — read and run)", url: "https://developers.llamaindex.ai/python/framework/getting_started/starter_example/" },
          { kind: "handson", label: "Hands-on", items: [
              "Raw ReAct loop (no framework, do this first): implement a minimal ReAct agent using only the raw OpenAI/Anthropic SDK and a plain Python dict for state — manual Thought/Action/Observation loop, manual tool dispatch via if/elif, manual conversation history append. Get it working on 2 queries before touching LangChain. This is what AgentExecutor abstracts away — build it once by hand so you know exactly what's happening underneath",
              "LangChain tools: define search_documents(query) -> str and get_current_date() -> str using @tool; bind to LLM; build an AgentExecutor; test the same 3 queries and compare code volume/control to your raw version",
              "LlamaIndex first look: install llama-index; load the same PDF via SimpleDirectoryReader; build a VectorStoreIndex; run a QueryEngine — compare answer quality to your LangChain retriever",
              "Write notes/langchain_vs_llamaindex.md: what does LlamaIndex abstract that LangChain doesn't? When would you prefer one over the other?",
              "Save as orchestrator/raw_react_loop.py, langchain_basics/agent.py, and llamaindex_basics/basic_query.py",
            ] },
        ],
        tags: ["@tool", "bind_tools()", "AgentExecutor", "LlamaIndex Intro"],
      },
    ],
  },
  {
    number: 4,
    title: "LlamaIndex",
    span: "Day 9",
    days: [
      {
        day: 9,
        title: "LlamaIndex: Mini-Day and Framework Comparison",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "LlamaIndex Tutorial: Chat Engine & AI Agents Explained (~30–40m) — covers data connectors, indices, retrievers, query engines, and agents at a conceptual level", url: "https://www.youtube.com/watch?v=lOic_3bcxT8" },
          { kind: "handson", label: "Hands-on (deliberately light — ~1h)", items: [
              "Build one small RAG system: load documents from 2 sources (PDF + plain text) into a single VectorStoreIndex, run a QueryEngine against it",
              "Pick ONE of SubQuestionQueryEngine or RouterQueryEngine to try hands-on (not both) — the point is seeing the pattern once, not exhaustively implementing every query engine variant",
              "Skip building a full ReActAgent here — you already built a raw ReAct loop by hand on Day 8 and will build framework-based agents extensively in LangGraph starting Day 10",
              "Write notes/framework_comparison.md as a comparison table, not prose: what abstraction does LlamaIndex provide vs LangChain? How does retrieval work in each? How is orchestration handled (LlamaIndex vs LangGraph)? When would you actually choose LlamaIndex in production?",
              "Save as llamaindex_basics/mini_rag.py",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 5,
    title: "LangGraph",
    span: "Days 10–16",
    days: [
      {
        day: 10,
        title: "LangGraph Part 1: Concepts and State Schema",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LG Videos 0–4 (intro, GenAI vs Agentic AI, what is agentic, LangChain vs LangGraph, core concepts)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "handson", label: "Hands-on", items: [
              "Draw your portfolio project architecture: nodes, edges, conditions — this becomes your README diagram",
              "Define a TypedDict state schema: messages, query, retrieved_docs, tool_results, final_response, plan, iteration_count",
              "Create a minimal StateGraph with two nodes and compile it — invoke and inspect the output state",
              "Save as orchestrator/state.py and orchestrator/graph.py",
            ] },
        ],
        tags: [],
      },
      {
        day: 11,
        title: "LangGraph Part 2: Sequential, Parallel, Conditional, Iterative Workflows",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LG Videos 5–8 (sequential, parallel, conditional, iterative workflows)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "handson", label: "Hands-on", items: [
              "Add conditional routing: if query contains document keywords → retrieve, else → respond_directly",
              "Add an iterative loop: if response length < 50 chars → loop back (max 2 retries)",
              "Build a 3-node sequential graph: classify_query",
              "Print full state after each node",
              "Save as orchestrator/workflows.py → route_decision → respond",
            ] },
        ],
        tags: ["Conditional Edges", "Iterative Loops"],
      },
      {
        day: 12,
        title: "LangGraph Part 3: Chatbot, Persistence, Multi-Turn Memory",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LG Videos 9–11 (chatbot, persistence, Streamlit UI)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "handson", label: "Hands-on", items: [
              "Add MemorySaver checkpointing; run 3 turns on the same thread_id — confirm state persists",
              "Switch to SqliteSaver; kill and restart script — confirm conversation resumes",
              "(Optional) Wire to a Streamlit UI",
              "Save as orchestrator/graph_with_memory.py",
            ] },
        ],
        tags: ["MemorySaver", "SqliteSaver", "thread_id"],
      },
      {
        day: 13,
        title: "LangGraph Part 4: Streaming and Advanced State",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LG Videos 12–16 (streaming, advanced state management, SQLite integration)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "handson", label: "Hands-on", items: [
              "Enable graph.stream() — print each event token-by-token",
              "Add a RunnableLambda node that logs full state to state_log.jsonl after every node",
              "Run a 5-turn conversation; inspect the log for incorrect state transitions",
              "Save as orchestrator/streaming.py",
            ] },
        ],
        tags: [],
      },
      {
        day: 14,
        title: "LangGraph Part 5: Tools Node, MCP Client, RAG Integration",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LG Videos 17–19 (ToolNode, MCP Client, RAG using LangGraph)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "handson", label: "Hands-on", items: [
              "Add a ToolNode wrapping your two tools from Day 8; add conditional routing after the agent node",
              "Wire the retriever from Day 7 as a dedicated retrieve_node writing to state['retrieved_docs']",
              "Test the full tool → retrieval → respond loop with 3 queries",
              "Write a 1-page MCP summary (what it is, client-server model, when vs regular tools)",
              "Save as orchestrator/tools_node.py",
            ] },
        ],
        tags: ["ToolNode", "MCP Summary"],
      },
      {
        day: 15,
        title: "LangGraph Part 6: HITL, Subgraphs, Memory Types",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LG Videos 20–24 (HITL, subgraphs, short-term and long-term memory)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "handson", label: "Hands-on", items: [
              "Add a HITL interrupt before ToolNode; manually approve then resume",
              "Extract retrieval logic into a retrieval_subgraph; attach to main graph",
              "Add trim_messages capped at 10; run a 15-turn conversation and verify old messages drop",
              "Add InMemoryStore for cross-thread long-term memory (user preferences)",
              "Save as orchestrator/hitl.py and orchestrator/memory.py",
            ] },
        ],
        tags: ["HITL", "Subgraphs", "InMemoryStore"],
      },
      {
        day: 16,
        title: "LangGraph Part 7: Capstone and Portfolio Integration",
        blocks: [
          { kind: "video", label: "Video", text: "CX-LG Videos 25+ (blog writer agent project)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "handson", label: "Hands-on", items: [
              "Implement multi-step planning: research → summarise → draft",
              "Add a plan field to state; planner node decomposes goal into steps; executor processes each",
              "Run 3 end-to-end tests of the full graph (persistence, tools, retrieval, HITL, memory) — fix any breakage",
              "Sketch a rough architecture diagram",
              "Save as orchestrator/planner.py; update orchestrator/graph.py",
            ] },
        ],
        tags: ["Multi-step Planning", "Architecture Diagram"],
      },
    ],
  },
  {
    number: 6,
    title: "Embeddings and Vector Databases",
    span: "Days 17–18",
    days: [
      {
        day: 17,
        title: "Embeddings Deep Dive: Models, Evaluation, and Chunking",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "James Briggs — Intro to Sentence Embeddings with Transformers — covers the evolution from RNNs to BERT-based sentence embeddings, cross-encoders, and a full Python implementation; skim the MTEB Leaderboard", url: "https://www.youtube.com/watch?v=WS1uVMGhlWQ" },
          { kind: "docs", label: "Docs", text: "MTEB Leaderboard — understand how embedding models are benchmarked", url: "https://huggingface.co/spaces/mteb/leaderboard" },
          { kind: "handson", label: "Hands-on", items: [
              "Model comparison: embed 20 sentences with text-embedding-3-small, all-MiniLM-L6-v2, all-mpnet-base-v2, BAAI/bge-small-en-v1.5",
              "Compute cosine similarity on 5 sentence pairs per model — this tells you about semantic similarity, but NOT which model is best for your RAG system specifically",
              "Retrieval-quality evaluation (the part that actually matters for RAG): build a small labeled set of {query, ground_truth_doc_ids} pairs (10–15 queries against your own corpus), retrieve top-K with each embedding model, and compute Recall@K, Precision@K, MRR, and NDCG@K for each model — this is the real basis for choosing an embedding model, not sentence-pair similarity alone",
              "Chunking strategies: compare fixed (300/0), overlapping (500/100), and sentence-level chunking on the same 5 queries — measure precision",
              "Embedding caching: implement a dict cache keyed on text hash — verify repeated calls skip the API",
              "Late chunking (bonus): read about it, explain in 3 sentences",
              "Write notes/embedding_models.md: MTEB score vs cost vs speed vs your own Recall@K/NDCG@K numbers — which model for production RAG and why?",
              "Save as rag/embeddings.py and eval/retrieval_benchmark.csv (query, model, recall_at_5, precision_at_5, mrr, ndcg_at_10) — you'll extend this same file on Days 20, 21, 37, and 38 as you improve retrieval",
            ] },
        ],
        tags: [],
      },
      {
        day: 18,
        title: "Vector Databases: Qdrant + pgvector Deep, Pinecone/Weaviate/Chroma Conceptual",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "IBM Technology — What is a Vector Database? Powering Semantic Search & AI Applications — a thorough explainer going into how indexing and retrieval actually work", url: "https://www.youtube.com/watch?v=gl1r1XV0SLw" },
          { kind: "docs", label: "Docs", text: "Qdrant benchmarking methodology — compare configuration and trade-offs", url: "https://qdrant.tech/benchmarks/benchmarks-intro/" },
          { kind: "handson", label: "Hands-on (2 deep, 3 conceptual)", items: [
              "The four options aren't equally important to implement — two represent genuinely different architectures worth building by hand; the rest you should understand conceptually and be able to discuss in an interview",
              "DEEP — Qdrant (Docker): create a collection, upsert 50 vectors with payloads, run must/should/must_not filtered searches; this is the 'dedicated vector DB' architecture",
              "DEEP — pgvector: CREATE EXTENSION vector in Postgres; create a table with a vector column, run a hybrid query joining vector similarity with a normal relational WHERE clause; this is the 'vectors live inside your existing relational DB' architecture — an excellent interview discussion point (when do you NOT want a separate vector DB at all?)",
              "Important: never hard-code dimension = 1536 — derive it from your embedding model's actual output shape (embedding_model.get_dimension() or len(embed(\"test\"))) so switching embedding models later doesn't silently break your schema",
              "CONCEPTUAL ONLY — Pinecone, Weaviate, ChromaDB: read the comparison blog and note each one's positioning (Pinecone = fully managed cloud-only, Weaviate = open-source with built-in hybrid search, Chroma = simplest for prototyping) without building all three",
              "Write notes/vector_db_comparison.md as a hosting/filtering/scale/free-tier comparison table, and explicitly answer: when would you choose pgvector over a dedicated vector DB, and vice versa?",
              "Save as rag/vector_db_comparison.py",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 7,
    title: "RAG + Context Engineering",
    span: "Days 19–22",
    days: [
      {
        day: 19,
        title: "RAG Part 1: Production Ingestion",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — Complete Agentic AI in 10 Hours [05:02:29 – ~06:05:00]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
          { kind: "docs", label: "Docs (safety net)", text: "LangChain document loaders and indexing docs — a single 10-hour video means specific timestamps can drift out of date; use this as the source of truth if the video's API calls look stale", url: "https://docs.langchain.com/oss/python/langchain/overview#document-loaders" },
          { kind: "handson", label: "Hands-on", items: [
              "Build a production ingestion pipeline for 10+ documents",
              "Experiment with the 3 chunking strategies from Day 17 — select the best for your corpus",
              "Add metadata (source_file, page_number, chunk_index) to every chunk",
              "Store in ChromaDB or Qdrant (your choice from Day 18)",
              "Save as rag/ingest.py",
            ] },
        ],
        tags: ["Document Ingestion", "Metadata"],
      },
      {
        day: 20,
        title: "RAG Part 2: Retrieval, Grounding, and Orchestrator Integration",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — Complete Agentic AI in 10 Hours [~06:05:00 – 07:10:43]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
          { kind: "docs", label: "Docs (safety net)", text: "LangChain retrieval concepts — use two-step RAG as the baseline; agentic retrieval is optional", url: "https://docs.langchain.com/oss/python/deepagents/retrieval" },
          { kind: "handson", label: "Hands-on", items: [
              "Build the full RAG chain: retriever → format_docs → prompt → llm → parser",
              "Add metadata filtering based on query context",
              "Wire the upgraded retriever into retrieve_node in your orchestrator",
              "Add citations to the response — this is the difference between a grounded RAG system and a chatbot connected to a vector DB. Force the LLM's output through a structured schema like {answer: str, citations: [{document: str, page: int, chunk_id: str}]}, and populate citations from the actual chunks that were retrieved and used, not from the LLM's own claim",
              "Run 5 queries — manually grade each for faithfulness and hallucination, and verify every citation in the output actually traces back to a retrieved chunk",
              "Save results in eval/manual_rag_eval.md",
              "Save as rag/retriever.py",
            ] },
        ],
        tags: [],
      },
      {
        day: 21,
        title: "Context Engineering: HyDE, RAG-Fusion, Query Rewriting, Prompt Caching",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "Advance RAG Course: Master All RAG Retrieval & Reranking Techniques in One Video — a full course-style walkthrough covering HyDE, RAG-Fusion, and query transformation with working code", url: "https://www.youtube.com/watch?v=_kpxLkH5vY0" },
          { kind: "docs", label: "Docs", text: "Anthropic Prompt Caching docs", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching" },
          { kind: "handson", label: "Hands-on", items: [
              "HyDE: generate a hypothetical answer, embed it as the query vector",
              "Query rewriting: rewrite the query into 3 alternative phrasings; implement query_expand(query, n=3) -> list[str]",
              "RAG-Fusion: retrieve per rewritten query, apply Reciprocal Rank Fusion — implement rag_fusion(queries, retriever)",
              "Don't assume any of these automatically improve things — extend the eval/retrieval_benchmark.csv you started on Day 17 into a proper comparison table across systems: Dense (baseline), HyDE, RAG-Fusion, and (once you reach Day 37) Hybrid+reranker. For each system record Recall@5, NDCG@10, faithfulness (manual grade), latency, and estimated cost per query on the same 10–15 test queries. A HyDE or RAG-Fusion upgrade that doesn't show up in this table shouldn't be kept just because it 'sounds more advanced' — this table, not a single improved example, is your actual portfolio evidence",
              "Prompt caching: mark the static system prompt portion with cache_control; measure latency reduction on repeated calls",
              "Context window management: implement compress_context(messages, max_tokens=4000) keeping last 3 verbatim, summarising older ones",
              "Conversation summarisation: at 15 messages, have a summarise_node compress history into 5 sentences in state['summary']",
              "Wire whichever strategy actually wins on your table into retrieve_node as the default — not automatically HyDE or RAG-Fusion",
            ] },
        ],
        tags: [],
      },
      {
        day: 22,
        title: "Vectorless RAG: BM25 and Keyword Fallback",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — Complete Agentic AI in 10 Hours [07:10:43 – 08:02:11]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
          { kind: "docs", label: "Docs (safety net)", text: "rank_bm25 GitHub README — quick reference for the BM25Okapi API if the video's exact calls are outdated", url: "https://github.com/dorianbrown/rank_bm25" },
          { kind: "handson", label: "Hands-on", items: [
              "Install rank_bm25; implement BM25Retriever over your corpus",
              "Add as a fallback path: short/keyword-heavy queries → BM25, semantic queries → vector",
              "Run 5 tests (2 keyword, 2 semantic, 1 ambiguous) — compare chunk quality",
              "Write notes/retrieval_strategy.md as an interview cheat sheet: BM25 vs vector vs hybrid",
              "Save as rag/bm25_retriever.py",
            ] },
        ],
        tags: ["BM25", "Keyword Fallback"],
      },
    ],
  },
  {
    number: 8,
    title: "Deep Agents and Agentic Patterns",
    span: "Days 23–24",
    days: [
      {
        day: 23,
        title: "Deep Agents: Multi-Step Planning and Self-Evaluation",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — Complete Agentic AI in 10 Hours [08:02:11 – 08:45:43]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
          { kind: "docs", label: "Docs (safety net)", text: "LangGraph 'How to add planning' / structured output guide — reference if the video's plan-executor pattern doesn't line up with the current API", url: "https://docs.langchain.com/oss/python/langgraph/workflows-agents" },
          { kind: "handson", label: "Hands-on", items: [
              "Extend the planner node to output a JSON plan: {\"steps\": [\"step1\", \"step2\", \"step3\"]}",
              "Add a plan_executor node that iterates steps, updating state['completed_steps']",
              "Add a self_evaluator node: scores the final response 1–5; if < 3, re-executes the weakest step (max 2 retries)",
              "Test with: \"Find info on X from my documents, summarise it, draft a 3-bullet email\"",
              "Save as orchestrator/deep_agent.py",
            ] },
        ],
        tags: ["JSON Planning", "Self-Evaluator"],
      },
      {
        day: 24,
        title: "Agentic Design Patterns: Reflexion, Plan-Execute, Skeleton-of-Thought",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video 1", text: "Agentic AI Design Patterns — Andrew Ng's 4 patterns video (~30m)", url: "https://www.youtube.com/watch?v=sal78ACtGTc" },
          { kind: "video", label: "Video 2", text: "Reflexion paper walkthrough (~20m)", url: "https://www.youtube.com/results?search_query=Reflexion+paper+walkthrough", linkNote: "Original video was removed; this searches YouTube for it" },
          { kind: "handson", label: "Hands-on", items: [
              "Reflexion pattern: implement reflexion_loop(task, agent, max_turns=3) — attempt, critique, revise, repeat until it passes",
              "Plan-and-Execute: two-model pipeline — cheap planner outputs JSON plan, executor carries out each step with a different system prompt",
              "Skeleton-of-Thought: generate a skeleton first, then elaborate each point independently and in parallel; measure latency improvement",
              "Multi-agent supervisor: implement a supervisor_node routing sub-tasks to researcher_agent, writer_agent, critic_agent",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 9,
    title: "Multi-Agent Frameworks",
    span: "Days 25–27",
    days: [
      {
        day: 25,
        title: "CrewAI: Multi-Agent Teams (Conceptual)",
        blocks: [
          { kind: "video", label: "Video", text: "CrewAI Tutorial: Complete Crash Course — Brandon Hancock", url: "https://www.youtube.com/watch?v=sPzc6hMg7So" },
          { kind: "handson", label: "Hands-on", items: [
              "In scratch/crewai_demo.py: define 3 agents (researcher, writer, reviewer), 3 tasks, run the crew on a topic",
              "Compare to your Plan-Execute pattern from Day 24: write notes/crewai_vs_langgraph.md — what does CrewAI abstract away? What control is lost?",
            ] },
        ],
        tags: ["CrewAI Agents", "Tasks", "Crew"],
      },
      {
        day: 26,
        title: "AutoGen: Modern AgentChat Architecture",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — AutoGen crash course: Install → Architecture → Models (~1.5h) — the pip install and import paths in this video may target the legacy pyautogen 0.2 package; follow the hands-on note below to use the current package instead", url: "https://www.youtube.com/results?search_query=Krish+Naik+AutoGen+crash+course", linkNote: "No link in the original; this searches YouTube" },
          { kind: "handson", label: "Hands-on", items: [
              "Important version note: AutoGen went through a full rewrite in version 0.4. The old pip install pyautogen line (and bare UserProxyAgent/AssistantAgent from the pyautogen package) is the legacy 0.2 branch — still maintained, but no longer where new development happens. Install the current stack instead: pip install autogen-agentchat autogen-ext[openai]",
              "Run an AssistantAgent from autogen_agentchat.agents with an OpenAIChatCompletionClient from autogen_ext.models.openai — this is the current recommended starting point (AgentChat), not the raw event-driven core layer",
              "Add a code-execution tool; test a query that makes the agent write and execute Python",
              "Write notes/autogen_notes.md: what changed between AutoGen 0.2 and 0.4?",
            ] },
        ],
        tags: [],
      },
      {
        day: 27,
        title: "Multi-Agent Architecture: Native LangGraph Supervisor (No New Framework)",
        blocks: [
          { kind: "handson", label: "Hands-on (no new framework today — this is the point)", items: [
              "Rather than a second day of a third framework, implement the supervisor/researcher/coder/critic pattern directly in LangGraph using only what you already know: a supervisor node that routes to specialist nodes based on task type, each specialist node with its own system prompt and tools",
              "This proves you understand the underlying pattern (routing, state, delegation) rather than just knowing which framework's syntax to use for it",
              "Also try a RoundRobinGroupChat in autogen-agentchat with 3 agents (researcher, coder, critic) for direct comparison — trace turn-taking",
              "Write notes/three_frameworks_comparison.md: LangGraph (raw) vs CrewAI vs AutoGen across control granularity, state management, debugging, production readiness, interview signal — you should now be able to explain how the same supervisor pattern looks in all three, because you built it by hand once",
            ] },
        ],
        tags: ["Supervisor Pattern in Raw LangGraph", "Framework Comparison"],
      },
    ],
  },
  {
    number: 10,
    title: "Fine-Tuning",
    span: "Days 28–29",
    days: [
      {
        day: 28,
        title: "Fine-Tuning Part 1: When to Fine-Tune, and Modern SFT with TRL",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "Andrej Karpathy — Fine-tuning LLMs, from the 'Deep Dive into LLMs' series — covers the decision framework and SFT conceptually; the hands-on below uses the current Hugging Face fine-tuning stack rather than a bare Trainer loop", url: "https://www.youtube.com/watch?v=zjkBMFhNj_g" },
          { kind: "handson", label: "Hands-on", items: [
              "Decision framework: write notes/finetune_vs_rag.md as a decision tree (RAG for dynamic knowledge, fine-tuning for consistent style/format, both together for style+knowledge)",
              "SFT dataset format: create 50 instruction-following examples in Alpaca format {instruction, input, output}",
              "Fine-tune with TRL's SFTTrainer (not a bare Trainer loop — SFTTrainer is the current standard for instruction finetuning and handles prompt formatting/packing for you) on a small modern instruct-capable model (a 0.5B–1.5B class model such as Qwen2.5-0.5B-Instruct — pick whatever your hardware can run; the exact model matters less than using the current training API correctly)",
              "Generate 5 samples from base vs fine-tuned model — show the style difference",
              "Evaluation: compare base vs fine-tuned on 5 held-out examples, measure ROUGE-L",
              "Save as finetune/sft_trl.py",
            ] },
        ],
        tags: [],
      },
      {
        day: 29,
        title: "Fine-Tuning Part 2: LoRA/QLoRA with PEFT, DPO (Conceptual)",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video 1", text: "LoRA Fine-Tuning Explained — Umar Jamil (~1h)", url: "https://www.youtube.com/results?search_query=LoRA+Fine-Tuning+Explained+%E2%80%94+Umar+Jamil", linkNote: "Original video was removed; this searches YouTube for it" },
          { kind: "video", label: "Video 2", text: "DPO Explained — quickly (~20m) — watch for concepts; today's DPO work is conceptual/optional, see below", url: "https://www.youtube.com/watch?v=hvGa5Mba4c8" },
          { kind: "handson", label: "Hands-on", items: [
              "LoRA via PEFT: apply LoraConfig(r=8, lora_alpha=32, target_modules=[q_proj,v_proj]) to the same small model from Day 28",
              "Count total vs trainable params (LoRA should be <5%); train on Day 28's 50 examples with TRL's SFTTrainer + your PEFT config, compare output quality to full SFT",
              "QLoRA: load in 4-bit with bitsandbytes, apply LoRA on top; measure GPU memory reduction",
              "Merge and save: .merge_and_unload(), save to disk, load and run inference to confirm it works",
              "DPO (conceptual first, hands-on only if you have GPU access beyond a free Colab-class runtime): understand what TRL's DPOTrainer optimizes for and how it consumes {prompt, chosen, rejected} preference data with PEFT/quantization support. If you have adequate compute, create a 10-example preference dataset and run DPOTrainer for 1 epoch — but a 10-example run proves you can call the API, not that DPO 'works'; don't oversell this artifact",
              "Write notes/lora_explained.md: what does low-rank decomposition decompose? Why does r=8 work as well as full fine-tuning?",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 11,
    title: "Multimodal AI",
    span: "Day 30",
    days: [
      {
        day: 30,
        title: "Multimodal AI: Vision Models, Native Document Understanding, Multimodal RAG",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "GPT4 Vision API Python Tutorial (~15m) — treat the concepts as provider-neutral; you'll compare across providers below rather than committing to one", url: "https://www.youtube.com/watch?v=W3W_BfFc-h4" },
          { kind: "docs", label: "Docs", text: "Anthropic's Vision API docs, plus Google's Gemini document understanding docs — Gemini's current API supports native long-document PDF understanding (text, images, diagrams, charts, tables together) rather than treating a PDF as a stack of separate images", url: "https://platform.claude.com/docs/en/build-with-claude/vision" },
          { kind: "handson", label: "Hands-on", items: [
              "Vision API basics: send an image via base64 to any provider's vision-capable model, ask 3 different questions about the same image in a multi-turn conversation",
              "Three-way document extraction comparison (this is the core exercise): take a table/chart-heavy PDF and extract structured data three ways — (1) traditional OCR/PyPDF text extraction, (2) page-as-image through a vision model, (3) native multimodal document understanding (e.g. Gemini's document API, which processes the PDF's structure natively rather than as a flat image). Compare extraction accuracy, cost, latency, and how much layout/table structure survives in each approach — this three-way comparison is more informative than only trying one method",
              "Multimodal RAG: text chunks embed as usual, image chunks get a vision-generated text description that's embedded — retrieve both types at query time",
              "Practical project: build a mixed-media classification pipeline — extract frames from a short video (opencv, 1 frame/sec) plus a handful of static images and PDFs, send each through a vision model to extract structured features (objects/scene/text present), then classify or route each item into categories based on combined visual + textual signal",
              "Write notes/multimodal.md: OCR vs vision-model vs native-document-understanding — cost/accuracy/layout-fidelity trade-offs, and what changes when the input is a video frame vs a static document",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 12,
    title: "Safety, Guardrails, and Agent Security",
    span: "Days 31–32",
    days: [
      {
        day: 31,
        title: "Guardrails: Input/Output Validation",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — Complete Agentic AI in 10 Hours [08:45:43 – 09:22:55]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
          { kind: "docs", label: "Docs (safety net)", text: "Guardrails AI docs — input/output validator reference if the video's approach needs a current API check", linkNote: "The Guardrails AI docs link is currently broken" },
          { kind: "handson", label: "Hands-on", items: [
              "Add an input_guard node: reject injection patterns, validate query length and type",
              "Add an output_guard node: validate against a Pydantic model, reject incomplete responses, block PII patterns",
              "Write 5 adversarial inputs — confirm all are caught",
              "Save as guardrails/input_guard.py and guardrails/output_guard.py",
            ] },
        ],
        tags: ["input_guard", "output_guard", "PII Detection"],
      },
      {
        day: 32,
        title: "Agent Security: Prompt Injection Defense and Attack Patterns",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "OWASP LLM01:2025 Prompt Injection Explained - Attacks, Examples, and Defenses (~20–25m) + read OWASP LLM Top 10", url: "https://www.youtube.com/watch?v=yTUaOiCaHLY" },
          { kind: "docs", label: "Docs", text: "OWASP LLM Top 10", url: "https://owasp.org/projects/top-10-for-large-language-model-applications" },
          { kind: "handson", label: "Hands-on", items: [
              "Attack catalogue: implement and test 5 patterns then defend each — direct injection, indirect injection via a retrieved document, jailbreak framing (DAN-style), context overflow with a long malicious document, role confusion",
              "Defense: detect_injection(text) -> bool with regex + LLM classifier scoring injection probability",
              "sanitise_retrieved_content(chunks) -> list[str] stripping anything resembling a system instruction",
              "instruction_hierarchy_prompt(): make explicit that core instructions always take precedence over retrieved/user content",
              "Add a security_layer node at graph start running all checks before any LLM call",
              "Jailbreak resistance test: run 10 adversarial prompts with and without the security layer — show the success rate drops",
              "Write notes/agent_security.md: direct vs indirect injection — why is indirect harder to defend against?",
              "Save as guardrails/security.py",
            ] },
          { kind: "video", label: "Video 2 (Red-Teaming)", text: "AI Red Teaming 101: finding LLM flaws with GARAK (~20m) — standard tooling for automated vulnerability scanning, referenced across several community AI-engineering learning paths", url: "https://www.youtube.com/watch?v=L_VN-1OfgJg" },
          { kind: "handson", label: "Hands-on (Garak)", items: [
              "Install NVIDIA's garak; point it at one of your own agent's endpoints (or a local open-weight model) using its REST generator",
              "Run a scan with a handful of probe categories relevant to your project (e.g. promptinject, dan, encoding) and review the generated HTML report — note the 'vulnerable' rows",
              "Pick 2 vulnerabilities Garak found that your manual attack catalogue didn't cover — add defenses for those specific patterns to your security_layer node",
              "Write notes/automated_red_teaming.md: difference between manual adversarial testing and automated scanning with Garak — why a production team wants both (Garak as a regression check in CI, manual/PyRIT-style testing for novel multi-turn attacks)",
              "Save as guardrails/garak_scan_report.html",
            ] },
          { kind: "handson", label: "Hands-on (Tool Security)", items: [
              "Prompt-injection defense alone isn't a complete security story — it doesn't cover what happens if an untrusted instruction DOES get through and reaches a tool call. Add a permission layer for every tool in your project, not just text filtering",
              "Classify every tool you've built into a tier: read-only/safe (auto-approved, e.g. search_documents), sensitive (requires HITL approval, e.g. send_email), and forbidden-autonomous (never runs without a human explicitly triggering it, e.g. delete_file or execute_sql)",
              "Implement tool_permission_check(tool_name, args) -> Literal['allow', 'require_approval', 'deny'] and wire it into every tool call",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 13,
    title: "Evaluation",
    span: "Days 33–35",
    days: [
      {
        day: 33,
        title: "LLM Evaluation Theory and Metric Selection",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — Complete Agentic AI in 10 Hours [09:22:55 – 10:30:25]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
          { kind: "docs", label: "Docs (safety net)", text: "DeepEval metrics reference — cross-check the metric definitions from the video against the current library docs before committing to your metric_selection.md", url: "https://deepeval.com/docs/metrics-introduction" },
          { kind: "handson", label: "Hands-on (no code — deliberate thinking)", items: [
              "For each node in your orchestrator, write which metric applies and why",
              "Write 10 golden Q&A pairs from your document corpus",
              "Save as eval/metric_selection.md and eval/golden_set.json",
            ] },
        ],
        tags: ["Metric Selection", "Golden Q&A Pairs"],
      },
      {
        day: 34,
        title: "RAGAS: RAG-Specific Evaluation Framework",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "RAGAS Framework Tutorial (~30m) + read RAGAS docs", url: "https://www.youtube.com/results?search_query=RAGAS+Framework+Tutorial", linkNote: "Original video was removed; this searches YouTube for it" },
          { kind: "docs", label: "Docs", text: "RAGAS docs", url: "https://docs.ragas.io/en/latest/" },
          { kind: "handson", label: "Hands-on", items: [
              "Install ragas; understand how it differs from DeepEval (purpose-built LLM-as-judge for RAG)",
              "Build a RAGAS dataset from your 10 golden pairs: question, answer, contexts, ground_truth",
              "Run 4 metrics: faithfulness, answer_relevancy, context_precision, context_recall",
              "Compare scores before and after your Day 21 HyDE/RAG-Fusion upgrade — show improvement",
              "LLM-as-judge: implement a custom AspectCritic judge for a 'safety' criterion (does the response avoid unstated claims?)",
              "Write notes/ragas_vs_deepeval.md: what does RAGAS do that DeepEval doesn't?",
              "Structure your results as {metric_name: score} dicts, not just printed output — Day 39 wires these directly into LangSmith as run-level metadata",
              "Save as eval/ragas_eval.py",
            ] },
        ],
        tags: [],
      },
      {
        day: 35,
        title: "DeepEval Hands-On and Adversarial Testing",
        blocks: [
          { kind: "video", label: "Video 1", text: "DeepEval for RAG (~20 min)", url: "https://www.youtube.com/watch?v=3g5CbfXsm_8" },
          { kind: "video", label: "Video 2", text: "Step-by-step RAG eval (~20 min)", url: "https://www.youtube.com/watch?v=JZVz8FatTK4" },
          { kind: "handson", label: "Hands-on", items: [
              "Install deepeval; write eval/test_rag.py: faithfulness, answer relevancy, contextual precision, contextual recall against 10 golden pairs",
              "Write eval/test_adversarial.py: 5 adversarial prompts — confirm input_guard catches all 5",
              "Run pytest eval/ — fix all failures",
              "Save results in eval/results_baseline.json in the same {metric_name: score} shape as Day 34's RAGAS output — Day 39 pushes both sets of scores into LangSmith together",
            ] },
        ],
        tags: ["DeepEval", "pytest Integration", "Adversarial Testing"],
      },
    ],
  },
  {
    number: 14,
    title: "Consolidation and Protocols",
    span: "Days 36–37",
    days: [
      {
        day: 36,
        title: "Consolidation: Repo Polish, Architecture Diagram, and Protocol Overview",
        blocks: [
          { kind: "video", label: "Video", text: "Krish Naik — Complete Agentic AI in 10 Hours [10:30:25 – end] (LLM Gateways — optional)", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
          { kind: "docs", label: "Docs", text: "PydanticAI docs — read for 30 minutes to inform notes/pydanticai.md", url: "https://pydantic.dev/docs/ai/overview/" },
          { kind: "handson", label: "Hands-on", items: [
              "Clean up repo: docstrings, naming, remove dead code",
              "Write README.md with architecture diagram, installation, usage examples, eval results",
              "PydanticAI overview: write 10 lines comparing it to LangGraph in notes/pydanticai.md",
              "DSPy mention: read DSPy in 5 minutes, note in notes/alternative_frameworks.md",
              "One complete end-to-end run of your full project — record output",
            ] },
        ],
        tags: [],
      },
      {
        day: 37,
        title: "Hybrid Search and Reranking",
        blocks: [
          { kind: "video", label: "Video", text: "Complete Guide to Hybrid Search in RAG (BM25 + Embeddings + Reranker)", url: "https://www.youtube.com/watch?v=XvKiTfd6Xvo" },
          { kind: "handson", label: "Hands-on", items: [
              "Upgrade retrieve_node to hybrid retrieval: BM25 + vector, merged with Reciprocal Rank Fusion",
              "Add a cross-encoder reranker (cross-encoder/ms-marco-MiniLM-L-6-v2) — keep only top-3 after reranking",
              "Compare contextual precision against your Day 34 RAGAS baseline",
              "Save as rag/hybrid_retriever.py",
            ] },
        ],
        tags: ["Hybrid Search", "Cross-Encoder Reranker"],
      },
    ],
  },
  {
    number: 15,
    title: "Advanced Retrieval and Observability",
    span: "Days 38–39",
    days: [
      {
        day: 38,
        title: "Graph-Based Retrieval and GraphRAG",
        blocks: [
          { kind: "video", label: "Video", text: "Building Knowledge Graph for RAG with LangChain and Neo4j", url: "https://www.youtube.com/watch?v=2ZIyq3LmUB0" },
          { kind: "handson", label: "Hands-on", items: [
              "Extract ~20 entity-relationship triples from your corpus using an LLM prompt",
              "Build a simple graph (Python dict) and a graph_query(entity) -> list[str] function (2-hop traversal)",
              "Add as a third retrieval path: named entity queries → graph",
              "Write notes/graphrag_explanation.md: when does GraphRAG outperform vector RAG?",
              "Save as rag/graph_retriever.py",
            ] },
        ],
        tags: ["Knowledge Graph", "2-hop Traversal"],
      },
      {
        day: 39,
        title: "Observability and Monitoring: LangSmith + Langfuse",
        blocks: [
          { kind: "video", label: "Video", text: "LangSmith: Observability for AI Agents", url: "https://www.youtube.com/watch?v=gOK65vR0hIY" },
          { kind: "handson", label: "Hands-on", items: [
              "Set up LangSmith tracing (LANGCHAIN_TRACING_V2=true); run 5 queries; inspect traces (latency per node, token cost, LLM calls)",
              "Create a LangSmith dataset from your 10 golden Q&A pairs; run as a dataset run",
              "Close the evaluation loop: load your Day 34 RAGAS scores and Day 35 DeepEval scores, attach them to the corresponding LangSmith runs as run metadata/tags (client.update_run(..., extra={\"ragas\": {...}, \"deepeval\": {...}})) so faithfulness/precision/recall are visible directly on each trace, not just in local JSON files",
              "Langfuse (alternative): sign up for the free tier, instrument one endpoint with langfuse.trace()",
              "Write notes/observability_notes.md: what would you alert on in production? (latency >2s, faithfulness <0.7)",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 16,
    title: "Deployment",
    span: "Days 40–41",
    days: [
      {
        day: 40,
        title: "API Deployment with FastAPI",
        blocks: [
          { kind: "video", label: "Video", text: "Build AI Agents with LangGraph, FastAPI and Next.js — FastAPI portion", url: "https://www.youtube.com/watch?v=B3PT5_ALg94" },
          { kind: "handson", label: "Hands-on (fast-track on the parts you've seen before)", items: [
              "You've already built request/response patterns repeatedly by this point — wrap the basics quickly, then spend the saved time on the security additions below, which are new",
              "Wrap orchestrator in FastAPI: POST /chat (query + thread_id → answer + sources), GET /health",
              "Add Pydantic request validation and one structured error handler (HTTP 500 with a JSON body)",
              "Add API key authentication: a simple X-API-Key header check via a FastAPI dependency, rejecting requests with a 401 if missing/invalid — this is the minimum bar for an API you'd call 'production'",
              "Add rate limiting per API key (e.g. slowapi or a simple in-memory token bucket) and confirm a burst of requests gets a 429",
              "Add CORS configuration explicitly (don't leave it wide open with allow_origins=[\"*\"] — restrict to your actual frontend origin)",
              "Test with curl: 3 queries on same thread_id with a valid key — confirm multi-turn over HTTP; then test one request with a missing/invalid key and confirm it's rejected",
              "Write notes/api_security.md: API keys vs JWT — when would you need the latter (multi-tenant user identity) vs the former (service-to-service)?",
              "Save as api/main.py and api/auth.py",
            ] },
        ],
        tags: [],
      },
      {
        day: 41,
        title: "Docker and Cloud Deployment",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video", text: "Docker Tutorial for Beginners — A Full DevOps Course on How to Run Applications in Containers — watch only the core containerisation section (~40–45m: images, containers, Dockerfile, docker build/run), not the entire course", url: "https://www.youtube.com/watch?v=fqMOX6JJhGo" },
          { kind: "handson", label: "Hands-on", items: [
              "Write a Dockerfile (python:3.11-slim base, install requirements, uvicorn entrypoint on port 8000)",
              "Build and run: docker build -t research-agent . then docker run -p 8000:8000 --env-file .env research-agent",
              "Docker Compose: spin up FastAPI app + local Qdrant instance together",
              "Deploy (choose one): Railway (auto-detects Dockerfile), Render (free tier), or GCP Cloud Run (professional)",
              "Add the live deployment URL to your README",
              "Write notes/deployment_notes.md: which env vars must never go into a Docker image? How do you handle secrets in production?",
              "Save as Dockerfile, docker-compose.yml",
            ] },
        ],
        tags: [],
      },
    ],
  },
  {
    number: 17,
    title: "Protocols and Final Topics",
    span: "Days 42–44",
    days: [
      {
        day: 42,
        title: "MCP Deep Dive and Regression Testing in CI",
        blocks: [
          { kind: "video", label: "Video 1", text: "CX-LG V18 — re-watch MCP Client using LangGraph with fresh eyes", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
          { kind: "video", label: "Video 2", text: "How Model Context Protocol (MCP) actually works — Google", url: "https://www.youtube.com/watch?v=cGuyrANVi4A" },
          { kind: "handson", label: "Hands-on", items: [
              "Wire Day 35 DeepEval tests into pytest eval/ -v --tb=short",
              "Write .github/workflows/eval.yml with on: [push] → pytest eval/",
              "Write notes/mcp_interview_prep.md: MCP client-server model, tool manifest, how MCP differs from regular function calling, why it enables cross-framework interoperability",
            ] },
        ],
        tags: ["MCP", "GitHub Actions CI"],
      },
      {
        day: 43,
        title: "A2A Protocol, PydanticAI, and Production Agent UX",
        isNew: true,
        blocks: [
          { kind: "video", label: "Video 1", text: "Google A2A Protocol Explained: Tutorial, Demo, & How It Works with MCP & AI Agents (~20m)", url: "https://www.youtube.com/watch?v=GUozMSpnmcc" },
          { kind: "video", label: "Video 2", text: "How to Build AI Agents with PydanticAI (Beginner Tutorial) (~20m)", url: "https://www.youtube.com/watch?v=zcYtSckecD8" },
          { kind: "docs", label: "Docs", text: "A2A Protocol spec at a2a-protocol.org", url: "https://a2a-protocol.org/latest/" },
          { kind: "handson", label: "Hands-on", items: [
              "A2A Protocol: build a conceptual understanding of Agent Cards (capabilities JSON), task lifecycle (submitted working → completed/failed), SSE streaming, and MCP vs A2A (model↔tool vs agent↔agent)",
              "PydanticAI micro-demo: write a 30-line agent with a Pydantic result_type — validate output and handle parsing or refusal failures; schema validity is not factual correctness",
              "Agent UX considerations: write notes/agent_ux.md covering progress indicators, graceful failure messages, streaming partial results",
              "Production checklist: write notes/production_checklist.md (secrets in env vars, rate limits with backoff, token budgets, timeouts, logging, CI eval passing, Docker builds, health endpoint)",
              "Save as notes/a2a_protocol.md and notes/agent_ux.md",
            ] },
        ],
        tags: [],
      },
      {
        day: 44,
        title: "Final Mock Interviews and System Run",
        blocks: [
          { kind: "handson", label: "Hands-on", items: [
              "Complete end-to-end run: raw query → FastAPI → orchestrator → LangSmith trace — record the trace URL",
              "System design exercise (this was missing before — do it once, out loud, on a whiteboard or paper): design a research assistant serving 100,000 documents and 10,000 daily users. Sketch client → API gateway → agent layer → (retrieval + tools) → LLM → evaluation → observability, and be ready to discuss scaling, caching, retries/rate limits, cost control, model routing/fallbacks, and data isolation between tenants",
              "Answer these questions out loud from memory, using your own project as the example wherever possible:",
              "Tier A — Fundamentals: What is a transformer? What is attention, at a high level? What is an embedding? What does cosine similarity measure? What does temperature control? What is tokenization? What is a context window?",
              "Tier B — AI Engineering: Why RAG over just a bigger context window? Why hybrid search over pure vector search? Why reranking? Why did you choose LangGraph over a simpler chain? How do you evaluate retrieval quality (Recall@K/NDCG@K, not just vibes)? How do you control per-query cost? How do you handle a tool call failing midagent-run? How does your agent defend against indirect prompt injection? What's the difference between MCP and A2A? When would you fine-tune instead of using RAG?",
              "Tier C — System Design: Walk through the research-assistant design above. How would you reduce agent latency from 5s to 2s? How would you scale retrieval to 1M+ documents? How would you secure a tool that can delete data? How would you design an eval pipeline that gates deployment in CI?",
              "Final repo checklist: README with diagram/usage/eval results/live URL, pytest eval/ passes with 0 failures, docker-compose up starts app+DB, curl /health returns 200 (with a valid API key), LangSmith traces visible for 5 runs with RAGAS/DeepEval scores attached, notes/ folder complete, RAGAS baseline documented, eval/retrieval_benchmark.csv shows the Recall@K/NDCG@K progression from Day 17 through Day 37",
            ] },
        ],
        tags: [],
      },
    ],
  },
];

export const GENAI_DAYS: LpDay[] = GENAI_PHASES.flatMap((p) => p.days);
