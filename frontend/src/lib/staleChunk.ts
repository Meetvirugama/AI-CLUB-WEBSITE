/**
 * After a deploy, a tab that was already open still asks for the old build's code files
 * (e.g. Admin-<hash>.js). They no longer exist, the host answers with the HTML page instead,
 * and the import fails. Reloading picks up the new build; this does it once, automatically.
 */
const KEY = "stale-chunk-reload-at";

export function isStaleChunkError(error: unknown): boolean {
  const msg = String((error as Error)?.message ?? error ?? "");
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|is not a valid JavaScript MIME type|Unable to preload CSS/i.test(msg);
}

/** Reloads the page unless it already reloaded for this in the last 30 s. Returns true when it reloads. */
export function reloadForStaleChunk(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < 30_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
