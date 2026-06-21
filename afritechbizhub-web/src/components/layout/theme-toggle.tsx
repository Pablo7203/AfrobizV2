"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("afritechbizhub-theme", theme);
  window.dispatchEvent(new Event("afritechbizhub-themechange"));
}

function getThemeSnapshot(): Theme {
  if (typeof window === "undefined") return "light";

  const storedTheme = localStorage.getItem("afritechbizhub-theme");
  if (storedTheme === "light" || storedTheme === "dark") return storedTheme;

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribeToTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("afritechbizhub-themechange", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("afritechbizhub-themechange", callback);
  };
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, () => "light");
  const isDark = theme === "dark";

  useEffect(() => {
    applyTheme(getThemeSnapshot());
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      onClick={() => {
        const nextTheme = isDark ? "light" : "dark";
        applyTheme(nextTheme);
      }}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
