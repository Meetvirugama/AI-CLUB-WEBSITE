import { Progress, Notes } from "./types";
import { ActivityLog, loadActivity, saveActivity } from "./activity";

export interface ExportBundle {
  version: 1;
  exportedAt: string;
  progress: Progress;
  notes: Notes;
  activity: ActivityLog;
}

export function buildExportBundle(progress: Progress, notes: Notes): ExportBundle {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    progress,
    notes,
    activity: loadActivity(),
  };
}

export function downloadExportBundle(progress: Progress, notes: Notes): void {
  const bundle = buildExportBundle(progress, notes);
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `learnpath-progress-${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface ImportResult {
  progress: Progress;
  notes: Notes;
}

/** Parses and validates an uploaded export file. Merges activity into
 * localStorage directly (it isn't part of React state); returns progress
 * and notes for the caller to merge into its own state. Throws on
 * malformed input so the caller can show a clear error. */
export function parseImportFile(raw: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  if (typeof data !== "object" || data === null) {
    throw new Error("That file doesn't look like a LearnPath export.");
  }
  const bundle = data as Partial<ExportBundle>;
  if (typeof bundle.progress !== "object" || bundle.progress === null) {
    throw new Error("That file doesn't look like a LearnPath export.");
  }

  if (bundle.activity && typeof bundle.activity === "object") {
    const existing = loadActivity();
    const merged: ActivityLog = { ...existing };
    for (const [date, count] of Object.entries(bundle.activity)) {
      if (typeof count === "number") {
        merged[date] = Math.max(merged[date] || 0, count);
      }
    }
    saveActivity(merged);
  }

  return {
    progress: (bundle.progress as Progress) || {},
    notes: (bundle.notes as Notes) || {},
  };
}
