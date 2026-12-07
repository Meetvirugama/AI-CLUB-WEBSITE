import { motion } from "framer-motion";
import { Course } from "../lib/types";
import { CourseStats } from "../lib/stats";

interface CourseTabProps {
  course: Course;
  stats: CourseStats;
  active: boolean;
  onClick: () => void;
}

function monogram(id: string): string {
  if (id === "genai") return "GA";
  return id.slice(0, 2).toUpperCase();
}

export default function CourseTab({ course, stats, active, onClick }: CourseTabProps) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 4px 12px",
        background: "none",
        border: "none",
        borderBottom: active ? `2px solid ${course.color}` : "2px solid transparent",
        textAlign: "left",
        minWidth: 0,
        flex: "1 1 170px",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 10.5,
          fontWeight: 600,
          letterSpacing: "0.02em",
          color: active ? course.color : "var(--ink-faint)",
          border: `1px solid ${active ? course.color : "var(--rule-strong)"}`,
          borderRadius: "var(--radius-sm)",
          padding: "3px 6px",
          flexShrink: 0,
        }}
      >
        {monogram(course.id)}
      </span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span
          style={{
            display: "block",
            fontSize: 13,
            fontWeight: active ? 600 : 500,
            color: active ? "var(--ink)" : "var(--ink-soft)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {course.label}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
          <span style={{ flex: 1, height: 3, background: "var(--rule)", borderRadius: 2, overflow: "hidden", maxWidth: 70 }}>
            <motion.span
              initial={false}
              animate={{ width: `${stats.pct}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              style={{ display: "block", height: "100%", background: course.color }}
            />
          </span>
          <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--ink-faint)" }}>
            {stats.doneDays}/{stats.totalDays}
          </span>
        </span>
      </span>
    </button>
  );
}
