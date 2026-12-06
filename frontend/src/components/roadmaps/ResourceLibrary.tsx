import { useMemo, useState, type ElementType } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Database, FileText, GraduationCap, Search, Video, Wrench, X } from 'lucide-react';
import { getApiUrl } from '@/lib/api';
import { HoverArrow, HoverSweep, sweepTitle } from '@/components/roadmaps/HoverSweep';
import { Reveal, SectionLabel, SplitWords } from '@/components/redesign/motion';

type ResourceItem = { title: string; description: string; type: string; href: string };
type ResourceGroup = { group: string; items: ResourceItem[] };
type ApiResource = { group_name?: string; title?: string; description?: string; resource_type?: string; url?: string };

const TYPES: Record<string, { label: string; icon: ElementType }> = {
  VIDEO: { label: 'Video', icon: Video },
  COURSE: { label: 'Course', icon: GraduationCap },
  BOOK: { label: 'Book', icon: BookOpen },
  PAPER: { label: 'Paper', icon: FileText },
  PAPERS: { label: 'Papers', icon: FileText },
  ESSAYS: { label: 'Essays', icon: FileText },
  TOOLS: { label: 'Tools', icon: Wrench },
  DATA: { label: 'Data', icon: Database },
};
const FALLBACK = { label: 'Resource', icon: BookOpen };
const typeOf = (t: string) => TYPES[t.toUpperCase()] ?? FALLBACK;

function useResources() {
  return useQuery<ResourceGroup[]>({
    queryKey: ['resources'],
    queryFn: async () => {
      const res = await fetch(getApiUrl('/api/resources'));
      if (!res.ok) throw new Error('/api/resources');
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Invalid resources response');
      const grouped: Record<string, ResourceItem[]> = {};
      (data as ApiResource[]).forEach(item => {
        (grouped[item.group_name || 'Resources'] ||= []).push({
          title: item.title || 'Untitled resource',
          description: item.description || '',
          type: item.resource_type || 'RESOURCE',
          href: item.url || '#',
        });
      });
      return Object.entries(grouped).map(([group, items]) => ({ group, items }));
    },
    staleTime: 5 * 60_000,
  });
}

function ResourceRow({ item }: { item: ResourceItem }) {
  const t = typeOf(item.type);
  const Icon = t.icon;
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex items-start gap-4 overflow-hidden px-5 py-5 sm:px-6"
    >
      <HoverSweep />
      <span className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rd-fg/[0.06] text-rd-muted transition-colors duration-300 group-hover:bg-[color-mix(in_srgb,var(--rd-violet)_16%,transparent)] group-hover:text-[var(--rd-violet)]">
        <Icon size={17} strokeWidth={1.8} />
      </span>
      <span className={`relative min-w-0 flex-1 ${sweepTitle}`}>
        <span className="block text-[15px] font-semibold leading-snug text-rd-fg">{item.title}</span>
        {item.description && <span className="mt-1.5 block text-sm leading-relaxed text-rd-muted">{item.description}</span>}
      </span>
      <span className="relative flex shrink-0 items-center gap-3">
        <span className="rd-mono hidden rounded-full border border-rd-line px-2.5 py-1 text-[9.5px] text-rd-muted sm:inline">{t.label}</span>
        <HoverArrow />
      </span>
    </a>
  );
}

export default function ResourceLibrary() {
  const { data: groups = [], isLoading } = useResources();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('ALL');

  const types = useMemo(() => Array.from(new Set(groups.flatMap(g => g.items.map(i => i.type.toUpperCase())))), [groups]);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groups
      .map(g => ({
        ...g,
        items: g.items.filter(
          i =>
            (type === 'ALL' || i.type.toUpperCase() === type) &&
            (!q || i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.type.toLowerCase().includes(q)),
        ),
      }))
      .filter(g => g.items.length > 0);
  }, [groups, search, type]);
  const shown = filtered.reduce((n, g) => n + g.items.length, 0);
  const filtering = Boolean(search) || type !== 'ALL';
  const reset = () => {
    setSearch('');
    setType('ALL');
  };

  return (
    <>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel index="RS">Curated resources</SectionLabel>
          <h2 className="rd-display mt-6 text-[clamp(2rem,4.4vw,3.6rem)] font-medium text-rd-fg">
            <SplitWords lines={['What we', 'actually use.']} onView stagger={0.05} />
          </h2>
        </div>
        <Reveal delay={0.2} className="max-w-sm">
          <p className="text-[15px] leading-relaxed text-rd-fg/85">
            Courses, books, papers and tools we recommend to members. Everything here is free to access.
          </p>
          {!isLoading && total > 0 && (
            <div className="rd-mono mt-4 text-[10.5px] text-rd-muted">
              {String(total).padStart(2, '0')} resources · {String(groups.length).padStart(2, '0')} collections
            </div>
          )}
        </Reveal>
      </div>

      {/* Search + type filter */}
      {!isLoading && total > 0 && (
        <div className="mt-12 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-sm">
            <span className="sr-only">Search resources</span>
            <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-rd-faint" />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search resources…"
              className="h-11 w-full rounded-full border border-rd-line bg-rd-card pl-11 pr-10 text-sm text-rd-fg placeholder:text-rd-faint focus:border-rd-fg/40 focus:outline-none"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-rd-faint hover:text-rd-fg">
                <X size={14} />
              </button>
            )}
          </label>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
            {['ALL', ...types].map(t => {
              const active = type === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    active ? 'border-rd-fg bg-rd-fg text-rd-bg' : 'border-rd-line text-rd-muted hover:border-rd-fg/30 hover:text-rd-fg'
                  }`}
                >
                  {t === 'ALL' ? 'All' : typeOf(t).label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {filtering && (
        <div className="rd-mono mt-4 flex items-center justify-between text-[10.5px] text-rd-muted">
          <span>
            Showing {shown} of {total}
          </span>
          <button type="button" onClick={reset} className="text-rd-fg hover:underline">
            Reset
          </button>
        </div>
      )}

      <div className="mt-12 space-y-14">
        {isLoading ? (
          [0, 1].map(i => (
            <div key={i} className="grid gap-6 lg:grid-cols-[240px_1fr] lg:gap-12">
              <div className="rd-skeleton h-16 rounded-2xl" />
              <div className="rd-skeleton h-56 rounded-[22px]" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-rd-line px-6 py-16 text-center">
            <h3 className="rd-display text-2xl font-medium text-rd-fg">{filtering ? 'Nothing matches that' : 'Resources are on the way'}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-rd-muted">
              {filtering ? 'Try another search term or filter.' : 'Learning resources will appear here soon.'}
            </p>
            {filtering && (
              <button type="button" onClick={reset} className="mt-6 rounded-full border border-rd-line px-4 py-2 text-sm font-semibold text-rd-fg hover:border-rd-fg/30">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          filtered.map((g, i) => (
            <Reveal key={g.group} className="grid gap-6 lg:grid-cols-[240px_1fr] lg:gap-12">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <div className="rd-mono text-[10.5px] text-rd-faint">Collection {String(i + 1).padStart(2, '0')}</div>
                <h3 className="rd-display mt-2 text-2xl font-medium text-rd-fg">{g.group}</h3>
                <div className="rd-mono mt-2 text-[10.5px] text-rd-muted">
                  {g.items.length} {g.items.length === 1 ? 'resource' : 'resources'}
                </div>
              </div>
              <div className="divide-y divide-rd-line overflow-hidden rounded-[22px] border border-rd-line bg-rd-card">
                {g.items.map((item, j) => (
                  <ResourceRow key={`${item.title}-${j}`} item={item} />
                ))}
              </div>
            </Reveal>
          ))
        )}
      </div>
    </>
  );
}
