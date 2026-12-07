import genai from "./genai";
import genaiCore from "./genai-core";
import ml from "./ml";
import mlCore from "./ml-core";
import dl from "./dl";
import dlCore from "./dl-core";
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

export const COURSES: Record<string, Course> = {
  "genai-core": { ...genaiCore, ...siteColors("genai") },
  genai: { ...genai, label: "GenAI — Full Depth (44 days)", ...siteColors("genai") },
  "ml-core": { ...mlCore, ...siteColors("ml") },
  ml: { ...ml, label: "ML — Full Depth (53 days)", ...siteColors("ml") },
  "dl-core": { ...dlCore, ...siteColors("dl") },
  dl: { ...dl, label: "DL — Full Depth (69 days)", ...siteColors("dl") },
};

export const COURSE_ORDER = ["genai-core", "genai", "ml-core", "ml", "dl-core", "dl"];
