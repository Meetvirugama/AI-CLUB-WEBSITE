import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import SlicedWaves from '@/components/reactbits/SlicedWaves';
import Footer from '@/components/redesign/SiteFooter';
import { Magnetic, Reveal, SectionLabel, SplitWords, SpotlightCard } from '@/components/redesign/motion';
import { useTheme } from '@/components/redesign/theme';
import HeroBackdrop from '@/components/roadmaps/HeroBackdrop';
import ResourceLibrary from '@/components/roadmaps/ResourceLibrary';
import { DEPTH_STATS, GENAI_STATS, ROADMAPS, countWord, pad2, useRoadmapPhases, type RoadmapMeta, type RoadmapPhase } from '@/components/roadmaps/roadmapMeta';

const FEATURED_SLUG = 'genai';
/** Has its own built-in curriculum, so it shows even without backend phases. */
const DEPTH_SLUG = 'genai-depth';

/** Solid accent tag so the featured path is noticed at a glance. */
function FeaturedTag({ label = 'Featured' }: { label?: string }) {
  return (
    <span className="rd-mono inline-flex items-center gap-1.5 rounded-full bg-[var(--rd-violet)] px-3 py-1.5 text-[10px] font-semibold text-white">
      <Sparkles size={12} /> {label}
    </span>
  );
}

function FeaturedBanner({ meta }: { meta: RoadmapMeta }) {
  const { theme } = useTheme();
  return (
    <Reveal>
      <SpotlightCard glow={meta.accent} innerClassName="min-h-[380px]">
        <Link to={`/roadmaps/${meta.slug}`} className="group relative grid h-full lg:grid-cols-[1.1fr_1fr]">
          {/* Animated waves on the right; hidden behind the copy on small screens */}
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50 lg:left-[40%] lg:opacity-90">
            <SlicedWaves
              key={theme}
              color1={theme === 'dark' ? '#9a6bff' : '#6d2bff'}
              color2={theme === 'dark' ? '#3d6bff' : '#1f4bff'}
              color3={theme === 'dark' ? '#6a5cff' : '#4a3bff'}
              lightMode={theme === 'light'}
              position={0.6}
              ribbons={4}
            />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: 'linear-gradient(90deg, hsl(var(--rd-card)) 0%, hsl(var(--rd-card) / 0.92) 40%, hsl(var(--rd-card) / 0.2) 75%, transparent 100%)' }}
          />

          <div className="relative flex flex-col p-7 sm:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <FeaturedTag label={`Featured · ${GENAI_STATS.weeks}-week roadmap`} />
              <span className="rd-mono rounded-full border border-rd-line bg-rd-bg/60 px-3 py-1.5 text-[10px] text-rd-muted backdrop-blur-md">
                Official 2026 academic curriculum
              </span>
            </div>
            <div className="mt-10 flex items-baseline gap-4">
              <span className="rd-display text-6xl font-medium" style={{ color: meta.accent }}>
                {meta.number}
              </span>
              <span className="rd-mono text-[10.5px] text-rd-faint">{meta.subtitle}</span>
            </div>
            <h2 className="rd-display mt-3 text-[clamp(2rem,4vw,3.4rem)] font-medium text-rd-fg">{meta.title}</h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-rd-muted">{meta.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[`${GENAI_STATS.weeks} weeks`, `1 project`, `${GENAI_STATS.sessions} short sessions`].map(t => (
                <span key={t} className="rd-mono rounded-full border border-rd-line px-3 py-1.5 text-[10px] text-rd-muted">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-auto pt-9">
              <Magnetic>
                <span className="inline-flex items-center gap-2 rounded-full bg-rd-fg px-5 py-3 text-sm font-semibold text-rd-bg transition-transform group-hover:scale-[1.03]">
                  Start the roadmap <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Magnetic>
            </div>
          </div>
        </Link>
      </SpotlightCard>
    </Reveal>
  );
}

function RoadmapCard({ meta, phases, index }: { meta: RoadmapMeta; phases: RoadmapPhase[]; index: number }) {
  const topics = phases.reduce((n, p) => n + p.topics.length, 0);
  const featured = meta.slug === FEATURED_SLUG;
  return (
    <Reveal delay={(index % 4) * 0.06} className="h-full">
      <SpotlightCard glow={meta.accent} className="h-full" innerClassName="h-full">
        <Link to={`/roadmaps/${meta.slug}`} className="group relative flex h-full min-h-[320px] flex-col p-6 sm:p-7">
          {/* Accent wash that blooms on hover */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
            style={{ background: meta.accent }}
          />

          <div className="relative flex items-start justify-between gap-3">
            <span className="rd-display text-5xl font-medium text-rd-faint transition-colors duration-300 group-hover:text-[var(--rd-violet)]">
              {meta.number}
            </span>
            {featured && <FeaturedTag />}
          </div>

          <div className="relative mt-auto pt-8">
            <div className="rd-mono text-[10px] text-rd-faint">{meta.subtitle}</div>
            <h3 className="rd-display mt-2 text-[1.45rem] font-medium leading-tight text-rd-fg">{meta.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-rd-muted">{meta.description}</p>
            <div className="mt-6 flex items-center justify-between border-t border-rd-line pt-4">
              <span className="rd-mono text-[10px] text-rd-muted">
                {featured
                  ? `${GENAI_STATS.weeks} weeks · ${GENAI_STATS.milestones} milestones`
                  : meta.slug === DEPTH_SLUG
                    ? `${DEPTH_STATS.days} days · ${DEPTH_STATS.phases} phases`
                    : `${phases.length} phases · ${topics} topics`}
              </span>
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 group-hover:-rotate-45"
                style={{ background: `color-mix(in srgb, ${meta.accent} 16%, transparent)`, color: meta.accent }}
              >
                <ArrowRight size={15} />
              </span>
            </div>
          </div>
        </Link>
      </SpotlightCard>
    </Reveal>
  );
}

export default function RoadmapsPage() {
  const { hash } = useLocation();

  const { byType, isLoading, isError } = useRoadmapPhases();
  const ready = !isLoading && !isError;

  // A path is live when the database has phases for it; GenAI's content ships with the frontend.
  // Until the data arrives (or if it fails) every path is shown, as before.
  const live = ready ? ROADMAPS.filter(r => r.slug === FEATURED_SLUG || r.slug === DEPTH_SLUG || (byType[r.type]?.length ?? 0) > 0) : ROADMAPS;
  const livePhases = live.flatMap(r => byType[r.type] ?? []);
  const phaseCount = livePhases.length;
  const topicCount = livePhases.reduce((n, p) => n + p.topics.length, 0);
  const featured = live.find(r => r.slug === FEATURED_SLUG);
  const headline = live.length === 1 ? 'One road' : `${countWord(live.length)} roads`;

  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 200);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <div className="rd-root relative min-h-screen overflow-x-clip">
      <HeroBackdrop />

      <main className="relative mx-auto w-full max-w-[1200px] px-5 pb-28 pt-28 sm:px-8 sm:pt-36">
        {/* Hero */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="RM">Learning paths</SectionLabel>
            <h1 className="rd-display mt-6 text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium text-rd-fg">
              <SplitWords key={headline} lines={[headline, 'into AI.']} delay={0.1} />
            </h1>
          </div>
          <Reveal delay={0.4} className="max-w-sm">
            <p className="text-[15px] leading-relaxed text-rd-fg/85">
              Structured roadmaps from your first regression to multi-agent systems. Pick a path and follow it phase by phase.
            </p>
          </Reveal>
        </div>

        {/* Stats */}
        <Reveal delay={0.2} className="mt-12 grid grid-cols-3 border-y border-rd-line">
          {[
            { v: live.length, l: 'Paths' },
            { v: phaseCount, l: 'Phases' },
            { v: topicCount, l: 'Topics' },
          ].map((s, i) => (
            <div key={s.l} className={`py-6 sm:px-6 ${i > 0 ? 'border-l border-rd-line pl-4' : ''}`}>
              <div className="rd-display text-[clamp(1.8rem,4vw,3rem)] font-medium text-rd-fg">
                {!ready ? <span className="rd-skeleton inline-block h-[0.8em] w-16 rounded-md align-middle" /> : pad2(s.v)}
              </div>
              <div className="rd-mono mt-1 text-[10.5px] text-rd-muted">{s.l}</div>
            </div>
          ))}
        </Reveal>

        {/* Featured path, full width */}
        {featured && (
          <div className="mt-14">
            <FeaturedBanner meta={featured} />
          </div>
        )}

        {/* All paths, in order */}
        <div className="mt-20">
          <div className="flex items-end justify-between gap-4">
            <h2 className="rd-display text-[clamp(1.6rem,3vw,2.4rem)] font-medium text-rd-fg">All roadmaps</h2>
            {live.length > 0 && (
              <span className="rd-mono text-[10.5px] text-rd-muted">
                {live[0].number} → {live[live.length - 1].number}
              </span>
            )}
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {live.map((meta, i) => (
              <RoadmapCard key={meta.slug} meta={meta} phases={byType[meta.type] ?? []} index={i} />
            ))}
          </div>
        </div>
      </main>

      {/* Resources */}
      <section id="resources" className="relative mx-auto w-full max-w-[1200px] scroll-mt-20 px-5 pb-28 sm:px-8">
        <div className="border-t border-rd-line pt-24">
          <ResourceLibrary />
        </div>
      </section>

      <Footer />
    </div>
  );
}
