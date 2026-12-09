
import { createContext } from "react";
import type {
    AccentColor,
    AppSettings,
    AppTheme,
    TemperatureUnit,
    TimeFormat,
    CalendarType,
    WeekStart,
} from "./settingsService";

export type SettingsContextValue = {
    settings: AppSettings;
    setTheme: (theme: AppTheme) => void;
    setAccentColor: (color: AccentColor) => void;
    setTemperatureUnit: (unit: TemperatureUnit) => void;
    setTimeFormat: (format: TimeFormat) => void;
    setCalendarType: (type: CalendarType) => void;
    setWeekStartsOn: (day: WeekStart) => void;
    resetSettings: () => void;
};

export const SettingsContext =
    createContext<SettingsContextValue | null>(null);
