const FLAGS_KEY = "learnpath_flags_v1";

export type Flags = Record<string, boolean>; // dayId -> flagged

export function loadFlags(): Flags {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(FLAGS_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveFlags(flags: Flags): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(FLAGS_KEY, JSON.stringify(flags));
  } catch {
    /* storage or clipboard unavailable: nothing to do */
  }
}

export function toggleFlag(dayId: string): Flags {
  const flags = loadFlags();
  flags[dayId] = !flags[dayId];
  if (!flags[dayId]) delete flags[dayId];
  saveFlags(flags);
  return flags;
}
