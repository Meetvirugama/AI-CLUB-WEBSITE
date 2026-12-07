import { motion, AnimatePresence } from "framer-motion";
import { Phase } from "../lib/types";
import { taskKey } from "../lib/storage";
import DayCard from "./DayCard";
import { IconChevron } from "../lib/icons";

interface PhaseSectionProps {
  phase: Phase;
  color: string;
  colorLight: string;
  progress: Record<string, boolean>;
  notes: Record<string, string>;
  expandedDays: Record<string, boolean>;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onToggleDay: (dayId: string) => void;
  onToggleTask: (dayId: string, taskId: string) => void;
  onOpenNote: (dayId: string, dayTitle: string) => void;
  onOpenGuide: (dayId: string, dayNumber: number, dayTitle: string, topics: string[], taskId: string, taskLabel: string, taskDescription: string) => void;
  flags: Record<string, boolean>;
  onToggleFlag: (dayId: string) => void;
}

export default function PhaseSection({
  phase,
  color,
  colorLight,
  progress,
  notes,
  expandedDays,
  collapsed,
  onToggleCollapse,
  onToggleDay,
  onToggleTask,
  onOpenNote,
  onOpenGuide,
  flags,
  onToggleFlag,
}: PhaseSectionProps) {
  const doneDays = phase.days.filter((d) => d.tasks.length > 0 && d.tasks.every((t) => progress[taskKey(d.id, t.id)])).length;

  return (
    <div style={{ marginBottom: 26 }}>
      <div
        role="button"
        tabIndex={0}
        onClick={onToggleCollapse}
        onKeyDown={(e) => e.key === "Enter" && onToggleCollapse()}
        aria-expanded={!collapsed}
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          padding: "4px 2px 9px",
          borderBottom: `1px solid ${color}`,
          userSelect: "none",
        }}
      >
        <h3
          style={{
            fontSize: 15.5,
            fontWeight: 600,
            color: "var(--ink)",
            lineHeight: 1.3,
            display: "flex",
            alignItems: "baseline",
            gap: 8,
            minWidth: 0,
          }}
        >
          <span style={{ color, flexShrink: 0 }}>·</span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{phase.title}</span>
        </h3>
        <span style={{ display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>
          <span className="tabular" style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", color: "var(--ink-faint)" }}>
            {doneDays}/{phase.days.length}
          </span>
          <span style={{ color: "var(--ink-faint)", display: "flex", transform: collapsed ? "none" : "rotate(180deg)", transition: "transform 0.18s" }}>
            <IconChevron size={14} />
          </span>
        </span>
      </div>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            style={{ overflow: "hidden" }}
          >
            <div>
              {phase.days.map((day) => (
                <DayCard
                  key={day.id}
                  day={day}
                  color={color}
                  colorLight={colorLight}
                  progress={progress}
                  note={notes[day.id] || ""}
                  expanded={!!expandedDays[day.id]}
                  onToggleExpand={() => onToggleDay(day.id)}
                  onToggleTask={(taskId) => onToggleTask(day.id, taskId)}
                  onOpenNote={() => onOpenNote(day.id, day.title)}
                  onOpenGuide={(taskId, taskLabel, taskDescription) =>
                    onOpenGuide(day.id, day.day, day.title, day.topics, taskId, taskLabel, taskDescription)
                  }
                  flagged={!!flags[day.id]}
                  onToggleFlag={() => onToggleFlag(day.id)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
