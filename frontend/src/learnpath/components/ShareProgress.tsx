import { useState } from "react";
import { Course } from "../lib/types";
import { CourseStats } from "../lib/stats";
import { computeStreak, ActivityLog } from "../lib/activity";
import { IconShare, IconCheck } from "../lib/icons";

interface ShareProgressProps {
  courses: Record<string, Course>;
  courseOrder: string[];
  statsByCourse: Record<string, CourseStats>;
  activity: ActivityLog;
}

export default function ShareProgress({ courses, courseOrder, statsByCourse, activity }: ShareProgressProps) {
  const [copied, setCopied] = useState(false);

  function buildSummary(): string {
    const streak = computeStreak(activity);
    const lines = courseOrder.map((id) => {
      const c = courses[id];
      const s = statsByCourse[id];
      return `${c.label}: ${s.doneDays}/${s.totalDays} days (${s.pct}%)`;
    });
    const streakLine = streak.current > 0 ? `\nCurrent streak: ${streak.current} day${streak.current === 1 ? "" : "s"}` : "";
    return `LearnPath A2Z progress\n${lines.join("\n")}${streakLine}`;
  }

  async function handleShare() {
    const text = buildSummary();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ text, title: "LearnPath A2Z progress" });
        return;
      } catch {
        // fall through to clipboard if the share sheet was dismissed/unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* storage or clipboard unavailable: nothing to do */
    }
  }

  return (
    <button
      onClick={handleShare}
      title="Copy a shareable progress summary"
      aria-label="Share progress"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 30,
        height: 30,
        borderRadius: "var(--radius)",
        border: "1px solid var(--rule)",
        background: "var(--paper-raised)",
        color: copied ? "hsl(var(--success))" : "var(--ink-soft)",
      }}
    >
      {copied ? <IconCheck size={14} /> : <IconShare size={14} />}
    </button>
  );
}
