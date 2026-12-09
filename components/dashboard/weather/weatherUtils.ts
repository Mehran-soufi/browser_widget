import type { TemperatureUnit } from "../settings/settingsService";

export function getWeatherCondition(code: number) {
    if (code === 0) return { title: "آسمان صاف", icon: "☀️" };
    if ([1, 2].includes(code)) return { title: "کمی ابری", icon: "🌤️" };
    if (code === 3) return { title: "ابری", icon: "☁️" };
    if ([45, 48].includes(code)) return { title: "مه‌آلود", icon: "🌫️" };

    if ([51, 53, 55, 56, 57].includes(code)) {
        return { title: "نم‌نم باران", icon: "🌦️" };
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return { title: "بارانی", icon: "🌧️" };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return { title: "برفی", icon: "❄️" };
    }

    if ([95, 96, 99].includes(code)) {
        return { title: "طوفانی", icon: "⛈️" };
    }

    return { title: "وضعیت نامشخص", icon: "🌡️" };
}

export function convertTemperature(
    value: number,
    unit: TemperatureUnit,
): number {
    return unit === "fahrenheit"
        ? (value * 9) / 5 + 32
        : value;
}

export function formatTemperature(
    value: number,
    unit: TemperatureUnit = "celsius",
): string {
    const converted = convertTemperature(value, unit);
    const symbol = unit === "fahrenheit" ? "F" : "C";

    return `${Math.round(converted).toLocaleString("fa-IR")}°${symbol}`;
}

export function formatWeatherHour(value: string) {
    return value.slice(11, 16);
}

export function formatWeatherDay(value: string) {
    const date = new Date(`${value}T12:00:00`);

    return new Intl.DateTimeFormat("fa-IR", {
        weekday: "long",
        day: "numeric",
        month: "long",
    }).format(date);
}
