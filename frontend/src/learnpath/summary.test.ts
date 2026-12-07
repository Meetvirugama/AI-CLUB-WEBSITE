import { describe, expect, it } from "vitest";
import { COURSES, COURSE_ORDER } from "./data";
import { CORE_VIDEOS } from "./data/core-videos";
import { TRACK_SUMMARIES } from "./summary";
import { TRACK_SLUGS, courseForSlug } from "./routes";

describe("LearnPath home summary", () => {
  it("lists every track, in the tracker's order", () => {
    expect(TRACK_SUMMARIES.map((t) => t.id)).toEqual(COURSE_ORDER);
  });

  it.each(TRACK_SUMMARIES)("matches the course data for $id", (t) => {
    const course = COURSES[t.id];
    expect(course.phases.flatMap((p) => p.days)).toHaveLength(t.days);
    expect(course.phases).toHaveLength(t.groups);
  });
});

describe("LearnPath URLs", () => {
  it("gives every track a slug that maps back to it", () => {
    COURSE_ORDER.forEach((id) => expect(courseForSlug(TRACK_SLUGS[id])).toBe(id));
  });

  it("keeps the site's older roadmap links pointing at the matching track", () => {
    expect(courseForSlug("genai")).toBe("genai-core");
    expect(courseForSlug("genai-depth")).toBe("genai");
    expect(courseForSlug("ml")).toBe("ml-core");
    expect(courseForSlug("rl")).toBeNull();
  });
});

describe("Core track videos", () => {
  const coreDays = ["genai-core", "ml-core", "dl-core"].flatMap((id) => COURSES[id].phases.flatMap((p) => p.days));

  it("only names days that exist in a Core track", () => {
    const ids = new Set(coreDays.map((d) => d.id));
    Object.keys(CORE_VIDEOS).forEach((id) => expect(ids.has(id), id).toBe(true));
  });

  it("puts each video first on its day, with a task id of its own", () => {
    coreDays.forEach((day) => {
      const watch = day.tasks.filter((t) => t.id === "watch");
      expect(watch).toHaveLength(CORE_VIDEOS[day.id] ? 1 : 0);
      if (CORE_VIDEOS[day.id]) expect(day.tasks[0]).toMatchObject({ type: "video", url: CORE_VIDEOS[day.id].url });
    });
  });
});
