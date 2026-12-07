import { ActivityLog, computeStreak, getHeatmapGrid } from "../lib/activity";
import { IconFlame } from "../lib/icons";

interface ActivityHeatmapProps {
  activity: ActivityLog;
  color: string;
  weeks?: number;
}

export default function ActivityHeatmap({ activity, color, weeks = 12 }: ActivityHeatmapProps) {
  const grid = getHeatmapGrid(activity, weeks);
  const streak = computeStreak(activity);
  const maxCount = Math.max(1, ...grid.map((d) => d.count));

  // group into columns of 7 (weeks), oldest-first
  const columns: { date: string; count: number }[][] = [];
  for (let i = 0; i < grid.length; i += 7) {
    columns.push(grid.slice(i, i + 7));
  }

  function cellOpacity(count: number): number {
    if (count === 0) return 0;
    return 0.28 + 0.72 * Math.min(1, count / maxCount);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <IconFlame size={15} color={streak.current > 0 ? color : "var(--ink-faint)"} />
        <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 600, color: "var(--ink)" }}>
          {streak.current}
        </span>
        <span style={{ fontSize: 11, color: "var(--ink-faint)" }}>
          day{streak.current === 1 ? "" : "s"} · best {streak.longest}
        </span>
      </div>

      <div style={{ display: "flex", gap: 2 }} aria-hidden="true">
        {columns.map((col, ci) => (
          <div key={ci} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {col.map((day) => (
              <div
                key={day.date}
                title={`${day.date}: ${day.count} task${day.count === 1 ? "" : "s"}`}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 1.5,
                  background: day.count === 0 ? "var(--paper-sunken)" : color,
                  opacity: day.count === 0 ? 1 : cellOpacity(day.count),
                  border: day.count === 0 ? "1px solid var(--rule)" : "none",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
