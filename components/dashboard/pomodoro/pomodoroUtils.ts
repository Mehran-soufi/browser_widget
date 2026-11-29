
export type PomodoroMode = "focus" | "shortBreak" | "longBreak";

export type PomodoroStats = {
    completedSessions: number;
    totalFocusSeconds: number;
    lastUpdated: string;
};

export type PomodoroSettings = {
    focus: number;
    shortBreak: number;
    longBreak: number;
};

export const POMODORO_MODES = {
    focus: {
        label: "تمرکز",
    },
    shortBreak: {
        label: "استراحت کوتاه",
    },
    longBreak: {
        label: "استراحت بلند",
    },
} as const;

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
};

export const POMODORO_STORAGE_KEY = "vaghtnegar-pomodoro-stats";
export const POMODORO_SETTINGS_KEY = "vaghtnegar-pomodoro-settings";

export const DEFAULT_POMODORO_STATS: PomodoroStats = {
    completedSessions: 0,
    totalFocusSeconds: 0,
    lastUpdated: "",
};

export function readPomodoroSettings(): PomodoroSettings {
    try {
        const saved = localStorage.getItem(POMODORO_SETTINGS_KEY);

        if (!saved) return DEFAULT_POMODORO_SETTINGS;

        const parsed = JSON.parse(saved) as Partial<PomodoroSettings>;

        return {
            focus: isValidDuration(parsed.focus)
                ? parsed.focus
                : DEFAULT_POMODORO_SETTINGS.focus,
            shortBreak: isValidDuration(parsed.shortBreak)
                ? parsed.shortBreak
                : DEFAULT_POMODORO_SETTINGS.shortBreak,
            longBreak: isValidDuration(parsed.longBreak)
                ? parsed.longBreak
                : DEFAULT_POMODORO_SETTINGS.longBreak,
        };
    } catch {
        return DEFAULT_POMODORO_SETTINGS;
    }
}

function isValidDuration(value: unknown): value is number {
    return (
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 180
    );
}

export function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    const formatter = new Intl.NumberFormat("fa-IR", {
        minimumIntegerDigits: 2,
        useGrouping: false,
    });

    return `${formatter.format(minutes)}:${formatter.format(seconds)}`;
}