"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Theme = "dark" | "light" | "system";
type Model = "gpt-4" | "claude-3" | "llama-3";
type Language = "English" | "Spanish" | "French" | "German";

interface Preferences {
  theme: Theme;
  model: Model;
  language: Language;
  emailAlerts: boolean;
  pushNotifications: boolean;
}

interface PreferencesContextType {
  preferences: Preferences;
  updatePreferences: (partial: Partial<Preferences>) => void;
  applyTheme: (theme: Theme) => void;
}

const DEFAULT_PREFS: Preferences = {
  theme: "dark",
  model: "gpt-4",
  language: "English",
  emailAlerts: true,
  pushNotifications: false,
};

const PreferencesContext = createContext<PreferencesContextType>({
  preferences: DEFAULT_PREFS,
  updatePreferences: () => {},
  applyTheme: () => {},
});

export const usePreferences = () => useContext(PreferencesContext);

function applyThemeToDOM(theme: Theme) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && prefersDark);

  if (isDark) {
    root.classList.remove("light-mode");
    root.classList.add("dark-mode");
    root.style.colorScheme = "dark";
  } else {
    root.classList.remove("dark-mode");
    root.classList.add("light-mode");
    root.style.colorScheme = "light";
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFS);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("brewmind_prefs");
      if (saved) {
        const parsed = JSON.parse(saved) as Preferences;
        setPreferences(parsed);
        applyThemeToDOM(parsed.theme);
      }
    } catch {}
  }, []);

  const updatePreferences = (partial: Partial<Preferences>) => {
    setPreferences(prev => {
      const updated = { ...prev, ...partial };
      localStorage.setItem("brewmind_prefs", JSON.stringify(updated));
      if (partial.theme) applyThemeToDOM(partial.theme);
      return updated;
    });
  };

  const applyTheme = (theme: Theme) => {
    applyThemeToDOM(theme);
    updatePreferences({ theme });
  };

  return (
    <PreferencesContext.Provider value={{ preferences, updatePreferences, applyTheme }}>
      {children}
    </PreferencesContext.Provider>
  );
}
