import { useEffect, useMemo, useRef, useState } from "react";
import { Course, Progress } from "../lib/types";
import { taskKey } from "../lib/storage";
import { IconSearch, IconTarget, IconSun, IconDownload, IconCheck } from "../lib/icons";

interface FlatDay {
  courseId: string;
  courseLabel: string;
  courseColor: string;
  dayId: string;
  dayNumber: number;
  dayTitle: string;
  topics: string[];
  done: boolean;
}

interface QuickAction {
  key: string;
  label: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  courses: Record<string, Course>;
  courseOrder: string[];
  progress: Progress;
  activeCourseId: string;
  onJump: (courseId: string, dayId: string) => void;
  onToggleTheme: () => void;
  onExport: () => void;
  onClose: () => void;
}

function findNextIncomplete(course: Course, progress: Progress): { dayId: string } | null {
  for (const phase of course.phases) {
    const day = phase.days.find((d) => d.tasks.length > 0 && !d.tasks.every((t) => progress[taskKey(d.id, t.id)]));
    if (day) return { dayId: day.id };
  }
  return null;
}

export default function CommandPalette({ courses, courseOrder, progress, activeCourseId, onJump, onToggleTheme, onExport, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const allDays: FlatDay[] = useMemo(() => {
    const out: FlatDay[] = [];
    for (const id of courseOrder) {
      const course = courses[id];
      for (const phase of course.phases) {
        for (const day of phase.days) {
          out.push({
            courseId: id,
            courseLabel: course.label,
            courseColor: course.color,
            dayId: day.id,
            dayNumber: day.day,
            dayTitle: day.title,
            topics: day.topics,
            done: day.tasks.length > 0 && day.tasks.every((t) => progress[taskKey(day.id, t.id)]),
          });
        }
      }
    }
    return out;
  }, [courses, courseOrder, progress]);

  const quickActions: QuickAction[] = useMemo(() => {
    const actions: QuickAction[] = [];
    const next = findNextIncomplete(courses[activeCourseId], progress);
    if (next) {
      actions.push({
        key: "next",
        label: `Jump to next incomplete day in ${courses[activeCourseId].label}`,
        icon: <IconTarget size={13} />,
        run: () => onJump(activeCourseId, next.dayId),
      });
    }
    actions.push({
      key: "theme",
      label: "Toggle light / dark",
      icon: <IconSun size={13} />,
      run: onToggleTheme,
    });
    actions.push({
      key: "export",
      label: "Export progress as JSON",
      icon: <IconDownload size={13} />,
      run: onExport,
    });
    return actions;
  }, [courses, activeCourseId, progress, onJump, onToggleTheme, onExport]);

  const q = query.trim().toLowerCase();
  const filteredDays = q
    ? allDays
        .filter((d) => d.dayTitle.toLowerCase().includes(q) || d.topics.some((t) => t.toLowerCase().includes(q)) || d.courseLabel.toLowerCase().includes(q))
        .slice(0, 30)
    : [];
  const filteredActions = q ? quickActions.filter((a) => a.label.toLowerCase().includes(q)) : quickActions;

  type ResultItem = { type: "action"; action: QuickAction } | { type: "day"; day: FlatDay };
  const results: ResultItem[] = [...filteredActions.map((a) => ({ type: "action" as const, action: a })), ...filteredDays.map((d) => ({ type: "day" as const, day: d }))];

  useEffect(() => setHighlight(0), [query]);

  function selectResult(item: ResultItem) {
    if (item.type === "action") item.action.run();
    else onJump(item.day.courseId, item.day.dayId);
    onClose();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(results.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[highlight]) selectResult(results[highlight]);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--overlay)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        zIndex: 1000,
        padding: "10vh 20px 20px",
      }}
    >
      <div
        style={{
          background: "var(--paper-raised)",
          border: "1px solid var(--rule)",
          borderRadius: "var(--radius-lg)",
          width: "100%",
          maxWidth: 480,
          maxHeight: "70vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "var(--shadow-modal)",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 16px", borderBottom: "1px solid var(--rule)" }}>
          <IconSearch size={14} color="var(--ink-faint)" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a day, or run a command…"
            style={{ flex: 1, border: "none", outline: "none", background: "none", fontSize: 13.5, color: "var(--ink)", fontFamily: "inherit" }}
          />
          <kbd
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              padding: "2px 6px",
              background: "var(--paper-sunken)",
              border: "1px solid var(--rule)",
              borderRadius: "var(--radius-sm)",
              color: "var(--ink-faint)",
            }}
          >
            esc
          </kbd>
        </div>

        <div ref={listRef} style={{ overflowY: "auto", padding: 6 }}>
          {results.length === 0 && (
            <div style={{ padding: "20px 14px", fontSize: 12.5, color: "var(--ink-faint)", textAlign: "center" }}>No matches</div>
          )}

          {filteredActions.length > 0 && (
            <div style={{ padding: "6px 10px 3px", fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Actions
            </div>
          )}
          {results.map((item, i) => {
            const isHighlighted = i === highlight;
            if (item.type === "action") {
              return (
                <button
                  key={`a-${item.action.key}`}
                  onClick={() => selectResult(item)}
                  onMouseEnter={() => setHighlight(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    padding: "9px 10px",
                    borderRadius: "var(--radius-sm)",
                    border: "none",
                    background: isHighlighted ? "var(--paper-sunken)" : "transparent",
                    color: "var(--ink)",
                    fontSize: 12.5,
                    textAlign: "left",
                    fontFamily: "inherit",
                  }}
                >
                  <span style={{ color: "var(--ink-faint)", display: "flex" }}>{item.action.icon}</span>
                  {item.action.label}
                </button>
              );
            }
            const day = item.day;
            const showDivider = i === filteredActions.length && filteredDays.length > 0;
            return (
              <div key={`d-${day.courseId}-${day.dayId}`}>
                {showDivider && (
                  <div style={{ padding: "8px 10px 3px", fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Days
                  </div>
                )}
                <button
                  onClick={() => selectResult(item)}
                  onMouseEnter={() => setHighlight(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    padding: "9px 10px",
                    borderRadius: "var(--radius-sm)",
                    border: "none",
                    background: isHighlighted ? "var(--paper-sunken)" : "transparent",
                    color: "var(--ink)",
                    fontSize: 12.5,
                    textAlign: "left",
                    fontFamily: "inherit",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 9.5,
                      fontWeight: 600,
                      color: day.courseColor,
                      border: `1px solid ${day.courseColor}`,
                      borderRadius: "var(--radius-sm)",
                      padding: "2px 5px",
                      flexShrink: 0,
                    }}
                  >
                    {day.courseId === "genai" ? "GA" : day.courseId.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink-faint)", flexShrink: 0 }}>
                    D{day.dayNumber}
                  </span>
                  <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{day.dayTitle}</span>
                  {day.done && <IconCheck size={12} color="var(--ink-faint)" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
