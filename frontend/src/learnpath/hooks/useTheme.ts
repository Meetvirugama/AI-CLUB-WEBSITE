import { useCallback } from "react";
import { useTheme as useSiteTheme } from "@/components/redesign/theme";

export type ThemeChoice = "light" | "dark";

/**
 * The tracker follows the AI Club site's light/dark theme (the `.dark` class on <html>),
 * so its own toggle and the site header's toggle stay in step.
 */
export function useTheme() {
  const { effective, setTheme } = useSiteTheme();
  const toggle = useCallback(() => setTheme(effective === "light" ? "dark" : "light"), [effective, setTheme]);
  return { theme: effective as ThemeChoice, setTheme, toggle };
}
