import { TaskType } from "../lib/types";
import { IconPlay, IconDoc, IconTarget, IconMic } from "../lib/icons";

interface TaskBadgeProps {
  type: TaskType;
  label: string;
  checked: boolean;
  color: string;
  colorLight: string;
  onClick: () => void;
}

const TASK_ICON: Record<TaskType, React.ComponentType<{ size?: number }>> = {
  video: IconPlay,
  paper: IconDoc,
  hands_on: IconTarget,
  practice: IconMic,
};

export default function TaskBadge({ type, label, checked, color, onClick }: TaskBadgeProps) {
  const Icon = TASK_ICON[type];

  return (
    <button
      onClick={onClick}
      aria-pressed={checked}
      aria-label={`${label} — ${checked ? "done" : "not done"}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        padding: "5px 10px 5px 6px",
        borderRadius: "var(--radius)",
        border: `1px solid ${checked ? color : "var(--rule-strong)"}`,
        background: checked ? "var(--paper-raised)" : "var(--paper)",
        color: checked ? color : "var(--ink-soft)",
        fontSize: 12,
        fontWeight: 500,
        whiteSpace: "nowrap",
        userSelect: "none",
      }}
    >
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 15,
          height: 15,
          borderRadius: 3,
          border: `1.4px solid ${checked ? color : "var(--rule-strong)"}`,
          background: checked ? color : "transparent",
          color: "var(--paper)",
          flexShrink: 0,
        }}
      >
        {checked && (
          <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7" />
          </svg>
        )}
      </span>
      <Icon size={12} />
      {label}
    </button>
  );
}
