import { useState } from "react";
import { computePace, formatDate, saveStartDate, clearStartDate } from "../lib/pace";
import { IconCalendar, IconClose } from "../lib/icons";

interface PaceTrackerProps {
  startDate: string | null;
  doneDays: number;
  totalDays: number;
  color: string;
  courseId?: string;
  sessionsPerWeek?: number;
  onStartDateChange: (date: string | null) => void;
}

export default function PaceTracker({ startDate, doneDays, totalDays, color, courseId, sessionsPerWeek = 7, onStartDateChange }: PaceTrackerProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(startDate || new Date().toISOString().slice(0, 10));

  if (!startDate || editing) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
        <IconCalendar size={13} color="var(--ink-faint)" />
        <span style={{ color: "var(--ink-faint)" }}>Track started on</span>
        <input
          type="date"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          max={new Date().toISOString().slice(0, 10)}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            padding: "3px 6px",
            border: "1px solid var(--rule-strong)",
            borderRadius: "var(--radius-sm)",
            background: "var(--paper)",
            color: "var(--ink)",
          }}
        />
        <button
          onClick={() => {
            saveStartDate(draft, courseId);
            onStartDateChange(draft);
            setEditing(false);
          }}
          style={{
            fontSize: 11.5,
            fontWeight: 600,
            padding: "3px 9px",
            border: "none",
            borderRadius: "var(--radius-sm)",
            background: color,
            color: "var(--paper)",
            fontFamily: "inherit",
          }}
        >
          Set
        </button>
        {startDate && (
          <button
            onClick={() => setEditing(false)}
            aria-label="Cancel"
            style={{ background: "none", border: "none", color: "var(--ink-faint)" }}
          >
            <IconClose size={12} />
          </button>
        )}
      </div>
    );
  }

  const pace = computePace(startDate, doneDays, totalDays, sessionsPerWeek);
  const statusText =
    pace.diff > 0 ? `${pace.diff} session${pace.diff === 1 ? "" : "s"} ahead of pace` : pace.diff < 0 ? `${-pace.diff} session${pace.diff === -1 ? "" : "s"} behind pace` : "right on pace";
  const statusColor = pace.diff >= 0 ? "hsl(var(--success))" : "hsl(var(--danger))";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 12 }}>
      <span style={{ color: "var(--ink-soft)" }}>
        Day <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{pace.daysElapsed}</span> of your journey ({sessionsPerWeek} sessions/week) —{" "}
        <span style={{ color: statusColor, fontWeight: 500 }}>{statusText}</span>
      </span>
      {pace.projectedFinish && (
        <span style={{ color: "var(--ink-faint)" }}>
          · projected finish <span style={{ color: "var(--ink-soft)", fontWeight: 500 }}>{formatDate(pace.projectedFinish)}</span>
        </span>
      )}
      <button
        onClick={() => setEditing(true)}
        style={{ background: "none", border: "none", color: "var(--ink-faint)", textDecoration: "underline", fontSize: 11, fontFamily: "inherit" }}
      >
        edit
      </button>
      <button
        onClick={() => {
          clearStartDate(courseId);
          onStartDateChange(null);
        }}
        style={{ background: "none", border: "none", color: "var(--ink-faint)", textDecoration: "underline", fontSize: 11, fontFamily: "inherit" }}
      >
        clear
      </button>
    </div>
  );
}
