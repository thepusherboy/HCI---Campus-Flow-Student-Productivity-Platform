import { createContext, useContext, useEffect, useState } from "react";
import client from "../api/client";

const SettingsContext = createContext(null);
const THEME_KEY = "campusflow-theme";

export function SettingsProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Start with the saved theme, or "light" the first time
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" || saved === "light" ? saved : "light";
  });

  // Every time the theme changes: save it and put it on <html data-theme="...">
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // GET the profile once, when the app starts
  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await client.get("/profile");
        setProfile(response.data);
      } catch {
        setError("Could not load the profile. Is the mock API running?");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  // PATCH only the profile fields that changed
  async function updateProfile(data) {
    try {
      const response = await client.patch("/profile", data);
      setProfile(response.data);
      return response.data;
    } catch {
      throw new Error("Could not save the profile. Please try again.");
    }
  }

  function setTheme(name) {
    if (name === "dark" || name === "light") setThemeState(name);
  }

  const value = { profile, loading, error, theme, updateProfile, setTheme };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

// Any component inside the Provider can call useSettings()
export function useSettings() {
  return useContext(SettingsContext);
}
