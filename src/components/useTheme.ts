import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";
const KEY = "theme";
const COLORS: Record<Theme, string> = { dark: "#1e1d1c", light: "#f4f2ee" };

/** Current theme lives on <html data-theme>; index.html sets it before first paint. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(
    () => (document.documentElement.dataset.theme as Theme) || "dark",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[theme]);
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* private mode etc. */
    }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return { theme, toggle };
}
