import { useEffect, useRef, useState } from "react";
import { IconClose } from "../lib/icons";

interface NoteModalProps {
  dayTitle: string;
  initialNote: string;
  color: string;
  colorLight: string;
  onSave: (note: string) => void;
  onClose: () => void;
}

export default function NoteModal({ dayTitle, initialNote, color, onSave, onClose }: NoteModalProps) {
  const [value, setValue] = useState(initialNote);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        onSave(value);
        onClose();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose, onSave, value]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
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
          padding: 24,
          width: "100%",
          maxWidth: 560,
          display: "flex",
          flexDirection: "column",
          gap: 15,
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div
              style={{
                fontSize: 10.5,
                fontFamily: "var(--font-mono)",
                fontWeight: 600,
                color,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 5,
              }}
            >
              Notes
            </div>
            <h2 id="note-modal-title" style={{ fontSize: 16, fontWeight: 600, color: "var(--ink)" }}>
              {dayTitle}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: "none", border: "none", color: "var(--ink-faint)", padding: "2px 4px" }}
          >
            <IconClose size={16} />
          </button>
        </div>

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Write your notes, key insights, mistakes to avoid, or things to revisit..."
          style={{
            width: "100%",
            height: 200,
            padding: 13,
            borderRadius: "var(--radius)",
            border: `1.5px solid var(--rule-strong)`,
            fontSize: 13,
            lineHeight: 1.7,
            fontFamily: "inherit",
            color: "var(--ink)",
            background: "var(--paper)",
            resize: "vertical",
            outline: "none",
          }}
          onFocus={(e) => (e.target.style.borderColor = color)}
          onBlur={(e) => (e.target.style.borderColor = "var(--rule-strong)")}
        />

        <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>⌘S to save · Esc to cancel</div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button
            onClick={onClose}
            style={{
              padding: "8px 16px",
              borderRadius: "var(--radius)",
              border: "1px solid var(--rule-strong)",
              background: "var(--paper)",
              color: "var(--ink-soft)",
              fontSize: 13,
              fontWeight: 500,
              fontFamily: "inherit",
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(value);
              onClose();
            }}
            style={{
              padding: "8px 16px",
              borderRadius: "var(--radius)",
              border: "none",
              background: color,
              color: "var(--paper)",
              fontSize: 13,
              fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            Save note
          </button>
        </div>
      </div>
    </div>
  );
}
