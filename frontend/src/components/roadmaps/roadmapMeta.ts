import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getApiUrl } from '@/lib/api';
import { GENAI_EXTENSIONS, GENAI_ROADMAP_STAGES, GENAI_ROADMAP_WEEKS } from '@/data/genaiRoadmapData';
import { DEPTH_DAYS, DEPTH_PHASES } from '@/data/genaiDepthData';

/** One accent for every path keeps the pages calm; colour is reserved for emphasis. */
export const ACCENT = 'var(--rd-violet)';

/** Learning paths shown on /roadmaps and /roadmaps/:slug. `type` is the backend `roadmap_type`. */
export type RoadmapMeta = {
  type: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
};

export const ROADMAPS: RoadmapMeta[] = [
  {
    type: 'ML',
    slug: 'ml',
    number: '01',
    title: 'Machine Learning',
    subtitle: 'End-to-end ML workflow',
    description: 'Fundamentals and data preparation through algorithms, evaluation, feature engineering and deployment.',
    accent: ACCENT,
  },
  {
    type: 'DL',
    slug: 'dl',
    number: '02',
    title: 'Deep Learning',
    subtitle: 'Neural nets & architectures',
    description: 'Neural networks from first principles to CNNs, sequence models and modern architectures.',
    accent: ACCENT,
  },
  {
    type: 'RL',
    slug: 'rl',
    number: '03',
    title: 'Reinforcement Learning',
    subtitle: 'Agents & environments',
    description: 'How agents learn by interacting with an environment, chasing reward and making sequential decisions.',
    accent: ACCENT,
  },
  {
    type: 'NLP',
    slug: 'nlp',
    number: '04',
    title: 'Natural Language Processing',
    subtitle: 'Text & language',
    description: 'Text processing, embeddings, language representations and the systems built on them.',
    accent: ACCENT,
  },
  {
    type: 'TRANSFORMER',
    slug: 'transformers',
    number: '05',
    title: 'Transformers',
    subtitle: 'Attention, end to end',
    description: 'Attention, positional encoding and encoder–decoder internals: the architecture behind modern AI.',
    accent: ACCENT,
  },
  {
    type: 'GENAI',
    slug: 'genai',
    number: '06',
    title: 'GenAI + Agentic AI',
    subtitle: 'Week-by-week study roadmap',
    description: 'Build one LLM app week by week: prompting, structured outputs, RAG, tool calling, a LangGraph agent, security and evaluation.',
    accent: ACCENT,
  },
  {
    type: 'GENAI_DEPTH',
    slug: 'genai-depth',
    number: '07',
    title: 'GenAI Depth',
    subtitle: 'Day-by-day full-depth roadmap',
    description: 'A 44-day deep dive: LLM APIs, prompting, LangChain, LangGraph, RAG, agents, fine-tuning, security, evaluation and deployment.',
    accent: ACCENT,
  },
  {
    type: 'LLM',
    slug: 'llm',
    number: '08',
    title: 'Large Language Models',
    subtitle: 'Training to inference',
    description: 'How LLMs are trained, fine-tuned, evaluated, optimised and served.',
    accent: ACCENT,
  },
  {
    type: 'AGENTIC',
    slug: 'agentic-ai',
    number: '09',
    title: 'Agentic AI',
    subtitle: 'Tools, memory, multi-agent',
    description: 'How agents plan, reason, use tools, keep memory and collaborate in multi-agent systems.',
    accent: ACCENT,
  },
];

export const roadmapBySlug = (slug: string) => ROADMAPS.find(r => r.slug === slug);

export type RoadmapPhase = {
  roadmap_type: string;
  phase: string;
  title: string;
  duration?: string;
  topics: string[];
  order_no?: number;
};

/** All roadmap phases, grouped by `roadmap_type` and ordered. Shares the home page's cache entry. */
export function useRoadmapPhases() {
  const query = useQuery<RoadmapPhase[]>({
    queryKey: ['home', 'roadmaps'],
    queryFn: async () => {
      const res = await fetch(getApiUrl('/api/roadmaps'));
      if (!res.ok) throw new Error('/api/roadmaps');
      return res.json();
    },
    staleTime: 5 * 60_000,
  });
  const byType = useMemo(() => {
    const m: Record<string, RoadmapPhase[]> = {};
    (query.data ?? []).forEach(p => (m[p.roadmap_type] ||= []).push({ ...p, topics: Array.isArray(p.topics) ? p.topics : [] }));
    Object.values(m).forEach(list => list.sort((a, b) => (a.order_no ?? 0) - (b.order_no ?? 0)));
    return m;
  }, [query.data]);
  return { ...query, byType };
}

/** GenAI curriculum totals, derived from its content file so they stay correct when the curriculum changes. */
export const GENAI_STATS = {
  weeks: GENAI_ROADMAP_WEEKS.length,
  stages: GENAI_ROADMAP_STAGES.length,
  /** One project grown across the roadmap: one milestone per week. */
  milestones: GENAI_ROADMAP_WEEKS.length,
  papers: new Set(GENAI_ROADMAP_WEEKS.flatMap(w => w.papers.map(p => p.number))).size,
  guidedPapers: new Set(GENAI_ROADMAP_WEEKS.flatMap(w => w.papers.filter(p => p.guided).map(p => p.number))).size,
  extensions: GENAI_EXTENSIONS.length,
  sessions: GENAI_ROADMAP_WEEKS.reduce((n, w) => n + w.sessions.length, 0),
};

/** GenAI Depth (44-day LearnPath A2Z) totals, derived from its content file. */
export const DEPTH_STATS = {
  days: DEPTH_DAYS.length,
  phases: DEPTH_PHASES.length,
  tasks: DEPTH_DAYS.reduce((n, d) => n + d.blocks.length, 0),
};

export const pad2 = (n: number) => String(n).padStart(2, '0');

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
/** "Eight" for 8; digits beyond twelve. */
export const countWord = (n: number) => WORDS[n] ?? String(n);
