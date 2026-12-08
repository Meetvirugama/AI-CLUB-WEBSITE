import { Course } from "../lib/types";

const course: Course = {
  id: "genai",
  label: "Agentic & GenAI",
  icon: "⚡",
  color: "oklch(0.50 0.16 35)",
  colorDark: "oklch(0.37 0.14 32)",
  colorLight: "oklch(0.93 0.045 40)",
  totalDays: 44,
  phases: [
    {
      id: "g-p0", title: "Phase 0 — Foundations",
      days: [
        { id: "g1", day: 1, title: "LLM Fundamentals", topics: ["Tokens", "Temperature", "Context Window", "Base vs Instruction-tuned"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Andrej Karpathy — Deep Dive into LLMs like ChatGPT (3h31m, 1.5x speed — absorb, don't code along)", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI" },
            { id: "v2", type: "video", label: "Video 2", description: "Prompt Engineering Full Course | From Beginner to Pro", url: "https://www.youtube.com/watch?v=YhRfgYH_AoU" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write 5 few-shot prompts (2–3 examples each) and 5 chain-of-thought prompts — note the accuracy difference on the same task\n• Wrap one prompt in XML tags (<task>, <examples>, <constraints>, <output_format>) — compare output structure\n• Write notes/llm_mental_model.md: what is a token? temperature? context window? base vs instruction-tuned model?\n• Save as prompts/day1_experiments.py" },
          ]
        },
        { id: "g2", day: 2, title: "Python for Agents", topics: ["AsyncIO", "Pydantic", "Retry with Backoff"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Corey Schafer — Python AsyncIO, Complete Guide", url: "https://www.youtube.com/watch?v=oAkLSJNr5zY" },
            { id: "v2", type: "video", label: "Video 2", description: "NeuralNine — Pydantic Tutorial: Solving Python's Biggest Problem", url: "https://www.youtube.com/watch?v=XIdQ6gO3Anc" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write an async function calling an LLM API; wrap in asyncio.gather() to fire 3 calls concurrently — time vs sequential\n• Define a Pydantic BaseModel for an LLM response (answer, confidence, sources); validate output and handle ValidationError\n• Write a type-annotated retry_with_backoff(fn, max_retries=3) decorator using asyncio + exponential backoff — you'll reuse this throughout the project\n• Save as utils/llm_async.py, utils/response_schema.py, utils/retry.py" },
          ]
        },
      ]
    },
    {
      id: "g-p1", title: "Phase 1 — LLM API Fundamentals (Day 3) 🆕",
      days: [
        { id: "g3", day: 3, title: "LLM APIs: Responses API, Chat Completions, Streaming, Tool Calling", isNew: true, topics: ["OpenAI Responses API", "OpenAI Chat Completions", "Anthropic SDK", "Streaming", "Reliability Engineering"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "freeCodeCamp — ChatGPT Course: Use The OpenAI API — watch the core sections (0:00–0:30) on authentication, models, and chat completions; skim Anthropic docs: Messages API (~10m). The video predates the Responses API — treat it as teaching request/response mechanics, then apply the same ideas to the newer endpoint below", url: "https://www.youtube.com/watch?v=uRQH2CFvedY" },
            { id: "p1", type: "paper", label: "Docs (primary)", description: "OpenAI — Migrate to the Responses API. As of 2026 this is OpenAI's recommended endpoint for agentic workflows (better cache utilization, built-in tools, stateful multi-turn) — Chat Completions remains supported but is now the secondary/legacy-compatible path", url: "https://platform.openai.com/docs/guides/migrate-to-responses" },
            { id: "p2", type: "paper", label: "Docs", description: "Anthropic docs: Messages API", url: "https://docs.anthropic.com/en/api/messages" },
            { id: "h", type: "hands_on", label: "Hands-on (~1.75h — content-dense day)", description: "• OpenAI Responses API (primary): call client.responses.create(model=..., input=...); inspect output_text vs the raw polymorphic output array (note: Responses stores state server-side by default — pass store=False for zero-data-retention or cross-provider fallbacks, and read usage via input_tokens/output_tokens rather than prompt_tokens/completion_tokens)\n• OpenAI Chat Completions (secondary): call client.chat.completions.create() once, side by side — note the messages/choices shape so you can still read it when a library (e.g. LangChain) defaults to it internally\n• Anthropic SDK: call client.messages.create(); note structural differences from both OpenAI shapes\n• Streaming: implement streaming for the Responses API and Anthropic — print tokens as they arrive, measure time-to-first-token\n• Structured output: use the Responses API's structured output support and .with_structured_output() (LangChain) to guarantee JSON\n• Token counting & cost guardrail: use tiktoken to implement count_tokens(messages, model) -> int for cost estimation; default to a cheap/fast model (e.g. gpt-4o-mini, claude-3-5-haiku, or a local Ollama/vLLM endpoint) during dev and automated eval loops to avoid surprise bills\n• Reliability engineering (this is the part most tutorials skip): add a request timeout to every call; implement retry_with_backoff for RateLimitError/APIConnectionError/APIStatusError; generate and log a request ID per call; log token count + estimated cost per call; implement a simple model_fallback(primary, backup) that retries on a cheaper/different model if the primary fails twice\n• Prompt caching (optional today): mark a large system prompt with cache_control ephemeral and verify cache hits reduce cost — if short on time, defer this specific item to Day 21\n• Save as utils/llm_clients.py with call_responses(), call_chat_completions(), call_anthropic(), stream_response(), count_tokens(), retry_with_backoff(), model_fallback()" },
          ]
        },
      ]
    },
    {
      id: "g-p2", title: "Phase 2 — Advanced Prompt Engineering (Day 4) 🆕",
      days: [
        { id: "g4", day: 4, title: "Prompting and Reasoning Strategies", isNew: true, topics: ["Structured Output", "ReAct (Implemented)", "Reflection Loop (Implemented)", "CoT/Self-Consistency/ToT (Conceptual)"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CoT Vs Self Consistency Vs Tree Of Thought Prompting Explained | Key Reasoning Differences (~20m) — watch for concepts across all techniques; you will only implement a subset below", url: "https://www.youtube.com/watch?v=yNxcdiDSlu0" },
            { id: "h", type: "hands_on", label: "Hands-on (right-sized — 3 implementations, not 7)", description: "• Learn conceptually only (no implementation today): zero-shot vs few-shot, Self-Consistency, Tree of Thought — you should be able to explain each in an interview, but implementing all of these plus the three below in one sitting isn't realistic in 2–3 hours\n• Implement 1 — Structured output: force every response through a Pydantic schema; test with 3 different query types and confirm it never breaks\n• Implement 2 — ReAct / tool loop: Thought→Action→Observation→Thought wrapping a real tool call; test with 3 queries\n• Implement 3 — one verification/reflection loop: feed back a wrong answer + \"What went wrong? Try again\"; show the second attempt improves\n• Run a small comparison experiment: same question through (a) plain prompt, (b) prompt+structured output, (c) prompt+tool, (d) prompt+verifier — record accuracy, latency, and token cost for each in a table. This table is more useful evidence of understanding than seven separate untested implementations\n• System prompt design: write a production-grade system prompt with role, constraints, output format, and negative examples\n• Prompt versioning: build a prompts/ directory with system_v1.txt, system_v2.txt and a PromptRegistry class to load by version\n• Write notes/advanced_prompting.md: ToT vs CoT vs Self-Consistency (conceptual understanding from the video) plus your actual accuracy/cost/latency table for the 3 implemented techniques\n• Save as prompts/techniques.py, prompts/registry.py, and prompts/strategy_comparison.csv" },
          ]
        },
      ]
    },
    {
      id: "g-p3", title: "Phase 3 — LangChain (Days 5–8)",
      days: [
        { id: "g5", day: 5, title: "LangChain Part 1: Models, Prompts, Structured Output", topics: ["ChatOpenAI", "ChatPromptTemplate", "with_structured_output()"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LC Videos 1–5 (intro, models, prompts, structured output, output parsers)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Set up environment; install langchain, langchain-openai, langchain-anthropic, python-dotenv\n• Call a ChatOpenAI model and inspect the raw AIMessage\n• Build a ChatPromptTemplate with a system role and {user_question} variable; invoke with 3 different questions\n• Define a Pydantic ResearchResult(summary, key_points); use .with_structured_output() to fill it\n• Save as langchain_basics/models_prompts.py" },
          ]
        },
        { id: "g6", day: 6, title: "LangChain Part 2: Chains, LCEL, and Runnables", topics: ["LCEL", "RunnableParallel", "RunnableLambda"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LC Videos 6–10 (output parsers, LCEL chains, RunnableParallel, RunnableLambda, RunnablePassthrough)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a 3-step LCEL chain: prompt | model | StrOutputParser() — invoke and inspect\n• Extend to a parallel chain: one branch summarises, another extracts keywords — use RunnableParallel\n• Add a RunnableLambda that logs intermediate state before the next step\n• Test all chains on the same input; compare outputs\n• Save as langchain_basics/chains.py" },
          ]
        },
        { id: "g7", day: 7, title: "LangChain Part 3: Document Loading, Chunking, Retrievers", topics: ["PyPDFLoader", "RecursiveCharacterTextSplitter", "ChromaDB"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LC Videos 11–15 (document loaders, text splitters, vector stores, retrievers)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Load a PDF with PyPDFLoader; split with RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50) — print first 5 chunks\n• Embed with OpenAIEmbeddings; store in ChromaDB; run .similarity_search(\"your question\", k=3)\n• Wrap as a retriever and test .invoke() — this becomes your Day 19 RAG node\n• Save as rag/document_pipeline.py" },
          ]
        },
        { id: "g8", day: 8, title: "LangChain Part 4: Tool Calling + LlamaIndex First Look", topics: ["@tool", "bind_tools()", "create_agent", "LlamaIndex Intro"],
          tasks: [
            { id: "v1", type: "video", label: "Video", description: "CX-LC Videos 16–18 (tool calling with @tool, bind_tools(), end-to-end agent)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0" },
            { id: "p", type: "paper", label: "Docs", description: "LlamaIndex — Getting Started in 5 minutes (docs, not video — read and run)", url: "https://docs.llamaindex.ai/en/stable/getting_started/starter_example/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Raw ReAct loop (no framework, do this first): implement a minimal ReAct agent using only the raw OpenAI/Anthropic SDK and a plain Python dict for state — manual Thought/Action/Observation loop, manual tool dispatch via if/elif, manual conversation history append. Get it working on 2 queries before touching LangChain. This is what LangChain's create_agent abstracts away (note: legacy AgentExecutor is deprecated in favor of create_agent) — build it once by hand so you know exactly what's happening underneath\n• LangChain tools: define search_documents(query) -> str and get_current_date() -> str using @tool; bind to LLM; build an agent with create_agent; test the same 3 queries and compare code volume/control to your raw version\n• LlamaIndex first look: install llama-index; load the same PDF via SimpleDirectoryReader; build a VectorStoreIndex; run a QueryEngine — compare answer quality to your LangChain retriever\n• Write notes/langchain_vs_llamaindex.md: what does LlamaIndex abstract that LangChain doesn't? When would you prefer one over the other?\n• Save as orchestrator/raw_react_loop.py, langchain_basics/agent.py, and llamaindex_basics/basic_query.py" },
          ]
        },
      ]
    },
    {
      id: "g-p4", title: "Phase 4 — LlamaIndex (Day 9) 🆕",
      days: [
        { id: "g9", day: 9, title: "LlamaIndex: Mini-Day and Framework Comparison", isNew: true, topics: ["VectorStoreIndex", "One Query Engine Pattern", "LangChain vs LlamaIndex"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "LlamaIndex Tutorial: Chat Engine & AI Agents Explained (~30–40m) — covers data connectors, indices, retrievers, query engines, and agents at a conceptual level", url: "https://www.youtube.com/watch?v=lOic_3bcxT8" },
            { id: "h", type: "hands_on", label: "Hands-on (deliberately light — ~1h)", description: "• Build one small RAG system: load documents from 2 sources (PDF + plain text) into a single VectorStoreIndex, run a QueryEngine against it\n• Pick ONE of SubQuestionQueryEngine or RouterQueryEngine to try hands-on (not both) — the point is seeing the pattern once, not exhaustively implementing every query engine variant\n• Skip building a full ReActAgent here — you already built a raw ReAct loop by hand on Day 8 and will build framework-based agents extensively in LangGraph starting Day 10\n• Write notes/framework_comparison.md as a comparison table, not prose: what abstraction does LlamaIndex provide vs LangChain? How does retrieval work in each? How is orchestration handled (LlamaIndex vs LangGraph)? When would you actually choose LlamaIndex in production?\n• Save as llamaindex_basics/mini_rag.py" },
          ]
        },
      ]
    },
    {
      id: "g-p5", title: "Phase 5 — LangGraph (Days 10–16)",
      days: [
        { id: "g10", day: 10, title: "LangGraph Part 1: Concepts and State Schema", topics: ["StateGraph", "TypedDict State"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LG Videos 0–4 (intro, GenAI vs Agentic AI, what is agentic, LangChain vs LangGraph, core concepts)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Draw your portfolio project architecture: nodes, edges, conditions — this becomes your README diagram\n• Define a TypedDict state schema: messages, query, retrieved_docs, tool_results, final_response, plan, iteration_count\n• Create a minimal StateGraph with two nodes and compile it — invoke and inspect the output state\n• Save as orchestrator/state.py and orchestrator/graph.py" },
          ]
        },
        { id: "g11", day: 11, title: "LangGraph Part 2: Sequential, Parallel, Conditional, Iterative Workflows", topics: ["Conditional Edges", "Iterative Loops"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LG Videos 5–8 (sequential, parallel, conditional, iterative workflows)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a 3-node sequential graph: classify_query → route_decision → respond\n• Add conditional routing: if query contains document keywords → retrieve, else → respond_directly\n• Add an iterative loop: if response length < 50 chars → loop back (max 2 retries)\n• Print full state after each node\n• Save as orchestrator/workflows.py" },
          ]
        },
        { id: "g12", day: 12, title: "LangGraph Part 3: Chatbot, Persistence, Multi-Turn Memory", topics: ["MemorySaver", "SqliteSaver", "thread_id"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LG Videos 9–11 (chatbot, persistence, Streamlit UI)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Add MemorySaver checkpointing; run 3 turns on the same thread_id — confirm state persists\n• Switch to SqliteSaver; kill and restart script — confirm conversation resumes\n• (Optional) Wire to a Streamlit UI\n• Save as orchestrator/graph_with_memory.py" },
          ]
        },
        { id: "g13", day: 13, title: "LangGraph Part 4: Streaming and Advanced State", topics: ["graph.stream()", "State Logging"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LG Videos 12–16 (streaming, advanced state management, SQLite integration)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Enable graph.stream() — print each event token-by-token\n• Add a RunnableLambda node that logs full state to state_log.jsonl after every node\n• Run a 5-turn conversation; inspect the log for incorrect state transitions\n• Save as orchestrator/streaming.py" },
          ]
        },
        { id: "g14", day: 14, title: "LangGraph Part 5: Tools Node, MCP Client, RAG Integration", topics: ["ToolNode", "MCP Summary"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LG Videos 17–19 (ToolNode, MCP Client, RAG using LangGraph)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Add a ToolNode wrapping your two tools from Day 8; add conditional routing after the agent node\n• Wire the retriever from Day 7 as a dedicated retrieve_node writing to state['retrieved_docs']\n• Test the full tool → retrieval → respond loop with 3 queries\n• Write a 1-page MCP summary (what it is, client-server model, when vs regular tools)\n• Save as orchestrator/tools_node.py" },
          ]
        },
        { id: "g15", day: 15, title: "LangGraph Part 6: HITL, Subgraphs, Memory Types", topics: ["HITL", "Subgraphs", "InMemoryStore"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LG Videos 20–24 (HITL, subgraphs, short-term and long-term memory)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Add a HITL interrupt before ToolNode; manually approve then resume\n• Extract retrieval logic into a retrieval_subgraph; attach to main graph\n• Add trim_messages capped at 10; run a 15-turn conversation and verify old messages drop\n• Add InMemoryStore for cross-thread long-term memory (user preferences)\n• Save as orchestrator/hitl.py and orchestrator/memory.py" },
          ]
        },
        { id: "g16", day: 16, title: "LangGraph Part 7: Capstone and Portfolio Integration", topics: ["Multi-step Planning", "Architecture Diagram"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CX-LG Videos 25+ (blog writer agent project)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement multi-step planning: research → summarise → draft\n• Add a plan field to state; planner node decomposes goal into steps; executor processes each\n• Run 3 end-to-end tests of the full graph (persistence, tools, retrieval, HITL, memory) — fix any breakage\n• Sketch a rough architecture diagram\n• Save as orchestrator/planner.py; update orchestrator/graph.py" },
          ]
        },
      ]
    },
    {
      id: "g-p6", title: "Phase 6 — Embeddings and Vector Databases (Days 17–18) 🆕",
      days: [
        { id: "g17", day: 17, title: "Embeddings Deep Dive: Models, Evaluation, and Chunking", isNew: true, topics: ["text-embedding-3-small", "MTEB Leaderboard", "Chunking Strategies", "Embedding Cache"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "James Briggs — Intro to Sentence Embeddings with Transformers — covers the evolution from RNNs to BERT-based sentence embeddings, cross-encoders, and a full Python implementation; skim the MTEB Leaderboard", url: "https://www.youtube.com/watch?v=WS1uVMGhlWQ" },
            { id: "p", type: "paper", label: "Docs", description: "MTEB Leaderboard — understand how embedding models are benchmarked", url: "https://huggingface.co/spaces/mteb/leaderboard" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Model comparison: embed 20 sentences with text-embedding-3-small, all-MiniLM-L6-v2, all-mpnet-base-v2, BAAI/bge-small-en-v1.5\n• Compute cosine similarity on 5 sentence pairs per model — this tells you about semantic similarity, but NOT which model is best for your RAG system specifically\n• Retrieval-quality evaluation (the part that actually matters for RAG): build a small labeled set of {query, ground_truth_doc_ids} pairs (10–15 queries against your own corpus), retrieve top-K with each embedding model, and compute Recall@K, Precision@K, MRR, and NDCG@K for each model — this is the real basis for choosing an embedding model, not sentence-pair similarity alone\n• Chunking strategies: compare fixed (300/0), overlapping (500/100), and sentence-level chunking on the same 5 queries — measure precision\n• Embedding caching: implement a dict cache keyed on text hash — verify repeated calls skip the API\n• Late chunking (bonus): read about it, explain in 3 sentences\n• Write notes/embedding_models.md: MTEB score vs cost vs speed vs your own Recall@K/NDCG@K numbers — which model for production RAG and why?\n• Save as rag/embeddings.py and eval/retrieval_benchmark.csv (query, model, recall_at_5, precision_at_5, mrr, ndcg_at_10) — you'll extend this same file on Days 20, 21, 37, and 38 as you improve retrieval" },
          ]
        },
        { id: "g18", day: 18, title: "Vector Databases: Qdrant + pgvector Deep, Pinecone/Weaviate/Chroma Conceptual", isNew: true, topics: ["Qdrant (Deep)", "pgvector (Deep)", "Pinecone/Weaviate/Chroma (Conceptual)"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "IBM Technology — What is a Vector Database? Powering Semantic Search & AI Applications — a thorough explainer going into how indexing and retrieval actually work", url: "https://www.youtube.com/watch?v=gl1r1XV0SLw" },
            { id: "p", type: "paper", label: "Docs", description: "Qdrant benchmarking methodology — compare configuration and trade-offs", url: "https://qdrant.tech/benchmarks/benchmarks-intro/" },
            { id: "h", type: "hands_on", label: "Hands-on (2 deep, 3 conceptual)", description: "• The four options aren't equally important to implement — two represent genuinely different architectures worth building by hand; the rest you should understand conceptually and be able to discuss in an interview\n• DEEP — Qdrant (Docker): create a collection, upsert 50 vectors with payloads, run must/should/must_not filtered searches; this is the 'dedicated vector DB' architecture\n• DEEP — pgvector: CREATE EXTENSION vector in Postgres; create a table with a vector column, run a hybrid query joining vector similarity with a normal relational WHERE clause; this is the 'vectors live inside your existing relational DB' architecture — an excellent interview discussion point (when do you NOT want a separate vector DB at all?)\n• Important: never hard-code dimension = 1536 — derive it from your embedding model's actual output shape (embedding_model.get_dimension() or len(embed(\"test\"))) so switching embedding models later doesn't silently break your schema\n• CONCEPTUAL ONLY — Pinecone, Weaviate, ChromaDB: read the comparison blog and note each one's positioning (Pinecone = fully managed cloud-only, Weaviate = open-source with built-in hybrid search, Chroma = simplest for prototyping) without building all three\n• Write notes/vector_db_comparison.md as a hosting/filtering/scale/free-tier comparison table, and explicitly answer: when would you choose pgvector over a dedicated vector DB, and vice versa?\n• Save as rag/vector_db_comparison.py\n• Bank the time you save here for Days 25–27 (multi-agent routing), which benefits far more from extra depth" },
          ]
        },
      ]
    },
    {
      id: "g-p7", title: "Phase 7 — RAG + Context Engineering (Days 19–22)",
      days: [
        { id: "g19", day: 19, title: "RAG Part 1: Production Ingestion", topics: ["Document Ingestion", "Metadata"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Krish Naik — Complete Agentic AI in 10 Hours [05:02:29 – ~06:05:00]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
            { id: "p", type: "paper", label: "Docs (safety net)", description: "LangChain document loaders and indexing docs — a single 10-hour video means specific timestamps can drift out of date; use this as the source of truth if the video's API calls look stale", url: "https://python.langchain.com/docs/how_to/#document-loaders" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a production ingestion pipeline for 10+ documents\n• Experiment with the 3 chunking strategies from Day 17 — select the best for your corpus\n• Add metadata (source_file, page_number, chunk_index) to every chunk\n• Store in ChromaDB or Qdrant (your choice from Day 18)\n• Save as rag/ingest.py" },
          ]
        },
        { id: "g20", day: 20, title: "RAG Part 2: Retrieval, Grounding, and Orchestrator Integration", topics: ["RAG Chain", "Faithfulness Grading"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Krish Naik — Complete Agentic AI in 10 Hours [~06:05:00 – 07:10:43]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
            { id: "p", type: "paper", label: "Docs (safety net)", description: "LangChain retrieval concepts — use two-step RAG as the baseline; agentic retrieval is optional", url: "https://docs.langchain.com/oss/python/langchain/retrieval" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build the full RAG chain: retriever → format_docs → prompt → llm → parser\n• Add metadata filtering based on query context\n• Wire the upgraded retriever into retrieve_node in your orchestrator\n• Add citations to the response — this is the difference between a grounded RAG system and a chatbot connected to a vector DB. Force the LLM's output through a structured schema like {answer: str, citations: [{document: str, page: int, chunk_id: str}]}, and populate citations from the actual chunks that were retrieved and used, not from the LLM's own claim\n• Run 5 queries — manually grade each for faithfulness and hallucination, and verify every citation in the output actually traces back to a retrieved chunk\n• Save results in eval/manual_rag_eval.md\n• Save as rag/retriever.py" },
          ]
        },
        { id: "g21", day: 21, title: "Context Engineering: HyDE, RAG-Fusion, Query Rewriting, Prompt Caching", isNew: true, topics: ["HyDE", "RAG-Fusion", "Reciprocal Rank Fusion", "Prompt Caching"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Advance RAG Course: Master All RAG Retrieval & Reranking Techniques in One Video — a full course-style walkthrough covering HyDE, RAG-Fusion, and query transformation with working code", url: "https://www.youtube.com/watch?v=_kpxLkH5vY0" },
            { id: "p", type: "paper", label: "Docs", description: "Anthropic Prompt Caching docs", url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• HyDE: generate a hypothetical answer, embed it as the query vector\n• Query rewriting: rewrite the query into 3 alternative phrasings; implement query_expand(query, n=3) -> list[str]\n• RAG-Fusion: retrieve per rewritten query, apply Reciprocal Rank Fusion — implement rag_fusion(queries, retriever)\n• Don't assume any of these automatically improve things — extend the eval/retrieval_benchmark.csv you started on Day 17 into a proper comparison table across systems: Dense (baseline), HyDE, RAG-Fusion, and (once you reach Day 37) Hybrid+reranker. For each system record Recall@5, NDCG@10, faithfulness (manual grade), latency, and estimated cost per query on the same 10–15 test queries. A HyDE or RAG-Fusion upgrade that doesn't show up in this table shouldn't be kept just because it 'sounds more advanced' — this table, not a single improved example, is your actual portfolio evidence\n• Prompt caching: mark the static system prompt portion with cache_control; measure latency reduction on repeated calls\n• Context window management: implement compress_context(messages, max_tokens=4000) keeping last 3 verbatim, summarising older ones\n• Conversation summarisation: at 15 messages, have a summarise_node compress history into 5 sentences in state['summary']\n• Wire whichever strategy actually wins on your table into retrieve_node as the default — not automatically HyDE or RAG-Fusion\n• Write notes/context_engineering.md: context compression vs summarisation — when to use each? Plus your actual comparison table results\n• Save as rag/advanced_retrieval.py and update eval/retrieval_benchmark.csv" },
          ]
        },
        { id: "g22", day: 22, title: "Vectorless RAG: BM25 and Keyword Fallback", topics: ["BM25", "Retrieval Routing"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Krish Naik — Complete Agentic AI in 10 Hours [07:10:43 – 08:02:11]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
            { id: "p", type: "paper", label: "Docs (safety net)", description: "rank_bm25 GitHub README — quick reference for the BM25Okapi API if the video's exact calls are outdated", url: "https://github.com/dorianbrown/rank_bm25" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Install rank_bm25; implement BM25Retriever over your corpus\n• Add as a fallback path: short/keyword-heavy queries → BM25, semantic queries → vector\n• Run 5 tests (2 keyword, 2 semantic, 1 ambiguous) — compare chunk quality\n• Write notes/retrieval_strategy.md as an interview cheat sheet: BM25 vs vector vs hybrid\n• Save as rag/bm25_retriever.py" },
          ]
        },
      ]
    },
    {
      id: "g-p8", title: "Phase 8 — Deep Agents and Agentic Patterns (Days 23–24)",
      days: [
        { id: "g23", day: 23, title: "Deep Agents: Multi-Step Planning and Self-Evaluation", topics: ["JSON Planning", "Self-Evaluator"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Krish Naik — Complete Agentic AI in 10 Hours [08:02:11 – 08:45:43]", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
            { id: "p", type: "paper", label: "Docs (safety net)", description: "LangGraph 'How to add planning' / structured output guide — reference if the video's plan-executor pattern doesn't line up with the current API", url: "https://langchain-ai.github.io/langgraph/how-tos/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Extend the planner node to output a JSON plan: {\"steps\": [\"step1\", \"step2\", \"step3\"]}\n• Add a plan_executor node that iterates steps, updating state['completed_steps']\n• Add a self_evaluator node: scores the final response 1–5; if < 3, re-executes the weakest step (max 2 retries)\n• Test with: \"Find info on X from my documents, summarise it, draft a 3-bullet email\"\n• Save as orchestrator/deep_agent.py" },
          ]
        },
        { id: "g24", day: 24, title: "Agentic Design Patterns: Reflexion, Plan-Execute, Skeleton-of-Thought", isNew: true, topics: ["Reflexion", "Plan-Execute", "Skeleton-of-Thought", "Supervisor Pattern"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Agentic AI Design Patterns — Andrew Ng's 4 patterns video (~30m)", url: "https://www.youtube.com/watch?v=sal78ACtGTc" },
            { id: "v2", type: "video", label: "Video 2", description: "LangChain — Reflection Agents (Basic Reflection, Reflexion arXiv:2303.11366, and LATS) (~21m)", url: "https://www.youtube.com/watch?v=v5ymBTXNqtk" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Reflexion pattern: implement reflexion_loop(task, agent, max_turns=3) — attempt, critique, revise, repeat until it passes\n• Plan-and-Execute: two-model pipeline — cheap planner outputs JSON plan, executor carries out each step with a different system prompt\n• Skeleton-of-Thought: generate a skeleton first, then elaborate each point independently and in parallel; measure latency improvement\n• Multi-agent supervisor: implement a supervisor_node routing sub-tasks to researcher_agent, writer_agent, critic_agent\n• Write notes/agentic_patterns.md comparing all 5 patterns: problem solved, when to use, what it costs\n• Save as orchestrator/patterns.py" },
          ]
        },
      ]
    },
    {
      id: "g-p9", title: "Phase 9 — Multi-Agent Frameworks (Days 25–27)",
      days: [
        { id: "g25", day: 25, title: "CrewAI: Multi-Agent Teams (Conceptual)", topics: ["CrewAI Agents", "Tasks", "Crew"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CrewAI Tutorial: Complete Crash Course — Brandon Hancock", url: "https://www.youtube.com/watch?v=sPzc6hMg7So" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• In scratch/crewai_demo.py: define 3 agents (researcher, writer, reviewer), 3 tasks, run the crew on a topic\n• Compare to your Plan-Execute pattern from Day 24: write notes/crewai_vs_langgraph.md — what does CrewAI abstract away? What control is lost?" },
          ]
        },
        { id: "g26", day: 26, title: "AutoGen: Modern AgentChat Architecture", topics: ["autogen-agentchat", "AssistantAgent", "RoundRobinGroupChat"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Krish Naik — Agentic AI With AutoGen Crash Course: Install → Architecture → Models (~1.5h) — follow the hands-on note below to use the current autogen-agentchat 0.4+ package", url: "https://www.youtube.com/watch?v=yDpV_jgO93c" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Important version note: AutoGen went through a full rewrite in version 0.4. The old pip install pyautogen line (and bare UserProxyAgent/AssistantAgent from the pyautogen package) is the legacy 0.2 branch — still maintained, but no longer where new development happens. Install the current stack instead: pip install autogen-agentchat autogen-ext[openai]\n• Run an AssistantAgent from autogen_agentchat.agents with an OpenAIChatCompletionClient from autogen_ext.models.openai — this is the current recommended starting point (AgentChat), not the raw event-driven core layer\n• Add a code-execution tool; test a query that makes the agent write and execute Python\n• Write notes/autogen_notes.md: what changed between AutoGen 0.2 and 0.4? Why does a framework this popular do a ground-up rewrite? What's the AgentChat vs core-layer distinction?" },
          ]
        },
        { id: "g27", day: 27, title: "Multi-Agent Architecture: Native LangGraph Supervisor (No New Framework)", topics: ["Supervisor Pattern in Raw LangGraph", "Framework Comparison"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on (no new framework today — this is the point)", description: "• Rather than a second day of a third framework, implement the supervisor/researcher/coder/critic pattern directly in LangGraph using only what you already know: a supervisor node that routes to specialist nodes based on task type, each specialist node with its own system prompt and tools\n• This proves you understand the underlying pattern (routing, state, delegation) rather than just knowing which framework's syntax to use for it\n• Also try a RoundRobinGroupChat in autogen-agentchat with 3 agents (researcher, coder, critic) for direct comparison — trace turn-taking\n• Write notes/three_frameworks_comparison.md: LangGraph (raw) vs CrewAI vs AutoGen across control granularity, state management, debugging, production readiness, interview signal — you should now be able to explain how the same supervisor pattern looks in all three, because you built it by hand once" },
          ]
        },
      ]
    },
    {
      id: "g-p10", title: "Phase 10 — Fine-Tuning (Days 28–29) 🆕",
      days: [
        { id: "g28", day: 28, title: "Fine-Tuning Part 1: When to Fine-Tune, and Modern SFT with TRL", isNew: true, topics: ["SFT", "TRL SFTTrainer", "Alpaca Format", "Decision Framework"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Andrej Karpathy — Fine-tuning LLMs, from the 'Deep Dive into LLMs' series — covers the decision framework and SFT conceptually; the hands-on below uses the current Hugging Face fine-tuning stack rather than a bare Trainer loop", url: "https://youtu.be/zjkBMFhNj_g" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Decision framework: write notes/finetune_vs_rag.md as a decision tree (RAG for dynamic knowledge, fine-tuning for consistent style/format, both together for style+knowledge)\n• SFT dataset format: create 50 instruction-following examples in Alpaca format {instruction, input, output}\n• Fine-tune with TRL's SFTTrainer (not a bare Trainer loop — SFTTrainer is the current standard for instruction fine-tuning and handles prompt formatting/packing for you) on a small modern instruct-capable model (a 0.5B–1.5B class model such as Qwen2.5-0.5B-Instruct — pick whatever your hardware can run; the exact model matters less than using the current training API correctly)\n• Generate 5 samples from base vs fine-tuned model — show the style difference\n• Evaluation: compare base vs fine-tuned on 5 held-out examples, measure ROUGE-L\n• Save as finetune/sft_trl.py" },
          ]
        },
        { id: "g29", day: 29, title: "Fine-Tuning Part 2: LoRA/QLoRA with PEFT, DPO (Conceptual)", isNew: true, topics: ["LoRA (PEFT)", "QLoRA", "DPO (Conceptual/Optional)"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Umar Jamil — LoRA: Low-Rank Adaptation of Large Language Models (Explained visually + PyTorch code from scratch) (~27m)", url: "https://www.youtube.com/watch?v=PXWYUTMt-AU" },
            { id: "v2", type: "video", label: "Video 2", description: "DPO Explained — quickly (~20m) — watch for concepts; today's DPO work is conceptual/optional, see below", url: "https://www.youtube.com/watch?v=hvGa5Mba4c8" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• LoRA via PEFT: apply LoraConfig(r=8, lora_alpha=32, target_modules=[q_proj,v_proj]) to the same small model from Day 28\n• Count total vs trainable params (LoRA should be <5%); train on Day 28's 50 examples with TRL's SFTTrainer + your PEFT config, compare output quality to full SFT\n• QLoRA: load in 4-bit with bitsandbytes, apply LoRA on top; measure GPU memory reduction\n• Merge and save: .merge_and_unload(), save to disk, load and run inference to confirm it works\n• DPO (conceptual first, hands-on only if you have GPU access beyond a free Colab-class runtime): understand what TRL's DPOTrainer optimizes for and how it consumes {prompt, chosen, rejected} preference data with PEFT/quantization support. If you have adequate compute, create a 10-example preference dataset and run DPOTrainer for 1 epoch — but a 10-example run proves you can call the API, not that DPO 'works'; don't oversell this artifact\n• Write notes/lora_explained.md: what does low-rank decomposition decompose? Why does r=8 work as well as full fine-tuning?\n• Save as finetune/lora_peft.py and (optional) finetune/dpo.py" },
          ]
        },
      ]
    },
    {
      id: "g-p11", title: "Phase 11 — Multimodal AI (Day 30) 🆕",
      days: [
        { id: "g30", day: 30, title: "Multimodal AI: Vision Models, Native Document Understanding, Multimodal RAG", isNew: true, topics: ["Vision API (Provider-Neutral)", "Native Document Understanding", "Multimodal RAG", "OCR + LLM Pipeline"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "GPT4 Vision API Python Tutorial (~15m) — treat the concepts as provider-neutral; you'll compare across providers below rather than committing to one", url: "https://www.youtube.com/watch?v=W3W_BfFc-h4" },
            { id: "p", type: "paper", label: "Docs", description: "Anthropic's Vision API docs, plus Google's Gemini document understanding docs — Gemini's current API supports native long-document PDF understanding (text, images, diagrams, charts, tables together) rather than treating a PDF as a stack of separate images", url: "https://docs.anthropic.com/en/docs/build-with-claude/vision" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Core (Session A — ~2h): send an image via base64 to a vision-capable model for a 3-turn Q&A; run the three-way document extraction comparison on a table/chart-heavy PDF — (1) traditional OCR/PyPDF text extraction, (2) page-as-image through a vision model, (3) native multimodal document understanding (e.g. Gemini's document API) — comparing accuracy, cost, latency, and table fidelity; build Multimodal RAG where image chunks get vision-generated descriptions embedded alongside text chunks\n• Stretch (Session B — separate sitting): build a mixed-media classification pipeline extracting video frames (opencv, 1 frame/sec) plus static images and PDFs, sending each through a vision model to extract structured features, then routing/classifying items by combined visual + textual signal\n• Write notes/multimodal.md: OCR vs vision-model vs native-document-understanding — cost/accuracy/layout-fidelity trade-offs, and what changes when the input is a video frame vs a static document\n• Save as multimodal/document_extraction_comparison.py, multimodal/vision_rag.py, and multimodal/mixed_media_classifier.py" },
          ]
        },
      ]
    },
    {
      id: "g-p12", title: "Phase 12 — Safety, Guardrails, and Agent Security (Days 31–32)",
      days: [
        { id: "g31", day: 31, title: "Guardrails: Input/Output Validation", topics: ["input_guard", "output_guard", "PII Detection"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Krish Naik — Guardrails with LangChain: A Complete Crash Course for Building Safe AI Agents (~38m)", url: "https://www.youtube.com/watch?v=ruiLq0OzjkI" },
            { id: "p", type: "paper", label: "Docs (safety net)", description: "Guardrails AI docs — input/output validator reference if the video's approach needs a current API check", url: "https://www.guardrailsai.com/docs" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Add an input_guard node: reject injection patterns, validate query length and type\n• Add an output_guard node: validate against a Pydantic model, reject incomplete responses, block PII patterns\n• Write 5 adversarial inputs — confirm all are caught\n• Save as guardrails/input_guard.py and guardrails/output_guard.py" },
          ]
        },
        { id: "g32", day: 32, title: "Agent Security: Prompt Injection Defense and Attack Patterns", isNew: true, topics: ["Direct/Indirect Injection", "Jailbreak Defense", "OWASP LLM Top 10", "Automated Red-Teaming (Garak)"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "OWASP LLM01:2025 Prompt Injection Explained - Attacks, Examples, and Defenses (~20–25m) + read OWASP LLM Top 10", url: "https://www.youtube.com/watch?v=yTUaOiCaHLY" },
            { id: "p", type: "paper", label: "Docs", description: "OWASP LLM Top 10", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/" },
            { id: "h", type: "hands_on", label: "Hands-on — Core (Session A: Injection Defense)", description: "• Attack catalogue: implement and test 5 patterns then defend each — direct injection, indirect injection via a retrieved document, jailbreak framing (DAN-style), context overflow with a long malicious document, role confusion\n• Defense: detect_injection(text) -> bool with regex + LLM classifier scoring injection probability\n• sanitise_retrieved_content(chunks) -> list[str] stripping anything resembling a system instruction\n• instruction_hierarchy_prompt(): make explicit that core instructions always take precedence over retrieved/user content\n• Add a security_layer node at graph start running all checks before any LLM call\n• Jailbreak resistance test: run 10 adversarial prompts with and without the security layer — show the success rate drops\n• Write notes/agent_security.md: direct vs indirect injection — why is indirect harder to defend against?\n• Save as guardrails/security.py" },
            { id: "v2", type: "video", label: "Video 2 (Red-Teaming)", description: "AI Red Teaming 101: finding LLM flaws with GARAK (~20m) — standard tooling for automated vulnerability scanning, referenced across several community AI-engineering learning paths", url: "https://www.youtube.com/watch?v=L_VN-1OfgJg" },
            { id: "h2", type: "hands_on", label: "Hands-on — Stretch (Session B: Garak Red-Teaming)", description: "• Optional second sitting if over 3h — install NVIDIA's garak; point it at one of your own agent's endpoints (or a local open-weight model) using its REST generator\n• Run a scan with a handful of probe categories relevant to your project (e.g. promptinject, dan, encoding) and review the generated HTML report — note the 'vulnerable' rows\n• Pick 2 vulnerabilities Garak found that your manual attack catalogue didn't cover — add defenses for those specific patterns to your security_layer node\n• Write notes/automated_red_teaming.md: difference between manual adversarial testing and automated scanning with Garak — why a production team wants both (Garak as a regression check in CI, manual/PyRIT-style testing for novel multi-turn attacks)\n• Save as guardrails/garak_scan_report.html" },
            { id: "h3", type: "hands_on", label: "Hands-on — Core (Session A: Tool Permissions)", description: "• Prompt-injection defense alone isn't a complete security story — it doesn't cover what happens if an untrusted instruction DOES get through and reaches a tool call. Add a permission layer for every tool in your project, not just text filtering\n• Classify every tool you've built into a tier: read-only/safe (auto-approved, e.g. search_documents), sensitive (requires HITL approval, e.g. send_email), and forbidden-autonomous (never runs without a human explicitly triggering it, e.g. delete_file or execute_sql)\n• Implement tool_permission_check(tool_name, args) -> Literal['allow', 'require_approval', 'deny'] and wire it into your ToolNode/security_layer so a tool call is checked against its tier before execution, not just the surrounding text\n• Add argument validation for at least one tool (e.g. reject a SQL tool call containing DROP/DELETE outside an explicit admin context)\n• Simulate one data-exfiltration attempt: a retrieved document instructs the agent to email its contents to an external address — confirm your tier system blocks or requires approval for the send_email call even though the injected text itself might slip past your text-based filters\n• Write notes/tool_security.md: least-privilege tool access, why text-based injection defense and tool-level permissions are two separate layers, and OWASP's Top 10 for agentic applications as the reference point for this broader threat model\n• Save as guardrails/tool_permissions.py" },
          ]
        },
      ]
    },
    {
      id: "g-p13", title: "Phase 13 — Evaluation (Days 33–35)",
      days: [
        { id: "g33", day: 33, title: "LLM Evaluation Theory and Metric Selection", topics: ["Metric Selection", "Golden Q&A Pairs"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Logical Lenses — RAG Evaluation: Precision, Recall, Faithfulness, RAGAS Explained Clearly (~12m)", url: "https://www.youtube.com/watch?v=7_LTU0LA374" },
            { id: "p", type: "paper", label: "Docs (safety net)", description: "DeepEval metrics reference — cross-check the metric definitions from the video against the current library docs before committing to your metric_selection.md", url: "https://deepeval.com/docs/metrics-introduction" },
            { id: "h", type: "hands_on", label: "Hands-on (no code — deliberate thinking)", description: "• For each node in your orchestrator, write which metric applies and why\n• Write 10 golden Q&A pairs from your document corpus\n• Save as eval/metric_selection.md and eval/golden_set.json" },
          ]
        },
        { id: "g34", day: 34, title: "RAGAS: RAG-Specific Evaluation Framework", isNew: true, topics: ["Faithfulness", "Answer Relevancy", "Context Precision/Recall", "AspectCritic"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "NeuralNine — Evaluate AI Agents in Python with Ragas (~22m) + read RAGAS docs", url: "https://www.youtube.com/watch?v=dOKHuw52YTA" },
            { id: "p", type: "paper", label: "Docs", description: "RAGAS docs", url: "https://docs.ragas.io/en/latest/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Install ragas; understand how it differs from DeepEval (purpose-built LLM-as-judge for RAG) — configure a cheap/fast judge model (e.g. gpt-4o-mini or local Ollama/vLLM) so repeated eval runs stay under a few cents\n• Build a RAGAS dataset from your 10 golden pairs: question, answer, contexts, ground_truth\n• Run 4 metrics: faithfulness, answer_relevancy, context_precision, context_recall\n• Compare scores before and after your Day 21 HyDE/RAG-Fusion upgrade — show improvement\n• LLM-as-judge: implement a custom AspectCritic judge for a 'safety' criterion (does the response avoid unstated claims?)\n• Write notes/ragas_vs_deepeval.md: what does RAGAS do that DeepEval doesn't?\n• Structure your results as {metric_name: score} dicts, not just printed output — Day 39 wires these directly into LangSmith as run-level metadata\n• Save as eval/ragas_eval.py" },
          ]
        },
        { id: "g35", day: 35, title: "DeepEval Hands-On and Adversarial Testing", topics: ["DeepEval", "pytest Integration", "Adversarial Testing"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "DeepEval for RAG (~20 min)", url: "https://www.youtube.com/watch?v=3g5CbfXsm_8" },
            { id: "v2", type: "video", label: "Video 2", description: "Step-by-step RAG eval (~20 min)", url: "https://www.youtube.com/watch?v=JZVz8FatTK4" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Install deepeval (set a cheap/fast judge model like gpt-4o-mini or local Ollama/vLLM for CI/dev loops); write eval/test_rag.py: faithfulness, answer relevancy, contextual precision, contextual recall against 10 golden pairs\n• Write eval/test_adversarial.py: 5 adversarial prompts — confirm input_guard catches all 5\n• Run pytest eval/ — fix all failures\n• Save results in eval/results_baseline.json in the same {metric_name: score} shape as Day 34's RAGAS output — Day 39 pushes both sets of scores into LangSmith together" },
          ]
        },
      ]
    },
    {
      id: "g-p14", title: "Phase 14 — Consolidation and Protocols (Days 36–37)",
      days: [
        { id: "g36", day: 36, title: "Consolidation: Repo Polish, Architecture Diagram, and Protocol Overview", topics: ["Repo Polish", "PydanticAI Overview", "DSPy Mention"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Krish Naik — Complete Agentic AI in 10 Hours [10:30:25 – end] (LLM Gateways — optional)", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k" },
            { id: "p", type: "paper", label: "Docs", description: "PydanticAI docs — read for 30 minutes to inform notes/pydanticai.md", url: "https://ai.pydantic.dev/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Clean up repo: docstrings, naming, remove dead code\n• Write README.md with architecture diagram, installation, usage examples, and a cost/latency/quality benchmark table (Dense vs HyDE vs Hybrid+Rerank vs GraphRAG from eval/retrieval_benchmark.csv)\n• PydanticAI overview: write 10 lines comparing it to LangGraph in notes/pydanticai.md\n• DSPy mention: read DSPy in 5 minutes, note in notes/alternative_frameworks.md\n• One complete end-to-end run of your full project — record output" },
          ]
        },
        { id: "g37", day: 37, title: "Hybrid Search and Reranking", topics: ["Hybrid Search", "Cross-Encoder Reranker"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Complete Guide to Hybrid Search in RAG (BM25 + Embeddings + Reranker)", url: "https://www.youtube.com/watch?v=XvKiTfd6Xvo" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Upgrade retrieve_node to hybrid retrieval: BM25 + vector, merged with Reciprocal Rank Fusion\n• Add a cross-encoder reranker (cross-encoder/ms-marco-MiniLM-L-6-v2) — keep only top-3 after reranking\n• Compare contextual precision against your Day 34 RAGAS baseline\n• Save as rag/hybrid_retriever.py" },
          ]
        },
      ]
    },
    {
      id: "g-p15", title: "Phase 15 — Advanced Retrieval and Observability (Days 38–39)",
      days: [
        { id: "g38", day: 38, title: "Graph-Based Retrieval and GraphRAG", topics: ["Knowledge Graph", "2-hop Traversal"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Building Knowledge Graph for RAG with LangChain and Neo4j", url: "https://www.youtube.com/watch?v=2ZIyq3LmUB0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Extract ~20 entity-relationship triples from your corpus using an LLM prompt\n• Build a simple graph (Python dict) and a graph_query(entity) -> list[str] function (2-hop traversal)\n• Add as a third retrieval path: named entity queries → graph\n• Write notes/graphrag_explanation.md: when does GraphRAG outperform vector RAG?\n• Save as rag/graph_retriever.py" },
          ]
        },
        { id: "g39", day: 39, title: "Observability and Monitoring: LangSmith + Langfuse", topics: ["LangSmith Tracing", "Langfuse", "Production Alerts"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "LangSmith: Observability for AI Agents", url: "https://www.youtube.com/watch?v=gOK65vR0hIY" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Set up LangSmith tracing (LANGCHAIN_TRACING_V2=true); run 5 queries; inspect traces (latency per node, token cost, LLM calls)\n• Create a LangSmith dataset from your 10 golden Q&A pairs; run as a dataset run\n• Close the evaluation loop: load your Day 34 RAGAS scores and Day 35 DeepEval scores, attach them to the corresponding LangSmith runs as run metadata/tags (client.update_run(..., extra={\"ragas\": {...}, \"deepeval\": {...}})) so faithfulness/precision/recall are visible directly on each trace, not just in local JSON files\n• Langfuse (alternative): sign up for the free tier, instrument one endpoint with langfuse.trace()\n• Write notes/observability_notes.md: what would you alert on in production? (latency >2s, faithfulness <0.7, cost per query >$0.01) — now that scores live on the trace, sketch how a dashboard would filter for runs below threshold" },
          ]
        },
      ]
    },
    {
      id: "g-p16", title: "Phase 16 — Deployment (Days 40–41)",
      days: [
        { id: "g40", day: 40, title: "API Deployment with FastAPI", topics: ["FastAPI", "Pydantic Validation"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Build AI Agents with LangGraph, FastAPI and Next.js — FastAPI portion", url: "https://www.youtube.com/watch?v=B3PT5_ALg94" },
            { id: "h", type: "hands_on", label: "Hands-on (fast-track on the parts you've seen before)", description: "• You've already built request/response patterns repeatedly by this point — wrap the basics quickly, then spend the saved time on the security additions below, which are new\n• Wrap orchestrator in FastAPI: POST /chat (query + thread_id → answer + sources), GET /health\n• Add Pydantic request validation and one structured error handler (HTTP 500 with a JSON body)\n• Add API key authentication: a simple X-API-Key header check via a FastAPI dependency, rejecting requests with a 401 if missing/invalid — this is the minimum bar for an API you'd call 'production'\n• Add rate limiting per API key (e.g. slowapi or a simple in-memory token bucket) and confirm a burst of requests gets a 429\n• Add CORS configuration explicitly (don't leave it wide open with allow_origins=[\"*\"] — restrict to your actual frontend origin)\n• Test with curl: 3 queries on same thread_id with a valid key — confirm multi-turn over HTTP; then test one request with a missing/invalid key and confirm it's rejected\n• Write notes/api_security.md: API keys vs JWT — when would you need the latter (multi-tenant user identity) vs the former (service-to-service)?\n• Save as api/main.py and api/auth.py" },
          ]
        },
        { id: "g41", day: 41, title: "Docker and Cloud Deployment", isNew: true, topics: ["Dockerfile", "docker-compose", "Railway/Render/GCP"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Docker Tutorial for Beginners — A Full DevOps Course on How to Run Applications in Containers — watch only the core containerisation section (~40–45m: images, containers, Dockerfile, docker build/run), not the entire course", url: "https://www.youtube.com/watch?v=fqMOX6JJhGo" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write a Dockerfile (python:3.11-slim base, install requirements, uvicorn entrypoint on port 8000)\n• Build and run: docker build -t research-agent . then docker run -p 8000:8000 --env-file .env research-agent\n• Docker Compose: spin up FastAPI app + local Qdrant instance together\n• Deploy (choose one): Railway (auto-detects Dockerfile), Render (free tier), or GCP Cloud Run (professional)\n• Add the live deployment URL to your README\n• Write notes/deployment_notes.md: which env vars must never go into a Docker image? How do you handle secrets in production?\n• Save as Dockerfile, docker-compose.yml" },
          ]
        },
      ]
    },
    {
      id: "g-p17", title: "Phase 17 — Protocols and Final Topics (Days 42–44)",
      days: [
        { id: "g42", day: 42, title: "MCP Deep Dive and Regression Testing in CI", topics: ["MCP", "GitHub Actions CI"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CX-LG V18 — re-watch MCP Client using LangGraph with fresh eyes", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL" },
            { id: "v2", type: "video", label: "Video 2", description: "How Model Context Protocol (MCP) actually works — Google", url: "https://www.youtube.com/watch?v=cGuyrANVi4A" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Wire Day 35 DeepEval tests into pytest eval/ -v --tb=short\n• Write .github/workflows/eval.yml with on: [push] → pytest eval/ and add the eval-gated GitHub Actions status badge to README.md\n• Write notes/mcp_interview_prep.md: MCP client-server model, tool manifest, how MCP differs from regular function calling, why it enables cross-framework interoperability" },
          ]
        },
        { id: "g43", day: 43, title: "A2A Protocol, PydanticAI, and Production Agent UX", isNew: true, topics: ["Agent Cards", "Task Lifecycle", "MCP vs A2A", "PydanticAI"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Google A2A Protocol Explained: Tutorial, Demo, & How It Works with MCP & AI Agents (~20m)", url: "https://www.youtube.com/watch?v=GUozMSpnmcc" },
            { id: "v2", type: "video", label: "Video 2", description: "How to Build AI Agents with PydanticAI (Beginner Tutorial) (~20m)", url: "https://www.youtube.com/watch?v=zcYtSckecD8" },
            { id: "p", type: "paper", label: "Docs", description: "A2A Protocol spec at a2a-protocol.org", url: "https://a2a-protocol.org" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• A2A Protocol: build a conceptual understanding of Agent Cards (capabilities JSON), task lifecycle (submitted → working → completed/failed), SSE streaming, and MCP vs A2A (model↔tool vs agent↔agent)\n• PydanticAI micro-demo: write a 30-line agent with a Pydantic result_type — validate output and handle parsing or refusal failures; schema validity is not factual correctness\n• Agent UX considerations: write notes/agent_ux.md covering progress indicators, graceful failure messages, streaming partial results\n• Production checklist: write notes/production_checklist.md (secrets in env vars, rate limits with backoff, token budgets, timeouts, logging, CI eval passing, Docker builds, health endpoint)\n• Save as notes/a2a_protocol.md and notes/agent_ux.md" },
          ]
        },
        { id: "g44", day: 44, title: "Final Mock Interviews and System Run", topics: ["End-to-End Run", "10 Interview Questions", "Final Checklist"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Complete end-to-end run: raw query → FastAPI → orchestrator → LangSmith trace — record the trace URL\n• System design exercise (this was missing before — do it once, out loud, on a whiteboard or paper): design a research assistant serving 100,000 documents and 10,000 daily users. Sketch client → API gateway → agent layer → (retrieval + tools) → LLM → evaluation → observability, and be ready to discuss scaling, caching, retries/rate limits, cost control, model routing/fallbacks, and data isolation between tenants\n• Answer these questions out loud from memory, using your own project as the example wherever possible:\n\nTier A — Fundamentals: What is a transformer? What is attention, at a high level? What is an embedding? What does cosine similarity measure? What does temperature control? What is tokenization? What is a context window?\n\nTier B — AI Engineering: Why RAG over just a bigger context window? Why hybrid search over pure vector search? Why reranking? Why did you choose LangGraph over a simpler chain? How do you evaluate retrieval quality (Recall@K/NDCG@K, not just vibes)? How do you control per-query cost? How do you handle a tool call failing mid-agent-run? How does your agent defend against indirect prompt injection? What's the difference between MCP and A2A? When would you fine-tune instead of using RAG?\n\nTier C — System Design: Walk through the research-assistant design above. How would you reduce agent latency from 5s to 2s? How would you scale retrieval to 1M+ documents? How would you secure a tool that can delete data? How would you design an eval pipeline that gates deployment in CI?\n\n• Final repo checklist: README with diagram/usage/live URL, cost/latency/quality benchmark table (Dense vs HyDE vs Hybrid+Rerank vs GraphRAG), and passing eval-gated GitHub Actions badge; pytest eval/ passes with 0 failures, docker-compose up starts app+DB, curl /health returns 200 (with a valid API key), LangSmith traces visible for ≥5 runs with RAGAS/DeepEval scores attached, notes/ folder complete, RAGAS baseline documented, eval/retrieval_benchmark.csv shows the Recall@K/NDCG@K progression from Day 17 through Day 37" },
          ]
        },
      ]
    },
  ]
};

course.resources = {
  sourceGuide: [
    { label: "KN — Krish Naik: Complete Agentic AI in 10 Hours", url: "https://www.youtube.com/watch?v=rV3HJ4LEZ7k", description: "RAG, Vectorless RAG, Deep Agents, Guardrails, Evaluation, Gateways." },
    { label: "CX-LC — CampusX: GenAI using LangChain", url: "https://youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0", description: "LangChain (Days 5–8)." },
    { label: "CX-LG — CampusX: Agentic AI using LangGraph", url: "https://youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL", description: "LangGraph (Days 10–16), MCP, LangSmith." },
  ],
  jdCoverage: [
    { requirement: "LLM API integration (OpenAI Responses API, Chat Completions, Anthropic SDKs)", coveredOn: "Day 3" },
    { requirement: "Advanced prompt engineering and reasoning strategies (structured output, ReAct, reflection, CoT/ToT)", coveredOn: "Day 4" },
    { requirement: "Tool-calling frameworks (Python tools, APIs, backend actions)", coveredOn: "Days 5–8" },
    { requirement: "Multi-step reasoning, memory, tool usage", coveredOn: "Days 10–16" },
    { requirement: "Context managers, planning modules, stateful agent flows", coveredOn: "Days 10–16, 23" },
    { requirement: "LlamaIndex as a data + agent framework", coveredOn: "Days 8–9" },
    { requirement: "Embeddings — models, evaluation, production (Recall@K, NDCG@K)", coveredOn: "Day 17" },
    { requirement: "Vector databases (Qdrant, pgvector deep; Pinecone/Weaviate/Chroma conceptual)", coveredOn: "Day 18" },
    { requirement: "Context engineering, HyDE, RAG-Fusion, prompt caching", coveredOn: "Day 21" },
    { requirement: "RAG pipelines with vector databases and document stores", coveredOn: "Days 19–20" },
    { requirement: "Hybrid search", coveredOn: "Day 37" },
    { requirement: "Retrieval ranking, context compression, relevance scoring", coveredOn: "Day 37" },
    { requirement: "Graph-based querying", coveredOn: "Day 38" },
    { requirement: "Agentic design patterns (ReAct, Reflexion, Plan-Execute)", coveredOn: "Day 24" },
    { requirement: "Multi-agent frameworks (CrewAI, AutoGen)", coveredOn: "Days 25–27" },
    { requirement: "Fine-tuning (SFT, LoRA, QLoRA, DPO)", coveredOn: "Days 28–29" },
    { requirement: "Multimodal AI and document intelligence", coveredOn: "Day 30" },
    { requirement: "Guardrails / output validation", coveredOn: "Day 31" },
    { requirement: "Prompt injection defense and agent security", coveredOn: "Day 32" },
    { requirement: "Evaluation frameworks (DeepEval, RAGAS)", coveredOn: "Days 33–35" },
    { requirement: "Automated testing: adversarial / regression", coveredOn: "Day 35" },
    { requirement: "Dashboards and metrics for monitoring quality", coveredOn: "Day 39" },
    { requirement: "API endpoints, orchestration layers, scalable pipelines", coveredOn: "Day 40" },
    { requirement: "Docker containerisation and cloud deployment", coveredOn: "Day 41" },
    { requirement: "MCP (Model Context Protocol)", coveredOn: "Day 14, Day 42" },
    { requirement: "A2A Protocol, inter-agent communication", coveredOn: "Day 43" },
    { requirement: "Document agent behavior, architecture diagrams, system design", coveredOn: "Day 36, Day 44" },
  ],
  referenceMaterial: [
    { label: "Anthropic — Building Effective AI Agents", url: "https://www.anthropic.com/engineering/building-effective-agents", description: "The vocabulary interviewers use — orchestrator-worker, evaluator-optimizer patterns." },
    { label: "Anthropic — Writing Effective Tools for AI Agents", url: "https://www.anthropic.com/engineering/writing-tools-for-agents", description: "How to design good tool interfaces; a common scenario question." },
    { label: "DeepEval Docs — RAG Evaluation Quickstart", url: "https://deepeval.com/docs/getting-started-rag", description: "Exact metric definitions — faithfulness, answer relevancy, contextual precision/recall." },
    { label: "RAGAS Docs", url: "https://docs.ragas.io/en/latest/", description: "LLM-as-judge RAG metrics." },
    { label: "OWASP LLM Top 10", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/", description: "Security reference." },
    { label: "A2A Protocol Spec", url: "https://a2a-protocol.org", description: "Inter-agent communication standard." },
    { label: "MTEB Leaderboard", url: "https://huggingface.co/spaces/mteb/leaderboard", description: "Embedding model benchmarks." },
    { label: "OpenAI — Migrate to the Responses API", url: "https://platform.openai.com/docs/guides/migrate-to-responses", description: "OpenAI's recommended endpoint for agentic workflows as of 2026." },
  ],
  portfolioTitle: "Research and Action Assistant — One System, Built Incrementally",
  portfolioIntro: "Answers questions from a document set AND takes actions via tools. One repo, one architecture diagram, one README — retrieval, tool calling, planning, evaluation, observability, and deployment are all components of the same agent, built up phase by phase across all 44 days. Day 44 closes with a full system-design walkthrough and a three-tier interview question bank (Fundamentals / AI Engineering / System Design).",
  portfolioBuildMap: [
    { phase: "API fundamentals", days: "Day 3", whatGetsAdded: "Responses API + Chat Completions + Anthropic SDK, streaming, token counting, reliability engineering (timeouts, retries, fallback models)." },
    { phase: "Prompting and reasoning", days: "Day 4", whatGetsAdded: "Structured output, ReAct, reflection loop implemented; CoT/Self-Consistency/ToT understood conceptually; measured accuracy/latency/cost comparison table." },
    { phase: "LangChain building blocks", days: "Days 5–8", whatGetsAdded: "Tools, chains, retriever, a hand-built raw ReAct loop before ever touching a framework, LlamaIndex comparison." },
    { phase: "LlamaIndex", days: "Day 9", whatGetsAdded: "One RAG system, one query-engine pattern, a framework comparison table." },
    { phase: "Orchestrator backbone", days: "Days 10–12", whatGetsAdded: "Stateful LangGraph with persistence and multi-turn memory." },
    { phase: "Advanced graph features", days: "Days 13–15", whatGetsAdded: "Tools node, RAG node, HITL, subgraphs, memory types." },
    { phase: "Multi-step planning", days: "Days 16, 23", whatGetsAdded: "Planner node, sub-task executor, self-evaluator." },
    { phase: "Embeddings deep dive", days: "Day 17", whatGetsAdded: "Production embedding model selection with real Recall@K/NDCG@K retrieval evaluation, not just sentence-similarity vibes." },
    { phase: "Vector DB selection", days: "Day 18", whatGetsAdded: "Qdrant + pgvector hands-on; Pinecone/Weaviate/Chroma understood conceptually." },
    { phase: "RAG ingestion", days: "Day 19", whatGetsAdded: "Production chunking, metadata, multiple document types." },
    { phase: "RAG retrieval", days: "Day 20", whatGetsAdded: "Full RAG chain wired into orchestrator." },
    { phase: "Context engineering", days: "Day 21", whatGetsAdded: "HyDE, RAG-Fusion, prompt caching, context compression." },
    { phase: "BM25 fallback", days: "Day 22", whatGetsAdded: "Keyword retrieval path." },
    { phase: "Agentic patterns", days: "Day 24", whatGetsAdded: "Reflexion, Plan-Execute, Skeleton-of-Thought, supervisor." },
    { phase: "Multi-agent (conceptual)", days: "Days 25–27", whatGetsAdded: "CrewAI + AutoGen understanding." },
    { phase: "Fine-tuning", days: "Days 28–29", whatGetsAdded: "SFT, LoRA — understand when to use vs RAG." },
    { phase: "Multimodal", days: "Day 30", whatGetsAdded: "Vision-based document parsing in the retrieval pipeline." },
    { phase: "Security layer", days: "Days 31–32", whatGetsAdded: "Input/output guards + prompt injection defense." },
    { phase: "RAGAS evaluation", days: "Day 34", whatGetsAdded: "LLM-as-judge RAG metrics; baseline score documented." },
    { phase: "DeepEval evaluation", days: "Day 35", whatGetsAdded: "Adversarial test suite." },
    { phase: "Hybrid retrieval", days: "Day 37", whatGetsAdded: "BM25 + vector + reranker in RAG node; retrieval_benchmark.csv extended." },
    { phase: "Graph retrieval", days: "Day 38", whatGetsAdded: "Knowledge graph as third retrieval path." },
    { phase: "Observability", days: "Day 39", whatGetsAdded: "LangSmith + Langfuse tracing." },
    { phase: "API layer", days: "Day 40", whatGetsAdded: "FastAPI endpoints." },
    { phase: "Containerisation", days: "Day 41", whatGetsAdded: "Docker + Docker Compose + cloud deployment." },
    { phase: "CI eval", days: "Day 42", whatGetsAdded: "Pytest + GitHub Actions." },
    { phase: "System design + interview prep", days: "Day 44", whatGetsAdded: "Full whiteboard system-design walkthrough plus a three-tier (Fundamentals / AI Engineering / System Design) interview question bank." },
  ],
  repoStructure: `research-action-agent/
├── api/
│   ├── auth.py                (Day 40)
│   └── main.py
├── eval/
│   ├── golden_set.json
│   ├── manual_rag_eval.md
│   ├── metric_selection.md
│   ├── ragas_eval.py          (Day 34)
│   ├── retrieval_benchmark.csv (Days 17, 20, 21, 37, 38 — extended over time)
│   ├── results_baseline.json
│   ├── test_adversarial.py
│   └── test_rag.py
├── finetune/                  (Days 28–29)
│   ├── sft_trl.py
│   ├── lora_peft.py
│   └── dpo.py
├── guardrails/
│   ├── input_guard.py
│   ├── output_guard.py
│   ├── security.py            (Day 32)
│   ├── tool_permissions.py    (Day 32)
│   └── garak_scan_report.html (Day 32 — stretch)
├── langchain_basics/
│   ├── agent.py
│   ├── chains.py
│   └── models_prompts.py
├── llamaindex_basics/         (Days 8–9)
│   ├── basic_query.py
│   ├── mini_rag.py
│   └── agent.py
├── multimodal/                (Day 30)
│   ├── document_extraction_comparison.py
│   ├── vision_rag.py
│   └── mixed_media_classifier.py (stretch)
├── notes/
│   ├── a2a_protocol.md
│   ├── advanced_prompting.md
│   ├── agent_security.md
│   ├── agent_ux.md
│   ├── alternative_frameworks.md
│   ├── autogen_notes.md
│   ├── crewai_vs_langgraph.md
│   ├── embedding_models.md
│   ├── finetune_vs_rag.md
│   ├── framework_comparison.md
│   ├── graphrag_explanation.md
│   ├── langchain_vs_llamaindex.md
│   ├── llm_mental_model.md
│   ├── lora_explained.md
│   ├── mcp_interview_prep.md
│   ├── multimodal.md
│   ├── observability_notes.md
│   ├── production_checklist.md
│   ├── pydanticai.md
│   ├── ragas_vs_deepeval.md
│   ├── retrieval_strategy.md
│   ├── three_frameworks_comparison.md
│   └── vector_db_comparison.md
├── orchestrator/
│   ├── deep_agent.py
│   ├── graph.py
│   ├── graph_with_memory.py
│   ├── hitl.py
│   ├── memory.py
│   ├── patterns.py            (Day 24)
│   ├── planner.py
│   ├── raw_react_loop.py      (Day 8 — hand-built before any framework)
│   ├── state.py
│   ├── streaming.py
│   ├── tools_node.py
│   └── workflows.py
├── prompts/
│   ├── day1_experiments.py
│   ├── registry.py            (Day 4)
│   ├── strategy_comparison.csv (Day 4)
│   ├── system_v1.txt
│   ├── system_v2.txt
│   └── techniques.py          (Day 4)
├── rag/
│   ├── advanced_retrieval.py  (Day 21)
│   ├── bm25_retriever.py
│   ├── document_pipeline.py
│   ├── embeddings.py          (Day 17)
│   ├── graph_retriever.py
│   ├── hybrid_retriever.py
│   ├── ingest.py
│   ├── retriever.py
│   └── vector_db_comparison.py (Day 18)
├── scratch/
│   └── crewai_demo.py
├── utils/
│   ├── llm_async.py
│   ├── llm_clients.py         (Day 3 — call_responses, call_chat_completions, call_anthropic, retry_with_backoff, model_fallback)
│   ├── response_schema.py
│   └── retry.py               (Day 2)
├── .env.example
├── .github/
│   └── workflows/
│       └── eval.yml
├── docker-compose.yml         (Day 41)
├── Dockerfile                 (Day 41)
├── pytest.ini
├── requirements.txt
└── README.md`,
};

export default course;
