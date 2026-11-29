
export type CalendarCategory =
    | "national"
    | "religious"
    | "international"
    | "cultural"
    | "observance"
    | "nowruz";

export type CalendarEvent = {
    id: string;
    date: string;
    title: {
        fa: string;
        en?: string;
    };
    isHoliday: boolean;
    categories: CalendarCategory[];
};

type CalendarResponse = {
    year: number;
    items: CalendarEvent[];
};

type CachedCalendar = {
    year: number;
    fetchedAt: number;
    items: CalendarEvent[];
};

const CALENDAR_BASE_URL =
    "https://raw.githubusercontent.com/MiladJoodi/FarsiUI/main/calendar/years";

const CACHE_PREFIX = "vaghtnegar-calendar-";
const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000;

function getCurrentJalaliYear(): number {
    const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
        year: "numeric",
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === "year")?.value;

    if (!year) {
        throw new Error("امکان تشخیص سال شمسی وجود ندارد.");
    }

    return Number(year);
}

function isValidEvent(value: unknown): value is CalendarEvent {
    if (!value || typeof value !== "object") return false;

    const event = value as CalendarEvent;

    return (
        typeof event.id === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(event.date) &&
        typeof event.title?.fa === "string" &&
        typeof event.isHoliday === "boolean" &&
        Array.isArray(event.categories)
    );
}

function readCache(year: number): CachedCalendar | null {
    try {
        const saved = localStorage.getItem(`${CACHE_PREFIX}${year}`);

        if (!saved) return null;

        const parsed = JSON.parse(saved) as CachedCalendar;

        if (
            parsed.year !== year ||
            !Array.isArray(parsed.items) ||
            !parsed.items.every(isValidEvent)
        ) {
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
}

function saveCache(year: number, items: CalendarEvent[]) {
    try {
        const cache: CachedCalendar = {
            year,
            fetchedAt: Date.now(),
            items,
        };

        localStorage.setItem(
            `${CACHE_PREFIX}${year}`,
            JSON.stringify(cache),
        );
    } catch {
        // در صورت پر بودن حافظه، تقویم همچنان از داده دریافتی استفاده می‌کند.
    }
}

async function fetchCalendarFile(
    year: number,
    file: "holidays" | "events",
): Promise<CalendarEvent[]> {
    const response = await fetch(
        `${CALENDAR_BASE_URL}/${year}/${file}.json`,
    );

    if (!response.ok) {
        throw new Error(`دریافت فایل ${file} ناموفق بود.`);
    }

    const result = (await response.json()) as CalendarResponse;

    if (
        result.year !== year ||
        !Array.isArray(result.items) ||
        !result.items.every(isValidEvent)
    ) {
        throw new Error(`ساختار فایل ${file} معتبر نیست.`);
    }

    return result.items;
}

export async function getCalendarEvents(
    year = getCurrentJalaliYear(),
): Promise<CalendarEvent[]> {
    const cached = readCache(year);

    const isCacheFresh =
        cached !== null &&
        Date.now() - cached.fetchedAt < CACHE_DURATION;

    if (isCacheFresh) {
        return cached.items;
    }

    try {
        const [holidays, events] = await Promise.all([
            fetchCalendarFile(year, "holidays"),
            fetchCalendarFile(year, "events"),
        ]);

        const allEvents = [...holidays, ...events].sort((a, b) =>
            a.date.localeCompare(b.date),
        );

        saveCache(year, allEvents);

        return allEvents;
    } catch (error) {
        if (cached) {
            return cached.items;
        }

        throw error;
    }
}

export function getEventsForDate(
    events: CalendarEvent[],
    date: string,
): CalendarEvent[] {
    return events.filter((event) => event.date === date);
}
