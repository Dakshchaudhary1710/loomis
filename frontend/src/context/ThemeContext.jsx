import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext(null);
const VALID_THEMES = new Set(["light", "dark", "system"]);

function readStoredTheme() {
  try {
    const saved = window.localStorage.getItem("loomis_theme");
    return VALID_THEMES.has(saved) ? saved : "light";
  } catch {
    return "light";
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme);

  const setTheme = (newTheme) => {
    const resolved = VALID_THEMES.has(newTheme) ? newTheme : "light";
    setThemeState(resolved);
    try {
      window.localStorage.setItem("loomis_theme", resolved);
    } catch {
      // ignore storage errors in restricted contexts
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      if (theme === "system") {
        root.setAttribute("data-theme", mediaQuery.matches ? "dark" : "light");
      } else if (theme === "dark") {
        root.setAttribute("data-theme", "dark");
      } else {
        root.setAttribute("data-theme", "light");
      }
    };

    applyTheme();
    mediaQuery.addEventListener("change", applyTheme);
    return () => mediaQuery.removeEventListener("change", applyTheme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
