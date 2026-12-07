import { describe, expect, it } from "vitest";
import { COURSES, COURSE_ORDER } from "./data";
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
