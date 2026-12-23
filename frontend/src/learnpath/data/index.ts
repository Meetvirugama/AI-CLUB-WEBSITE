import genai from "./genai";
import genaiCore from "./genai-core";
import ml from "./ml";
import mlCore from "./ml-core";
import dl from "./dl";
import dlCore from "./dl-core";
import timeSeries from "./time-series";
import { CORE_VIDEOS } from "./core-videos";
import { Course } from "../lib/types";

/**
 * Track colours follow the AI Club palette (see learnpath.css) instead of the original app's,
 * applied here so the course files stay identical to the originals.
 */
const siteColors = (subject: "genai" | "ml" | "dl") => ({
  color: `var(--lp-${subject})`,
  colorDark: `var(--lp-${subject})`,
  colorLight: `color-mix(in srgb, var(--lp-${subject}) 12%, transparent)`,
});

/** Puts each Core day's video (core-videos.ts) in front of its lesson, as a "watch" task. */
const withCoreVideos = (course: Course): Course => ({
  ...course,
  phases: course.phases.map((phase) => ({
    ...phase,
    days: phase.days.map((day) => {
      const v = CORE_VIDEOS[day.id];
      if (!v) return day;
      const watch = { id: "watch", type: "video" as const, label: v.label ?? "Video", description: v.description, url: v.url };
      return { ...day, tasks: [watch, ...day.tasks] };
    }),
  })),
});

export const COURSES: Record<string, Course> = {
  "genai-core": withCoreVideos({ ...genaiCore, ...siteColors("genai") }),
  genai: { ...genai, label: "GenAI — Full Depth (44 days)", ...siteColors("genai") },
  "ml-core": withCoreVideos({ ...mlCore, ...siteColors("ml") }),
  ml: { ...ml, label: "ML — Full Depth (53 days)", ...siteColors("ml") },
  "dl-core": withCoreVideos({ ...dlCore, ...siteColors("dl") }),
  dl: { ...dl, label: "DL — Full Depth (69 days)", ...siteColors("dl") },
  "time-series": timeSeries,
};

export const COURSE_ORDER = ["genai-core", "genai", "ml-core", "ml", "dl-core", "dl", "time-series"];
