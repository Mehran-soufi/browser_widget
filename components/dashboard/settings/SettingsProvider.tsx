import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  applySettings,
  DEFAULT_SETTINGS,
  readSettings,
  saveSettings,
  type AccentColor,
  type AppSettings,
  type AppTheme,
  type TemperatureUnit,
  type TimeFormat,
  type CalendarType,
  type WeekStart,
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

  const setTimeFormat = useCallback((timeFormat: TimeFormat) => {
    setSettings((current) => ({ ...current, timeFormat }));
  }, []);

  const setCalendarType = useCallback((calendarType: CalendarType) => {
    setSettings((current) => ({ ...current, calendarType }));
  }, []);

  const setWeekStartsOn = useCallback((weekStartsOn: WeekStart) => {
    setSettings((current) => ({ ...current, weekStartsOn }));
  }, []);

  const resetSettings = useCallback(() => {
    try {
      localStorage.removeItem("vaghtnegar-theme");
    } catch {
      // تنظیمات پیش‌فرض در حافظه همچنان اعمال می‌شوند.
    }
    setSettings(DEFAULT_SETTINGS);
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
      setTimeFormat,
      setCalendarType,
      setWeekStartsOn,
      resetSettings,
    }),
    [
      settings,
      setTheme,
      setAccentColor,
      setTemperatureUnit,
      setTimeFormat,
      setCalendarType,
      setWeekStartsOn,
      resetSettings,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
