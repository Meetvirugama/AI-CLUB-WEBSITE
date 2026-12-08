/**
 * YouTube videos added to the three Core tracks (the original Core days link only to docs and
 * courses). Each video is one the original Full Depth tracks already use for the same topic,
 * so nothing here is new curation; the day it came from is noted in the comment.
 *
 * Merged into the courses in data/index.ts as an extra "watch" task placed before the lesson.
 * A new task id means existing ticks on "learn"/"build" keep working.
 */

export interface CoreVideo {
  /** Chip label, e.g. "Video" or "Video (playlist)". */
  label?: string;
  description: string;
  url: string;
}

const KRISH_AGENTIC = "https://www.youtube.com/watch?v=rV3HJ4LEZ7k";
const CAMPUSX_LANGCHAIN = "https://www.youtube.com/playlist?list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0";
const CAMPUSX_LANGGRAPH = "https://www.youtube.com/playlist?list=PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL";
const CAMPUSX_100_DAYS_ML = "https://www.youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH";
const CAMPUSX_DL = "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn";
/** Starts a video at h:m:s. */
const at = (url: string, h: number, m: number, s: number) => `${url}&t=${h * 3600 + m * 60 + s}s`;

export const CORE_VIDEOS: Record<string, CoreVideo> = {
  /* ── GenAI & Agents — Core ─────────────────────────────────────────── */
  gc1: { description: "freeCodeCamp — Git & GitHub Crash Course (skip if you're comfortable with Git)", url: "https://www.youtube.com/watch?v=mAFoROnOfHs" }, // ml26
  gc2: { description: "3Blue1Brown — Transformers, the tech behind LLMs (Deep Learning chapter 5, 27m)", url: "https://www.youtube.com/watch?v=wjZofJX0v4M" }, // dl35
  gc5: { description: "Prompt Engineering Full Course — from beginner to pro", url: "https://www.youtube.com/watch?v=YhRfgYH_AoU" }, // g1
  gc6: { description: "pixegami — Pydantic Tutorial: Solving Python's Biggest Problem", url: "https://www.youtube.com/watch?v=XIdQ6gO3Anc" }, // g2
  gc7: { description: "Krish Naik — Complete Agentic AI: the LLM evaluation section (from 9:22:55)", url: at(KRISH_AGENTIC, 9, 22, 55) }, // g33 (before the friend's Dec 2026 update)
  gc8: { description: "Andrew Ng — What's next for AI agentic workflows (Sequoia talk): reflection, tool use, planning, multi-agent", url: "https://www.youtube.com/watch?v=sal78ACtGTc" }, // g24
  gc9: { description: "Krish Naik — Complete Agentic AI: RAG ingestion (from 5:02:29 to ~6:05:00)", url: at(KRISH_AGENTIC, 5, 2, 29) }, // g19
  gc10: { description: "IBM Technology — What is a Vector Database? How indexing and retrieval work", url: "https://www.youtube.com/watch?v=gl1r1XV0SLw" }, // g18
  gc11: { description: "Krish Naik — Complete Agentic AI: retrieval and grounded generation (from ~6:05:00 to 7:10:43)", url: at(KRISH_AGENTIC, 6, 5, 0) }, // g20
  gc13: { description: "Step-by-step RAG evaluation using DeepEval", url: "https://www.youtube.com/watch?v=JZVz8FatTK4" }, // g35
  gc14: { description: "Krish Naik — Complete Agentic AI: BM25 and keyword retrieval (from 7:10:43 to 8:02:11)", url: at(KRISH_AGENTIC, 7, 10, 43) }, // g22
  gc15: { description: "Complete Guide to Hybrid Search in RAG: BM25 + embeddings + reranker", url: "https://www.youtube.com/watch?v=XvKiTfd6Xvo" }, // g37
  gc16: { description: "Advanced RAG course: query rewriting, HyDE, RAG-Fusion and reranking in one video", url: "https://www.youtube.com/watch?v=_kpxLkH5vY0" }, // g21
  gc17: { label: "Video (playlist)", description: "CampusX LangChain playlist — videos 16–18: tool calling with @tool and bind_tools()", url: CAMPUSX_LANGCHAIN }, // g8
  gc18: { description: "OWASP LLM01 Prompt Injection explained: attacks, examples and defenses (~20m)", url: "https://www.youtube.com/watch?v=yTUaOiCaHLY" }, // g32
  gc19: { label: "Video (playlist)", description: "CampusX LangGraph playlist — videos 5–8: sequential, parallel, conditional and iterative workflows", url: CAMPUSX_LANGGRAPH }, // g11
  gc20: { label: "Video (playlist)", description: "CampusX LangChain playlist — videos 1–5: models, prompts and structured output", url: CAMPUSX_LANGCHAIN }, // g5
  gc21: { description: "Krish Naik — Complete Agentic AI: multi-step agents (from 8:02:11 to 8:45:43)", url: at(KRISH_AGENTIC, 8, 2, 11) }, // g23
  gc22: { label: "Video (playlist)", description: "CampusX LangGraph playlist — videos 0–4: core concepts and state", url: CAMPUSX_LANGGRAPH }, // g10
  gc23: { label: "Video (playlist)", description: "CampusX LangGraph playlist — videos 9–11: chatbot, persistence and memory", url: CAMPUSX_LANGGRAPH }, // g12
  gc24: { description: "LangSmith: observability and tracing for AI agents", url: "https://www.youtube.com/watch?v=gOK65vR0hIY" }, // g39
  gc25: { description: "AI Red Teaming 101: finding LLM flaws with Garak (~20m)", url: "https://www.youtube.com/watch?v=L_VN-1OfgJg" }, // g32
  gc26: { description: "DeepEval for RAG (~20m): groundedness and answer metrics", url: "https://www.youtube.com/watch?v=3g5CbfXsm_8" }, // g35
  gc27: { description: "Umar Jamil — Direct Preference Optimization (DPO) explained: how preference tuning works", url: "https://www.youtube.com/watch?v=hvGa5Mba4c8" }, // g29
  gc28: { description: "freeCodeCamp — Pytest Tutorial: tests, fixtures, parametrizing and mocking (~1h)", url: "https://www.youtube.com/watch?v=cHYq1MRoyI0" }, // ml41
  gc29: { description: "Build AI Agents with LangGraph, FastAPI and Next.js — watch the FastAPI part", url: "https://www.youtube.com/watch?v=B3PT5_ALg94" }, // g40
  gc30: { description: "Docker Tutorial for Beginners — containers, images and Dockerfiles", url: "https://www.youtube.com/watch?v=fqMOX6JJhGo" }, // g41
  gc32: { description: "Snowflake Developers — How to build a machine learning app using Streamlit, for your demo", url: "https://www.youtube.com/watch?v=eoH2NviL8cs" }, // ml30

  /* ── ML — Core ─────────────────────────────────────────────────────── */
  mlc1: { description: "freeCodeCamp — Git & GitHub Crash Course (skip if you're comfortable with Git)", url: "https://www.youtube.com/watch?v=mAFoROnOfHs" }, // ml26
  mlc2: { label: "Video (playlist)", description: "3Blue1Brown — Essence of Linear Algebra, chapters 1–4", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" }, // dl1
  mlc3: { description: "StatQuest — Bayes' Theorem (~15m)", url: "https://www.youtube.com/watch?v=9wCnvr7Xw4E" }, // ml5
  mlc4: { description: "What is data leakage? Target leakage and preprocessing leakage (~15m)", url: "https://www.youtube.com/watch?v=UYHCwBUjxeQ" }, // ml15
  mlc5: { label: "Video (playlist)", description: "CampusX — 100 Days of Machine Learning: the linear regression and gradient descent videos", url: CAMPUSX_100_DAYS_ML },
  mlc6: { label: "Video (playlist)", description: "CampusX — 100 Days of Machine Learning: the logistic regression videos", url: CAMPUSX_100_DAYS_ML },
  mlc7: { description: "StatQuest — Bias and Variance (~7m)", url: "https://www.youtube.com/watch?v=EuBBz3bI-aA" }, // ml15
  mlc8: { label: "Video (playlist)", description: "CampusX — 100 Days of Machine Learning: the encoding and feature scaling videos", url: CAMPUSX_100_DAYS_ML }, // ml8
  mlc12: { label: "Video (playlist)", description: "CampusX — 100 Days of Machine Learning: the feature construction and selection videos", url: CAMPUSX_100_DAYS_ML }, // ml9, ml10
  mlc13: { description: "StatQuest — ROC and AUC, clearly explained (~16m)", url: "https://www.youtube.com/watch?v=4jRBRDbJemM" }, // ml13
  mlc14: { description: "StatQuest — Cross Validation (~6m)", url: "https://www.youtube.com/watch?v=fSytzGwwBVw" }, // ml14
  mlc17: { description: "StatQuest — Random Forests (~10m)", url: "https://www.youtube.com/watch?v=J4Wdy0Wc_xQ" }, // ml16
  mlc18: { description: "StatQuest — Gradient Boost Part 1 (~15m)", url: "https://www.youtube.com/watch?v=3CC4N4z3GJc" }, // ml16
  mlc19: { description: "Mastering hyperparameter tuning with Optuna (~20m)", url: "https://www.youtube.com/watch?v=t-INgABWULw" }, // ml20
  mlc20: { description: "SHAP values for beginners (~25m)", url: "https://www.youtube.com/watch?v=MQ6fFDwjuco" }, // ml21
  mlc21: { description: "StatQuest — PCA main ideas in only 5 minutes", url: "https://www.youtube.com/watch?v=HMOI_lkzW08" }, // ml18
  mlc22: { description: "Isolation Forest: a tree-based approach to anomaly detection (~15m)", url: "https://www.youtube.com/watch?v=kqAxfOPlr1U" }, // ml19
  mlc23: { description: "Krish Naik — Book recommendation using collaborative filtering", url: "https://www.youtube.com/watch?v=-agdLu4tPxk" }, // ml11
  mlc24: { description: "StatQuest — Reinforcement Learning: essential concepts (~18m)", url: "https://www.youtube.com/watch?v=Z-T0iJEXiwM" }, // ml12
  mlc25: { description: "Time series decomposition in Python (~20m)", url: "https://www.youtube.com/watch?v=MDAkgkWwtwM" }, // ml23
  mlc26: { label: "Video (playlist)", description: "CampusX — NLP playlist: text preprocessing, Bag of Words and TF-IDF", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvZo7fp5kkIth6nRTeQQsjfX" }, // ml25
  mlc28: { description: "Pierce Portfolio — MLflow: a quickstart guide (~14m)", url: "https://www.youtube.com/watch?v=cjeCAoW83_U" }, // ml27
  mlc29: { label: "Video (playlist)", description: "CampusX — FastAPI for Machine Learning: fundamentals, routes and Pydantic models", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvZ41tjbKB2ZnwchfniNsMuQ" }, // ml28
  mlc30: { description: "Docker Tutorial for Beginners — containers, images and Dockerfiles", url: "https://www.youtube.com/watch?v=fqMOX6JJhGo" }, // g41
  mlc31: { description: "Machine learning monitoring: what is data drift? (~15m)", url: "https://www.youtube.com/watch?v=HGIgUH11nVo" }, // ml30
  mlc32: { description: "Exponent — ML system design mock interview: predict app deletion (~30–45m)", url: "https://www.youtube.com/watch?v=2uqhyOD2euo" }, // ml31

  /* ── DL & LLMs — Core ──────────────────────────────────────────────── */
  dlc1: { label: "Video (playlist)", description: "3Blue1Brown — Essence of Linear Algebra, chapters 1–4", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" }, // dl1
  dlc2: { label: "Video (playlist)", description: "3Blue1Brown — Essence of Calculus: derivatives and the chain rule", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr" }, // dl2
  dlc3: { description: "freeCodeCamp — PyTorch for Deep Learning: tensors, autograd and the training loop (first ~2h)", url: "https://www.youtube.com/watch?v=V_xro1bcAuA" }, // dl3
  dlc4: { description: "3Blue1Brown — But what is a neural network?", url: "https://www.youtube.com/watch?v=aircAruvnKk" }, // dl4
  dlc5: { description: "3Blue1Brown — Backpropagation, intuitively", url: "https://www.youtube.com/watch?v=Ilg3gGewQ5U" }, // dl6
  dlc6: { description: "3Blue1Brown — Gradient descent, how neural networks learn", url: "https://www.youtube.com/watch?v=IHZwWFHWa-w" }, // dl5
  dlc7: { description: "Karpathy — makemore Part 3: activations, gradients and BatchNorm", url: "https://www.youtube.com/watch?v=P6sfmUTpUmc" }, // dl17
  dlc8: { description: "Karpathy — The spelled-out intro to neural networks and backpropagation: building micrograd", url: "https://www.youtube.com/watch?v=VMj-3S1tku0" }, // dl10
  dlc9: { label: "Video (playlist)", description: "CampusX — Deep Learning playlist: the convolution, padding, stride and pooling videos", url: CAMPUSX_DL }, // dl21, dl22
  dlc10: { label: "Video (playlist)", description: "CampusX — Deep Learning playlist: the CNN image-classification project and data augmentation", url: CAMPUSX_DL }, // dl24
  dlc11: { label: "Video (playlist)", description: "CampusX — Deep Learning playlist: the transfer learning videos", url: CAMPUSX_DL }, // dl25
  dlc13: { description: "StatQuest — Word Embedding and Word2Vec (~20m)", url: "https://www.youtube.com/watch?v=viZrOnJclY0" }, // dl14
  dlc14: { description: "Karpathy — The spelled-out intro to language modeling: building makemore", url: "https://www.youtube.com/watch?v=PaCmpygFfXo" }, // dl15
  dlc15: { label: "Video (playlist)", description: "CampusX — Deep Learning playlist: the RNN, LSTM and GRU videos", url: CAMPUSX_DL }, // dl27–dl31
  dlc16: { label: "Video (playlist)", description: "CampusX — Deep Learning playlist: encoder-decoder and Bahdanau/Luong attention", url: CAMPUSX_DL }, // dl32, dl34
  dlc17: { description: "3Blue1Brown — Attention in transformers, step by step (Deep Learning chapter 6, 26m)", url: "https://www.youtube.com/watch?v=eMlx5fFNoYc" }, // dl36
  dlc18: { description: "3Blue1Brown — Transformers, the tech behind LLMs (Deep Learning chapter 5, 27m)", url: "https://www.youtube.com/watch?v=wjZofJX0v4M" }, // dl35
  dlc19: { label: "Video (playlist)", description: "CampusX — Deep Learning playlist: decoder, cross-attention and full transformer inference", url: CAMPUSX_DL }, // dl39, dl40
  dlc20: { description: "Karpathy — Let's build GPT: from scratch, in code, spelled out", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY" }, // dl42
  dlc21: { description: "Karpathy — Let's build the GPT Tokenizer", url: "https://www.youtube.com/watch?v=zduSFxRajkE" }, // dl55
  dlc24: { description: "Karpathy — Let's reproduce GPT-2 (124M): mixed precision, batching and speed-ups", url: "https://www.youtube.com/watch?v=l8pRSuU81PU" }, // dl49–dl51
  dlc25: { description: "Umar Jamil — Direct Preference Optimization (DPO) explained", url: "https://www.youtube.com/watch?v=hvGa5Mba4c8" }, // g29
  dlc26: { description: "DeepBean — Understanding GANs (Generative Adversarial Networks) (~27m)", url: "https://www.youtube.com/watch?v=RAa55G-oEuk" }, // dl59
  dlc30: { description: "Weights & Biases — Integrate W&B with PyTorch (~24m)", url: "https://www.youtube.com/watch?v=G7GH0SeNBMA" }, // dl62
  dlc32: { description: "Snowflake Developers — How to build a machine learning app using Streamlit, for your demo", url: "https://www.youtube.com/watch?v=eoH2NviL8cs" }, // ml30
};
