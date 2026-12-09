import { useEffect, useState } from "react";

import type { DashboardSection, WidgetData } from "../Dashboard";
import { readDashboardData, DASHBOARD_STORAGE_KEYS } from "../dashboardStorage";
import { useSettings } from "../settings/useSettings";
import {
  fetchWeather,
  readWeatherCity,
  WEATHER_CITY_CHANGED_EVENT,
  type WeatherCity,
  type WeatherData,
} from "../weather/weatherService";
import { formatTemperature, getWeatherCondition } from "../weather/weatherUtils";
import {
  fetchPrices,
  formatPrice,
  formatPriceChange,
  type MarketPrice,
  type PriceData,
} from "../prices/priceService";

type Props = {
  widget: WidgetData;
  onNavigate: (section: DashboardSection) => void;
};

type Task = { id: number; title: string; completed: boolean };
type Note = { id: number; title: string; content: string; updatedAt: number };
type Habit = { id: number; name: string; completedDates: string[] };

function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function PreviewFrame({
  widget,
  target,
  onNavigate,
  children,
}: {
  widget: WidgetData;
  target: DashboardSection;
  onNavigate: (section: DashboardSection) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-preview" dir="rtl">
      <header className="dashboard-preview__header">
        <span className="dashboard-preview__icon" aria-hidden="true">
          {widget.icon}
        </span>
        <strong>{widget.title}</strong>
        <button type="button" onClick={() => onNavigate(target)}>
          مشاهده
          <span aria-hidden="true">↗</span>
        </button>
      </header>
      {children}
    </div>
  );
}

function ClockPreview({ widget, onNavigate }: Props) {
  const { settings } = useSettings();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const calendar = settings.calendarType === "persian" ? "persian" : "gregory";
  const time = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: settings.timeFormat === "12",
  }).format(now);
  const secondAngle = now.getSeconds() * 6;
  const minuteAngle = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hourAngle = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5;
  const date = new Intl.DateTimeFormat(`fa-IR-u-ca-${calendar}`, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  return (
    <PreviewFrame widget={widget} target="calendar" onNavigate={onNavigate}>
      <div className="dashboard-preview__clock dashboard-preview__clock--analog">
        <div className="dashboard-preview__dial" role="img" aria-label={`ساعت ${time}`}>
          {Array.from({ length: 12 }, (_, index) => {
            const angle = index * 30;

            return (
              <span
                key={index}
                className="dashboard-preview__dial-number"
                style={{
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-34px) rotate(-${angle}deg)`,
                }}
              >
                {index === 0 ? "۱۲" : index.toLocaleString("fa-IR")}
              </span>
            );
          })}
          <span className="dashboard-preview__hand dashboard-preview__hand--hour" style={{ transform: `translateX(-50%) rotate(${hourAngle}deg)` }} />
          <span className="dashboard-preview__hand dashboard-preview__hand--minute" style={{ transform: `translateX(-50%) rotate(${minuteAngle}deg)` }} />
          <span className="dashboard-preview__hand dashboard-preview__hand--second" style={{ transform: `translateX(-50%) rotate(${secondAngle}deg)` }} />
          <span className="dashboard-preview__dial-center" />
        </div>
        <strong className="dashboard-preview__digital-time">{time}</strong>
        <span>{date}</span>
      </div>
    </PreviewFrame>
  );
}

function TasksPreview({ widget, onNavigate }: Props) {
  const tasks = readDashboardData<Task[]>(DASHBOARD_STORAGE_KEYS.tasks, []).filter(
    (task) => task && typeof task.title === "string" && typeof task.completed === "boolean",
  );
  const remaining = tasks.filter((task) => !task.completed);

  return (
    <PreviewFrame widget={widget} target="tasks" onNavigate={onNavigate}>
      <div className="dashboard-preview__metric">
        <strong>{remaining.length.toLocaleString("fa-IR")}</strong>
        <span>وظیفه باقی‌مانده از {tasks.length.toLocaleString("fa-IR")}</span>
      </div>
      <p className="dashboard-preview__detail">
        {remaining[0]?.title ?? (tasks.length ? "همه‌ی وظایف انجام شده‌اند" : "وظیفه‌ای ثبت نشده")}
      </p>
    </PreviewFrame>
  );
}

function NotesPreview({ widget, onNavigate }: Props) {
  const notes = readDashboardData<Note[]>(DASHBOARD_STORAGE_KEYS.notes, [])
    .filter((note) => note && typeof note.title === "string" && typeof note.updatedAt === "number")
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <PreviewFrame widget={widget} target="notes" onNavigate={onNavigate}>
      <div className="dashboard-preview__metric">
        <strong>{notes.length.toLocaleString("fa-IR")}</strong>
        <span>یادداشت ذخیره‌شده</span>
      </div>
      <p className="dashboard-preview__detail">
        {notes[0]?.title ?? "هنوز یادداشتی ثبت نشده"}
      </p>
    </PreviewFrame>
  );
}

function HabitsPreview({ widget, onNavigate }: Props) {
  const habits = readDashboardData<Habit[]>(DASHBOARD_STORAGE_KEYS.habits, [])
    .filter((habit) => habit && typeof habit.name === "string" && Array.isArray(habit.completedDates));
  const completed = habits.filter((habit) => habit.completedDates.includes(todayKey())).length;
  const progress = habits.length ? Math.round((completed / habits.length) * 100) : 0;

  return (
    <PreviewFrame widget={widget} target="habits" onNavigate={onNavigate}>
      <div className="dashboard-preview__metric">
        <strong>{completed.toLocaleString("fa-IR")} / {habits.length.toLocaleString("fa-IR")}</strong>
        <span>عادت انجام‌شده امروز</span>
      </div>
      <div className="dashboard-preview__progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${progress}%` }} />
      </div>
    </PreviewFrame>
  );
}

function CalendarPreview({ widget, onNavigate }: Props) {
  const { settings } = useSettings();
  const calendar = settings.calendarType === "persian" ? "persian" : "gregory";
  const date = new Intl.DateTimeFormat(`fa-IR-u-ca-${calendar}`, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <PreviewFrame widget={widget} target="calendar" onNavigate={onNavigate}>
      <div className="dashboard-preview__calendar">
        <strong>{new Intl.DateTimeFormat(`fa-IR-u-ca-${calendar}`, { day: "numeric" }).format(new Date())}</strong>
        <span>{date}</span>
      </div>
    </PreviewFrame>
  );
}

function WeatherPreview({ widget, onNavigate }: Props) {
  const { settings } = useSettings();
  const [city, setCity] = useState<WeatherCity>(readWeatherCity);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchWeather(city, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setWeather(result);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [city]);

  useEffect(() => {
    const handleCityChange = (event: Event) => {
      const selected = (event as CustomEvent<WeatherCity>).detail;
      if (selected && typeof selected.lat === "number" && typeof selected.lon === "number") {
        setCity(selected);
        setWeather(null);
      }
    };
    window.addEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChange);
    return () => window.removeEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChange);
  }, []);

  const condition = weather ? getWeatherCondition(weather.current.weather_code) : null;

  return (
    <PreviewFrame widget={widget} target="weather" onNavigate={onNavigate}>
      <div className="dashboard-preview__weather">
        {condition && <span aria-hidden="true">{condition.icon}</span>}
        <strong>{weather ? formatTemperature(weather.current.temperature_2m, settings.temperatureUnit) : "—"}</strong>
        <small>{weather ? condition?.title : "در حال دریافت"}</small>
      </div>
      <p className="dashboard-preview__detail">{city.name}، {city.country || city.province}</p>
    </PreviewFrame>
  );
}

const FEATURED_PRICES = [
  { symbol: "USD_IRR_FREE", label: "دلار آزاد" },
  { symbol: "GOLD_18K_740_IRR", label: "طلای ۱۸ عیار" },
  { symbol: "COIN_EMAMI_IRR", label: "سکه امامی" },
];

function PricesPreview({ widget, onNavigate }: Props) {
  const [data, setData] = useState<PriceData | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchPrices(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  return (
    <PreviewFrame widget={widget} target="prices" onNavigate={onNavigate}>
      <div className="dashboard-preview__prices">
        {FEATURED_PRICES.map((asset) => {
          const item = data?.prices.find((price: MarketPrice) => price.symbol === asset.symbol);
          return (
            <div className="dashboard-preview__price" key={asset.symbol}>
              <span>{asset.label}</span>
              <strong>{item ? formatPrice(item.price) : "—"}</strong>
              <small className={item?.changePercent && item.changePercent > 0 ? "is-up" : item?.changePercent && item.changePercent < 0 ? "is-down" : ""}>
                {formatPriceChange(item?.changePercent ?? null)}
              </small>
            </div>
          );
        })}
      </div>
    </PreviewFrame>
  );
}

export default function DashboardWidgetPreview(props: Props) {
  switch (props.widget.type) {
    case "clock":
      return <ClockPreview {...props} />;
    case "tasks":
      return <TasksPreview {...props} />;
    case "notes":
      return <NotesPreview {...props} />;
    case "habits":
      return <HabitsPreview {...props} />;
    case "calendar":
      return <CalendarPreview {...props} />;
    case "weather":
      return <WeatherPreview {...props} />;
    case "prices":
      return <PricesPreview {...props} />;
    default:
      return null;
  }
}
