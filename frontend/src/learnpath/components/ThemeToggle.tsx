import { ThemeChoice } from "../hooks/useTheme";
import { IconSun, IconMoon } from "../lib/icons";

export default function ThemeToggle({ theme, onToggle }: { theme: ThemeChoice; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      title={theme === "light" ? "Dark mode" : "Light mode"}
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
      {theme === "light" ? <IconMoon size={14} /> : <IconSun size={14} />}
    </button>
  );
}
