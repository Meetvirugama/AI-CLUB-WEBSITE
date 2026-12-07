import { useRef } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import GenAiRoadmapView from "@/components/roadmaps/GenAiRoadmapView";
import GenAiDepthView from "@/components/roadmaps/GenAiDepthView";
import HeroBackdrop from "@/components/roadmaps/HeroBackdrop";
import SiteFooter from "@/components/redesign/SiteFooter";
import { Reveal, SectionLabel, SplitWords, SpotlightCard } from "@/components/redesign/motion";
import { ROADMAPS, roadmapBySlug, useRoadmapPhases, type RoadmapMeta, type RoadmapPhase } from "@/components/roadmaps/roadmapMeta";

const pad = (n: number) => String(n).padStart(2, "0");

function BackLink() {
  return (
    <Link
      to="/roadmaps"
      className="rd-mono group inline-flex items-center gap-2 rounded-full border border-rd-line bg-rd-bg/60 px-3.5 py-2 text-[10.5px] text-rd-muted backdrop-blur-md transition-colors hover:border-rd-fg/30 hover:text-rd-fg"
    >
      <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
      All roadmaps
    </Link>
  );
}

function PhaseRow({ phase, index }: { phase: RoadmapPhase; index: number }) {
  const hasDuration = phase.duration && phase.duration !== "TBD";
  return (
    <Reveal as="article" className="group grid gap-6 border-t border-rd-line py-12 lg:grid-cols-[220px_1fr] lg:gap-12 lg:py-14">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <span className="rd-display text-5xl font-medium text-rd-faint transition-colors duration-300 group-hover:text-[var(--rd-violet)]">
          {pad(index + 1)}
        </span>
        <div className="rd-mono mt-3 space-y-1.5 text-[10.5px] text-rd-muted">
          <div>{phase.phase}</div>
          {hasDuration && (
            <div className="flex items-center gap-1.5 text-rd-faint">
              <Clock3 size={11} /> {phase.duration}
            </div>
          )}
        </div>
      </div>

      <div>
        <h2 className="rd-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-medium text-rd-fg">{phase.title}</h2>
        {phase.topics.length > 0 && (
          <ol className="-mx-3 mt-6 gap-x-6 sm:columns-2">
            {phase.topics.map((topic, i) => (
              <li
                key={`${topic}-${i}`}
                className="group/topic relative mb-1 flex break-inside-avoid gap-4 overflow-hidden rounded-xl px-3 py-2 text-[15px] leading-relaxed text-rd-fg/85 transition-colors hover:text-rd-fg"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/topic:scale-x-100"
                  style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--rd-violet) 12%, transparent), transparent 75%)" }}
                />
                <span className="rd-mono relative shrink-0 pt-1 text-[10px] text-rd-faint transition-colors group-hover/topic:text-[var(--rd-violet)]">{pad(i + 1)}</span>
                <span className="relative transition-transform duration-300 group-hover/topic:translate-x-1.5">{topic}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Reveal>
  );
}

function NextRoadmaps({ current }: { current: RoadmapMeta }) {
  const i = ROADMAPS.findIndex((r) => r.slug === current.slug);
  const prev = ROADMAPS[(i - 1 + ROADMAPS.length) % ROADMAPS.length];
  const next = ROADMAPS[(i + 1) % ROADMAPS.length];
  return (
    <div className="mt-20 grid gap-4 sm:grid-cols-2">
      {[
        { r: prev, label: "Previous path", align: "" },
        { r: next, label: "Next path", align: "sm:text-right" },
      ].map(({ r, label, align }) => (
        <SpotlightCard key={label} glow={r.accent}>
          <Link to={`/roadmaps/${r.slug}`} className={`block p-6 ${align}`}>
            <div className="rd-mono text-[10.5px] text-rd-faint">{label}</div>
            <div className="rd-display mt-2 text-xl font-medium text-rd-fg">
              <span className="text-[var(--rd-violet)]">{r.number}</span> {r.title}
            </div>
          </Link>
        </SpotlightCard>
      ))}
    </div>
  );
}

/** Phases with a thin line down the left that fills in violet as you read. */
function PhaseTimeline({ phases }: { phases: RoadmapPhase[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 75%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <div ref={ref} className="relative border-b border-rd-line lg:pl-10">
      <span aria-hidden className="absolute bottom-0 left-0 top-0 hidden w-px bg-rd-line lg:block" />
      {!reduce && (
        <motion.span aria-hidden className="absolute bottom-0 left-0 top-0 hidden w-px origin-top bg-[var(--rd-violet)] lg:block" style={{ scaleY: fill }} />
      )}
      {phases.map((phase, i) => (
        <PhaseRow key={`${phase.phase}-${i}`} phase={phase} index={i} />
      ))}
    </div>
  );
}

function StandardRoadmap({ meta }: { meta: RoadmapMeta }) {
  const { byType, isLoading } = useRoadmapPhases();
  const phases = byType[meta.type] ?? [];
  const topicCount = phases.reduce((n, p) => n + p.topics.length, 0);

  return (
    <>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel index={meta.number}>Learning path</SectionLabel>
          <h1 className="rd-display mt-6 max-w-3xl text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium text-rd-fg">
            <SplitWords lines={[meta.title]} delay={0.1} />
          </h1>
          <div className="rd-mono mt-4 text-[11px] text-[var(--rd-violet)]">{meta.subtitle}</div>
        </div>
        <Reveal delay={0.3} className="max-w-sm">
          <p className="text-[15px] leading-relaxed text-rd-fg/85">{meta.description}</p>
        </Reveal>
      </div>

      <Reveal delay={0.2} className="mt-12 grid grid-cols-2 border-y border-rd-line">
        {[
          { v: phases.length, l: "Phases" },
          { v: topicCount, l: "Topics" },
        ].map((s, i) => (
          <div key={s.l} className={`py-6 sm:px-6 ${i > 0 ? "border-l border-rd-line pl-4" : ""}`}>
            <div className="rd-display text-[clamp(1.8rem,4vw,3rem)] font-medium text-rd-fg">
              {isLoading ? <span className="rd-skeleton inline-block h-[0.8em] w-16 rounded-md align-middle" /> : pad(s.v)}
            </div>
            <div className="rd-mono mt-1 text-[10.5px] text-rd-muted">{s.l}</div>
          </div>
        ))}
      </Reveal>

      <div className="mt-16">
        {isLoading ? (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rd-skeleton h-40 rounded-[22px]" />
            ))}
          </div>
        ) : phases.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-rd-line px-6 py-16 text-center">
            <h2 className="rd-display text-2xl font-medium text-rd-fg">This roadmap is being written</h2>
            <p className="mt-2 text-sm text-rd-muted">Check back soon. In the meantime, explore the other paths.</p>
          </div>
        ) : (
          <PhaseTimeline phases={phases} />
        )}
      </div>

      <NextRoadmaps current={meta} />
    </>
  );
}

export default function RoadmapDetail() {
  const { slug } = useParams();
  const location = useLocation();
  const effectiveSlug = slug || (location.pathname.includes("genai") ? "genai" : "");
  const meta = roadmapBySlug(effectiveSlug);

  return (
    <div className="rd-root relative min-h-screen overflow-x-clip">
      {meta && <HeroBackdrop shape="eclipse" height={560} />}

      <main className="relative mx-auto w-full max-w-[1200px] px-5 pb-28 pt-24 sm:px-8 sm:pt-28">
        <div className="mb-12">
          <BackLink />
        </div>

        {!meta ? (
          <div className="py-24 text-center">
            <h1 className="rd-display text-4xl font-medium text-rd-fg">Roadmap not found</h1>
            <Link to="/roadmaps" className="mt-8 inline-flex items-center gap-2 rounded-full bg-rd-fg px-5 py-2.5 text-sm font-semibold text-rd-bg">
              Browse roadmaps <ArrowRight size={15} />
            </Link>
          </div>
        ) : meta.slug === "genai" ? (
          <GenAiRoadmapView />
        ) : meta.slug === "genai-depth" ? (
          <GenAiDepthView />
        ) : (
          <StandardRoadmap meta={meta} />
        )}
      </main>

      {/* The GenAI roadmaps are standalone study tools and intentionally have no footer. */}
      {meta?.slug !== "genai" && meta?.slug !== "genai-depth" && <SiteFooter short />}
    </div>
  );
}
