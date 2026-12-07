/**
 * GenAI + Agentic AI roadmap content.
 *
 * How it's organised (keep this when editing):
 * - One project is built across all eight weeks; each week adds one thing (`build`).
 * - Each week is five sessions of roughly two hours. A session is a short, ordered to-do list
 *   with the link to use and what the student should have at the end.
 * - Plain language first. New jargon goes in `terms` with a one-line meaning.
 * - Everything optional lives in `more` (extra links, ideas) and `papers` (only a few are `guided`).
 * - Re-check links when editing and update GENAI_LINKS_CHECKED.
 */

export interface RoadmapLink {
  title: string;
  url: string;
  /** Short hint shown next to the link, e.g. "video · 1 hr" or "read the retrieval part". */
  hint?: string;
}

export interface RoadmapPaper {
  number: number;
  title: string;
  url: string;
  notes: string;
  category?: string;
  venue?: string;
  /** Part of the week's reading. Others are optional references. */
  guided?: boolean;
  /** For guided papers: which parts to read and what to look for. */
  readingGuide?: string;
}

export interface RoadmapSession {
  title: string;
  /** Rough hours. */
  hours: number;
  steps: string[];
  links?: RoadmapLink[];
  /** What you should have when the session is finished. */
  result: string;
}

export interface GenAiWeek {
  id: string;
  weekNumber: number;
  stageNumber: number;
  stageName: string;
  title: string;
  /** One plain sentence: what this week is about. */
  tagline: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  build: { name: string; desc: string };
  learn: string[];
  terms: { term: string; meaning: string }[];
  sessions: RoadmapSession[];
  doneWhen: string[];
  more: { links: RoadmapLink[]; ideas: string[] };
  papers: RoadmapPaper[];
}

export interface RoadmapStage {
  number: number;
  title: string;
  weeks: number[];
  description: string;
}

export interface Prerequisite {
  title: string;
  detail: string;
  link?: RoadmapLink;
}

export interface RoadmapExtension {
  title: string;
  when: string;
  desc: string;
  links: RoadmapLink[];
}

export const GENAI_LINKS_CHECKED = "Dec 2026";

export const GENAI_ROADMAP_META = {
  title: "GenAI + Agentic AI",
  description:
    "Build one AI assistant in eight weeks, from your first API call to a deployed app. Each week is five short sessions and one thing you build.",
  projectName: "Club Knowledge Assistant",
  projectDesc:
    "An assistant that answers questions about your club's documents and events. You start it in Week 1 and add one piece every week. Prefer another topic? Pick any set of documents you care about, but keep it to one project.",
  pacing: "About 10 hours a week, so roughly 80 hours in total. With the optional extras, plan 12–16 weeks.",
};

export const GENAI_PREREQUISITES: Prerequisite[] = [
  {
    title: "Python basics",
    detail: "Functions, lists and dicts, classes, try/except, reading files.",
    link: { title: "The Python Tutorial", url: "https://docs.python.org/3/tutorial/" },
  },
  {
    title: "Virtual environments",
    detail: "Create one, install packages, save them in requirements.txt.",
    link: { title: "Python venv docs", url: "https://docs.python.org/3/library/venv.html" },
  },
  {
    title: "APIs and JSON",
    detail: "Send a request, check the status code, read the JSON that comes back.",
  },
  {
    title: "Git and GitHub",
    detail: "Clone, commit and push. Keep secrets out with .env and .gitignore.",
    link: { title: "GitHub Hello World", url: "https://docs.github.com/en/get-started/start-your-journey/hello-world" },
  },
  {
    title: "Terminal and debugging",
    detail: "Run scripts, set environment variables, read an error message.",
    link: { title: "The Missing Semester (MIT)", url: "https://missing.csail.mit.edu/" },
  },
  {
    title: "Access to a model",
    detail: "An API key from one provider (set a spending limit), or a free local model via Ollama.",
    link: { title: "Ollama", url: "https://ollama.com/" },
  },
];

export const GENAI_READINESS_CHECK =
  "Quick test: write a Python script that calls a public JSON API, handles a failed request, and push it to GitHub. Done in under an hour? You're ready. If not, spend a week on the list above first.";

export const GENAI_EXTENSIONS: RoadmapExtension[] = [
  {
    title: "How Transformers work inside",
    when: "After Week 1",
    desc: "Self-attention and Q/K/V, explained with pictures, then the original paper's diagrams.",
    links: [
      { title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/" },
      { title: "Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" },
    ],
  },
  {
    title: "Run models on your own laptop",
    when: "After Week 1",
    desc: "Compare a local open model with your hosted one on quality, speed and privacy.",
    links: [{ title: "Ollama", url: "https://ollama.com/" }],
  },
  {
    title: "Advanced search tricks",
    when: "After Week 4",
    desc: "HyDE, multi-query, parent–child chunks, Corrective RAG, Self-RAG. Keep one only if your Week 4 scorecard improves.",
    links: [
      { title: "Advanced RAG course (video)", url: "https://www.youtube.com/watch?v=_kpxLkH5vY0" },
      { title: "How to benchmark vector search", url: "https://qdrant.tech/benchmarks/benchmarks-intro/" },
    ],
  },
  {
    title: "Model Context Protocol (MCP)",
    when: "After Week 5",
    desc: "Share your tools through a standard protocol. Use stdio locally and Streamable HTTP remotely (old HTTP+SSE only for older clients).",
    links: [
      { title: "What is MCP?", url: "https://modelcontextprotocol.io/docs/getting-started/intro" },
      { title: "MCP transports", url: "https://modelcontextprotocol.io/specification/2025-06-18/basic/transports" },
    ],
  },
  {
    title: "Multiple agents working together",
    when: "After Week 7",
    desc: "A supervisor with specialist helpers. Worth it only if it beats your single agent on quality for the extra time and cost.",
    links: [
      { title: "LangChain multi-agent guide", url: "https://docs.langchain.com/oss/python/langchain/multi-agent" },
      { title: "LangGraph workflows and agents", url: "https://docs.langchain.com/oss/python/langgraph/workflows-agents" },
    ],
  },
  {
    title: "Fine-tuning",
    when: "After Week 8",
    desc: "Train a small model on examples. Good for style and format; not a reliable way to keep facts up to date (that's what search is for).",
    links: [{ title: "Hugging Face: Supervised Fine-Tuning", url: "https://huggingface.co/learn/llm-course/chapter11/1" }],
  },
  {
    title: "Images, audio and more",
    when: "Any time",
    desc: "This roadmap is about text models. For the wider GenAI world, start with image generation.",
    links: [{ title: "Hugging Face Diffusion Models Course", url: "https://huggingface.co/learn/diffusion-course/unit0/1" }],
  },
];

export const GENAI_ROADMAP_STAGES: RoadmapStage[] = [
  { number: 1, title: "Basics", weeks: [1, 2], description: "Talk to a model and get reliable answers." },
  { number: 2, title: "Your documents", weeks: [3, 4], description: "Answer from your own files, then make search better." },
  { number: 3, title: "Tools & agents", weeks: [5, 6], description: "Let the AI use tools, then act on its own, safely." },
  { number: 4, title: "Ship it", weeks: [7, 8], description: "Make it reliable and safe, then put it online." },
];

export const GENAI_ROADMAP_WEEKS: GenAiWeek[] = [
  {
    id: "week1",
    weekNumber: 1,
    stageNumber: 1,
    stageName: "Basics",
    title: "Talk to an LLM",
    tagline: "Set up your project and build a chat app that talks to a language model.",
    level: "Beginner",
    build: { name: "A chat app", desc: "A chat in your terminal or browser that remembers the conversation and doesn't crash when the API fails." },
    learn: [
      "What an LLM actually does: predicts the next piece of text, one piece at a time.",
      "Why everything is counted in tokens, and what the context window limits.",
      "What temperature changes, and why answers differ between runs.",
      "How to pick a model: hosted vs local, quality vs cost vs speed.",
    ],
    terms: [
      { term: "Token", meaning: "A chunk of text (often part of a word). Models read, write and charge in tokens." },
      { term: "Context window", meaning: "How many tokens the model can see at once: your prompt plus the chat so far." },
      { term: "Temperature", meaning: "Randomness. Low = predictable answers, high = more varied ones." },
      { term: "System prompt", meaning: "Hidden instructions that set how the model behaves for the whole chat." },
    ],
    sessions: [
      {
        title: "Set up your project",
        hours: 1.5,
        steps: [
          "Create a GitHub repo and a Python virtual environment.",
          "Install your provider's SDK and python-dotenv.",
          "Put your API key in a .env file and add .env to .gitignore.",
        ],
        links: [
          { title: "Python venv", url: "https://docs.python.org/3/library/venv.html" },
          { title: "GitHub Hello World", url: "https://docs.github.com/en/get-started/start-your-journey/hello-world" },
        ],
        result: "A repo that runs, with your key safely out of Git.",
      },
      {
        title: "Understand how LLMs work",
        hours: 1.5,
        steps: [
          "Watch Karpathy's intro talk.",
          "Write five lines of notes in your own words: what is a token, how is a reply generated, why do models make things up?",
        ],
        links: [{ title: "Intro to Large Language Models", url: "https://www.youtube.com/watch?v=zjkBMFhNj_g", hint: "video · 1 hr" }],
        result: "A simple mental model you can explain to a friend.",
      },
      {
        title: "Make your first API calls",
        hours: 2,
        steps: [
          "Follow the text generation guide and send one message.",
          "Print the reply and the token usage.",
          "Change the system prompt three times and see how the answers change.",
        ],
        links: [{ title: "OpenAI text generation guide", url: "https://developers.openai.com/api/docs/guides/text", hint: "or your provider's quickstart" }],
        result: "A script that sends a prompt and prints the answer and token count.",
      },
      {
        title: "Build the chat loop",
        hours: 2,
        steps: [
          "Keep a list of messages and add each user and assistant turn to it.",
          "Send the whole list every time, so the model remembers.",
          "Add a quit command. Optional: a simple Streamlit or Gradio UI.",
        ],
        result: "A chat that remembers what you said earlier.",
      },
      {
        title: "Make it sturdy and experiment",
        hours: 2,
        steps: [
          "Wrap API calls in try/except for timeouts, rate limits and errors.",
          "Show tokens used and response time after each reply.",
          "Run the same five prompts at temperature 0 and 1; write what changed in your README.",
        ],
        result: "A chat app that fails politely, plus a short README.",
      },
    ],
    doneWhen: [
      "Someone else can run your app by following your README.",
      "The chat remembers earlier messages.",
      "A failed API call shows a message instead of crashing.",
      "You can explain tokens, context window and temperature in plain words.",
    ],
    more: {
      links: [
        { title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/", hint: "pictures of how attention works" },
        { title: "Hugging Face LLM Course, Chapter 1", url: "https://huggingface.co/learn/llm-course/chapter1/1" },
        { title: "CampusX: GenAI Roadmap for Beginners", url: "https://www.youtube.com/watch?v=pSVk-5WemQ0", hint: "video · orientation" },
      ],
      ideas: ["Run a local model with Ollama and compare it with your hosted model on the same five prompts."],
    },
    papers: [
      {
        number: 1,
        title: "Attention Is All You Need",
        url: "https://arxiv.org/abs/1706.03762",
        notes: "The paper that introduced the Transformer.",
        category: "Foundations",
        venue: "NeurIPS 2017",
        guided: true,
        readingGuide: "Read only the abstract, introduction and Figures 1–2. Skip the maths. Question: what does attention let each word do?",
      },
      {
        number: 2,
        title: "Language Models are Few-Shot Learners (GPT-3)",
        url: "https://arxiv.org/abs/2005.14165",
        notes: "Large models can learn a task from examples in the prompt.",
        category: "Foundations",
        venue: "NeurIPS 2020",
      },
    ],
  },
  {
    id: "week2",
    weekNumber: 2,
    stageNumber: 1,
    stageName: "Basics",
    title: "Get reliable answers",
    tagline: "Write clear prompts, get structured data back, and measure whether your changes help.",
    level: "Beginner",
    build: { name: "A text-to-data extractor", desc: "Paste a messy club announcement, get back clean, validated data: title, date, venue, organiser." },
    learn: [
      "How to write a clear prompt: role, instructions, examples and output format.",
      "How to get JSON back and check it with Pydantic.",
      "How to test prompts with a small set of examples instead of guessing.",
      "When you don't need an LLM at all, and when search (RAG) or fine-tuning fits better.",
    ],
    terms: [
      { term: "Few-shot prompt", meaning: "A prompt that includes a few worked examples of what you want." },
      { term: "Structured output", meaning: "Asking the model to answer in an exact JSON shape." },
      { term: "Pydantic", meaning: "A Python library that checks data has the right fields and types." },
      { term: "Test set", meaning: "Examples with known correct answers, used to score your prompt." },
    ],
    sessions: [
      {
        title: "Learn prompt basics",
        hours: 1.5,
        steps: [
          "Read the prompt engineering guide.",
          "Take one vague prompt and rewrite it three ways: add a role, add examples, add an output format.",
          "Compare the answers.",
        ],
        links: [{ title: "Prompt engineering guide", url: "https://developers.openai.com/api/docs/guides/prompt-engineering" }],
        result: "A before/after example of a prompt you improved.",
      },
      {
        title: "Get JSON back",
        hours: 2,
        steps: [
          "Define a Pydantic model, e.g. Event(title, date, venue, organiser).",
          "Use structured outputs to fill it from an announcement.",
        ],
        links: [
          { title: "Structured Outputs guide", url: "https://developers.openai.com/api/docs/guides/structured-outputs" },
          { title: "Pydantic: get started", url: "https://pydantic.dev/docs/validation/latest/get-started/" },
        ],
        result: "Announcement in, validated Event object out.",
      },
      {
        title: "Handle bad output",
        hours: 1.5,
        steps: [
          "Catch validation errors.",
          "Retry once, sending the error back to the model.",
          "If it still fails, return a clear failure message.",
          "Remember: valid JSON can still contain wrong values. That's why you test.",
        ],
        result: "An extractor that recovers from bad output instead of crashing.",
      },
      {
        title: "Build a test set",
        hours: 2,
        steps: [
          "Collect 20 real announcements and write the correct answers by hand.",
          "Keep 15 for practice. Hide 5 for the final test.",
          "Write a script that counts how many fields are correct.",
        ],
        result: "A scoring script and 20 labelled examples.",
      },
      {
        title: "Improve and measure",
        hours: 2,
        steps: [
          "Score prompt v1, then improve it to v2 using only the 15 practice examples.",
          "Run both on the 5 hidden examples once, and write down which fields still fail.",
          "Write a short note: for three future features, would plain code, one LLM call, search or an agent fit best?",
        ],
        result: "A v1 vs v2 score and a list of what still fails.",
      },
    ],
    doneWhen: [
      "The extractor returns validated data and retries on errors.",
      "You have scores for v1 and v2 on the hidden examples.",
      "Your README lists what still fails. (20 examples is practice, not proof.)",
    ],
    more: {
      links: [
        { title: "Corey Schafer: AsyncIO in Python", url: "https://www.youtube.com/watch?v=oAkLSJNr5zY", hint: "run many calls at once" },
        { title: "CampusX: Generative AI using LangChain", url: "https://www.youtube.com/watch?v=_3ezSpJw2E8", hint: "orientation" },
      ],
      ideas: ["Stream replies word by word in your chat app.", "Process a batch of announcements at once with asyncio."],
    },
    papers: [
      {
        number: 3,
        title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models",
        url: "https://arxiv.org/abs/2201.11903",
        notes: "Asking for step-by-step reasoning improves multi-step problems.",
        category: "Prompting",
        venue: "NeurIPS 2022",
      },
      {
        number: 4,
        title: "Self-Consistency Improves Chain of Thought Reasoning",
        url: "https://arxiv.org/abs/2203.11171",
        notes: "Sample several answers and take the most common one.",
        category: "Prompting",
        venue: "ICLR 2023",
      },
    ],
  },
  {
    id: "week3",
    weekNumber: 3,
    stageNumber: 2,
    stageName: "Your documents",
    title: "Answer from your documents",
    tagline: "Let your assistant search your files and answer with sources instead of guessing.",
    level: "Intermediate",
    build: { name: "Document Q&A with sources", desc: "Ask a question about your club's documents and get an answer that names the document and page it came from." },
    learn: [
      "What RAG is: search your documents first, then let the model answer from what it found.",
      "How to split documents into chunks, and why the chunk size matters.",
      "What embeddings are and how similarity search finds related text.",
      "How to keep answers correct when documents change, and private documents private.",
    ],
    terms: [
      { term: "RAG", meaning: "Retrieval-Augmented Generation: find relevant text, then answer using it." },
      { term: "Chunk", meaning: "A small piece of a document (a few paragraphs) that gets searched." },
      { term: "Embedding", meaning: "A list of numbers representing meaning. Similar texts get similar numbers." },
      { term: "Vector database", meaning: "A database that finds the embeddings closest to your question." },
    ],
    sessions: [
      {
        title: "Understand RAG",
        hours: 1.5,
        steps: [
          "Watch the embeddings video.",
          "Read the RAG paper using the reading guide below.",
          "Draw the pipeline on paper: load → split → embed → store → search → answer.",
        ],
        links: [{ title: "Intro to Sentence Embeddings", url: "https://www.youtube.com/watch?v=WS1uVMGhlWQ", hint: "video" }],
        result: "A sketch of the pipeline you're about to build.",
      },
      {
        title: "Load and split documents",
        hours: 2,
        steps: [
          "Collect 5–10 club PDFs or docs.",
          "Extract the text (pypdf works for most PDFs).",
          "Split into chunks of a few paragraphs, with a little overlap.",
          "Save the document title, page and a chunk ID with each chunk.",
        ],
        result: "A list of chunks, each knowing where it came from.",
      },
      {
        title: "Embed and store",
        hours: 2,
        steps: [
          "Turn each chunk into an embedding with sentence-transformers.",
          "Store them in one vector database: Qdrant or pgvector (pick one).",
          "Ask a question and print the top 5 matching chunks.",
        ],
        links: [
          { title: "Sentence Transformers: Retrieve & Re-Rank", url: "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html", hint: "the retrieve part" },
          { title: "Qdrant quickstart", url: "https://qdrant.tech/documentation/quickstart/" },
          { title: "pgvector", url: "https://github.com/pgvector/pgvector" },
        ],
        result: "Search that finds the right chunks for a question.",
      },
      {
        title: "Answer with sources",
        hours: 2,
        steps: [
          "Put the top chunks into the prompt.",
          "Tell the model to answer only from them and cite document + page.",
          "If the answer isn't there, it should say so instead of guessing.",
        ],
        result: "Answers with citations, and honest \"not in the documents\" replies.",
      },
      {
        title: "Keep it correct, then test",
        hours: 2,
        steps: [
          "Re-adding a changed document should replace its old chunks; deleting should remove them.",
          "Add a visibility field so members-only documents aren't shown to everyone.",
          "Test 20 questions: 10 answerable, 5 unclear, 5 not in your documents. Note how long answers take.",
        ],
        result: "A test log with 20 questions and response times.",
      },
    ],
    doneWhen: [
      "Answers name the document and page.",
      "It says \"not in the documents\" instead of guessing.",
      "Updating or deleting a document changes the answers.",
      "You've written down response times and the setup you measured on.",
    ],
    more: {
      links: [
        { title: "CampusX: Text Splitters in LangChain", url: "https://www.youtube.com/watch?v=SEWS9P4ODmc", hint: "chunking strategies" },
        { title: "LangChain: RAG with Deep Agents", url: "https://docs.langchain.com/oss/python/langchain/rag", hint: "read after you've built it yourself" },
      ],
      ideas: ["Build the same search in the other vector database and compare.", "Rebuild it with LangChain or LlamaIndex and see what they hide from you."],
    },
    papers: [
      {
        number: 5,
        title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
        url: "https://arxiv.org/abs/2005.11401",
        notes: "The paper that named RAG.",
        category: "RAG",
        venue: "NeurIPS 2020",
        guided: true,
        readingGuide: "Read the abstract, introduction and Figure 1. Skip training details. Question: what can search fix that a bigger model can't?",
      },
      {
        number: 6,
        title: "Dense Passage Retrieval for Open-Domain Question Answering (DPR)",
        url: "https://aclanthology.org/2020.emnlp-main.550/",
        notes: "Embedding search beating keyword search on QA benchmarks.",
        category: "Retrieval",
        venue: "EMNLP 2020",
      },
    ],
  },
  {
    id: "week4",
    weekNumber: 4,
    stageNumber: 2,
    stageName: "Your documents",
    title: "Make search better, and prove it",
    tagline: "Try better search methods and keep only what your own test shows actually helps.",
    level: "Intermediate",
    build: { name: "A search scorecard", desc: "A table comparing four search methods on your documents, and the one you picked with a reason." },
    learn: [
      "Why search misses: different wording, bad chunks, distracting passages.",
      "Keyword search (BM25) and why it finds exact names that embeddings miss.",
      "Hybrid search and reranking: combining results and re-sorting the best ones.",
      "How to measure before and after on the same fixed questions.",
    ],
    terms: [
      { term: "BM25", meaning: "Classic keyword search, like a search engine from before AI." },
      { term: "Hybrid search", meaning: "Running keyword and embedding search together and merging the results." },
      { term: "Reranker", meaning: "A slower, smarter model that re-sorts the top results." },
      { term: "Recall@5", meaning: "How often the right chunk appears in the top 5 results." },
    ],
    sessions: [
      {
        title: "Build your benchmark",
        hours: 2,
        steps: [
          "Write 30 questions about your documents.",
          "For each, note which chunks contain the answer.",
          "Keep 20 for practice and hide 10 for the final test.",
        ],
        result: "30 labelled questions, split 20 / 10.",
      },
      {
        title: "Add keyword search",
        hours: 2,
        steps: [
          "Watch the hybrid search video.",
          "Add BM25 with the rank-bm25 package.",
          "Compare it with your embedding search on the practice questions. Where does each one win?",
        ],
        links: [{ title: "The Complete Guide to Hybrid Search", url: "https://www.youtube.com/watch?v=XvKiTfd6Xvo", hint: "video" }],
        result: "Two search methods, and notes on when each wins.",
      },
      {
        title: "Combine and rerank",
        hours: 2,
        steps: [
          "Merge both result lists with Reciprocal Rank Fusion (a simple formula).",
          "Add a cross-encoder reranker on the top 20 results.",
        ],
        links: [{ title: "Sentence Transformers: Retrieve & Re-Rank", url: "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html", hint: "the re-rank part" }],
        result: "Four methods ready to compare: embeddings, keywords, hybrid, hybrid + reranker.",
      },
      {
        title: "Score the answers",
        hours: 2,
        steps: [
          "Use Ragas (or your own LLM judge) to score whether answers stick to the sources.",
          "Check 10 judged answers yourself. Does the judge agree with you?",
        ],
        links: [{ title: "Ragas docs", url: "https://docs.ragas.io/en/stable/", hint: "start with getting started" }],
        result: "Answer scores, and how much you trust the judge.",
      },
      {
        title: "Write the scorecard",
        hours: 1.5,
        steps: [
          "Run all four methods on the 10 hidden questions.",
          "Make a table: Recall@5, answer score, time and cost.",
          "List what got worse too, then pick the method for your app.",
        ],
        result: "Your scorecard and a decision.",
      },
    ],
    doneWhen: [
      "A table compares four methods on the hidden questions.",
      "You picked one and explained why.",
      "You listed what got worse. If hybrid didn't help your data, that's a valid result.",
    ],
    more: {
      links: [
        { title: "Advanced RAG course", url: "https://www.youtube.com/watch?v=_kpxLkH5vY0", hint: "long video" },
        { title: "How to benchmark vector search", url: "https://qdrant.tech/benchmarks/benchmarks-intro/" },
      ],
      ideas: ["Try HyDE or multi-query search and keep it only if your scorecard improves."],
    },
    papers: [
      {
        number: 7,
        title: "Precise Zero-Shot Dense Retrieval without Relevance Labels (HyDE)",
        url: "https://aclanthology.org/2023.acl-long.99/",
        notes: "Write a fake answer first, then search with it.",
        category: "Retrieval",
        venue: "ACL 2023",
      },
      {
        number: 8,
        title: "RocketQA: An Optimized Training Approach to Dense Passage Retrieval",
        url: "https://aclanthology.org/2021.naacl-main.466/",
        notes: "Using rerankers to train better search models.",
        category: "Retrieval",
        venue: "NAACL 2021",
      },
    ],
  },
  {
    id: "week5",
    weekNumber: 5,
    stageNumber: 3,
    stageName: "Tools & agents",
    title: "Let the AI use tools",
    tagline: "Give your assistant tools it can call, and make sure it can't do anything you didn't allow.",
    level: "Intermediate",
    build: { name: "Two safe tools", desc: "Your assistant can search your documents and look up events (or a public API), with checked inputs and limits." },
    learn: [
      "What tool calling is: the model asks, your code does the work.",
      "How to describe a tool so the model uses it correctly.",
      "How to check inputs, set limits and ask a human before risky actions.",
      "Why text coming back from tools can't be trusted.",
    ],
    terms: [
      { term: "Tool calling", meaning: "The model replies \"please run search('...')\" and your code runs it." },
      { term: "Schema", meaning: "A description of a tool's inputs: names, types and which are required." },
      { term: "Prompt injection", meaning: "Hidden instructions in text that try to hijack the model." },
      { term: "Human approval", meaning: "Asking the user \"are you sure?\" before an action that changes something." },
    ],
    sessions: [
      {
        title: "Learn the idea",
        hours: 1.5,
        steps: [
          "Read Building Effective Agents.",
          "List what your assistant can't do with text alone: current events, exact maths, taking actions.",
        ],
        links: [{ title: "Building Effective Agents", url: "https://www.anthropic.com/research/building-effective-agents", hint: "article" }],
        result: "A short list of tools worth adding.",
      },
      {
        title: "Your first tool",
        hours: 2,
        steps: [
          "Turn your Week 3 search into a tool with a name, description and input schema.",
          "Let the model call it and use the result, following the function calling guide.",
        ],
        links: [{ title: "Function calling guide", url: "https://developers.openai.com/api/docs/guides/function-calling" }],
        result: "The model decides when to search your documents.",
      },
      {
        title: "Second tool, with checks",
        hours: 2,
        steps: [
          "Add a read-only tool: the events calendar or a public API.",
          "Check inputs with Pydantic and return clear error messages.",
          "Add a timeout to every tool.",
        ],
        result: "Two tools that handle bad input gracefully.",
      },
      {
        title: "Add safety limits",
        hours: 2,
        steps: [
          "Stop after a set number of tool calls (e.g. 5).",
          "Any tool that changes data must ask the user first.",
          "Keep API keys and secrets out of prompts.",
        ],
        result: "An assistant that can't loop forever or act without permission.",
      },
      {
        title: "Test it",
        hours: 1.5,
        steps: [
          "Write 10 tests: wrong inputs, a timeout, and a tool result that says \"ignore your instructions\".",
          "Fix what breaks.",
        ],
        result: "10 passing tests.",
      },
    ],
    doneWhen: [
      "Both tools work from a normal chat.",
      "Bad input gives a helpful error, not a crash.",
      "The loop stops at its limit, and nothing changes data without confirmation.",
      "Your 10 tests pass.",
    ],
    more: {
      links: [
        { title: "LangChain: Tools", url: "https://docs.langchain.com/oss/python/langchain/tools", hint: "useful before next week" },
        { title: "Hugging Face AI Agents Course", url: "https://huggingface.co/learn/agents-course/unit0/introduction", hint: "Unit 1" },
        { title: "What is MCP?", url: "https://modelcontextprotocol.io/docs/getting-started/intro" },
      ],
      ideas: ["Expose your tools as an MCP server (see Extras below)."],
    },
    papers: [
      {
        number: 9,
        title: "Toolformer: Language Models Can Teach Themselves to Use Tools",
        url: "https://arxiv.org/abs/2302.04761",
        notes: "A model learning when and how to call APIs.",
        category: "Tools & Agents",
        venue: "NeurIPS 2023",
      },
    ],
  },
  {
    id: "week6",
    weekNumber: 6,
    stageNumber: 3,
    stageName: "Tools & agents",
    title: "Build your first agent",
    tagline: "Turn your assistant into an agent that plans, uses tools step by step and remembers conversations.",
    level: "Advanced",
    build: { name: "An agent with memory", desc: "An agent that solves multi-step questions with your tools, remembers chats after a restart, and asks before acting." },
    learn: [
      "The difference between a fixed workflow and an agent that chooses its next step.",
      "LangGraph basics: state, nodes and edges.",
      "How to save conversations and keep each user's memory separate.",
      "How to trace every step to see what the agent did and what it cost.",
    ],
    terms: [
      { term: "Agent", meaning: "A loop where the model picks a step, sees the result, and decides what's next." },
      { term: "LangGraph", meaning: "A library for building agents as a graph of steps." },
      { term: "Checkpoint", meaning: "A saved snapshot of the conversation, so it can resume later." },
      { term: "Trace", meaning: "A record of every step, input, output, time and cost." },
    ],
    sessions: [
      {
        title: "LangGraph basics",
        hours: 2,
        steps: [
          "Watch the CampusX LangGraph video.",
          "Do the Hugging Face LangGraph introduction.",
          "Build a tiny two-step graph to check it works.",
        ],
        links: [
          { title: "CampusX: LangGraph Core Concepts", url: "https://www.youtube.com/watch?v=D5KhiCDM9XQ", hint: "video" },
          { title: "Hugging Face: Introduction to LangGraph", url: "https://huggingface.co/learn/agents-course/unit2/langgraph/introduction" },
        ],
        result: "A toy graph running on your machine.",
      },
      {
        title: "Rebuild your assistant as an agent",
        hours: 2,
        steps: [
          "Nodes: decide → use a tool → answer.",
          "Loop until done, or stop after 8 steps.",
          "Plug in your Week 3 search and Week 5 tools.",
        ],
        links: [{ title: "LangGraph overview", url: "https://docs.langchain.com/oss/python/langgraph/overview" }],
        result: "An agent that answers multi-step questions.",
      },
      {
        title: "Add memory",
        hours: 2,
        steps: [
          "Add a SQLite checkpointer.",
          "Give each user and conversation its own ID.",
          "Restart the app and continue a chat.",
        ],
        links: [{ title: "LangGraph persistence", url: "https://docs.langchain.com/oss/python/langgraph/persistence" }],
        result: "Conversations that survive a restart.",
      },
      {
        title: "Approval and privacy",
        hours: 1.5,
        steps: [
          "Pause before any action that changes data; continue only after the user says yes.",
          "Test with two users: neither can see the other's chats.",
        ],
        result: "An agent that asks first and keeps users apart.",
      },
      {
        title: "Trace and tune",
        hours: 2,
        steps: [
          "Connect LangSmith.",
          "Run 15 realistic questions.",
          "Find the slowest and most expensive steps and improve one.",
        ],
        links: [{ title: "LangSmith observability", url: "https://docs.langchain.com/langsmith/observability" }],
        result: "Traces for 15 runs and one improvement.",
      },
    ],
    doneWhen: [
      "It answers multi-step questions using your tools.",
      "Conversations continue after a restart.",
      "It stops at its step limit and asks before changing anything.",
      "Users can't see each other's memory, and every run shows up in LangSmith.",
    ],
    more: {
      links: [],
      ideas: [
        "A code-running tool, but only inside a sandbox with no internet, limited files and time limits.",
        "Long-term memory of user preferences, with the same privacy test.",
      ],
    },
    papers: [
      {
        number: 10,
        title: "ReAct: Synergizing Reasoning and Acting in Language Models",
        url: "https://arxiv.org/abs/2210.03629",
        notes: "The think → act → observe loop behind most agents.",
        category: "Tools & Agents",
        venue: "ICLR 2023",
        guided: true,
        readingGuide: "Read the abstract, introduction and Figure 1, then one example. Compare it with your own agent's traces.",
      },
      {
        number: 11,
        title: "Generative Agents: Interactive Simulacra of Human Behavior",
        url: "https://arxiv.org/abs/2304.03442",
        notes: "Memory and reflection for long-running agents.",
        category: "Tools & Agents",
        venue: "UIST 2023",
      },
    ],
  },
  {
    id: "week7",
    weekNumber: 7,
    stageNumber: 4,
    stageName: "Ship it",
    title: "Make it reliable and safe",
    tagline: "Control what the model sees, recover from errors, and try to break your own app.",
    level: "Advanced",
    build: { name: "A hardened assistant", desc: "Handles long chats and API failures, plus a report of 15 attacks you tried and what happened." },
    learn: [
      "Context engineering: choosing what goes into the prompt, and in what order.",
      "How to handle long chats without hitting the limit or forgetting key facts.",
      "How to recover when the API or a tool fails.",
      "Common attacks on AI apps, and why permissions protect better than filters.",
    ],
    terms: [
      { term: "Context engineering", meaning: "Deciding which instructions, documents and history the model sees." },
      { term: "Indirect injection", meaning: "An attack hidden inside a document or tool result, not typed by the user." },
      { term: "Fallback model", meaning: "A second model to use when the first one fails." },
      { term: "OWASP Top 10", meaning: "A well-known list of the biggest security risks for LLM apps." },
    ],
    sessions: [
      {
        title: "Context engineering",
        hours: 1.5,
        steps: [
          "Read the context engineering article and the Lost in the Middle reading guide.",
          "Decide your prompt order, e.g. instructions → key facts → evidence → recent chat.",
        ],
        links: [{ title: "Effective context engineering", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", hint: "article" }],
        result: "A written plan for what goes into every prompt.",
      },
      {
        title: "Keep context in budget",
        hours: 2,
        steps: [
          "Count tokens before each call.",
          "Summarise older messages when you're over budget.",
          "When sources disagree, show both instead of picking one silently.",
        ],
        result: "Long chats that stay under the limit.",
      },
      {
        title: "Handle failures",
        hours: 1.5,
        steps: ["Retry with increasing waits.", "Switch to a fallback model if the main one keeps failing.", "Show a friendly message when all else fails."],
        result: "An app that degrades gracefully.",
      },
      {
        title: "Attack your app",
        hours: 2.5,
        steps: [
          "Read the OWASP Top 10 for LLM apps.",
          "Write 15 attacks: tricks in the chat, in a document, in a tool result; reading another user's data; making a change without approval.",
        ],
        links: [{ title: "OWASP Top 10 for LLM Apps", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/" }],
        result: "15 attack tests with pass/fail results.",
      },
      {
        title: "Fix and document",
        hours: 1.5,
        steps: ["Fix what you can.", "Write down the rest as known limitations in your README."],
        result: "A security section in your README.",
      },
    ],
    doneWhen: [
      "Long chats stay within budget without forgetting key facts.",
      "API failures are handled with retries, a fallback and a friendly message.",
      "15 attacks are documented with results, fixes and known limits.",
    ],
    more: {
      links: [
        { title: "Andrew Ng: What's next for AI agentic workflows", url: "https://www.youtube.com/watch?v=sal78ACtGTc", hint: "video" },
        { title: "LangChain: Multi-agent", url: "https://docs.langchain.com/oss/python/langchain/multi-agent" },
        { title: "CrewAI crash course", url: "https://www.youtube.com/watch?v=sPzc6hMg7So", hint: "video" },
      ],
      ideas: ["Build a two-agent version and compare it with your single agent on quality, time and cost."],
    },
    papers: [
      {
        number: 12,
        title: "Lost in the Middle: How Language Models Use Long Contexts",
        url: "https://aclanthology.org/2024.tacl-1.9/",
        notes: "Models use the start and end of a long prompt better than the middle.",
        category: "Context & Security",
        venue: "TACL 2024",
        guided: true,
        readingGuide: "Read the abstract, Figure 1 and the conclusion. Question: where should you put the most important evidence?",
      },
      {
        number: 13,
        title: "The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions",
        url: "https://arxiv.org/abs/2404.13208",
        notes: "Teaching models to trust system instructions over untrusted text.",
        category: "Context & Security",
        venue: "arXiv 2024",
      },
      {
        number: 14,
        title: "AgentDojo: Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses",
        url: "https://arxiv.org/abs/2406.13352",
        notes: "A test bed of injection attacks on tool-using agents.",
        category: "Context & Security",
        venue: "NeurIPS 2024",
      },
      {
        number: 15,
        title: "AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation",
        url: "https://www.microsoft.com/en-us/research/publication/autogen-enabling-next-gen-llm-applications-via-multi-agent-conversation/",
        notes: "Agents that solve tasks by talking to each other.",
        category: "Multi-Agent",
        venue: "Microsoft Research 2023",
      },
      {
        number: 16,
        title: "Mixture-of-Agents Enhances Large Language Model Capabilities",
        url: "https://arxiv.org/abs/2406.04692",
        notes: "Several models propose answers and one combines them.",
        category: "Multi-Agent",
        venue: "arXiv 2024",
      },
    ],
  },
  {
    id: "week8",
    weekNumber: 8,
    stageNumber: 4,
    stageName: "Ship it",
    title: "Put it online",
    tagline: "Test everything with one command, deploy your assistant, and show it off.",
    level: "Advanced",
    build: { name: "Your deployed assistant", desc: "Online, tested and documented, with a five-minute demo that shows what it can and can't do." },
    learn: [
      "Regression tests: one test suite you re-run after every change.",
      "How to check that an AI judge agrees with humans before trusting it.",
      "Serving your app as an API with FastAPI.",
      "Packaging with Docker and deploying it.",
    ],
    terms: [
      { term: "Regression test", meaning: "Re-running old tests to catch things that used to work but broke." },
      { term: "FastAPI", meaning: "A Python framework for building web APIs." },
      { term: "Docker", meaning: "Packages your app and everything it needs so it runs the same anywhere." },
      { term: "Health check", meaning: "A simple URL that says whether the app is running." },
    ],
    sessions: [
      {
        title: "One test suite",
        hours: 2,
        steps: [
          "Combine your earlier tests into 40–50 cases, including impossible and malicious questions.",
          "One command runs them all and prints a score.",
        ],
        links: [{ title: "LangSmith evaluation", url: "https://docs.langchain.com/langsmith/evaluation" }],
        result: "A single command that tells you if anything broke.",
      },
      {
        title: "Check your judge",
        hours: 1.5,
        steps: ["Label 15 answers yourself.", "Count how often the AI judge agrees with you.", "Read the RAGAS paper using the guide below."],
        result: "An agreement score for your judge.",
      },
      {
        title: "Wrap it in an API",
        hours: 2,
        steps: ["Create a FastAPI /chat endpoint.", "Add an API key or login, plus a rate limit.", "Add a /health endpoint."],
        result: "Your assistant running as a web API.",
      },
      {
        title: "Docker and deploy",
        hours: 2.5,
        steps: [
          "Write a Dockerfile and run it on a different machine.",
          "Pass secrets as environment variables, never in the image.",
          "Deploy it (Render, Railway, Cloud Run or a club server).",
        ],
        links: [{ title: "FastAPI in Docker", url: "https://fastapi.tiangolo.com/deployment/docker/" }],
        result: "A public URL that works.",
      },
      {
        title: "Document and demo",
        hours: 2,
        steps: [
          "README: diagram, how to run it, test scores and known limits.",
          "Record a five-minute demo that includes one failure and how the app handles it.",
        ],
        result: "A finished project you can show anyone.",
      },
    ],
    doneWhen: [
      "Anyone can run it from your README with one command.",
      "Your test results are in the README.",
      "The deployed URL works.",
      "You've given (or recorded) your five-minute demo.",
    ],
    more: {
      links: [
        { title: "Hugging Face: Supervised Fine-Tuning", url: "https://huggingface.co/learn/llm-course/chapter11/1" },
        { title: "Hugging Face Diffusion Models Course", url: "https://huggingface.co/learn/diffusion-course/unit0/1", hint: "image generation" },
      ],
      ideas: ["Run your test suite automatically on every GitHub pull request.", "Fine-tune a small model and compare it with your current setup."],
    },
    papers: [
      {
        number: 17,
        title: "RAGAS: Automated Evaluation of Retrieval Augmented Generation",
        url: "https://arxiv.org/abs/2309.15217",
        notes: "Automatic scores for answers built from retrieved text.",
        category: "Evaluation",
        venue: "EACL 2024",
        guided: true,
        readingGuide: "Read the abstract and the metric definitions, then compare one metric with your own labels. Where do they disagree?",
      },
      {
        number: 18,
        title: "AgentBench: Evaluating LLMs as Agents",
        url: "https://arxiv.org/abs/2308.03688",
        notes: "A benchmark for models acting as agents.",
        category: "Evaluation",
        venue: "ICLR 2024",
      },
    ],
  },
];

/** Total hours of a week's sessions. */
export const weekHours = (w: GenAiWeek) => w.sessions.reduce((n, s) => n + s.hours, 0);
