import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Day } from "../lib/types";
import { taskKey } from "../lib/storage";
import TaskBadge from "./TaskBadge";
import { IconChevron, IconNote, IconPlay, IconDoc, IconLink, IconCompass, IconStar } from "../lib/icons";

/** Track colours are CSS variables (e.g. `var(--lp-ml)`); confetti needs the hex value behind them. */
function resolveColor(color: string): string {
  const name = color.match(/^var\((--[\w-]+)\)$/)?.[1];
  if (!name) return color;
  const el = document.querySelector(".learnpath") ?? document.documentElement;
  return getComputedStyle(el).getPropertyValue(name).trim() || "#6d2bff";
}

async function fireConfetti(color: string) {
  const confetti = (await import("canvas-confetti")).default;
  color = resolveColor(color);
  confetti({
    particleCount: 60,
    spread: 60,
    origin: { y: 0.7 },
    colors: [color],
    scalar: 0.8,
    ticks: 140,
  });
}

interface DayCardProps {
  day: Day;
  color: string;
  colorLight: string;
  progress: Record<string, boolean>;
  note: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onToggleTask: (taskId: string) => void;
  onOpenNote: () => void;
  onOpenGuide: (taskId: string, taskLabel: string, taskDescription: string) => void;
  flagged: boolean;
  onToggleFlag: () => void;
}

export default function DayCard({
  day,
  color,
  colorLight,
  progress,
  note,
  expanded,
  onToggleExpand,
  onToggleTask,
  onOpenNote,
  onOpenGuide,
  flagged,
  onToggleFlag,
}: DayCardProps) {
  const doneTasks = day.tasks.filter((t) => progress[taskKey(day.id, t.id)]).length;
  const total = day.tasks.length;
  const allDone = doneTasks === total && total > 0;
  const pct = total > 0 ? Math.round((doneTasks / total) * 100) : 0;
  const hasNote = !!note.trim();

  const wasAllDone = useRef(allDone);
  useEffect(() => {
    if (allDone && !wasAllDone.current) fireConfetti(color);
    wasAllDone.current = allDone;
  }, [allDone, color]);

  return (
    <div id={`day-${day.id}`} style={{ borderBottom: "1px solid var(--rule)" }}>
      <div
        role="button"
        tabIndex={0}
        onClick={onToggleExpand}
        onKeyDown={(e) => e.key === "Enter" && onToggleExpand()}
        aria-expanded={expanded}
        aria-label={`Day ${day.day}: ${day.title}`}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "11px 4px",
          userSelect: "none",
          background: expanded ? "var(--paper-raised)" : "transparent",
        }}
      >
        <div
          className="tabular"
          style={{
            minWidth: 34,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11.5,
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
            flexShrink: 0,
            borderRadius: "var(--radius-sm)",
            background: allDone ? color : "transparent",
            color: allDone ? "var(--paper)" : "var(--ink-faint)",
            border: allDone ? "none" : "1px solid var(--rule-strong)",
          }}
        >
          {day.day}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: allDone ? color : "var(--ink)", lineHeight: 1.35 }}>
            {day.title}
            {day.isNew && (
              <span
                style={{
                  marginLeft: 7,
                  fontSize: 9.5,
                  fontFamily: "var(--font-mono)",
                  fontWeight: 600,
                  color,
                  verticalAlign: "middle",
                }}
              >
                [new]
              </span>
            )}
          </div>
          <div style={{ height: 3, background: "var(--rule)", overflow: "hidden", maxWidth: 110, marginTop: 5 }}>
            <div style={{ width: `${pct}%`, height: "100%", background: color, transition: "width 0.3s ease" }} />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <span className="tabular" style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--ink-faint)" }}>
            {doneTasks}/{total}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFlag();
            }}
            aria-label={flagged ? "Remove flag" : "Flag for revisit"}
            title={flagged ? "Remove flag" : "Flag for revisit"}
            className="no-print"
            style={{
              width: 27,
              height: 27,
              borderRadius: "var(--radius-sm)",
              border: `1px solid ${flagged ? color : "var(--rule)"}`,
              background: flagged ? "var(--paper-raised)" : "transparent",
              color: flagged ? color : "var(--ink-faint)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <IconStar size={12.5} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenNote();
            }}
            aria-label={hasNote ? "Edit note" : "Add note"}
            title={hasNote ? "Edit note" : "Add note"}
            className="no-print"
            style={{
              width: 27,
              height: 27,
              borderRadius: "var(--radius-sm)",
              border: `1px solid ${hasNote ? color : "var(--rule)"}`,
              background: hasNote ? "var(--paper-raised)" : "transparent",
              color: hasNote ? color : "var(--ink-faint)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <IconNote size={12.5} />
          </button>

          <span style={{ color: "var(--ink-faint)", display: "flex", transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.18s" }}>
            <IconChevron size={14} />
          </span>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "2px 4px 16px 50px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
                {day.tasks.map((task) => (
                  <div key={task.id}>
                    <div style={{ marginBottom: 6 }}>
                      <TaskBadge
                        type={task.type}
                        label={task.label}
                        checked={!!progress[taskKey(day.id, task.id)]}
                        color={color}
                        colorLight={colorLight}
                        onClick={() => onToggleTask(task.id)}
                      />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3, paddingLeft: 2 }}>
                      {task.description
                        .split("\n")
                        .filter(Boolean)
                        .map((line, i) => {
                          const isBullet = line.trim().startsWith("•");
                          const text = isBullet ? line.trim().slice(1).trim() : line.trim();
                          return (
                            <div key={i} style={{ display: "flex", gap: 7, fontSize: 12.5, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                              {isBullet && <span style={{ color: "var(--rule-strong)", flexShrink: 0 }}>—</span>}
                              <span style={{ flex: 1 }}>{text}</span>
                            </div>
                          );
                        })}
                    </div>
                    {(task.url || task.type === "hands_on") && (
                      <div style={{ marginTop: 6, display: "flex", gap: 14, flexWrap: "wrap" }}>
                        {task.url && (
                          <a
                            href={task.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              fontSize: 12,
                              fontWeight: 500,
                              color,
                              textDecoration: "none",
                              borderBottom: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
                              paddingBottom: 1,
                            }}
                          >
                            {task.type === "video" ? <IconPlay size={11} /> : task.type === "paper" ? <IconDoc size={11} /> : <IconLink size={11} />}
                            {task.type === "video" ? "Watch" : task.type === "paper" ? "Open resource" : "Open link"}
                          </a>
                        )}
                        {task.type === "hands_on" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenGuide(task.id, task.label, task.description);
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              fontSize: 12,
                              fontWeight: 500,
                              color,
                              background: "none",
                              border: "none",
                              borderBottom: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
                              paddingBottom: 1,
                              fontFamily: "inherit",
                            }}
                          >
                            <IconCompass size={11} />
                            Guide me
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", marginBottom: hasNote ? 12 : 0 }}>
                {day.topics.map((topic) => (
                  <span key={topic} style={{ fontSize: 11.5, color: "var(--ink-faint)" }}>
                    {topic}
                  </span>
                ))}
              </div>

              {hasNote && (
                <div
                  style={{
                    padding: "9px 12px",
                    background: "var(--paper-raised)",
                    borderLeft: `2px solid ${color}`,
                  }}
                >
                  <div
                    style={{
                      fontSize: 10,
                      fontFamily: "var(--font-mono)",
                      fontWeight: 600,
                      color,
                      marginBottom: 4,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Your note
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-soft)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{note}</div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
