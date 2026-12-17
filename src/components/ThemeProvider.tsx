"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type Theme = "dark" | "light";

/** The light theme is only offered while studying a course (course overview +
    lessons). Everywhere else — landing, catalog, blog, auth — stays dark. */
export const THEMEABLE_PREFIX = "/academy/";
export const isThemeablePath = (pathname: string | null) =>
  !!pathname && pathname.startsWith(THEMEABLE_PREFIX);

const ThemeContext = createContext<{ theme: Theme; toggle: () => void; themeable: boolean }>({
  theme: "dark",
  toggle: () => {},
  themeable: false,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const themeable = isThemeablePath(pathname);
  const [preference, setPreference] = useState<Theme>("dark");

  useEffect(() => {
    setPreference((localStorage.getItem("theme") as Theme | null) ?? "dark");
  }, []);

  const theme: Theme = themeable ? preference : "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  function toggle() {
    const next = preference === "dark" ? "light" : "dark";
    setPreference(next);
    localStorage.setItem("theme", next);
  }

  return (
    <ThemeContext.Provider value={{ theme, toggle, themeable }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
