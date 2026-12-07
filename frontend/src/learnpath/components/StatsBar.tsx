import { motion } from "framer-motion";
import { CourseStats } from "../lib/stats";

interface StatsBarProps {
  stats: CourseStats;
  color: string;
  label: string;
}

const RADIUS = 20;
const CIRC = 2 * Math.PI * RADIUS;

export default function StatsBar({ stats, color, label }: StatsBarProps) {
  const items = [
    { value: stats.doneDays, label: "days done" },
    { value: stats.totalDays - stats.doneDays, label: "remaining" },
    { value: stats.doneTasks, label: "tasks done" },
    { value: stats.totalTasks - stats.doneTasks, label: "tasks left" },
  ];

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px 28px",
        padding: "14px 0",
        borderTop: "1px solid var(--rule)",
        borderBottom: "1px solid var(--rule)",
        marginBottom: 22,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, paddingRight: 24, borderRight: "1px solid var(--rule)" }}>
        <svg width={44} height={44} viewBox="0 0 44 44">
          <circle cx={22} cy={22} r={RADIUS} fill="none" stroke="var(--rule)" strokeWidth={4} />
          <motion.circle
            cx={22}
            cy={22}
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={CIRC}
            transform="rotate(-90 22 22)"
            initial={false}
            animate={{ strokeDashoffset: CIRC - (stats.pct / 100) * CIRC }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </svg>
        <div>
          <div className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 17, fontWeight: 600, color: "var(--ink)", lineHeight: 1.1 }}>
            {stats.pct}%
          </div>
          <div style={{ fontSize: 10.5, color: "var(--ink-faint)" }}>{label}</div>
        </div>
      </div>

      {items.map((item, i) => (
        <div key={item.label} style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 17, fontWeight: 600, color: "var(--ink)" }}>
            {item.value}
          </span>
          <span style={{ fontSize: 11, color: "var(--ink-faint)" }}>{item.label}</span>
          {i < items.length - 1 && <span style={{ color: "var(--rule-strong)", marginLeft: 16 }}>·</span>}
        </div>
      ))}
    </div>
  );
}
