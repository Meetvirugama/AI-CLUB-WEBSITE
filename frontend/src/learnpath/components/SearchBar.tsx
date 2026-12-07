import { forwardRef } from "react";
import { IconSearch, IconClose } from "../lib/icons";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar({ value, onChange }, ref) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "8px 2px",
        borderBottom: "1px solid var(--rule-strong)",
        marginBottom: 20,
      }}
    >
      <IconSearch size={15} color="var(--ink-faint)" />
      <input
        ref={ref}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search topics, videos, tasks…"
        style={{
          flex: 1,
          border: "none",
          outline: "none",
          background: "none",
          fontSize: 13.5,
          color: "var(--ink)",
          fontFamily: "inherit",
        }}
      />
      {value ? (
        <button
          onClick={() => onChange("")}
          aria-label="Clear search"
          style={{ background: "none", border: "none", color: "var(--ink-faint)", display: "flex" }}
        >
          <IconClose size={13} />
        </button>
      ) : (
        <kbd
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 10.5,
            padding: "2px 6px",
            background: "var(--paper-sunken)",
            border: "1px solid var(--rule)",
            borderRadius: "var(--radius-sm)",
            color: "var(--ink-faint)",
          }}
        >
          /
        </kbd>
      )}
    </div>
  );
});

export default SearchBar;
