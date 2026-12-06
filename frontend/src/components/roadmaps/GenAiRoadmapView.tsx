import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronDown, FileText, Flame, Play, RotateCcw, Target } from "lucide-react";
import { toast } from "sonner";
import { SectionLabel, SplitWords } from "@/components/redesign/motion";
import { GENAI_DAYS, GENAI_PHASES, GENAI_ROADMAP_META, type LpBlock, type LpDay } from "@/data/genaiRoadmapData";
import { GENAI_STATS } from "@/components/roadmaps/roadmapMeta";
import "./learnpath.css";

/* ─── Progress storage ──────────────────────────────────────────────────────
 * One localStorage key per checkbox (`lp-d<day>-b<block>`), plus `lp-activity`: the dates
 * (YYYY-MM-DD) on which you ticked something, for the streak and activity grid.
 */
const blockKey = (day: number, i: number) => `lp-d${day}-b${i}`;
const ACTIVITY_KEY = "lp-activity";

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage blocked: progress just isn't remembered */
  }
}

/** Current streak (ending today or yesterday) and best streak, from the activity dates. */
function streaks(dates: Set<string>) {
  const today = new Date();
  let cur = 0;
  let d = dates.has(ymd(today)) ? today : addDays(today, -1);
  while (dates.has(ymd(d))) {
    cur++;
    d = addDays(d, -1);
  }
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  [...dates].sort().forEach((s) => {
    const [y, m, dd] = s.split("-").map(Number);
    const day = new Date(y, m - 1, dd);
    run = prev && ymd(addDays(prev, 1)) === s ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  });
  return { cur, best };
}

/* ─── Main view ─────────────────────────────────────────────────────────── */

export default function GenAiRoadmapView() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [activity, setActivity] = useState<Set<string>>(new Set());
  const [openPhases, setOpenPhases] = useState<Record<number, boolean>>({});
  const [openDays, setOpenDays] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    GENAI_DAYS.forEach((d) =>
      d.blocks.forEach((_, i) => {
        const k = blockKey(d.day, i);
        try {
          if (localStorage.getItem(k) === "1") initial[k] = true;
        } catch {
          /* ignore */
        }
      }),
    );
    setDone(initial);
    setActivity(new Set(readJSON<string[]>(ACTIVITY_KEY, [])));
    // Open every phase, and only the first unfinished day.
    setOpenPhases(Object.fromEntries(GENAI_PHASES.map((p) => [p.number, true])));
    const first = GENAI_DAYS.find((d) => d.blocks.some((_, i) => !initial[blockKey(d.day, i)]));
    setOpenDays(first ? { [first.day]: true } : {});
  }, []);

  const dayDone = (d: LpDay) => d.blocks.filter((_, i) => done[blockKey(d.day, i)]).length;
  const isDayComplete = (d: LpDay) => dayDone(d) === d.blocks.length;

  const tasksDone = Object.values(done).filter(Boolean).length;
  const daysDone = GENAI_DAYS.filter(isDayComplete).length;
  const pct = Math.round((tasksDone / GENAI_STATS.tasks) * 100);
  const nextDay = GENAI_DAYS.find((d) => !isDayComplete(d));
  const { cur, best } = useMemo(() => streaks(activity), [activity]);

  const toggle = (day: number, i: number) => {
    const k = blockKey(day, i);
    const value = !done[k];
    write(k, value ? "1" : null);
    setDone((prev) => ({ ...prev, [k]: value }));
    if (value) {
      const today = ymd(new Date());
      if (!activity.has(today)) {
        const next = new Set(activity).add(today);
        setActivity(next);
        write(ACTIVITY_KEY, JSON.stringify([...next]));
      }
    }
  };

  const goTo = (day: number) => {
    const phase = GENAI_PHASES.find((p) => p.days.some((d) => d.day === day));
    if (phase) setOpenPhases((s) => ({ ...s, [phase.number]: true }));
    setOpenDays((s) => ({ ...s, [day]: true }));
    requestAnimationFrame(() => document.getElementById(`lp-day-${day}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const setAll = (open: boolean) => {
    setOpenPhases(Object.fromEntries(GENAI_PHASES.map((p) => [p.number, open])));
    setOpenDays(open ? Object.fromEntries(GENAI_DAYS.map((d) => [d.day, true])) : {});
  };

  const resetAll = () => {
    if (!window.confirm("Reset all progress and your streak for this roadmap?")) return;
    GENAI_DAYS.forEach((d) => d.blocks.forEach((_, i) => write(blockKey(d.day, i), null)));
    write(ACTIVITY_KEY, null);
    setDone({});
    setActivity(new Set());
    toast.success("Progress reset");
  };

  return (
    <div className="w-full">
      {/* ── Site header ── */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel index="06">{`${GENAI_STATS.days}-day roadmap`}</SectionLabel>
          <h1 className="rd-display mt-6 text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium text-rd-fg">
            <SplitWords lines={["GenAI +", "Agentic AI."]} delay={0.1} />
          </h1>
        </div>
        <p className="max-w-md text-[15px] leading-relaxed text-rd-muted">
          {GENAI_STATS.days} days in {GENAI_STATS.phases} phases: LLM APIs, prompting, LangChain, LangGraph, RAG, agents, fine-tuning, security, evaluation and deployment. Curriculum by{" "}
          <a href={GENAI_ROADMAP_META.source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-rd-fg underline underline-offset-4">
            {GENAI_ROADMAP_META.source.name}
          </a>
          .
        </p>
      </div>

      {/* ── LearnPath tracker ── */}
      <div className="lp mt-12 px-4 py-6 sm:px-8 sm:py-8">
        <div className="lp-callout px-5 py-4">
          <div className="text-[15px] font-semibold">Full depth: the 44-day curriculum</div>
          <p className="lp-muted mt-1.5 text-[14px] leading-relaxed">{GENAI_ROADMAP_META.intro}</p>
        </div>

        {/* Progress */}
        <div className="lp-line mt-6 flex flex-col gap-5 border-y py-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <Ring pct={pct} />
            <div>
              <div className="lp-mono text-xl font-semibold">{pct}%</div>
              <div className="lp-muted text-[13px]">
                {GENAI_ROADMAP_META.track} ({GENAI_STATS.days} days)
              </div>
            </div>
          </div>
          <div className="lp-line hidden h-10 border-l md:block" />
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px]">
            <Stat n={daysDone} label="days done" />
            <span className="lp-faint">·</span>
            <Stat n={GENAI_STATS.days - daysDone} label="remaining" />
            <span className="lp-faint">·</span>
            <Stat n={tasksDone} label="tasks done" />
            <span className="lp-faint">·</span>
            <Stat n={GENAI_STATS.tasks - tasksDone} label="tasks left" />
          </div>
        </div>

        {/* Streak + controls */}
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex items-baseline gap-1.5">
              <Flame size={15} className="lp-accent self-center" />
              <span className="lp-mono text-2xl font-semibold">{cur}</span>
              <span className="lp-muted text-[12px]">
                day{cur === 1 ? "" : "s"} · best {best}
              </span>
            </div>
            <Heatmap dates={activity} />
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            {nextDay && (
              <button type="button" className="lp-btn lp-btn-primary" onClick={() => goTo(nextDay.day)}>
                {tasksDone > 0 ? `Continue Day ${nextDay.day}` : "Start Day 1"}
              </button>
            )}
            <button type="button" className="lp-btn" onClick={() => setAll(true)}>
              Expand all
            </button>
            <button type="button" className="lp-btn" onClick={() => setAll(false)}>
              Collapse all
            </button>
            {tasksDone > 0 && (
              <button type="button" className="lp-btn" onClick={resetAll} aria-label="Reset progress" title="Reset progress">
                <RotateCcw size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Phases */}
        <div className="mt-8 space-y-8">
          {GENAI_PHASES.map((p) => {
            const complete = p.days.filter(isDayComplete).length;
            const open = !!openPhases[p.number];
            return (
              <section key={p.number}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenPhases((s) => ({ ...s, [p.number]: !open }))}
                  className="lp-phase-head flex w-full items-center gap-3 pb-2.5 text-left"
                >
                  <span className="lp-accent text-lg leading-none">·</span>
                  <h2 className="lp-serif flex-1 text-[1.3rem] font-semibold leading-snug sm:text-[1.45rem]">
                    Phase {p.number} — {p.title}
                    {p.span && <span className="lp-muted font-medium"> ({p.span})</span>}
                  </h2>
                  <span className="lp-mono lp-muted text-[12px]">
                    {complete}/{p.days.length}
                  </span>
                  <ChevronDown size={16} className={`lp-faint transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div>
                    {p.days.map((d) => (
                      <DayRow
                        key={d.day}
                        day={d}
                        done={done}
                        count={dayDone(d)}
                        open={!!openDays[d.day]}
                        onOpen={() => setOpenDays((s) => ({ ...s, [d.day]: !s[d.day] }))}
                        onToggle={(i) => toggle(d.day, i)}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <p className="lp-line lp-muted mt-10 border-t pt-6 text-center text-[13px]">
          Progress saved in your browser · {GENAI_STATS.days} days · {GENAI_STATS.tasks} tasks · Curriculum by{" "}
          <a href={GENAI_ROADMAP_META.source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {GENAI_ROADMAP_META.source.name}
          </a>
        </p>
      </div>
    </div>
  );
}

/* ─── Pieces ────────────────────────────────────────────────────────────── */

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <span>
      <span className="lp-mono mr-1.5 text-xl font-semibold">{n}</span>
      <span className="lp-muted">{label}</span>
    </span>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg className="lp-ring shrink-0" width="54" height="54" viewBox="0 0 54 54" aria-hidden>
      <circle className="lp-ring-bg" cx="27" cy="27" r={r} />
      <circle className="lp-ring-fg" cx="27" cy="27" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
    </svg>
  );
}

/** Last 13 weeks of activity, one column per week, Monday at the top. */
function Heatmap({ dates }: { dates: Set<string> }) {
  const today = new Date();
  const mondayOffset = (today.getDay() + 6) % 7;
  const start = addDays(today, -(12 * 7 + mondayOffset));
  const cells = Array.from({ length: 13 * 7 }, (_, i) => addDays(start, i));
  const todayStr = ymd(today);
  return (
    <div className="lp-heat" role="img" aria-label={`Activity over the last 13 weeks: ${dates.size} active day${dates.size === 1 ? "" : "s"}`}>
      {cells.map((d) => {
        const s = ymd(d);
        if (d > today) return <span key={s} style={{ visibility: "hidden" }} />;
        return <span key={s} data-on={dates.has(s)} data-today={s === todayStr} title={s} />;
      })}
    </div>
  );
}

const ICON: Record<LpBlock["kind"], ReactNode> = {
  video: <Play size={11} fill="currentColor" />,
  docs: <FileText size={12} />,
  handson: <Target size={12} />,
};

function DayRow({
  day,
  done,
  count,
  open,
  onOpen,
  onToggle,
}: {
  day: LpDay;
  done: Record<string, boolean>;
  count: number;
  open: boolean;
  onOpen: () => void;
  onToggle: (i: number) => void;
}) {
  const complete = count === day.blocks.length;
  return (
    <article id={`lp-day-${day.day}`} className="lp-line scroll-mt-24 border-b py-5">
      <button type="button" aria-expanded={open} onClick={onOpen} className="flex w-full items-start gap-4 text-left">
        <span className="lp-daynum lp-mono" data-done={complete}>
          {complete ? <Check size={14} strokeWidth={3} /> : day.day}
        </span>
        <span className="min-w-0 flex-1 pt-1 text-[15.5px] font-semibold leading-snug">
          {day.title}
          {day.isNew && <span className="lp-mono lp-accent ml-2 text-[11px] font-medium">[new]</span>}
        </span>
        <span className="lp-mono lp-muted shrink-0 pt-1 text-[12px]">
          {count}/{day.blocks.length}
        </span>
        <ChevronDown size={16} className={`lp-faint mt-1.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-4 space-y-4 pl-0 sm:pl-[3.25rem]">
          {day.blocks.map((b, i) => {
            const checked = !!done[blockKey(day.day, i)];
            return (
              <div key={i}>
                <button type="button" role="checkbox" aria-checked={checked} onClick={() => onToggle(i)} className="lp-chip">
                  <span className="lp-box">{checked && <Check size={10} strokeWidth={3.5} />}</span>
                  <span className="lp-muted">{ICON[b.kind]}</span>
                  <span>{b.label}</span>
                </button>
                {b.text && <p className="mt-2 text-[14.5px] leading-relaxed">{b.text}</p>}
                {b.items && (
                  <ul className="lp-dash mt-2.5 space-y-1.5 text-[14.5px] leading-relaxed">
                    {b.items.map((it, j) => (
                      <li key={j}>{it}</li>
                    ))}
                  </ul>
                )}
                {(b.url || b.linkNote) && (
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {b.url && (
                      <a href={b.url} target="_blank" rel="noopener noreferrer" className="lp-link">
                        {b.kind === "video" ? <Play size={10} fill="currentColor" /> : <FileText size={12} />}
                        {b.kind === "video" ? (b.url.includes("search_query") ? "Search on YouTube" : "Watch") : "Open resource"}
                      </a>
                    )}
                    {b.linkNote && <span className="lp-faint text-[12px]">{b.linkNote}</span>}
                  </div>
                )}
              </div>
            );
          })}
          {day.tags.length > 0 && (
            <div className="lp-muted flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[13px]">
              {day.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
