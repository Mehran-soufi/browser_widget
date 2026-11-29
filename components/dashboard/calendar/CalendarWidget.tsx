import { useEffect, useMemo, useState } from "react";
import {
  changeJalaliMonth,
  formatJalaliDate,
  getJalaliMonthLength,
  getJalaliWeekday,
  getMonthName,
  getTodayJalali,
  toPersianDigits,
} from "./calendarUtils";
import { getCalendarEvents, type CalendarEvent } from "./calendarData";

const WEEK_DAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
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
  const today = getTodayJalali();

  const [visibleMonth, setVisibleMonth] = useState({
    year: today.year,
    month: today.month,
  });

  const [selectedDate, setSelectedDate] = useState(formatJalaliDate(today));

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getCalendarEvents(visibleMonth.year)
      .then((result) => {
        if (active) {
          setEvents(result);
          setError("");
        }
      })
      .catch(() => {
        if (active) {
          setError("دریافت مناسبت‌ها با خطا مواجه شد.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [visibleMonth.year]);

  const daysInMonth = getJalaliMonthLength(
    visibleMonth.year,
    visibleMonth.month,
  );

  const firstWeekday = getJalaliWeekday(
    visibleMonth.year,
    visibleMonth.month,
    1,
  );

  // در تقویم فارسی، شنبه ابتدای هفته است.
  const firstDayOffset = (firstWeekday + 1) % 7;

  const days = useMemo(
    () => Array.from({ length: daysInMonth }, (_, index) => index + 1),
    [daysInMonth],
  );

  const selectedEvents = events.filter((event) => event.date === selectedDate);

  const goToMonth = (offset: number) => {
    const next = changeJalaliMonth(
      visibleMonth.year,
      visibleMonth.month,
      offset,
    );

    setVisibleMonth(next);
    setSelectedDate(`${next.year}-${String(next.month).padStart(2, "0")}-01`);
  };

  const isToday = (day: number) =>
    today.year === visibleMonth.year &&
    today.month === visibleMonth.month &&
    today.day === day;

  const getDayEvents = (day: number) =>
    events.filter(
      (event) =>
        event.date ===
        `${visibleMonth.year}-${String(visibleMonth.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    );

  return (
    <section className="calendar-widget">
      <div className="calendar-widget__header">
        <div>
          <h3 className="calendar-widget__title">تقویم</h3>
          <span className="calendar-widget__subtitle">
            تقویم شمسی و مناسبت‌ها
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
            {getMonthName(visibleMonth.month)}{" "}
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
        {WEEK_DAYS.map((day) => (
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
              onClick={() => setSelectedDate(date)}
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
