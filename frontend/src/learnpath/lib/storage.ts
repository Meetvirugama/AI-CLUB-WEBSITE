import { Progress, Notes } from "./types";

const PROGRESS_KEY = "learnpath_progress_v1";
const NOTES_KEY = "learnpath_notes_v1";

export function loadProgress(): Progress {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveProgress(progress: Progress): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* storage or clipboard unavailable: nothing to do */
  }
}

export function loadNotes(): Notes {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveNotes(notes: Notes): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    /* storage or clipboard unavailable: nothing to do */
  }
}

export function taskKey(dayId: string, taskId: string): string {
  return `${dayId}__${taskId}`;
}

const GUIDE_CHECKS_KEY = "learnpath_guide_checks_v1";

export function loadGuideChecks(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(GUIDE_CHECKS_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveGuideChecks(checks: Record<string, boolean>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(GUIDE_CHECKS_KEY, JSON.stringify(checks));
  } catch {
    /* storage or clipboard unavailable: nothing to do */
  }
}
