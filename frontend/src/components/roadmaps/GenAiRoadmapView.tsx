import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Printer, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import SlicedWaves from "@/components/reactbits/SlicedWaves";
import { Magnetic, Reveal, SectionLabel, SplitWords, SpotlightCard } from "@/components/redesign/motion";
import { useTheme } from "@/components/redesign/theme";
import {
  GENAI_EXTENSIONS,
  GENAI_LINKS_CHECKED,
  GENAI_PREREQUISITES,
  GENAI_READINESS_CHECK,
  GENAI_ROADMAP_META,
  GENAI_ROADMAP_STAGES,
  GENAI_ROADMAP_WEEKS,
  weekHours,
  type GenAiWeek,
  type RoadmapLink,
} from "@/data/genaiRoadmapData";
import { GENAI_STATS } from "@/components/roadmaps/roadmapMeta";
import { HoverArrow, HoverSweep, sweepTitle } from "@/components/roadmaps/HoverSweep";

const pad = (n: number) => String(n).padStart(2, "0");
const hrs = (h: number) => `${h} hr${h === 1 ? "" : "s"}`;
const ACCENT = "var(--rd-violet)";

/**
 * Progress keys live in localStorage. Bump the prefix whenever sessions or checks change meaning,
 * otherwise old ticks land on the wrong items.
 */
const KEY_PREFIX = "g3-";
const sessionKey = (w: number, i: number) => `${KEY_PREFIX}w${w}-s${i}`;
const doneKey = (w: number, i: number) => `${KEY_PREFIX}w${w}-d${i}`;

/* ─── Small building blocks ─────────────────────────────────────────────── */

function LinkChip({ link }: { link: RoadmapLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex max-w-full items-center gap-2 rounded-full border border-rd-line bg-rd-bg2 px-3.5 py-1.5 text-sm text-rd-fg transition-colors hover:border-[var(--rd-violet)]"
    >
      <span className="truncate font-semibold">{link.title}</span>
      {link.hint && <span className="hidden shrink-0 text-xs text-rd-faint sm:inline">{link.hint}</span>}
      <ArrowUpRight size={13} className="shrink-0 text-rd-faint transition-colors group-hover:text-[var(--rd-violet)]" />
    </a>
  );
}

function LinkRow({ href, eyebrow, title, desc, note, tag }: { href: string; eyebrow: string; title: string; desc?: string; note?: string; tag?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group relative flex items-start gap-4 overflow-hidden px-5 py-5 sm:px-6">
      <HoverSweep />
      <span className={`relative min-w-0 flex-1 ${sweepTitle}`}>
        <span className="rd-mono block text-[10px] text-rd-faint">{eyebrow}</span>
        <span className="mt-1.5 block text-[15px] font-semibold leading-snug text-rd-fg">{title}</span>
        {desc && <span className="mt-1.5 block text-sm leading-relaxed text-rd-muted">{desc}</span>}
        {note && <span className="mt-2 block text-sm leading-relaxed text-rd-fg/85">{note}</span>}
      </span>
      <span className="relative flex shrink-0 items-center gap-3">
        {tag && <span className="rd-mono hidden rounded-full border border-rd-line px-2.5 py-1 text-[9.5px] text-rd-muted sm:inline">{tag}</span>}
        <HoverArrow />
      </span>
    </a>
  );
}

function Tick({ checked, onToggle, label, size = "md" }: { checked: boolean; onToggle: () => void; label: string; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-9 w-9 rounded-full" : "h-5 w-5 rounded-md";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`flex shrink-0 items-center justify-center border transition-colors ${box} ${
        checked ? "border-transparent text-white" : "border-rd-faint/60 text-rd-muted hover:border-[var(--rd-violet)]"
      }`}
      style={checked ? { background: ACCENT } : undefined}
    >
      {checked && <Check size={size === "lg" ? 16 : 13} strokeWidth={3} />}
    </button>
  );
}

/** Collapsible section built on <details>, so it works with the keyboard and without JS. */
function Fold({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) {
  return (
    <details className="group/fold rounded-[22px] border border-rd-line bg-rd-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-[17px] font-semibold text-rd-fg">{title}</span>
          {meta && <span className="mt-1 block text-sm text-rd-muted">{meta}</span>}
        </span>
        <ChevronDown size={18} className="shrink-0 text-rd-faint transition-transform group-open/fold:rotate-180" />
      </summary>
      <div className="border-t border-rd-line px-6 py-6">{children}</div>
    </details>
  );
}

function SectionTitle({ children, meta }: { children: ReactNode; meta?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 className="rd-display text-2xl font-medium text-rd-fg">{children}</h3>
      {meta && <span className="rd-mono text-[10.5px] text-rd-faint">{meta}</span>}
    </div>
  );
}

/* ─── Main view ─────────────────────────────────────────────────────────── */

export default function GenAiRoadmapView() {
  const [weekNum, setWeekNum] = useState(1);
  const [done, setDone] = useState<Record<string, boolean>>({});

  // Every checkable item: each session, and each "done when" check.
  const allItems = useMemo(
    () =>
      GENAI_ROADMAP_WEEKS.flatMap((w) => [
        ...w.sessions.map((_, i) => ({ key: sessionKey(w.weekNumber, i), weekNum: w.weekNumber })),
        ...w.doneWhen.map((_, i) => ({ key: doneKey(w.weekNumber, i), weekNum: w.weekNumber })),
      ]),
    [],
  );

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    try {
      allItems.forEach(({ key }) => {
        if (localStorage.getItem(key) === "1") initial[key] = true;
      });
    } catch {
      /* storage blocked: progress just isn't remembered */
    }
    setDone(initial);
  }, [allItems]);

  const persist = (key: string, value: boolean) => {
    try {
      if (value) localStorage.setItem(key, "1");
      else localStorage.removeItem(key);
    } catch {
      /* storage blocked */
    }
  };

  const toggle = (key: string) =>
    setDone((prev) => {
      const value = !prev[key];
      persist(key, value);
      return { ...prev, [key]: value };
    });

  const completed = allItems.filter((i) => done[i.key]).length;
  const progressPct = allItems.length ? Math.round((completed / allItems.length) * 100) : 0;

  const weekProgress = (n: number) => {
    const items = allItems.filter((i) => i.weekNum === n);
    const c = items.filter((i) => done[i.key]).length;
    return { completed: c, total: items.length, pct: items.length ? Math.round((c / items.length) * 100) : 0 };
  };

  const resetAll = () => {
    if (!window.confirm("Reset all checkmarks for this roadmap?")) return;
    allItems.forEach(({ key }) => persist(key, false));
    setDone({});
    toast.success("Progress reset");
  };

  const week = GENAI_ROADMAP_WEEKS.find((w) => w.weekNumber === weekNum) ?? GENAI_ROADMAP_WEEKS[0];

  const openWeek = (n: number) => {
    setWeekNum(n);
    requestAnimationFrame(() => document.getElementById("genai-week")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  // First week that isn't finished, for the "continue" button.
  const nextUp = GENAI_ROADMAP_WEEKS.find((w) => weekProgress(w.weekNumber).pct < 100)?.weekNumber ?? 1;
  const startLabel = completed > 0 ? `Continue week ${pad(nextUp)}` : "Start week 01";

  const allPapers = useMemo(
    () => GENAI_ROADMAP_WEEKS.flatMap((w) => w.papers.map((p) => ({ ...p, weekNum: w.weekNumber }))).sort((a, b) => a.number - b.number),
    [],
  );

  return (
    <div className="w-full">
      {/* ── Hero ── */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel index="06">{`${GENAI_STATS.weeks}-week roadmap`}</SectionLabel>
          <h1 className="rd-display mt-6 text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium text-rd-fg">
            <SplitWords lines={["GenAI +", "Agentic AI."]} delay={0.1} />
          </h1>
        </div>
        <Reveal delay={0.3} className="max-w-md">
          <p className="text-[17px] leading-relaxed text-rd-fg/90">{GENAI_ROADMAP_META.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3 print:hidden">
            <Magnetic>
              <button type="button" onClick={() => openWeek(nextUp)} className="rounded-full bg-rd-fg px-5 py-2.5 text-sm font-semibold text-rd-bg transition-opacity hover:opacity-90">
                {startLabel}
              </button>
            </Magnetic>
            <a href="#genai-before" className="rounded-full border border-rd-line px-5 py-2.5 text-sm font-semibold text-rd-fg transition-colors hover:border-rd-fg/30">
              Before you start
            </a>
          </div>
        </Reveal>
      </div>

      {/* ── At a glance ── */}
      <Reveal className="mt-16 grid grid-cols-2 border-y border-rd-line lg:grid-cols-4">
        {[
          { v: pad(GENAI_STATS.weeks), l: "Weeks", s: "One new piece each week" },
          { v: "~10", l: "Hours a week", s: "Five sessions of about 2 hours" },
          { v: "01", l: "Project", s: GENAI_ROADMAP_META.projectName },
        ].map((x, i) => (
          <div key={x.l} className={`px-4 py-7 sm:px-6 ${i % 2 === 1 ? "border-l border-rd-line" : ""} ${i === 2 ? "border-t border-rd-line lg:border-l lg:border-t-0" : ""}`}>
            <div className="rd-display text-4xl font-medium text-rd-fg">{x.v}</div>
            <div className="rd-mono mt-2 text-[10.5px] text-rd-muted">{x.l}</div>
            <div className="mt-1 text-xs text-rd-faint">{x.s}</div>
          </div>
        ))}
        <div className="border-l border-t border-rd-line px-4 py-7 sm:px-6 lg:border-t-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="rd-display text-4xl font-medium text-rd-fg">{progressPct}%</span>
            {completed > 0 && (
              <button type="button" onClick={resetAll} title="Reset all progress" aria-label="Reset all progress" className="text-rd-faint transition-colors hover:text-rd-fg print:hidden">
                <RotateCcw size={14} />
              </button>
            )}
          </div>
          <div className="rd-mono mt-2 text-[10.5px] text-rd-muted">Your progress</div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-rd-line">
            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${progressPct}%`, background: ACCENT }} />
          </div>
          <div className="mt-2 text-xs text-rd-faint">Saved in this browser</div>
        </div>
      </Reveal>

      {/* ── How it works ── */}
      <section className="mt-20">
        <SectionTitle>How it works</SectionTitle>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-rd-muted">{GENAI_ROADMAP_META.projectDesc}</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { t: "Do the five sessions", d: "Each one is a short to-do list with the exact link to use. Do them in order, about 2 hours each." },
            { t: "Build this week's piece", d: "Every session adds to the same project. By the end of the week you've built one new thing." },
            { t: "Check \"done when\"", d: "Tick every check before moving on. Stuck? Ask in the club group; that's what it's for." },
          ].map((s, i) => (
            <li key={s.t} className="rounded-[22px] border border-rd-line bg-rd-card p-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: ACCENT }}>
                {i + 1}
              </span>
              <div className="mt-4 text-[17px] font-semibold text-rd-fg">{s.t}</div>
              <p className="mt-2 text-sm leading-relaxed text-rd-muted">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm text-rd-faint">{GENAI_ROADMAP_META.pacing}</p>

        <div id="genai-before" className="mt-8 scroll-mt-24">
          <Fold title="Before you start" meta="What you should already know. Check yourself in five minutes.">
            <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {GENAI_PREREQUISITES.map((p) => (
                <li key={p.title}>
                  <div className="text-[15px] font-semibold text-rd-fg">{p.title}</div>
                  <p className="mt-1 text-sm leading-relaxed text-rd-muted">{p.detail}</p>
                  {p.link && (
                    <a href={p.link.url} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-rd-fg underline-offset-4 hover:underline">
                      {p.link.title} <ArrowUpRight size={13} />
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-8 border-l-2 pl-4 text-[15px] leading-relaxed text-rd-fg/85" style={{ borderColor: ACCENT }}>
              {GENAI_READINESS_CHECK}
            </p>
          </Fold>
        </div>
      </section>

      {/* ── The 8 weeks ── */}
      <section className="mt-20 print:hidden">
        <SectionTitle meta="Pick a week to open it">The {GENAI_STATS.weeks} weeks</SectionTitle>
        <div className="mt-8 grid gap-8 lg:grid-cols-4 lg:gap-5">
          {GENAI_ROADMAP_STAGES.map((stage) => (
            <div key={stage.number}>
              <div className="rd-mono text-[10.5px] text-rd-faint">Part {stage.number}</div>
              <div className="mt-1 text-[15px] font-semibold text-rd-fg">{stage.title}</div>
              <p className="mt-1 text-sm leading-snug text-rd-muted lg:min-h-[2.75rem]">{stage.description}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {stage.weeks.map((n) => {
                  const w = GENAI_ROADMAP_WEEKS.find((x) => x.weekNumber === n);
                  if (!w) return null;
                  const st = weekProgress(n);
                  const active = n === weekNum;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => openWeek(n)}
                      aria-pressed={active}
                      className={`group block w-full rounded-[18px] border p-5 text-left transition-colors ${
                        active ? "border-[var(--rd-violet)] bg-[color-mix(in_srgb,var(--rd-violet)_7%,transparent)]" : "border-rd-line bg-rd-card hover:border-rd-fg/30"
                      }`}
                    >
                      <span className="rd-mono flex items-center justify-between text-[10.5px]">
                        <span style={{ color: ACCENT }}>Week {pad(n)}</span>
                        <span className="flex items-center gap-1 text-rd-faint">
                          {st.pct === 100 ? <Check size={12} strokeWidth={3} style={{ color: ACCENT }} /> : `~${hrs(weekHours(w))}`}
                        </span>
                      </span>
                      <span className="mt-2 block text-[16px] font-semibold leading-snug text-rd-fg">{w.title}</span>
                      <span className="mt-1.5 block text-sm leading-snug text-rd-muted">Build: {w.build.name}</span>
                      <span className="mt-4 block h-1 w-full overflow-hidden rounded-full bg-rd-line">
                        <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${st.pct}%`, background: ACCENT }} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Selected week ── */}
      <div id="genai-week" className="mt-20 scroll-mt-20 border-t border-rd-line pt-16">
        <AnimatePresence mode="wait">
          <motion.div key={week.weekNumber} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <WeekDetail week={week} done={done} toggle={toggle} go={openWeek} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Extras ── */}
      <section className="mt-24 space-y-4 border-t border-rd-line pt-16">
        <SectionTitle meta={`Links checked ${GENAI_LINKS_CHECKED}`}>Extras</SectionTitle>
        <p className="max-w-2xl pb-2 text-[15px] leading-relaxed text-rd-muted">Not needed to finish. Come back once the core weeks are working.</p>
        <Fold title="Go deeper" meta={`${GENAI_EXTENSIONS.length} optional topics, each about a week`}>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {GENAI_EXTENSIONS.map((x) => (
              <article key={x.title} className="flex flex-col rounded-[18px] border border-rd-line p-5">
                <div className="rd-mono text-[10px]" style={{ color: ACCENT }}>
                  {x.when}
                </div>
                <h4 className="mt-2 text-[16px] font-semibold leading-snug text-rd-fg">{x.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-rd-muted">{x.desc}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {x.links.map((l) => (
                    <LinkChip key={l.url} link={l} />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Fold>
        <Fold title="Paper library" meta={`${GENAI_STATS.guidedPapers} with reading guides, ${GENAI_STATS.papers - GENAI_STATS.guidedPapers} for reference`}>
          <div className="-mx-6 -my-6 divide-y divide-rd-line">
            {allPapers.map((p) => (
              <LinkRow
                key={p.number}
                href={p.url}
                eyebrow={`${p.guided ? "With reading guide" : "Reference"} · Week ${pad(p.weekNum)}${p.category ? ` · ${p.category}` : ""}`}
                title={p.title}
                desc={p.notes}
                note={p.guided ? p.readingGuide : undefined}
                tag={p.venue}
              />
            ))}
          </div>
        </Fold>
      </section>

      {/* ── Closing call to action ── */}
      <Reveal className="relative mt-24 overflow-hidden rounded-[26px] border border-rd-line bg-rd-card px-6 py-16 text-center sm:px-12 print:hidden">
        <ClosingWaves />
        <h3 className="rd-display relative text-[clamp(1.6rem,3vw,2.4rem)] font-medium text-rd-fg">Ready to build?</h3>
        <p className="relative mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-rd-muted">One week at a time, five sessions each. Your progress is saved in this browser.</p>
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <button type="button" onClick={() => openWeek(nextUp)} className="rounded-full bg-rd-fg px-5 py-2.5 text-sm font-semibold text-rd-bg transition-opacity hover:opacity-90">
              {startLabel}
            </button>
          </Magnetic>
          <Link to="/roadmaps#resources" className="rounded-full border border-rd-line px-5 py-2.5 text-sm font-semibold text-rd-fg transition-colors hover:border-rd-fg/30">
            Browse resources
          </Link>
        </div>
      </Reveal>
    </div>
  );
}

/** Soft violet/blue waves behind the closing call to action. */
function ClosingWaves() {
  const { theme } = useTheme();
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60">
        <SlicedWaves
          key={theme}
          color1={theme === "dark" ? "#9a6bff" : "#6d2bff"}
          color2={theme === "dark" ? "#3d6bff" : "#1f4bff"}
          color3={theme === "dark" ? "#6a5cff" : "#4a3bff"}
          lightMode={theme === "light"}
          position={0.75}
          ribbons={3}
        />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 70% at 50% 50%, hsl(var(--rd-card) / 0.92), hsl(var(--rd-card) / 0.5))" }} />
    </>
  );
}

/* ─── One week ──────────────────────────────────────────────────────────── */

function weekMarkdown(w: GenAiWeek) {
  return [
    `# GenAI Roadmap · Week ${pad(w.weekNumber)}: ${w.title}`,
    w.tagline,
    ``,
    `**This week you'll build:** ${w.build.name}. ${w.build.desc}`,
    ``,
    `## Sessions (~${hrs(weekHours(w))})`,
    ...w.sessions.flatMap((s, i) => [
      ``,
      `### ${i + 1}. ${s.title} (~${hrs(s.hours)})`,
      ...s.steps.map((st) => `- [ ] ${st}`),
      ...(s.links ?? []).map((l) => `- Link: [${l.title}](${l.url})${l.hint ? ` (${l.hint})` : ""}`),
      `- By the end: ${s.result}`,
    ]),
    ``,
    `## Done when`,
    ...w.doneWhen.map((d) => `- [ ] ${d}`),
    ``,
    `Roadmap: https://aiclub.dau.ac.in/roadmaps/genai`,
  ].join("\n");
}

function WeekDetail({ week, done, toggle, go }: { week: GenAiWeek; done: Record<string, boolean>; toggle: (key: string) => void; go: (n: number) => void }) {
  const prev = GENAI_ROADMAP_WEEKS.find((w) => w.weekNumber === week.weekNumber - 1);
  const next = GENAI_ROADMAP_WEEKS.find((w) => w.weekNumber === week.weekNumber + 1);
  const sessionsDone = week.sessions.filter((_, i) => done[sessionKey(week.weekNumber, i)]).length;
  const guided = week.papers.filter((p) => p.guided);
  const otherPapers = week.papers.filter((p) => !p.guided);
  const hasMore = week.more.links.length + week.more.ideas.length + otherPapers.length > 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(weekMarkdown(week));
      toast.success(`Copied week ${pad(week.weekNumber)} checklist`);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  return (
    <article>
      {/* Header */}
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="rd-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-rd-muted">
            <span style={{ color: ACCENT }}>
              Week {pad(week.weekNumber)} of {pad(GENAI_ROADMAP_WEEKS.length)}
            </span>
            <span className="text-rd-faint">·</span>
            <span>{week.stageName}</span>
            <span className="text-rd-faint">·</span>
            <span>~{hrs(weekHours(week))}</span>
            <span className="text-rd-faint">·</span>
            <span>{week.level}</span>
          </div>
          <h2 className="rd-display mt-4 text-[clamp(2rem,4vw,3.2rem)] font-medium text-rd-fg">{week.title}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-rd-muted">{week.tagline}</p>
        </div>
        <div className="flex shrink-0 gap-2 print:hidden">
          <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full border border-rd-line px-4 py-2 text-xs font-semibold text-rd-fg transition-colors hover:border-rd-fg/30">
            <Copy size={13} /> Copy as checklist
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full border border-rd-line px-4 py-2 text-xs font-semibold text-rd-fg transition-colors hover:border-rd-fg/30">
            <Printer size={13} /> Print
          </button>
        </div>
      </header>

      {/* What you'll build */}
      <div className="mt-10 rounded-[22px] border-2 p-6 sm:p-8" style={{ borderColor: ACCENT }}>
        <div className="rd-mono text-[10.5px]" style={{ color: ACCENT }}>
          This week you'll build
        </div>
        <div className="rd-display mt-2 text-2xl font-medium text-rd-fg">{week.build.name}</div>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-rd-fg/85">{week.build.desc}</p>
      </div>

      {/* Learn + words */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[22px] border border-rd-line bg-rd-card p-6 sm:p-7">
          <div className="text-[17px] font-semibold text-rd-fg">What you'll learn</div>
          <ul className="mt-4 space-y-3">
            {week.learn.map((l) => (
              <li key={l} className="flex gap-3 text-[15px] leading-relaxed text-rd-fg/85">
                <Check size={16} strokeWidth={2.5} className="mt-1 shrink-0" style={{ color: ACCENT }} />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[22px] border border-rd-line bg-rd-card p-6 sm:p-7">
          <div className="text-[17px] font-semibold text-rd-fg">Words you'll meet</div>
          <dl className="mt-4 space-y-3">
            {week.terms.map((t) => (
              <div key={t.term}>
                <dt className="text-[15px] font-semibold text-rd-fg">{t.term}</dt>
                <dd className="text-sm leading-relaxed text-rd-muted">{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Sessions */}
      <section className="mt-14">
        <SectionTitle meta={`${sessionsDone} of ${week.sessions.length} done`}>Your {week.sessions.length} sessions</SectionTitle>
        <ol className="mt-8 space-y-4">
          {week.sessions.map((s, i) => {
            const key = sessionKey(week.weekNumber, i);
            const checked = !!done[key];
            return (
              <li key={key} className={`flex gap-4 rounded-[22px] border border-rd-line p-5 transition-colors sm:gap-6 sm:p-7 ${checked ? "bg-rd-bg2" : "bg-rd-card"}`}>
                <div className="flex flex-col items-center gap-2">
                  <span className="rd-mono text-[10px] text-rd-faint">{pad(i + 1)}</span>
                  <Tick checked={checked} onToggle={() => toggle(key)} label={`Mark session ${i + 1} done`} size="lg" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h4 className={`text-[18px] font-semibold ${checked ? "text-rd-muted line-through" : "text-rd-fg"}`}>{s.title}</h4>
                    <span className="rd-mono text-[10.5px] text-rd-faint">~{hrs(s.hours)}</span>
                  </div>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-rd-fg/85 marker:text-rd-faint">
                    {s.steps.map((st) => (
                      <li key={st} className="pl-1">
                        {st}
                      </li>
                    ))}
                  </ol>
                  {s.links && s.links.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {s.links.map((l) => (
                        <LinkChip key={l.url + l.title} link={l} />
                      ))}
                    </div>
                  )}
                  <p className="mt-4 flex gap-2 text-sm leading-relaxed text-rd-muted">
                    <ArrowRight size={15} className="mt-0.5 shrink-0" style={{ color: ACCENT }} />
                    <span>
                      <span className="font-semibold text-rd-fg/90">By the end: </span>
                      {s.result}
                    </span>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Guided reading stays visible: it's part of a session */}
      {guided.length > 0 && (
        <section className="mt-10">
          <div className="rd-mono text-[10.5px] text-rd-faint">Short reading for this week</div>
          <div className="mt-3 divide-y divide-rd-line overflow-hidden rounded-[22px] border border-rd-line bg-rd-card">
            {guided.map((p) => (
              <LinkRow key={p.number} href={p.url} eyebrow={`Paper${p.category ? ` · ${p.category}` : ""}`} title={p.title} desc={p.notes} note={p.readingGuide} tag={p.venue} />
            ))}
          </div>
        </section>
      )}

      {/* Done when */}
      <section className="mt-14">
        <SectionTitle meta="Tick these before moving on">You're done when…</SectionTitle>
        <ul className="mt-6 space-y-1">
          {week.doneWhen.map((d, i) => {
            const key = doneKey(week.weekNumber, i);
            const checked = !!done[key];
            return (
              <li key={key} className="flex items-start gap-4 rounded-2xl px-3 py-3">
                <span className="mt-0.5">
                  <Tick checked={checked} onToggle={() => toggle(key)} label={d} />
                </span>
                <button type="button" onClick={() => toggle(key)} className={`text-left text-[15px] leading-relaxed ${checked ? "text-rd-faint line-through" : "text-rd-fg/90"}`}>
                  {d}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Optional */}
      {hasMore && (
        <section className="mt-10">
          <Fold title="Want more? (optional)" meta="Extra links and ideas if you finish early">
            {week.more.links.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {week.more.links.map((l) => (
                  <LinkChip key={l.url} link={l} />
                ))}
              </div>
            )}
            {week.more.ideas.length > 0 && (
              <ul className={`space-y-2 ${week.more.links.length > 0 ? "mt-6" : ""}`}>
                {week.more.ideas.map((idea) => (
                  <li key={idea} className="flex gap-3 text-[15px] leading-relaxed text-rd-muted">
                    <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-rd-faint" />
                    <span>{idea}</span>
                  </li>
                ))}
              </ul>
            )}
            {otherPapers.length > 0 && (
              <div className="mt-6">
                <div className="rd-mono text-[10px] text-rd-faint">Papers for reference</div>
                <ul className="mt-2 space-y-1.5">
                  {otherPapers.map((p) => (
                    <li key={p.number}>
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-rd-fg underline-offset-4 hover:underline">
                        {p.title} <ArrowUpRight size={13} />
                      </a>
                      <span className="text-sm text-rd-muted"> · {p.notes}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Fold>
        </section>
      )}

      {/* Previous / next week */}
      <div className="mt-12 grid gap-4 sm:grid-cols-2 print:hidden">
        {prev ? (
          <SpotlightCard glow={ACCENT}>
            <button type="button" onClick={() => go(prev.weekNumber)} className="group/nav block w-full p-6 text-left">
              <span className="rd-mono flex items-center gap-1.5 text-[10.5px] text-rd-faint">
                <ArrowLeft size={12} className="transition-transform group-hover/nav:-translate-x-0.5" /> Week {pad(prev.weekNumber)}
              </span>
              <span className="mt-2 block text-lg font-semibold text-rd-fg">{prev.title}</span>
            </button>
          </SpotlightCard>
        ) : (
          <div className="hidden sm:block" />
        )}
        {next && (
          <SpotlightCard glow={ACCENT}>
            <button type="button" onClick={() => go(next.weekNumber)} className="group/nav block w-full p-6 text-left sm:text-right">
              <span className="rd-mono flex items-center gap-1.5 text-[10.5px] text-rd-faint sm:justify-end">
                Week {pad(next.weekNumber)} <ArrowRight size={12} className="transition-transform group-hover/nav:translate-x-0.5" />
              </span>
              <span className="mt-2 block text-lg font-semibold text-rd-fg">{next.title}</span>
            </button>
          </SpotlightCard>
        )}
      </div>
    </article>
  );
}
