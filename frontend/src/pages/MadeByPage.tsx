import { useEffect, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import Footer from '@/components/redesign/SiteFooter';
import { CountUp, Reveal, SectionLabel, SplitWords, SpotlightCard } from '@/components/redesign/motion';
import { FEATURES, MAKERS, MILESTONES, STACK, type Maker } from '@/lib/makers';

const EASE = [0.22, 1, 0.36, 1] as const;

const TOTAL_COMMITS = MAKERS.reduce((s, m) => s + m.commits, 0);
const TOTAL_LINES = MAKERS.reduce((s, m) => s + m.linesAdded, 0);
const BY_SHORT = Object.fromEntries(MAKERS.map(m => [m.short, m])) as Record<string, Maker>;

const share = (m: Maker) => (m.commits / TOTAL_COMMITS) * 100;
const pct = (n: number) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);
const kLines = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTH_NAMES[m - 1]}`;
};
const initials = (name: string) =>
  name
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/* ── Small pieces ──────────────────────────────────────────────────────── */

function Avatar({ maker, size, ring = false }: { maker: Maker; size: number; ring?: boolean }) {
  const [failed, setFailed] = useState(false);
  const style: CSSProperties = {
    width: size,
    height: size,
    ...(ring ? { boxShadow: `0 0 0 3px hsl(var(--rd-card)), 0 0 0 5px ${maker.color}, 0 18px 50px -12px ${maker.color}` } : {}),
  };
  if (maker.image && !failed) {
    return (
      <img
        src={maker.image}
        alt={maker.name}
        onError={() => setFailed(true)}
        className="shrink-0 rounded-2xl object-cover"
        style={style}
      />
    );
  }
  return (
    <div
      aria-hidden
      className="rd-mono flex shrink-0 items-center justify-center rounded-2xl text-white"
      style={{ ...style, fontSize: size / 3, background: `linear-gradient(135deg, ${maker.color}, color-mix(in srgb, ${maker.color} 55%, #000))` }}
    >
      {initials(maker.name)}
    </div>
  );
}

function Links({ maker }: { maker: Maker }) {
  if (!maker.github && !maker.linkedin) return null;
  const cls =
    'inline-flex items-center gap-1.5 rounded-full border border-rd-line bg-rd-card px-3 py-1.5 text-[13px] text-rd-muted transition-all hover:-translate-y-0.5 hover:border-rd-fg/30 hover:text-rd-fg';
  return (
    <div className="flex flex-wrap gap-2">
      {maker.github && (
        <a href={maker.github} target="_blank" rel="noopener noreferrer" className={cls}>
          <Github size={14} /> GitHub
        </a>
      )}
      {maker.linkedin && (
        <a href={maker.linkedin} target="_blank" rel="noopener noreferrer" className={cls}>
          <Linkedin size={14} /> LinkedIn
        </a>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="min-w-0">
      <div className="rd-display text-[clamp(1.4rem,2.6vw,2rem)] font-medium leading-none tabular-nums" style={{ color: color ?? 'hsl(var(--rd-fg))' }}>
        {value}
      </div>
      <div className="rd-mono mt-2 text-[10px] text-rd-faint">{label}</div>
    </div>
  );
}

function NameChip({ short, strong = false }: { short: string; strong?: boolean }) {
  const m = BY_SHORT[short];
  const color = m?.color ?? 'hsl(var(--rd-muted))';
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium"
      style={
        strong
          ? { background: color, color: '#fff' }
          : { background: `color-mix(in srgb, ${color} 12%, transparent)`, color: 'hsl(var(--rd-fg))' }
      }
    >
      {!strong && <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />}
      {short}
    </span>
  );
}

/* ── Sections ─────────────────────────────────────────────────────────── */

function ShareBar() {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-rd-bg2">
        {MAKERS.map((m, i) => (
          <motion.div
            key={m.name}
            title={`${m.name}: ${m.commits} commits`}
            className="h-full"
            style={{ background: m.color, marginLeft: i ? 2 : 0 }}
            initial={reduce ? { width: `${share(m)}%` } : { width: 0 }}
            whileInView={{ width: `${share(m)}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.1 + i * 0.08, ease: EASE }}
          />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        {MAKERS.map(m => (
          <span key={m.name} className="inline-flex items-center gap-2 text-[13px] text-rd-muted">
            <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
            <span className="text-rd-fg">{m.short}</span>
            <span className="tabular-nums">{pct(share(m))}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function LeadCard({ maker }: { maker: Maker }) {
  return (
    <SpotlightCard glow={maker.color} innerClassName="p-6 sm:p-10">
      {/* Soft colour wash behind the portrait */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ background: maker.color }}
      />
      <div className="relative grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-12">
        <div className="flex flex-col items-start gap-5">
          <Avatar maker={maker} size={200} ring />
          <Links maker={maker} />
        </div>

        <div className="min-w-0">
          <span
            className="rd-mono inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10.5px] text-white"
            style={{ background: maker.color }}
          >
            ★ Lead builder
          </span>
          <h2 className="rd-display mt-4 text-[clamp(2.2rem,5vw,3.8rem)] font-medium leading-none text-rd-fg">{maker.name}</h2>
          <p className="mt-3 text-lg text-rd-fg/85">{maker.role}</p>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-rd-muted">{maker.summary}</p>

          <div className="mt-7 grid max-w-xl grid-cols-3 gap-4 border-y border-rd-line py-5">
            <Stat label="Commits" value={String(maker.commits)} color={maker.color} />
            <Stat label="Lines added" value={kLines(maker.linesAdded)} />
            <Stat label="Of all commits" value={`${pct(share(maker))}%`} />
          </div>
        </div>
      </div>

      <div className="relative mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {maker.highlights.map((h, i) => (
          <Reveal key={h.title} delay={i * 0.04}>
            <div className="h-full rounded-2xl border border-rd-line bg-rd-bg/60 p-4 transition-colors hover:border-rd-fg/25">
              <div className="flex items-center gap-2.5">
                <span className="rd-mono text-[10px]" style={{ color: maker.color }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[14.5px] font-semibold text-rd-fg">{h.title}</span>
              </div>
              <p className="mt-1.5 text-[13px] leading-snug text-rd-muted">{h.detail}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </SpotlightCard>
  );
}

function CoLeadCard({ maker }: { maker: Maker }) {
  return (
    <SpotlightCard glow={maker.color} innerClassName="p-6 sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-20 blur-3xl"
        style={{ background: maker.color }}
      />
      <div className="relative grid gap-6 md:grid-cols-[auto_1fr] md:gap-8">
        <div className="flex flex-col items-start gap-4">
          <Avatar maker={maker} size={128} ring />
        </div>
        <div className="min-w-0">
          <span
            className="rd-mono inline-flex rounded-full px-3 py-1 text-[10.5px]"
            style={{ background: `color-mix(in srgb, ${maker.color} 16%, transparent)`, color: maker.color }}
          >
            Co-founder
          </span>
          <h2 className="rd-display mt-3 text-[clamp(1.7rem,3.2vw,2.4rem)] font-medium leading-none text-rd-fg">{maker.name}</h2>
          <p className="mt-2 text-[15px] text-rd-fg/85">{maker.role}</p>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-rd-muted">{maker.summary}</p>

          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
            <Stat label="Commits" value={String(maker.commits)} color={maker.color} />
            <Stat label="Lines added" value={kLines(maker.linesAdded)} />
            <Stat label="Of all commits" value={`${pct(share(maker))}%`} />
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {maker.highlights.map(h => (
              <li key={h.title} className="flex gap-3">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: maker.color }} />
                <span className="text-[13.5px] leading-snug text-rd-muted">
                  <span className="font-semibold text-rd-fg">{h.title}.</span> {h.detail}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Links maker={maker} />
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}

function ContributorCard({ maker }: { maker: Maker }) {
  return (
    <SpotlightCard glow={maker.color} className="h-full" innerClassName="flex h-full flex-col p-5">
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: maker.color }} />
      <div className="flex items-center gap-4">
        <Avatar maker={maker} size={52} />
        <div className="min-w-0">
          <div className="text-[15px] font-semibold leading-tight text-rd-fg">{maker.name}</div>
          <div className="mt-0.5 text-[13px] leading-snug text-rd-muted">{maker.role}</div>
        </div>
      </div>
      <p className="mt-4 text-[13.5px] leading-relaxed text-rd-muted">{maker.summary}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {maker.highlights.map(h => (
          <span key={h.title} className="rounded-full bg-rd-bg2 px-2.5 py-1 text-[11.5px] text-rd-fg/80">
            {h.title}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <div>
          <div className="text-xl font-semibold tabular-nums" style={{ color: maker.color }}>
            {maker.commits}
          </div>
          <div className="rd-mono text-[10px] text-rd-faint">commits</div>
        </div>
        <div className="text-right">
          <div className="text-xl font-semibold tabular-nums text-rd-fg">{kLines(maker.linesAdded)}</div>
          <div className="rd-mono text-[10px] text-rd-faint">lines added</div>
        </div>
      </div>
    </SpotlightCard>
  );
}

// Timeline runs 1 Mar → 31 Dec 2026.
const T0 = new Date('2026-03-01T00:00:00').getTime();
const T1 = new Date('2026-12-31T00:00:00').getTime();
const MONTHS = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pos = (iso: string) => ((new Date(`${iso}T00:00:00`).getTime() - T0) / (T1 - T0)) * 100;

function Timeline() {
  const reduce = useReducedMotion();
  return (
    <div className="rounded-[22px] border border-rd-line bg-rd-card p-5 sm:p-7">
      <div className="grid grid-cols-[72px_1fr] gap-x-4 sm:grid-cols-[110px_1fr]">
        <div />
        <div className="relative mb-3 grid grid-cols-10">
          {MONTHS.map(m => (
            <span key={m} className="rd-mono text-[9.5px] text-rd-faint">
              <span className="sm:hidden">{m[0]}</span>
              <span className="hidden sm:inline">{m}</span>
            </span>
          ))}
        </div>

        {MAKERS.map((m, row) => (
          <div key={m.name} className="contents">
            <div className="flex items-center py-2.5 text-[13px] font-medium text-rd-fg">{m.short}</div>
            <div className="relative py-2.5">
              {/* Month grid */}
              <div aria-hidden className="absolute inset-0 grid grid-cols-10">
                {MONTHS.map(mo => (
                  <span key={mo} className="border-l border-dashed border-rd-line" />
                ))}
              </div>
              <div className="relative h-5">
                {m.spans.map(([a, b], i) => {
                  const left = pos(a);
                  const width = Math.max(pos(b) - left, 0.9);
                  return (
                    <motion.div
                      key={a}
                      title={`${m.name}: ${fmtDate(a)} – ${fmtDate(b)}`}
                      className="absolute top-0 h-5 origin-left rounded-full"
                      style={{ left: `${left}%`, width: `${width}%`, background: m.color, boxShadow: `0 4px 14px -4px ${m.color}` }}
                      initial={reduce ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: row * 0.08 + i * 0.1, ease: EASE }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="rd-mono mt-5 text-[10px] text-rd-faint">Bars show the periods in which each person was committing.</p>
    </div>
  );
}

function FeatureMap() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map((f, i) => {
        const lead = BY_SHORT[f.by[0]];
        return (
          <Reveal key={f.feature} delay={(i % 3) * 0.05} className="h-full">
            <div className="relative h-full overflow-hidden rounded-[18px] border border-rd-line bg-rd-card p-5 transition-colors hover:border-rd-fg/25">
              <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: lead?.color }} />
              <div className="text-[15px] font-semibold text-rd-fg">{f.feature}</div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {f.by.map((s, j) => (
                  <NameChip key={s} short={s} strong={j === 0} />
                ))}
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

function BuildStory() {
  return (
    <ol className="relative ml-2 border-l border-rd-line sm:ml-[124px]">
      {MILESTONES.map((ms, i) => {
        const m = BY_SHORT[ms.by];
        return (
          <Reveal key={`${ms.date}-${ms.title}`} as="li" delay={i * 0.03} className="relative pb-7 pl-6 last:pb-0">
            <span
              className="absolute -left-[6px] top-1.5 h-[11px] w-[11px] rounded-full"
              style={{ background: m?.color, boxShadow: `0 0 0 4px hsl(var(--rd-bg))` }}
            />
            <div className="rd-mono text-[10.5px] text-rd-faint sm:absolute sm:-left-[124px] sm:top-1 sm:w-[100px] sm:text-right">
              {fmtDate(ms.date)} 2026
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:mt-0">
              <span className="text-[15px] text-rd-fg">{ms.title}</span>
              <NameChip short={ms.by} />
            </div>
          </Reveal>
        );
      })}
    </ol>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────── */

export default function MadeByPage() {
  const lead = MAKERS.find(m => m.tier === 'lead');
  const colead = MAKERS.find(m => m.tier === 'colead');
  const contributors = MAKERS.filter(m => m.tier === 'contributor');

  useEffect(() => {
    const prev = document.title;
    document.title = 'Made By — AI Club DAU';
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div className="rd-root relative min-h-screen overflow-x-clip">
      {/* Spectrum glow behind the hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-[0.16] blur-3xl"
        style={{ background: 'radial-gradient(40% 60% at 20% 20%, var(--rd-red), transparent), radial-gradient(35% 55% at 75% 10%, var(--rd-orange), transparent), radial-gradient(40% 60% at 60% 60%, var(--rd-violet), transparent)' }}
      />

      <main className="relative mx-auto w-full max-w-[1200px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
        {/* Hero */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="MB">Made by</SectionLabel>
            <h1 className="rd-display mt-6 text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium text-rd-fg">
              <SplitWords lines={['The people behind', 'this website.']} delay={0.1} />
            </h1>
          </div>
          <Reveal delay={0.4} className="max-w-sm">
            <p className="text-[15px] leading-relaxed text-rd-fg/85">
              Designed, built and shipped by AI Club DAU students, from the first commit on 14 March 2026 to today.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.5}>
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-rd-line bg-rd-line sm:grid-cols-4">
            {[
              { to: TOTAL_COMMITS, suffix: '', label: 'Commits' },
              { to: Math.round(TOTAL_LINES / 1000), suffix: 'k', label: 'Lines added' },
              { to: MAKERS.length, suffix: '', label: 'Builders' },
              { to: 9, suffix: '', label: 'Months of work' },
            ].map(s => (
              <div key={s.label} className="bg-rd-card px-5 py-6">
                <div className="rd-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-none text-rd-fg">
                  <CountUp to={s.to} suffix={s.suffix} />
                </div>
                <div className="rd-mono mt-2 text-[10px] text-rd-faint">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <ShareBar />
          </div>
        </Reveal>

        {/* Lead builders */}
        <section className="mt-24">
          <SectionLabel index="01">Lead builders</SectionLabel>
          {lead && (
            <Reveal className="mt-8">
              <LeadCard maker={lead} />
            </Reveal>
          )}
          {colead && (
            <Reveal className="mt-6" delay={0.1}>
              <CoLeadCard maker={colead} />
            </Reveal>
          )}
        </section>

        {/* Contributors */}
        {contributors.length > 0 && (
          <section className="mt-24">
            <SectionLabel index="02">Contributors</SectionLabel>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {contributors.map((m, i) => (
                <Reveal key={m.name} delay={i * 0.06} className="h-full">
                  <ContributorCard maker={m} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* When */}
        <section className="mt-24">
          <SectionLabel index="03">Who worked when</SectionLabel>
          <Reveal className="mt-8">
            <Timeline />
          </Reveal>
        </section>

        {/* What */}
        <section className="mt-24">
          <SectionLabel index="04">Who built what</SectionLabel>
          <p className="mt-6 max-w-md text-[14px] leading-relaxed text-rd-muted">
            Each part of the site and the people who built it. The filled name is the main builder.
          </p>
          <div className="mt-8">
            <FeatureMap />
          </div>
        </section>

        {/* Story */}
        <section className="mt-24">
          <SectionLabel index="05">The build story</SectionLabel>
          <div className="mt-10 max-w-3xl">
            <BuildStory />
          </div>
        </section>

        {/* Stack */}
        <section className="mt-24">
          <SectionLabel index="06">Built with</SectionLabel>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STACK.map(s => (
              <div key={s.group} className="rounded-[18px] border border-rd-line bg-rd-card p-5">
                <div className="rd-mono mb-3 text-[10.5px] text-rd-faint">{s.group}</div>
                <div className="flex flex-wrap gap-1.5">
                  {s.items.map(it => (
                    <span key={it} className="rounded-full border border-rd-line px-3 py-1.5 text-[13px] text-rd-fg/85">
                      {it}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="relative mt-24 overflow-hidden rounded-[24px] border border-rd-line bg-rd-card p-6 sm:p-10">
          <div aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: 'var(--rd-spectrum)' }} />
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="rd-display text-[clamp(1.5rem,3vw,2.2rem)] font-medium text-rd-fg">Want to help build it?</h3>
              <p className="mt-2 max-w-md text-[14px] text-rd-muted">Club members build the website. You'll find the code on the club's GitHub.</p>
            </div>
            <a
              href="https://github.com/ai-club-daiict"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-rd-fg px-5 py-2.5 text-sm font-medium text-rd-bg transition-transform hover:-translate-y-0.5"
            >
              AI Club on GitHub <ArrowUpRight size={15} />
            </a>
          </div>
        </section>

        <p className="rd-mono mt-10 text-[10px] leading-relaxed text-rd-faint">
          Figures from the git history as of 11 Dec 2026: commits exclude merges and rebased duplicates; lines added exclude lockfiles, the generated UI kit and images.
        </p>
      </main>
      <Footer short />
    </div>
  );
}
