import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Printer, RotateCcw, Search, X } from "lucide-react";
import { toast } from "sonner";
import SlicedWaves from "@/components/reactbits/SlicedWaves";
import { Magnetic, Reveal, SectionLabel, SplitWords, SpotlightCard } from "@/components/redesign/motion";
import { useTheme } from "@/components/redesign/theme";
import {
  GENAI_EXTENSIONS,
  GENAI_LINKS_CHECKED,
  GENAI_PACING,
  GENAI_PREREQUISITES,
  GENAI_PROJECT,
  GENAI_READINESS_CHECK,
  GENAI_ROADMAP_META,
  GENAI_ROADMAP_STAGES,
  GENAI_ROADMAP_WEEKS,
  type GenAiWeek,
  type ResourceRole,
  type RoadmapPaper,
} from "@/data/genaiRoadmapData";
import { GENAI_STATS } from "@/components/roadmaps/roadmapMeta";
import { HoverArrow, HoverSweep, sweepTitle } from "@/components/roadmaps/HoverSweep";

type ViewTab = "weekly" | "projects" | "papers" | "schedule";

const TABS: { id: ViewTab; label: string }[] = [
  { id: "weekly", label: "Week by week" },
  { id: "projects", label: "Projects" },
  { id: "papers", label: "Papers" },
  { id: "schedule", label: "Daily schedule" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Progress keys are versioned: the v2 curriculum changed every week's items, so old checkmarks would land on the wrong ones. */
const KEY_PREFIX = "g2-";

const ROLE_ORDER: ResourceRole[] = ["lesson", "tutorial", "reference", "optional"];
const ROLE_LABEL: Record<ResourceRole, string> = { lesson: "Main lesson", tutorial: "Hands-on", reference: "Reference", optional: "Optional" };
const byRole = <T extends { role: ResourceRole }>(list: T[]) => [...list].sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
const GUIDED = "GUIDED";
const ACCENT = "var(--rd-violet)";

/* ─── Small building blocks ─────────────────────────────────────────────── */

/** Label column on the left, content on the right; stacks on small screens. */
function Block({ label, meta, action, children }: { label: string; meta?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-5 border-t border-rd-line py-10 lg:grid-cols-[200px_1fr] lg:gap-12 lg:py-12">
      <div>
        <h3 className="rd-mono text-[11px] text-rd-fg">{label}</h3>
        {meta && <div className="rd-mono mt-2 text-[10px] text-rd-faint">{meta}</div>}
        {action && <div className="mt-4">{action}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function CheckItem({ checked, onToggle, children }: { checked: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={onToggle}
        className="group relative flex w-full items-start gap-4 overflow-hidden rounded-2xl px-3 py-3 text-left"
      >
        <HoverSweep strength={10} />
        <span
          className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
            checked ? "border-transparent text-white" : "border-rd-faint/60 group-hover:border-[var(--rd-violet)]"
          }`}
          style={checked ? { background: ACCENT } : undefined}
        >
          {checked && <Check size={13} strokeWidth={3} />}
        </span>
        <span className={`relative text-[15px] leading-relaxed ${sweepTitle} ${checked ? "text-rd-faint line-through" : "text-rd-fg/90"}`}>{children}</span>
      </button>
    </li>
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

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
        active ? "border-rd-fg bg-rd-fg text-rd-bg" : "border-rd-line text-rd-muted hover:border-rd-fg/30 hover:text-rd-fg"
      }`}
    >
      {children}
    </button>
  );
}

/* ─── Main view ─────────────────────────────────────────────────────────── */

export default function GenAiRoadmapView() {
  const [tab, setTab] = useState<ViewTab>("weekly");
  const [weekNum, setWeekNum] = useState(1);
  const [paperQuery, setPaperQuery] = useState("");
  const [paperFilter, setPaperFilter] = useState("ALL");
  const [done, setDone] = useState<Record<string, boolean>>({});

  // Every checkable item across all weeks. Keys are persisted in localStorage: keep their format stable, and bump KEY_PREFIX if the items change meaning.
  const allItems = useMemo(
    () =>
      GENAI_ROADMAP_WEEKS.flatMap((w) => [
        ...w.topics.map((_, i) => ({ key: `${KEY_PREFIX}w${w.weekNumber}-topic-${i}`, weekNum: w.weekNumber })),
        ...w.buildTasks.map((_, i) => ({ key: `${KEY_PREFIX}w${w.weekNumber}-build-${i}`, weekNum: w.weekNumber })),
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

  const completed = Object.values(done).filter(Boolean).length;
  const progressPct = allItems.length ? Math.round((completed / allItems.length) * 100) : 0;

  const weekProgress = (n: number) => {
    const items = allItems.filter((i) => i.weekNum === n);
    const c = items.filter((i) => done[i.key]).length;
    return { completed: c, total: items.length, pct: items.length ? Math.round((c / items.length) * 100) : 0 };
  };

  const week = GENAI_ROADMAP_WEEKS.find((w) => w.weekNumber === weekNum) ?? GENAI_ROADMAP_WEEKS[0];
  const weekKeys = allItems.filter((i) => i.weekNum === week.weekNumber).map((i) => i.key);
  const weekComplete = weekKeys.length > 0 && weekKeys.every((k) => done[k]);

  const toggleWeek = () => {
    const value = !weekComplete;
    setDone((prev) => {
      const next = { ...prev };
      weekKeys.forEach((k) => {
        persist(k, value);
        if (value) next[k] = true;
        else delete next[k];
      });
      return next;
    });
    toast.success(value ? `Week ${pad(week.weekNumber)} marked complete` : `Week ${pad(week.weekNumber)} checklist reset`);
  };

  const resetAll = () => {
    if (!window.confirm("Reset all checkmarks for this roadmap?")) return;
    allItems.forEach(({ key }) => persist(key, false));
    setDone({});
    toast.success("Progress reset");
  };

  const copyWeekPlan = async () => {
    const md = [
      `# AI Club DAU - GenAI Roadmap: Week ${pad(week.weekNumber)} (${week.title})`,
      `> Stage: ${week.stageName} | Effort: ${week.estHours} | Level: ${week.difficulty}`,
      ``,
      `### Mission`,
      week.mission,
      ``,
      `### Milestone: ${week.deliverableName}`,
      `Done when: ${week.definitionOfDone}`,
      ``,
      `### Topics`,
      ...week.topics.map((t) => `- [ ] ${t}`),
      ``,
      `### Build tasks`,
      ...week.buildTasks.map((b) => `- [ ] ${b}`),
      ``,
      `### Go further (optional)`,
      ...week.extensions.map((e) => `- ${e}`),
      ``,
      `### Resources`,
      ...byRole(week.resources).map((r) => `- **${ROLE_LABEL[r.role]}:** [${r.title}](${r.url}) (${r.kind}): ${r.desc}${r.assign ? ` Focus: ${r.assign}` : ""}`),
      ``,
      `### Papers`,
      ...week.papers.map((p) => `- ${p.guided ? "**Guided reading**" : "Optional"}: [${p.title}](${p.url}) (${p.venue || "arXiv"}): ${p.guided && p.readingGuide ? p.readingGuide : p.notes}`),
      ``,
      `Roadmap: https://aiclub.dau.ac.in/roadmaps/genai`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(md);
      toast.success(`Copied week ${pad(week.weekNumber)} plan`);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  const openWeek = (n: number) => {
    setWeekNum(n);
    setTab("weekly");
    document.getElementById("genai-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Every paper, de-duplicated across weeks.
  const allPapers = useMemo(() => {
    const map = new Map<number, RoadmapPaper & { weekNum: number }>();
    GENAI_ROADMAP_WEEKS.forEach((w) => w.papers.forEach((p) => map.has(p.number) || map.set(p.number, { ...p, weekNum: w.weekNumber })));
    return Array.from(map.values()).sort((a, b) => a.number - b.number);
  }, []);
  const paperCategories = useMemo(() => ["ALL", GUIDED, ...Array.from(new Set(allPapers.map((p) => p.category).filter(Boolean) as string[]))], [allPapers]);
  const papers = useMemo(() => {
    const q = paperQuery.toLowerCase().trim();
    return allPapers.filter(
      (p) =>
        (paperFilter === "ALL" || (paperFilter === GUIDED ? p.guided : p.category === paperFilter)) &&
        (!q || [p.title, p.notes, p.category, p.venue].some((s) => s?.toLowerCase().includes(q))),
    );
  }, [allPapers, paperFilter, paperQuery]);

  return (
    <div className="w-full">
      {/* ── Hero ── */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <SectionLabel index="06">{`${GENAI_STATS.weeks}-week roadmap`}</SectionLabel>
            <span className="rd-mono rounded-full border border-rd-line bg-rd-bg2 px-3 py-1 text-[10.5px] text-rd-muted">Official 2026 academic curriculum</span>
          </div>
          <h1 className="rd-display mt-6 text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium text-rd-fg">
            <SplitWords lines={["GenAI +", "Agentic AI."]} delay={0.1} />
          </h1>
        </div>
        <Reveal delay={0.3} className="max-w-md">
          <p className="text-[15px] leading-relaxed text-rd-fg/85">{GENAI_ROADMAP_META.description}</p>
          <div className="mt-5 flex flex-wrap gap-2 print:hidden">
            <button type="button" onClick={copyWeekPlan} className="inline-flex items-center gap-2 rounded-full border border-rd-line px-4 py-2 text-xs font-semibold text-rd-fg transition-colors hover:border-rd-fg/30">
              <Copy size={13} /> Copy week plan
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full border border-rd-line px-4 py-2 text-xs font-semibold text-rd-fg transition-colors hover:border-rd-fg/30">
              <Printer size={13} /> Print
            </button>
          </div>
        </Reveal>
      </div>

      {/* ── Stats ── */}
      <Reveal className="mt-16 grid grid-cols-2 border-y border-rd-line lg:grid-cols-4">
        {[
          { v: pad(GENAI_STATS.weeks), l: "Weeks", s: `${GENAI_STATS.stages} stages` },
          { v: pad(GENAI_STATS.milestones), l: "Milestones", s: "One app, grown weekly" },
          { v: pad(GENAI_STATS.guidedPapers), l: "Guided papers", s: `+${GENAI_STATS.papers - GENAI_STATS.guidedPapers} optional references` },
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
          <div className="mt-2 text-xs text-rd-faint">
            {completed} of {allItems.length} items
          </div>
        </div>
      </Reveal>

      {/* ── Stages ── */}
      <div className="mt-20">
        <div className="rd-mono text-[11px] text-rd-muted">How it's structured</div>
        <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {GENAI_ROADMAP_STAGES.map((stage, i) => {
            const active = tab === "weekly" && stage.weeks.includes(weekNum);
            return (
              <Reveal key={stage.number} delay={i * 0.06}>
                <button type="button" onClick={() => openWeek(stage.weeks[0])} className="group block w-full text-left">
                  <span className={`block h-[3px] rounded-full transition-colors duration-300 ${active ? "bg-[var(--rd-violet)]" : "bg-rd-line group-hover:bg-[color-mix(in_srgb,var(--rd-violet)_55%,transparent)]"}`} />
                  <span className="rd-mono mt-5 block text-[10.5px] text-rd-faint">
                    Stage {pad(stage.number)} · {stage.subtitle}
                  </span>
                  <span className="mt-2 block text-lg font-semibold leading-snug text-rd-fg transition-colors group-hover:text-[var(--rd-violet)]">{stage.title}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-rd-muted">{stage.description}</span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* ── Before you start ── */}
      <div className="mt-24 border-b border-rd-line">
        <Block label="One project" meta={GENAI_PROJECT.name}>
          <p className="max-w-3xl text-[15px] leading-relaxed text-rd-fg/85">{GENAI_PROJECT.summary}</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-rd-muted">{GENAI_PACING}</p>
        </Block>
        <Block label="Before you start" meta="Week 0 · readiness">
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
        </Block>
      </div>

      {/* ── Tabs ── */}
      <div id="genai-tabs" className="mt-24 scroll-mt-20 print:hidden">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {TABS.map((t) => (
            <Pill key={t.id} active={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
            </Pill>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
          {tab === "weekly" && <WeeklyTab week={week} weekNum={weekNum} setWeekNum={setWeekNum} done={done} toggle={toggle} weekProgress={weekProgress} weekComplete={weekComplete} toggleWeek={toggleWeek} />}

          {tab === "projects" && (
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {GENAI_ROADMAP_WEEKS.map((w, i) => {
                const st = weekProgress(w.weekNumber);
                return (
                  <Reveal key={w.id} delay={(i % 2) * 0.06} className="h-full">
                    <SpotlightCard glow={ACCENT} className="h-full" innerClassName="h-full">
                    <article className="flex h-full flex-col p-7">
                      <div className="rd-mono flex items-center justify-between text-[10.5px]">
                        <span style={{ color: ACCENT }}>Milestone {pad(w.weekNumber)}</span>
                        <span className="text-rd-faint">{w.difficulty}</span>
                      </div>
                      <h3 className="rd-display mt-4 text-2xl font-medium text-rd-fg">{w.deliverableName}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-rd-muted">{w.description}</p>
                      <div className="mt-5 border-l-2 pl-4" style={{ borderColor: ACCENT }}>
                        <div className="rd-mono text-[10px] text-rd-faint">Done when</div>
                        <p className="mt-1.5 text-sm leading-relaxed text-rd-fg/85">{w.definitionOfDone}</p>
                      </div>
                      <div className="mt-auto pt-7">
                        <div className="flex items-center justify-between border-t border-rd-line pt-5">
                          <span className="rd-mono text-[10.5px] text-rd-muted">
                            {st.completed}/{st.total} done
                          </span>
                          <button type="button" onClick={() => openWeek(w.weekNumber)} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-rd-fg">
                            Open week <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                          </button>
                        </div>
                      </div>
                    </article>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>
          )}

          {tab === "papers" && (
            <div className="mt-12">
              <div className="flex flex-col gap-4">
                <label className="relative block w-full sm:max-w-sm">
                  <span className="sr-only">Search papers</span>
                  <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-rd-faint" />
                  <input
                    type="search"
                    value={paperQuery}
                    onChange={(e) => setPaperQuery(e.target.value)}
                    placeholder="Search papers…"
                    className="h-11 w-full rounded-full border border-rd-line bg-rd-card pl-11 pr-10 text-sm text-rd-fg placeholder:text-rd-faint focus:border-rd-fg/40 focus:outline-none"
                  />
                  {paperQuery && (
                    <button type="button" onClick={() => setPaperQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-rd-faint hover:text-rd-fg">
                      <X size={14} />
                    </button>
                  )}
                </label>
                <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
                  {paperCategories.map((c) => (
                    <Pill key={c} active={paperFilter === c} onClick={() => setPaperFilter(c)}>
                      {c === "ALL" ? "All" : c === GUIDED ? "Guided only" : c}
                    </Pill>
                  ))}
                </div>
              </div>

              {papers.length === 0 ? (
                <p className="mt-12 text-center text-sm text-rd-muted">No papers match that search.</p>
              ) : (
                <div className="mt-10 divide-y divide-rd-line overflow-hidden rounded-[22px] border border-rd-line bg-rd-card">
                  {papers.map((p) => (
                    <LinkRow
                      key={p.number}
                      href={p.url}
                      eyebrow={`${p.guided ? "Guided reading" : "Optional"} · Week ${pad(p.weekNum)}${p.category ? ` · ${p.category}` : ""}`}
                      title={p.title}
                      desc={p.notes}
                      note={p.guided ? p.readingGuide : undefined}
                      tag={p.venue}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "schedule" && (
            <div className="mt-12 border-b border-rd-line">
              {GENAI_ROADMAP_WEEKS.map((w) => (
                <Block key={w.id} label={`Week ${pad(w.weekNumber)}`} meta={w.deliverable}>
                  <h3 className="rd-display text-xl font-medium text-rd-fg">{w.title}</h3>
                  <DayPlan week={w} />
                </Block>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ── Optional extensions ── */}
      <div className="mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="rd-mono text-[11px] text-rd-muted">Optional extensions</div>
          <div className="rd-mono text-[10px] text-rd-faint">Not part of the core · links checked {GENAI_LINKS_CHECKED}</div>
        </div>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-rd-muted">
          Go deeper once the core milestone for that week works. Each one adds roughly a week.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GENAI_EXTENSIONS.map((x, i) => (
            <Reveal key={x.title} delay={(i % 3) * 0.05} className="h-full">
              <article className="flex h-full flex-col rounded-[22px] border border-rd-line bg-rd-card p-6">
                <div className="rd-mono text-[10px]" style={{ color: ACCENT }}>{x.when}</div>
                <h3 className="mt-3 text-lg font-semibold leading-snug text-rd-fg">{x.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-rd-muted">{x.desc}</p>
                <ul className="mt-auto space-y-1.5 pt-5">
                  {x.links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-rd-fg underline-offset-4 hover:underline">
                        {l.title} <ArrowUpRight size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* ── Closing call to action ── */}
      <Reveal className="relative mt-24 overflow-hidden rounded-[26px] border border-rd-line bg-rd-card px-6 py-16 text-center sm:px-12 print:hidden">
        <ClosingWaves />
        <h3 className="rd-display relative text-[clamp(1.6rem,3vw,2.4rem)] font-medium text-rd-fg">Ready to build?</h3>
        <p className="relative mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-rd-muted">
          Check the Week 0 list, then grow your assistant one milestone at a time. Read the guided papers as you go.
        </p>
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <button type="button" onClick={() => openWeek(1)} className="rounded-full bg-rd-fg px-5 py-2.5 text-sm font-semibold text-rd-bg transition-opacity hover:opacity-90">
              Start week 01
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

/* ─── Week by week ──────────────────────────────────────────────────────── */

function DayPlan({ week }: { week: GenAiWeek }) {
  return (
    <ol className="mt-5 gap-x-10 sm:columns-2">
      {week.dayPlan.map((d, i) => (
        <li key={i} className="mb-3 flex break-inside-avoid gap-4 text-[15px] leading-relaxed text-rd-fg/85">
          <span className="rd-mono w-12 shrink-0 pt-1 text-[10px] text-rd-faint">{d.day}</span>
          <span>{d.task}</span>
        </li>
      ))}
    </ol>
  );
}

function WeeklyTab({
  week,
  weekNum,
  setWeekNum,
  done,
  toggle,
  weekProgress,
  weekComplete,
  toggleWeek,
}: {
  week: GenAiWeek;
  weekNum: number;
  setWeekNum: (n: number) => void;
  done: Record<string, boolean>;
  toggle: (key: string) => void;
  weekProgress: (n: number) => { completed: number; total: number; pct: number };
  weekComplete: boolean;
  toggleWeek: () => void;
}) {
  const prev = GENAI_ROADMAP_WEEKS.find((w) => w.weekNumber === week.weekNumber - 1);
  const next = GENAI_ROADMAP_WEEKS.find((w) => w.weekNumber === week.weekNumber + 1);
  const go = (n: number) => {
    setWeekNum(n);
    document.getElementById("genai-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Week picker */}
      <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 print:hidden">
        {GENAI_ROADMAP_WEEKS.map((w) => {
          const active = w.weekNumber === weekNum;
          const st = weekProgress(w.weekNumber);
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setWeekNum(w.weekNumber)}
              aria-pressed={active}
              title={w.title}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                active ? "border-rd-fg/60 bg-rd-fg/[0.06] text-rd-fg" : "border-rd-line text-rd-muted hover:border-rd-fg/30 hover:text-rd-fg"
              }`}
            >
              Week {pad(w.weekNumber)}
              {st.pct === 100 && <Check size={12} strokeWidth={3} style={{ color: ACCENT }} />}
            </button>
          );
        })}
      </div>

      {/* Week header */}
      <header className="mt-14 max-w-3xl">
        <div className="rd-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-rd-muted">
          <span style={{ color: ACCENT }}>{week.badge}</span>
          <span className="text-rd-faint">·</span>
          <span>{week.stageName}</span>
          <span className="text-rd-faint">·</span>
          <span>{week.estHours}</span>
          <span className="text-rd-faint">·</span>
          <span>{week.difficulty}</span>
        </div>
        <h2 className="rd-display mt-5 text-[clamp(1.9rem,3.6vw,3rem)] font-medium text-rd-fg">{week.title}</h2>
        <p className="mt-5 text-[17px] leading-relaxed text-rd-muted">{week.description}</p>
      </header>

      <blockquote className="mt-10 max-w-3xl border-l-2 pl-6" style={{ borderColor: ACCENT }}>
        <div className="rd-mono text-[10px] text-rd-faint">This week's mission</div>
        <p className="mt-2 text-lg leading-relaxed text-rd-fg">{week.mission}</p>
      </blockquote>

      <div className="mt-14 border-b border-rd-line">
        <Block label="Milestone" meta={`${week.weekNumber} of ${GENAI_ROADMAP_WEEKS.length}`}>
          <h3 className="text-xl font-semibold text-rd-fg">{week.deliverableName}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-rd-muted">
            <span className="font-semibold text-rd-fg/90">Done when: </span>
            {week.definitionOfDone}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {week.techStack.map((t) => (
              <span key={t} className="rd-mono rounded-full border border-rd-line px-3 py-1 text-[10px] text-rd-muted">
                {t}
              </span>
            ))}
          </div>
        </Block>

        <Block
          label="Learn"
          meta={`${week.topics.length} topics`}
          action={
            <button type="button" onClick={toggleWeek} className="rd-mono text-[10px] text-rd-muted underline-offset-4 transition-colors hover:text-rd-fg hover:underline print:hidden">
              {weekComplete ? "Reset week" : "Mark week done"}
            </button>
          }
        >
          <ul className="-mx-3 space-y-0.5">
            {week.topics.map((t, i) => {
              const key = `${KEY_PREFIX}w${week.weekNumber}-topic-${i}`;
              return (
                <CheckItem key={key} checked={!!done[key]} onToggle={() => toggle(key)}>
                  {t}
                </CheckItem>
              );
            })}
          </ul>
        </Block>

        <Block label="Build" meta={`${week.buildTasks.length} tasks`}>
          <ul className="-mx-3 space-y-0.5">
            {week.buildTasks.map((t, i) => {
              const key = `${KEY_PREFIX}w${week.weekNumber}-build-${i}`;
              return (
                <CheckItem key={key} checked={!!done[key]} onToggle={() => toggle(key)}>
                  {t}
                </CheckItem>
              );
            })}
          </ul>
        </Block>

        {week.extensions.length > 0 && (
          <Block label="Go further" meta="Optional · not tracked">
            <ul className="space-y-3">
              {week.extensions.map((e, i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-rd-muted">
                  <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-rd-faint" />
                  <span>{e}</span>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block label="Resources" meta={`Study in this order · checked ${GENAI_LINKS_CHECKED}`}>
          <div className="divide-y divide-rd-line overflow-hidden rounded-[22px] border border-rd-line bg-rd-card">
            {byRole(week.resources).map((r) => (
              <LinkRow key={r.url + r.role} href={r.url} eyebrow={r.kind} title={r.title} desc={r.desc} note={r.assign ? `Focus: ${r.assign}` : undefined} tag={ROLE_LABEL[r.role]} />
            ))}
          </div>
        </Block>

        {week.papers.length > 0 && (
          <Block label="Papers" meta={`${week.papers.filter((p) => p.guided).length} guided · ${week.papers.filter((p) => !p.guided).length} optional`}>
            <div className="divide-y divide-rd-line overflow-hidden rounded-[22px] border border-rd-line bg-rd-card">
              {[...week.papers].sort((a, b) => Number(!!b.guided) - Number(!!a.guided)).map((p) => (
                <LinkRow
                  key={p.number}
                  href={p.url}
                  eyebrow={`${p.guided ? "Guided reading" : "Optional"}${p.category ? ` · ${p.category}` : ""}`}
                  title={p.title}
                  desc={p.notes}
                  note={p.guided ? p.readingGuide : undefined}
                  tag={p.venue}
                />
              ))}
            </div>
          </Block>
        )}

        <Block label="Pacing" meta="7-day plan">
          <DayPlan week={week} />
        </Block>
      </div>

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
    </div>
  );
}
