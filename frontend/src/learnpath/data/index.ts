import genai from "./genai";
import genaiCore from "./genai-core";
import ml from "./ml";
import mlCore from "./ml-core";
import dl from "./dl";
import dlCore from "./dl-core";
import { Course } from "../lib/types";

export const COURSES: Record<string, Course> = {
  "genai-core": genaiCore,
  genai: { ...genai, label: "GenAI — Full Depth (44 days)" },
  "ml-core": mlCore,
  ml: { ...ml, label: "ML — Full Depth (53 days)" },
  "dl-core": dlCore,
  dl: { ...dl, label: "DL — Full Depth (69 days)" },
};

export const COURSE_ORDER = ["genai-core", "genai", "ml-core", "ml", "dl-core", "dl"];
