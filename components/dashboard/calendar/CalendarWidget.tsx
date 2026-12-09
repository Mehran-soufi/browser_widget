import { useEffect, useMemo, useState } from "react";
import {
  changeJalaliMonth,
  formatJalaliDate,
  getJalaliMonthLength,
  getJalaliWeekday,
  getMonthName,
  getTodayJalali,
  getTodayGregorian,
  toPersianDigits,
  getGregorianMonthLength,
  getGregorianWeekday,
  getGregorianMonthName,
  getJalaliYearsForGregorianMonth,
  getGregorianDateFromJalaliKey,
} from "./calendarUtils";
import { getCalendarEvents, type CalendarEvent } from "./calendarData";
import { useSettings } from "../settings/useSettings";

const WEEK_DAYS_FROM_SUNDAY = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
  "شنبه",
];

const CATEGORY_LABELS: Record<string, string> = {
  national: "ملی",
  religious: "مذهبی",
  international: "بین‌المللی",
  cultural: "فرهنگی",
  observance: "مناسبت",
  nowruz: "نوروز",
};

export default function CalendarWidget() {
  const { settings } = useSettings();
  const isPersianCalendar = settings.calendarType === "persian";
  const today = isPersianCalendar ? getTodayJalali() : getTodayGregorian();
  const weekStartIndex = settings.weekStartsOn === "sunday" ? 0 : 6;
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    WEEK_DAYS_FROM_SUNDAY[(weekStartIndex + index) % 7],
  );

  const [monthView, setMonthView] = useState(() => ({
    calendarType: settings.calendarType,
    year: today.year,
    month: today.month,
  }));
  const visibleMonth =
    monthView.calendarType === settings.calendarType
      ? monthView
      : { year: today.year, month: today.month };

  const [selectedView, setSelectedView] = useState(() => ({
    calendarType: settings.calendarType,
    date: formatJalaliDate(today),
  }));
  const selectedDate =
    selectedView.calendarType === settings.calendarType
      ? selectedView.date
      : formatJalaliDate(today);

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loadedEventsKey, setLoadedEventsKey] = useState<string | null>(null);
  const [error, setError] = useState("");

  const eventsYears = isPersianCalendar
    ? [visibleMonth.year]
    : getJalaliYearsForGregorianMonth(visibleMonth.year, visibleMonth.month);
  const eventsKey = eventsYears.join(":");

  useEffect(() => {
    let active = true;

    Promise.all(
      eventsKey.split(":").map((year) => getCalendarEvents(Number(year))),
    )
      .then((yearEvents) => {
        if (active) {
          setEvents(yearEvents.flat());
          setLoadedEventsKey(eventsKey);
          setError("");
        }
      })
      .catch(() => {
        if (active) {
          setError("دریافت مناسبت‌ها با خطا مواجه شد.");
          setLoadedEventsKey(eventsKey);
        }
      })

    return () => {
      active = false;
    };
  }, [eventsKey]);

  const loading = loadedEventsKey !== eventsKey;

  const daysInMonth = isPersianCalendar
    ? getJalaliMonthLength(visibleMonth.year, visibleMonth.month)
    : getGregorianMonthLength(visibleMonth.year, visibleMonth.month);

  const firstWeekday = isPersianCalendar
    ? getJalaliWeekday(visibleMonth.year, visibleMonth.month, 1)
    : getGregorianWeekday(visibleMonth.year, visibleMonth.month, 1);

  const firstDayOffset = (firstWeekday - weekStartIndex + 7) % 7;

  const days = useMemo(
    () => Array.from({ length: daysInMonth }, (_, index) => index + 1),
    [daysInMonth],
  );

  const eventDateForCalendar = (event: CalendarEvent) =>
    isPersianCalendar
      ? event.date
      : getGregorianDateFromJalaliKey(event.date);
  const selectedEvents = events.filter(
    (event) => eventDateForCalendar(event) === selectedDate,
  );

  const goToMonth = (offset: number) => {
    const next = isPersianCalendar
      ? changeJalaliMonth(visibleMonth.year, visibleMonth.month, offset)
      : (() => {
          const date = new Date(visibleMonth.year, visibleMonth.month - 1 + offset, 1);
          return { year: date.getFullYear(), month: date.getMonth() + 1 };
        })();

    setMonthView({ calendarType: settings.calendarType, ...next });
    setSelectedView({
      calendarType: settings.calendarType,
      date: `${next.year}-${String(next.month).padStart(2, "0")}-01`,
    });
  };

  const isToday = (day: number) =>
    today.year === visibleMonth.year &&
    today.month === visibleMonth.month &&
    today.day === day;

  const getDayEvents = (day: number) =>
    events.filter(
      (event) =>
        eventDateForCalendar(event) ===
        `${visibleMonth.year}-${String(visibleMonth.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    );

  const monthName = isPersianCalendar
    ? getMonthName(visibleMonth.month)
    : getGregorianMonthName(visibleMonth.year, visibleMonth.month);

  return (
    <section className="calendar-widget">
      <div className="calendar-widget__header">
        <div>
          <h3 className="calendar-widget__title">تقویم</h3>
          <span className="calendar-widget__subtitle">
            تقویم {isPersianCalendar ? "شمسی" : "میلادی"} و مناسبت‌ها
          </span>
        </div>

        <div className="calendar-widget__navigation">
          <button
            type="button"
            onClick={() => goToMonth(1)}
            aria-label="ماه بعد"
          >
            ‹
          </button>

          <span>
            {monthName}{" "}
            {toPersianDigits(visibleMonth.year)}
          </span>

          <button
            type="button"
            onClick={() => goToMonth(-1)}
            aria-label="ماه قبل"
          >
            ›
          </button>
        </div>
      </div>

      <div className="calendar-widget__weekdays">
        {weekDays.map((day) => (
          <span key={day}>{day.slice(0, 1)}</span>
        ))}
      </div>

      <div className="calendar-widget__days">
        {Array.from({ length: firstDayOffset }, (_, index) => (
          <span className="calendar-widget__empty" key={`empty-${index}`} />
        ))}

        {days.map((day) => {
          const date = `${visibleMonth.year}-${String(visibleMonth.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

          const dayEvents = getDayEvents(day);
          const holiday = dayEvents.some((event) => event.isHoliday);
          const selected = selectedDate === date;

          return (
            <button
              type="button"
              key={day}
              className={[
                "calendar-widget__day",
                isToday(day) ? "is-today" : "",
                selected ? "is-selected" : "",
                holiday ? "is-holiday" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() =>
                setSelectedView({ calendarType: settings.calendarType, date })
              }
              title={dayEvents.map((event) => event.title.fa).join("، ")}
            >
              <span>{toPersianDigits(day)}</span>
              {dayEvents.length > 0 && (
                <i className="calendar-widget__day-indicator" />
              )}
            </button>
          );
        })}
      </div>

      <div className="calendar-widget__events">
        <div className="calendar-widget__events-header">
          <strong>مناسبت‌های این روز</strong>
          <span>{toPersianDigits(Number(selectedDate.split("-")[2]))}</span>
        </div>

        {loading ? (
          <p className="calendar-widget__message">در حال دریافت مناسبت‌ها...</p>
        ) : error ? (
          <p className="calendar-widget__message is-error">{error}</p>
        ) : selectedEvents.length === 0 ? (
          <p className="calendar-widget__message">
            برای این روز مناسبتی ثبت نشده است.
          </p>
        ) : (
          <div className="calendar-widget__event-list">
            {selectedEvents.map((event) => (
              <div className="calendar-widget__event" key={event.id}>
                <span
                  className={[
                    "calendar-widget__event-dot",
                    event.isHoliday ? "is-holiday" : "",
                  ].join(" ")}
                />

                <div className="calendar-widget__event-content">
                  <span>{event.title.fa}</span>
                  <small>
                    {event.categories
                      .map((category) => CATEGORY_LABELS[category] ?? category)
                      .join("، ")}
                  </small>
                </div>

                {event.isHoliday && (
                  <span className="calendar-widget__holiday-label">تعطیل</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
