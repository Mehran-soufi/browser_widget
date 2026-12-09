
export type JalaliDate = {
    year: number;
    month: number;
    day: number;
};

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

const jalaliFormatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian-nu-latn",
    {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        timeZone: "UTC",
    },
);

function getJalaliParts(date: Date): JalaliDate {
    const parts = jalaliFormatter.formatToParts(date);

    return {
        year: Number(parts.find((part) => part.type === "year")?.value),
        month: Number(parts.find((part) => part.type === "month")?.value),
        day: Number(parts.find((part) => part.type === "day")?.value),
    };
}

function getGregorianDate(
    year: number,
    month: number,
    day: number,
): Date {
    const start = Date.UTC(year + 621, 0, 1);

    for (let offset = 0; offset < 450; offset++) {
        const candidate = new Date(start + offset * 86400000);
        const jalali = getJalaliParts(candidate);

        if (
            jalali.year === year &&
            jalali.month === month &&
            jalali.day === day
        ) {
            return candidate;
        }
    }

    throw new Error(`تاریخ شمسی نامعتبر است: ${year}/${month}/${day}`);
}

export function getGregorianDateFromJalaliKey(value: string): string {
    const [year, month, day] = value.split("-").map(Number);
    const date = getGregorianDate(year, month, day);

    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function getTodayGregorian(): JalaliDate {
    const today = new Date();

    return {
        year: today.getFullYear(),
        month: today.getMonth() + 1,
        day: today.getDate(),
    };
}

export function getGregorianMonthLength(year: number, month: number): number {
    return new Date(year, month, 0).getDate();
}

export function getGregorianWeekday(year: number, month: number, day: number): number {
    return new Date(year, month - 1, day).getDay();
}

export function getJalaliYearsForGregorianMonth(year: number, month: number): number[] {
    const firstDayYear = getJalaliParts(new Date(year, month - 1, 1)).year;
    const lastDay = getGregorianMonthLength(year, month);
    const lastDayYear = getJalaliParts(new Date(year, month - 1, lastDay)).year;

    return firstDayYear === lastDayYear
        ? [firstDayYear]
        : [firstDayYear, lastDayYear];
}

export function getGregorianMonthName(year: number, month: number): string {
    return new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
        month: "long",
    }).format(new Date(year, month - 1, 15));
}

export function toPersianDigits(value: number | string): string {
    return String(value).replace(/\d/g, (digit) => {
        return PERSIAN_DIGITS[Number(digit)] ?? digit;
    });
}
export function getTodayJalali(): JalaliDate {
    const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
    }).formatToParts(new Date());

    return {
        year: Number(parts.find((part) => part.type === "year")?.value),
        month: Number(parts.find((part) => part.type === "month")?.value),
        day: Number(parts.find((part) => part.type === "day")?.value),
    };
}

export function getJalaliMonthLength(
    year: number,
    month: number,
): number {
    const firstDay = getGregorianDate(year, month, 1);

    for (let offset = 1; offset <= 31; offset++) {
        const candidate = new Date(
            firstDay.getTime() + offset * 86400000,
        );

        const jalali = getJalaliParts(candidate);

        if (jalali.year !== year || jalali.month !== month) {
            return offset;
        }
    }

    throw new Error(`طول ماه نامعتبر است: ${year}/${month}`);
}

export function getJalaliWeekday(
    year: number,
    month: number,
    day: number,
): number {
    return getGregorianDate(year, month, day).getUTCDay();
}

export function formatJalaliDate(date: JalaliDate): string {
    return `${date.year}-${String(date.month).padStart(2, "0")}-${String(
        date.day,
    ).padStart(2, "0")}`;
}

export function getMonthName(month: number): string {
    const months = [
        "فروردین",
        "اردیبهشت",
        "خرداد",
        "تیر",
        "مرداد",
        "شهریور",
        "مهر",
        "آبان",
        "آذر",
        "دی",
        "بهمن",
        "اسفند",
    ];

    return months[month - 1] ?? "";
}

export function changeJalaliMonth(
    year: number,
    month: number,
    offset: number,
): { year: number; month: number } {
    const date = new Date(year, month - 1 + offset, 1);

    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
    };
}
