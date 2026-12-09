
export type AppTheme = "dark" | "light" | "system";

export type AccentColor =
    | "teal"
    | "blue"
    | "purple"
    | "green"
    | "orange"
    | "rose";

export type TemperatureUnit = "celsius" | "fahrenheit";
export type TimeFormat = "12" | "24";
export type CalendarType = "persian" | "gregorian";
export type WeekStart = "saturday" | "sunday";

export type AppSettings = {
    theme: AppTheme;
    accentColor: AccentColor;
    temperatureUnit: TemperatureUnit;
    timeFormat: TimeFormat;
    calendarType: CalendarType;
    weekStartsOn: WeekStart;
};

export const SETTINGS_STORAGE_KEY = "vaghtnegar-settings";

export const DEFAULT_SETTINGS: AppSettings = {
    theme: "dark",
    accentColor: "teal",
    temperatureUnit: "celsius",
    timeFormat: "24",
    calendarType: "persian",
    weekStartsOn: "saturday",
};

export const ACCENT_COLORS: {
    id: AccentColor;
    label: string;
    color: string;
    hover: string;
    active: string;
    soft: string;
    contrast: string;
}[] = [
        {
            id: "teal",
            label: "سبزآبی",
            color: "#20c7b5",
            hover: "#18ad9e",
            active: "#13998d",
            soft: "rgba(32, 199, 181, 0.12)",
            contrast: "#071c1b",
        },
        {
            id: "blue",
            label: "آبی",
            color: "#4b8df8",
            hover: "#3678e5",
            active: "#2867d1",
            soft: "rgba(75, 141, 248, 0.12)",
            contrast: "#ffffff",
        },
        {
            id: "purple",
            label: "بنفش",
            color: "#a78bfa",
            hover: "#9273eb",
            active: "#805fd8",
            soft: "rgba(167, 139, 250, 0.12)",
            contrast: "#17102b",
        },
        {
            id: "green",
            label: "سبز",
            color: "#38b779",
            hover: "#269e65",
            active: "#1d8754",
            soft: "rgba(56, 183, 121, 0.12)",
            contrast: "#071b12",
        },
        {
            id: "orange",
            label: "نارنجی",
            color: "#f39b45",
            hover: "#df8430",
            active: "#c96e20",
            soft: "rgba(243, 155, 69, 0.12)",
            contrast: "#271506",
        },
        {
            id: "rose",
            label: "صورتی",
            color: "#ec7297",
            hover: "#d95d83",
            active: "#c84a70",
            soft: "rgba(236, 114, 151, 0.12)",
            contrast: "#2b101b",
        },
    ];

function isAppTheme(value: unknown): value is AppTheme {
    return value === "dark" || value === "light" || value === "system";
}

function isAccentColor(value: unknown): value is AccentColor {
    return ACCENT_COLORS.some((color) => color.id === value);
}

function isTemperatureUnit(value: unknown): value is TemperatureUnit {
    return value === "celsius" || value === "fahrenheit";
}

function isTimeFormat(value: unknown): value is TimeFormat {
    return value === "12" || value === "24";
}

function isCalendarType(value: unknown): value is CalendarType {
    return value === "persian" || value === "gregorian";
}

function isWeekStart(value: unknown): value is WeekStart {
    return value === "saturday" || value === "sunday";
}

export function readSettings(): AppSettings {
    try {
        const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);

        if (saved) {
            const parsed: unknown = JSON.parse(saved);

            if (typeof parsed === "object" && parsed !== null) {
                const value = parsed as Record<string, unknown>;

                return {
                    theme: isAppTheme(value.theme)
                        ? value.theme
                        : DEFAULT_SETTINGS.theme,

                    accentColor: isAccentColor(value.accentColor)
                        ? value.accentColor
                        : DEFAULT_SETTINGS.accentColor,

                    temperatureUnit: isTemperatureUnit(value.temperatureUnit)
                        ? value.temperatureUnit
                        : DEFAULT_SETTINGS.temperatureUnit,

                    timeFormat: isTimeFormat(value.timeFormat)
                        ? value.timeFormat
                        : DEFAULT_SETTINGS.timeFormat,

                    calendarType: isCalendarType(value.calendarType)
                        ? value.calendarType
                        : DEFAULT_SETTINGS.calendarType,

                    weekStartsOn: isWeekStart(value.weekStartsOn)
                        ? value.weekStartsOn
                        : DEFAULT_SETTINGS.weekStartsOn,
                };
            }
        }

        // حفظ سازگاری با نسخه قبلی تنظیمات تم
        const legacyTheme = localStorage.getItem("vaghtnegar-theme");

        return {
            ...DEFAULT_SETTINGS,
            theme:
                legacyTheme === "light" || legacyTheme === "dark"
                    ? legacyTheme
                    : DEFAULT_SETTINGS.theme,
        };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function saveSettings(settings: AppSettings): void {
    try {
        localStorage.setItem(
            SETTINGS_STORAGE_KEY,
            JSON.stringify(settings),
        );
    } catch {
        // تغییرات در حافظه همچنان اعمال می‌شوند.
    }
}

export function applySettings(settings: AppSettings): void {
    const root = document.documentElement;

    const resolvedTheme =
        settings.theme === "system"
            ? window.matchMedia("(prefers-color-scheme: light)").matches
                ? "light"
                : "dark"
            : settings.theme;

    root.dataset.theme = resolvedTheme;

    const accent = ACCENT_COLORS.find(
        (color) => color.id === settings.accentColor,
    );

    if (!accent) return;

    root.style.setProperty("--color-accent", accent.color);
    root.style.setProperty("--color-accent-hover", accent.hover);
    root.style.setProperty("--color-accent-active", accent.active);
    root.style.setProperty("--color-accent-soft", accent.soft);
    root.style.setProperty("--color-accent-contrast", accent.contrast);
}
