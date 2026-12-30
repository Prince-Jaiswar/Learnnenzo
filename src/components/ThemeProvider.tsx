
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Theme = "chocolate" | "light" | "dark";

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("chocolate");
  const [loaded, setLoaded] = useState(false);

  // Load the saved theme first.
  useEffect(() => {
    const savedTheme = localStorage.getItem("learnnenzo-theme");

    if (
      savedTheme === "chocolate" ||
      savedTheme === "light" ||
      savedTheme === "dark"
    ) {
      setTheme(savedTheme);
    }

    setLoaded(true);
  }, []);

  // Apply and save the theme only after loading.
  useEffect(() => {
    if (!loaded) return;

    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("learnnenzo-theme", theme);
  }, [theme, loaded]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
