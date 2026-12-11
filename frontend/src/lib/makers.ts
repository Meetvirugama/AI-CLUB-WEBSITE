// People who built the AI Club DAU website, shown on /made-by.
// Order matters: the first entry is the featured lead, the second is the co-lead,
// and everyone else appears as a contributor.

export type MakerTier = 'lead' | 'colead' | 'contributor';

export interface Maker {
  name: string;
  role: string;
  tier: MakerTier;
  /** Months active, e.g. "May – Dec 2026". */
  active: string;
  commits: number;
  summary: string;
  /** What they built, one short line each. */
  highlights: string[];
  image?: string;
  github?: string;
  linkedin?: string;
}

export const MAKERS: Maker[] = [
  {
    name: 'Meet Virugama',
    role: 'Lead Developer & Architect',
    tier: 'lead',
    active: 'May – Dec 2026',
    commits: 335,
    summary:
      'Architected and built most of the website as it stands today, from the backend and sign-in to AURA, the chatbot, the roadmaps and the admin panel.',
    highlights: [
      'Full-stack rebuild with Google sign-in, events, registrations and a live-data backend',
      'AURA experience: the neural-network page, core animation and credits',
      'AI chatbot with RAG, provider fallback and smart site navigation',
      'Event Winners showcase and the LearnPath A2Z roadmaps',
      'Rebuilt every admin tab on its own admin API',
      'One token-based design system across the site',
      'DAU-only sign-in, central error handling and request tracing',
    ],
    image: '/meet-virugama.jpg',
    github: 'https://github.com/Meetvirugama',
    linkedin: 'https://www.linkedin.com/in/meet-virugama-76a107320/',
  },
  {
    name: 'Parth Agrawal',
    role: 'Co-founder · Original Build',
    tier: 'colead',
    active: 'Mar – May 2026',
    commits: 170,
    summary:
      'Started the project and built its first version, then moved the backend to FastAPI and filled the site with real club content.',
    highlights: [
      'First React + Vite site: Hero, Events, Projects, Team and Join form',
      'Backend moved from Express to FastAPI',
      'First AI chatbot and AI-written event recaps',
      'Real club branding, members, projects and events',
    ],
    image: '/parth-agrawal.png',
    github: 'https://github.com/ParthAgrawal-07',
    linkedin: 'https://www.linkedin.com/in/parth-agrawal-368869325/',
  },
  {
    name: 'Anmol Ghogare',
    role: 'Full-stack Developer',
    tier: 'contributor',
    active: 'Aug – Sep 2026',
    commits: 131,
    summary: 'Built News, Weekly Veneza and the Curriculum tracker, and much of the events flow.',
    highlights: ['News & Current Affairs', 'Weekly Veneza', 'Curriculum tracker', 'Monorepo restructure'],
  },
  {
    name: 'Akshat Makwana',
    role: 'UI & Theming',
    tier: 'contributor',
    active: 'Sep – Oct 2026',
    commits: 32,
    summary: 'Brought dark mode to the whole site and polished page layouts and the chat UI.',
    highlights: ['Light / dark theme', 'Team page overhaul', 'Chat launcher redesign'],
  },
  {
    name: 'Arjun Tandon',
    role: 'Redesign & Security',
    tier: 'contributor',
    active: 'Sep – Dec 2026',
    commits: 6,
    summary: 'Redesigned the About, News, Weekly Veneza and Roadmaps pages and ran a security audit.',
    highlights: ['Page redesigns', 'Security audit', 'Sign-in on registration'],
  },
  {
    name: 'Dhairya Shah',
    role: 'Events UI',
    tier: 'contributor',
    active: 'Sep – Oct 2026',
    commits: 3,
    summary: 'Improved the Events page and Hero section, and added the event images.',
    highlights: ['Events page', 'Event images'],
  },
];

export const STACK: { group: string; items: string[] }[] = [
  { group: 'Frontend', items: ['React 18', 'Vite', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Radix UI'] },
  { group: 'Backend', items: ['FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Pydantic'] },
  { group: 'AI', items: ['Google Gemini', 'RAG pipeline'] },
  { group: 'Hosting', items: ['Vercel', 'Render'] },
];
