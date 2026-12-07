const LAST_ACTIVE_KEY = "learnpath_last_active_v1";

export interface LastActive {
  courseId: string;
  dayId: string;
  dayTitle: string;
  ts: number;
}

export function loadLastActive(): LastActive | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_ACTIVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLastActive(entry: LastActive): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LAST_ACTIVE_KEY, JSON.stringify(entry));
  } catch {
    /* storage or clipboard unavailable: nothing to do */
  }
}
