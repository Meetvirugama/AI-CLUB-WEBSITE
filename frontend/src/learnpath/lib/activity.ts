const ACTIVITY_KEY = "learnpath_activity_v1";

export type ActivityLog = Record<string, number>; // "YYYY-MM-DD" -> tasks completed that day

function todayKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function loadActivity(): ActivityLog {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveActivity(log: ActivityLog): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log));
  } catch {
    /* storage or clipboard unavailable: nothing to do */
  }
}

/** Call whenever a task flips from incomplete -> complete. */
export function recordActivityToday(): ActivityLog {
  const log = loadActivity();
  const key = todayKey();
  log[key] = (log[key] || 0) + 1;
  saveActivity(log);
  return log;
}

export interface StreakInfo {
  current: number;
  longest: number;
}

/** Current streak counts consecutive days (ending today or yesterday) with
 * at least one completed task; a gap today doesn't break it until tomorrow. */
export function computeStreak(log: ActivityLog): StreakInfo {
  const dates = Object.keys(log).filter((k) => log[k] > 0).sort();
  if (dates.length === 0) return { current: 0, longest: 0 };

  const dateSet = new Set(dates);
  let longest = 0;
  let running = 0;
  let prev: Date | null = null;
  for (const d of dates) {
    const cur = new Date(d + "T00:00:00");
    if (prev) {
      const diffDays = Math.round((cur.getTime() - prev.getTime()) / 86400000);
      running = diffDays === 1 ? running + 1 : 1;
    } else {
      running = 1;
    }
    longest = Math.max(longest, running);
    prev = cur;
  }

  // Current streak: walk back from today (or yesterday, so missing "today"
  // doesn't zero out a streak still in progress) while consecutive days exist.
  let current = 0;
  const cursor = new Date();
  if (!dateSet.has(todayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1); // allow "yesterday" as the streak's end
  }
  while (dateSet.has(todayKey(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { current, longest };
}

/** Returns the last `weeks * 7` days (oldest first) as {date, count} for a
 * GitHub-style contribution grid, aligned so the grid ends today. */
export function getHeatmapGrid(log: ActivityLog, weeks = 14): { date: string; count: number }[] {
  const days: { date: string; count: number }[] = [];
  const today = new Date();
  const totalDays = weeks * 7;
  // Align the grid to end on a Saturday so weeks form clean columns.
  const endOffset = 6 - today.getDay();
  const end = new Date(today);
  end.setDate(end.getDate() + endOffset);

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const key = todayKey(d);
    days.push({ date: key, count: log[key] || 0 });
  }
  return days;
}
