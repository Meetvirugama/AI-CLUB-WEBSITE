import { useRef, useState } from "react";
import { Progress, Notes } from "../lib/types";
import { downloadExportBundle, parseImportFile } from "../lib/exportImport";
import { IconDownload, IconUpload } from "../lib/icons";

interface DataMenuProps {
  progress: Progress;
  notes: Notes;
  onImport: (progress: Progress, notes: Notes) => void;
}

export default function DataMenu({ progress, notes, onImport }: DataMenuProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = parseImportFile(String(reader.result));
        onImport(result.progress, result.notes);
        setError("");
      } catch (err) {
        setError((err as Error).message);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <button
        onClick={() => downloadExportBundle(progress, notes)}
        title="Export progress as a JSON file"
        aria-label="Export progress"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 30,
          height: 30,
          borderRadius: "var(--radius)",
          border: "1px solid var(--rule)",
          background: "var(--paper-raised)",
          color: "var(--ink-soft)",
        }}
      >
        <IconDownload size={14} />
      </button>
      <button
        onClick={() => fileInput.current?.click()}
        title="Import a previously exported progress file"
        aria-label="Import progress"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 30,
          height: 30,
          borderRadius: "var(--radius)",
          border: "1px solid var(--rule)",
          background: "var(--paper-raised)",
          color: "var(--ink-soft)",
        }}
      >
        <IconUpload size={14} />
      </button>
      <input ref={fileInput} type="file" accept="application/json" onChange={handleFile} style={{ display: "none" }} />
      {error && (
        <span role="alert" style={{ fontSize: 11, color: "var(--accent)", maxWidth: 180 }}>
          {error}
        </span>
      )}
    </div>
  );
}
