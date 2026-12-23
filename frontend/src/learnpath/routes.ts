/**
 * Public URLs for the LearnPath tracks: /roadmaps/<slug>.
 * The slugs keep the site's older roadmap links meaningful (/roadmaps/genai was the 8-week core,
 * /roadmaps/genai-depth the 44-day curriculum), while the course ids come from the original app.
 */
export const TRACK_SLUGS: Record<string, string> = {
  "genai-core": "genai",
  genai: "genai-depth",
  "ml-core": "ml",
  ml: "ml-depth",
  "dl-core": "dl",
  dl: "dl-depth",
  "time-series": "time-series",
};

const COURSE_BY_SLUG: Record<string, string> = Object.fromEntries(Object.entries(TRACK_SLUGS).map(([id, slug]) => [slug, id]));

/** Course id for a URL slug, or null when the slug isn't one of the tracks. */
export const courseForSlug = (slug: string | undefined) => (slug ? COURSE_BY_SLUG[slug] ?? null : null);

export const trackPath = (courseId: string) => `/roadmaps/${TRACK_SLUGS[courseId] ?? ""}`;
