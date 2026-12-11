// People who built the AI Club DAU website, shown on /made-by.
//
// Every figure here comes from the git history (checked 11 Dec 2026):
// - The site has two histories: the original repo (14 Mar – 25 May 2026, kept on
//   the feat/production-ready-fixes branch) and the current main (from 1 Aug 2026).
// - Commits: non-merge commits in those two histories, rebased duplicates not counted.
// - Lines: lines added, not counting lockfiles, the generated shadcn UI kit or images.
//
// Order matters: the first entry is the founder, the second is the co-founder,
// and everyone else appears as a contributor.

export type MakerTier = 'lead' | 'colead' | 'contributor';

export interface Maker {
  name: string;
  short: string;
  role: string;
  tier: MakerTier;
  /** Spectrum colour used for this person across the page. */
  color: string;
  commits: number;
  linesAdded: number;
  /** Periods with commits, as ISO dates [from, to]. */
  spans: [string, string][];
  summary: string;
  highlights: { title: string; detail: string }[];
  image?: string;
  github?: string;
  linkedin?: string;
}

export const MAKERS: Maker[] = [
  {
    name: 'Meet Virugama',
    short: 'Meet',
    role: 'Founder · Lead Developer & Architect',
    tier: 'lead',
    color: 'var(--rd-red)',
    commits: 212,
    linesAdded: 91900,
    spans: [
      ['2026-05-24', '2026-05-25'],
      ['2026-08-05', '2026-12-11'],
    ],
    summary:
      'Architected and built most of the website as it runs today: the production backend and sign-in, live data across every page, AURA, the AI chatbot, the Winners showcase, the roadmaps, the design system and the admin panel.',
    highlights: [
      { title: 'Production rebuild', detail: 'Google sign-in, events, registrations and admin, deployed on Vercel and Render' },
      { title: 'Live data', detail: 'Moved every page from hard-coded content to the backend API' },
      { title: 'AURA', detail: 'The neural-network page, core animation and credits' },
      { title: 'AI chatbot', detail: 'RAG answers, provider fallback and smart site navigation' },
      { title: 'Winners showcase', detail: 'Podium and championship pages from real event results' },
      { title: 'Roadmaps', detail: 'GenAI curriculum, then the six-track LearnPath A2Z tracker' },
      { title: 'Design system', detail: 'One token-based system for colour, type and spacing' },
      { title: 'Admin rebuild', detail: 'Every admin tab on its own admin API module' },
      { title: 'Security', detail: 'DAU-only sign-in, central error handling, request tracing' },
    ],
    image: '/meet-virugama.jpg',
    github: 'https://github.com/Meetvirugama',
    linkedin: 'https://www.linkedin.com/in/meet-virugama-76a107320/',
  },
  {
    name: 'Parth Agrawal',
    short: 'Parth',
    role: 'Co-founder · Original Build',
    tier: 'colead',
    color: 'var(--rd-orange)',
    commits: 170,
    linesAdded: 7050,
    spans: [['2026-03-14', '2026-05-22']],
    summary:
      'Started the project and built its first version, moved the backend to FastAPI, added the first AI chatbot and filled the site with real club content.',
    highlights: [
      { title: 'First version', detail: 'React + Vite site: Hero, Events, Projects, Team and Join form' },
      { title: 'FastAPI backend', detail: 'Moved the backend from Express and MongoDB to FastAPI' },
      { title: 'First AI features', detail: 'EventBot chatbot and AI-written event recaps' },
      { title: 'Real content', detail: 'Club branding, member photos, projects, events and blogs' },
    ],
    image: '/parth-agrawal.png',
    github: 'https://github.com/ParthAgrawal-07',
    linkedin: 'https://www.linkedin.com/in/parth-agrawal-368869325/',
  },
  {
    name: 'Anmol Ghogare',
    short: 'Anmol',
    role: 'Full-stack Developer',
    tier: 'contributor',
    color: 'var(--rd-blue)',
    commits: 70,
    linesAdded: 33660,
    spans: [['2026-08-01', '2026-09-08']],
    summary: 'Set up the monorepo and built News, Weekly Veneza and the Curriculum tracker, plus much of the events flow.',
    highlights: [
      { title: 'News', detail: '' },
      { title: 'Weekly Veneza', detail: '' },
      { title: 'Curriculum tracker', detail: '' },
      { title: 'Monorepo setup', detail: '' },
    ],
  },
  {
    name: 'Akshat Makwana',
    short: 'Akshat',
    role: 'UI & Theming',
    tier: 'contributor',
    color: 'var(--rd-violet)',
    commits: 32,
    linesAdded: 3340,
    spans: [['2026-09-16', '2026-10-17']],
    summary: 'Brought light and dark mode to the whole site and polished page layouts, the Team page and the chat UI.',
    highlights: [
      { title: 'Light / dark mode', detail: '' },
      { title: 'Team page overhaul', detail: '' },
      { title: 'Chat launcher', detail: '' },
    ],
  },
  {
    name: 'Arjun Tandon',
    short: 'Arjun',
    role: 'Redesign & Security',
    tier: 'contributor',
    color: 'var(--rd-green)',
    commits: 6,
    linesAdded: 13000,
    spans: [['2026-09-19', '2026-12-06']],
    summary: 'Redesigned the About, News, Weekly Veneza and Roadmaps pages and ran a security audit.',
    highlights: [
      { title: 'Page redesigns', detail: '' },
      { title: 'Security audit', detail: '' },
      { title: 'Sign-in prompt', detail: '' },
    ],
  },
  {
    name: 'Dhairya Shah',
    short: 'Dhairya',
    role: 'Events UI',
    tier: 'contributor',
    color: 'var(--rd-cyan)',
    commits: 2,
    linesAdded: 1045,
    spans: [['2026-09-16', '2026-10-17']],
    summary: 'Improved the Events page and the Hero section.',
    highlights: [
      { title: 'Events page', detail: '' },
      { title: 'Hero section', detail: '' },
    ],
  },
];

/** Who built each part of the site, main builder first. */
export const FEATURES: { feature: string; by: string[] }[] = [
  { feature: 'Original website', by: ['Parth'] },
  { feature: 'Sign-in, events & registrations', by: ['Meet', 'Anmol', 'Arjun', 'Dhairya'] },
  { feature: 'AURA', by: ['Meet'] },
  { feature: 'AI chatbot', by: ['Meet', 'Parth'] },
  { feature: 'Winners showcase', by: ['Meet'] },
  { feature: 'Roadmaps (LearnPath)', by: ['Meet', 'Arjun'] },
  { feature: 'Admin panel', by: ['Meet', 'Anmol', 'Parth'] },
  { feature: 'News', by: ['Anmol', 'Akshat', 'Arjun'] },
  { feature: 'Weekly Veneza', by: ['Anmol', 'Arjun'] },
  { feature: 'Curriculum tracker', by: ['Anmol'] },
  { feature: 'Team page', by: ['Meet', 'Anmol', 'Akshat'] },
  { feature: 'Design system & themes', by: ['Meet', 'Akshat'] },
  { feature: 'Security', by: ['Meet', 'Anmol', 'Arjun'] },
];

/** Key moments in the build, from commit dates. */
export const MILESTONES: { date: string; title: string; by: string }[] = [
  { date: '2026-03-14', title: 'First commit: the original React + Vite site', by: 'Parth' },
  { date: '2026-03-26', title: 'Backend moves to FastAPI; first AI chatbot', by: 'Parth' },
  { date: '2026-05-22', title: 'Real club content, members and events', by: 'Parth' },
  { date: '2026-05-24', title: 'Production rebuild: sign-in, events, registrations, admin', by: 'Meet' },
  { date: '2026-08-01', title: 'Repo reorganised into frontend, backend and notebooks', by: 'Anmol' },
  { date: '2026-08-05', title: 'Every page switches to live data from the API', by: 'Meet' },
  { date: '2026-08-07', title: 'AURA page launches', by: 'Meet' },
  { date: '2026-08-15', title: 'News and the Curriculum tracker', by: 'Anmol' },
  { date: '2026-08-24', title: 'Weekly Veneza', by: 'Anmol' },
  { date: '2026-09-15', title: 'AI chatbot with RAG and smart navigation', by: 'Meet' },
  { date: '2026-10-14', title: 'Light and dark mode across the site', by: 'Akshat' },
  { date: '2026-10-18', title: 'About, News and Weekly Veneza redesigned', by: 'Arjun' },
  { date: '2026-10-18', title: 'Sign-in limited to DAU accounts', by: 'Meet' },
  { date: '2026-10-21', title: 'Event Winners showcase', by: 'Meet' },
  { date: '2026-12-06', title: 'Design system and LearnPath A2Z roadmaps', by: 'Meet' },
  { date: '2026-12-09', title: 'Admin panel rebuilt on the admin API', by: 'Meet' },
];

export const STACK: { group: string; items: string[] }[] = [
  { group: 'Frontend', items: ['React 18', 'Vite', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Radix UI'] },
  { group: 'Backend', items: ['FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Pydantic'] },
  { group: 'AI', items: ['Google Gemini', 'RAG pipeline'] },
  { group: 'Hosting', items: ['Vercel', 'Render'] },
];
