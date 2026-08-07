import { create } from "zustand";

// Same key the anti-FOUC inline script in index.html reads before React
// even mounts — keep these in sync if either one changes.
const STORAGE_KEY = "arthavya-theme";

const readStoredTheme = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return stored?.theme === "light" || stored?.theme === "dark" ? stored.theme : "system";
  } catch {
    return "system";
  }
};

const resolveTheme = (theme) => {
  if (theme === "light" || theme === "dark") return theme;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
};

const applyTheme = (resolved) => {
  document.documentElement.setAttribute("data-theme", resolved);
};

// Only relevant while theme === "system" — tracks the OS preference live so
// a user who never explicitly picked light/dark still sees changes made in
// their OS settings without needing to reload.
let unwatchSystemPreference = null;

const watchSystemPreference = (onChange) => {
  unwatchSystemPreference?.();
  const mql = window.matchMedia("(prefers-color-scheme: light)");
  const handleChange = (e) => onChange(e.matches ? "light" : "dark");
  mql.addEventListener("change", handleChange);
  unwatchSystemPreference = () => mql.removeEventListener("change", handleChange);
};

export const useThemeStore = create((set, get) => ({
  theme: readStoredTheme(), // "light" | "dark" | "system"
  resolvedTheme: "dark", // "light" | "dark" — corrected by initTheme() on boot

  // Runs once, on app mount — reconciles store state with whatever the
  // index.html inline script already applied to <html>, and starts
  // listening for OS-preference changes if the user hasn't picked explicitly.
  initTheme: () => {
    const theme = get().theme;
    const resolved = resolveTheme(theme);
    applyTheme(resolved);
    set({ resolvedTheme: resolved });

    if (theme === "system") {
      watchSystemPreference((nextResolved) => {
        applyTheme(nextResolved);
        set({ resolvedTheme: nextResolved });
      });
    }
  },

  setTheme: (theme) => {
    const resolved = resolveTheme(theme);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme }));
    applyTheme(resolved);
    set({ theme, resolvedTheme: resolved });

    unwatchSystemPreference?.();
    unwatchSystemPreference = null;
    if (theme === "system") {
      watchSystemPreference((nextResolved) => {
        applyTheme(nextResolved);
        set({ resolvedTheme: nextResolved });
      });
    }
  },

  // The toggle control only ever needs light<->dark, never "system" — once
  // a user touches it they've made an explicit choice.
  toggleTheme: () => {
    get().setTheme(get().resolvedTheme === "dark" ? "light" : "dark");
  },
}));
