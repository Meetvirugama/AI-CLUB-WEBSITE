import { IconClose } from "../lib/icons";

const SHORTCUTS: [string, string][] = [
  ["⌘/Ctrl K", "Open command palette"],
  ["/", "Focus search"],
  ["t", "Toggle light / dark"],
  ["Esc", "Close dialogs, clear search"],
  ["?", "Show this list"],
];

export default function ShortcutsHelp({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--overlay)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 20,
      }}
    >
      <div
        style={{
          background: "var(--paper-raised)",
          border: "1px solid var(--rule)",
          borderRadius: "var(--radius-lg)",
          padding: "20px 22px",
          width: "100%",
          maxWidth: 300,
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)" }}>Keyboard shortcuts</h2>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "var(--ink-faint)" }}>
            <IconClose size={14} />
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {SHORTCUTS.map(([key, label]) => (
            <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5 }}>
              <span style={{ color: "var(--ink-soft)" }}>{label}</span>
              <kbd
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  padding: "2px 7px",
                  background: "var(--paper-sunken)",
                  border: "1px solid var(--rule-strong)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--ink)",
                }}
              >
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
