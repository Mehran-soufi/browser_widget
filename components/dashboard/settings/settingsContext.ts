
import { createContext } from "react";
import type {
    AccentColor,
    AppSettings,
    AppTheme,
    TemperatureUnit,
} from "./settingsService";

export type SettingsContextValue = {
    settings: AppSettings;
    setTheme: (theme: AppTheme) => void;
    setAccentColor: (color: AccentColor) => void;
    setTemperatureUnit: (unit: TemperatureUnit) => void;
};

export const SettingsContext =
    createContext<SettingsContextValue | null>(null);
