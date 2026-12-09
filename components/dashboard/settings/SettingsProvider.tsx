import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  applySettings,
  readSettings,
  saveSettings,
  type AccentColor,
  type AppSettings,
  type AppTheme,
  type TemperatureUnit,
} from "./settingsService";

import { SettingsContext } from "./settingsContext";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(readSettings);

  const setTheme = useCallback((theme: AppTheme) => {
    setSettings((current) => ({ ...current, theme }));
  }, []);

  const setAccentColor = useCallback((accentColor: AccentColor) => {
    setSettings((current) => ({ ...current, accentColor }));
  }, []);

  const setTemperatureUnit = useCallback((temperatureUnit: TemperatureUnit) => {
    setSettings((current) => ({ ...current, temperatureUnit }));
  }, []);

  useEffect(() => {
    saveSettings(settings);
    applySettings(settings);
  }, [settings]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");

    const handleChange = () => {
      if (settings.theme === "system") {
        applySettings(settings);
      }
    };

    media.addEventListener("change", handleChange);

    return () => media.removeEventListener("change", handleChange);
  }, [settings]);

  const value = useMemo(
    () => ({
      settings,
      setTheme,
      setAccentColor,
      setTemperatureUnit,
    }),
    [settings, setTheme, setAccentColor, setTemperatureUnit],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
