const START_DATE_KEY = "learnpath_start_date_v1";

export function loadStartDate(courseId?: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(courseId ? `${START_DATE_KEY}:${courseId}` : START_DATE_KEY);
}

export function saveStartDate(dateStr: string, courseId?: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(courseId ? `${START_DATE_KEY}:${courseId}` : START_DATE_KEY, dateStr);
}

export function clearStartDate(courseId?: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(courseId ? `${START_DATE_KEY}:${courseId}` : START_DATE_KEY);
}

export interface PaceInfo {
  daysElapsed: number;
  expectedDone: number;
  diff: number; // actual - expected; positive = ahead
  projectedFinish: string | null; // ISO date, or null if not enough data yet
}

/** Expected sessions at the selected weekly study cadence. */
export function computePace(startDate: string, doneDays: number, totalDays: number, sessionsPerWeek = 7): PaceInfo {
  const start = new Date(startDate + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysElapsed = Math.max(0, Math.round((today.getTime() - start.getTime()) / 86400000) + 1);
  const expectedDone = Math.min(totalDays, Math.floor(daysElapsed * sessionsPerWeek / 7));
  const diff = doneDays - expectedDone;

  let projectedFinish: string | null = null;
  if (daysElapsed > 0 && doneDays > 0 && doneDays < totalDays) {
    const rate = doneDays / daysElapsed; // days of roadmap completed per calendar day
    const remaining = totalDays - doneDays;
    const daysNeeded = Math.ceil(remaining / rate);
    const finish = new Date(today);
    finish.setDate(finish.getDate() + daysNeeded);
    projectedFinish = finish.toISOString().slice(0, 10);
  }

  return { daysElapsed, expectedDone, diff, projectedFinish };
}

export function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
