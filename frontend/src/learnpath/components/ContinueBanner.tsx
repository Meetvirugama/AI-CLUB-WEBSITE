import { LastActive } from "../lib/lastActive";

interface ContinueBannerProps {
  entry: LastActive;
  color: string;
  onJump: () => void;
  onDismiss: () => void;
}

export default function ContinueBanner({ entry, color, onJump, onDismiss }: ContinueBannerProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "9px 14px",
        marginBottom: 18,
        background: "var(--paper-raised)",
        border: "1px solid var(--rule)",
        borderLeft: `3px solid ${color}`,
        borderRadius: "var(--radius)",
      }}
    >
      <button
        onClick={onJump}
        style={{
          background: "none",
          border: "none",
          textAlign: "left",
          padding: 0,
          font: "inherit",
          color: "var(--ink-soft)",
          fontSize: 12.5,
          display: "flex",
          alignItems: "baseline",
          gap: 6,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.06em", color: "var(--ink-faint)", textTransform: "uppercase" }}>
          Continue
        </span>
        <span>
          {entry.dayTitle} <span style={{ color }}>→</span>
        </span>
      </button>
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        style={{
          background: "none",
          border: "none",
          color: "var(--ink-faint)",
          fontSize: 15,
          lineHeight: 1,
          padding: "2px 4px",
          flexShrink: 0,
        }}
      >
        ×
      </button>
    </div>
  );
}
