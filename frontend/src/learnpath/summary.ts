/**
 * A light summary of the LearnPath tracks for the home page, so it doesn't load the whole
 * curriculum. summary.test.ts checks these numbers against the course data.
 */
export interface TrackSummary {
  /** Course id in learnpath/data. */
  id: string;
  title: string;
  sub: string;
  days: number;
  groups: number;
  groupWord: "weeks" | "phases";
  highlights: string[];
}

export const TRACK_SUMMARIES: TrackSummary[] = [
  {
    id: "genai-core",
    title: "GenAI & Agents",
    sub: "Core · start here",
    days: 32,
    groups: 8,
    groupWord: "weeks",
    highlights: ["First API calls", "Prompting and evaluation", "RAG from scratch"],
  },
  {
    id: "genai",
    title: "GenAI",
    sub: "Full depth",
    days: 44,
    groups: 18,
    groupWord: "phases",
    highlights: ["LLM APIs and prompting", "LangChain and LangGraph", "Agents, security, deployment"],
  },
  {
    id: "ml-core",
    title: "Machine Learning",
    sub: "Core · start here",
    days: 32,
    groups: 8,
    groupWord: "weeks",
    highlights: ["Statistics and leakage", "Regression and pipelines", "Classical algorithms"],
  },
  {
    id: "ml",
    title: "Machine Learning",
    sub: "Full depth",
    days: 53,
    groups: 18,
    groupWord: "phases",
    highlights: ["Statistics and probability", "EDA and visualization", "Production ML tooling"],
  },
  {
    id: "dl-core",
    title: "Deep Learning & LLMs",
    sub: "Core · start here",
    days: 32,
    groups: 8,
    groupWord: "weeks",
    highlights: ["Tensors and first network", "Backprop and Micrograd", "CNNs and transfer learning"],
  },
  {
    id: "dl",
    title: "Deep Learning",
    sub: "Full depth",
    days: 69,
    groups: 19,
    groupWord: "phases",
    highlights: ["Math foundations", "ANN fundamentals", "Karpathy Micrograd"],
  },
  {
    id: "time-series",
    title: "Time Series Analysis & Forecasting",
    sub: "3-day challenge",
    days: 3,
    groups: 3,
    groupWord: "phases",
    highlights: ["Patterns and stationarity", "Classical forecasting models", "Feature engineering and ML"],
  },
];
