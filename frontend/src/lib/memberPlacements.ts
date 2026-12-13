export interface MemberPlacement {
  company: string;
  monogram: string;
  /** Primary card & badge accent hex. */
  accent: string;
  /** Secondary hue for multi-stop borders, aurora bands and badges. */
  accentSecondary: string;
  /** Tertiary highlight/foil hue for prism edges and hover sheen. */
  accentTertiary: string;
}

/**
 * Senior alumni who have been placed at partner / industry companies.
 * Keyed by lower-case full name to align with MEMBER_ACCENT overrides.
 */
export const MEMBER_PLACEMENTS: Record<string, MemberPlacement> = {
  'siddharth rambhia': {
    company: 'Kornea',
    monogram: 'K',
    accent: '#c026d3',
    accentSecondary: '#7c3aed',
    accentTertiary: '#22d3ee',
  },
  'jainil jagtap': {
    company: 'Oracle',
    monogram: 'O',
    accent: '#ef4444',
    accentSecondary: '#f97316',
    accentTertiary: '#fbbf24',
  },
  'devarsh vasani': {
    company: 'Titan',
    monogram: 'T',
    accent: '#10b981',
    accentSecondary: '#0d9488',
    accentTertiary: '#fbbf24',
  },
  'parshv joshi': {
    company: 'Goldman Sachs',
    monogram: 'GS',
    accent: '#2563eb',
    accentSecondary: '#38bdf8',
    accentTertiary: '#a5b4fc',
  },
  'jash shah': {
    company: 'FactSet',
    monogram: 'FS',
    accent: '#f59e0b',
    accentSecondary: '#f43f5e',
    accentTertiary: '#22d3ee',
  },
};

const FALLBACK_PALETTES: Array<Pick<MemberPlacement, 'accent' | 'accentSecondary' | 'accentTertiary'>> = [
  { accent: '#2563eb', accentSecondary: '#38bdf8', accentTertiary: '#a5b4fc' },
  { accent: '#10b981', accentSecondary: '#0d9488', accentTertiary: '#fbbf24' },
  { accent: '#ef4444', accentSecondary: '#f97316', accentTertiary: '#fbbf24' },
  { accent: '#c026d3', accentSecondary: '#7c3aed', accentTertiary: '#22d3ee' },
];

function companyMonogram(company: string): string {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0]?.[0] || 'C').toUpperCase();
}

export function getMemberPlacement(member: {
  name?: string | null;
  company?: string | null;
}): MemberPlacement | undefined {
  const key = (member.name || '').trim().toLowerCase();
  const configured = MEMBER_PLACEMENTS[key];
  const explicitCompany = member.company?.trim();

  if (configured && !explicitCompany) {
    return configured;
  }

  if (explicitCompany) {
    if (configured && configured.company.toLowerCase() === explicitCompany.toLowerCase()) {
      return configured;
    }
    const hash = [...explicitCompany].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const palette = configured ?? FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length];
    return {
      company: explicitCompany,
      monogram: companyMonogram(explicitCompany),
      accent: palette.accent,
      accentSecondary: palette.accentSecondary,
      accentTertiary: palette.accentTertiary,
    };
  }

  return undefined;
}
