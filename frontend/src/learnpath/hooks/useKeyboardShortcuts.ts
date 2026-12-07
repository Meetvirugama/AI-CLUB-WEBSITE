import { useEffect } from "react";

interface ShortcutHandlers {
  onFocusSearch: () => void;
  onToggleTheme: () => void;
  onToggleHelp: () => void;
  onOpenPalette: () => void;
  onEscape: () => void;
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
}

export function useKeyboardShortcuts({ onFocusSearch, onToggleTheme, onToggleHelp, onOpenPalette, onEscape }: ShortcutHandlers) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      // Cmd/Ctrl+K opens the command palette from anywhere, including while
      // typing, since it's a deliberate two-key combo browsers don't reserve.
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenPalette();
        return;
      }

      if (e.key === "Escape") {
        onEscape();
        return;
      }
      if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "/") {
        e.preventDefault();
        onFocusSearch();
      } else if (e.key === "t") {
        onToggleTheme();
      } else if (e.key === "?") {
        onToggleHelp();
      }
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onFocusSearch, onToggleTheme, onToggleHelp, onOpenPalette, onEscape]);
}
