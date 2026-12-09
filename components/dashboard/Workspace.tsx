import { useEffect, useState } from "react";

import type { WidgetData, WidgetType, DashboardSection } from "./Dashboard";

import {
  DASHBOARD_STORAGE_KEYS,
  readDashboardData,
  subscribeToDashboardData,
} from "./dashboardStorage";

import TasksWidget from "./widgets/TasksWidget";
import NotesWidget from "./widgets/NotesWidget";
import HabitsWidget from "./widgets/HabitsWidget";

import Shortcuts from "./Shortcuts";
import CalendarWidget from "./calendar/CalendarWidget";
import PomodoroWidget from "./pomodoro/PomodoroWidget";
import DashboardWidgetPreview from "./widgets/DashboardWidgetPreview";

import WeatherPage from "./weather/WeatherPage";
import PricesPage from "./prices/PricesPage";

import SettingsPage from "../settings/SettingsPage";

type WorkspaceProps = {
  widgets: WidgetData[];
  onAddWidget: (type: WidgetType) => void;
  onRemoveWidget: (id: number) => void;
  activeSection: DashboardSection;
  onToggleWidget: (id: number) => void;
  onMoveWidget: (id: number, direction: -1 | 1) => void;
  onNavigate: (section: DashboardSection) => void;
};

type Task = {
  id: number;
  title: string;
  completed: boolean;
};

type Habit = {
  id: number;
  name: string;
  completedDates: string[];
};

type Note = {
  id: number;
  title: string;
  content: string;
  updatedAt: number;
};

type DashboardStats = {
  tasks: number;
  completedTasks: number;
  habits: number;
  completedHabits: number;
  notes: number;
};

const widgetOptions: {
  type: WidgetType;
  title: string;
  description: string;
  icon: string;
}[] = [
  {
    type: "clock",
    title: "ساعت و تاریخ",
    description: "نمایش ساعت و تاریخ امروز",
    icon: "◷",
  },
  {
    type: "tasks",
    title: "فهرست وظایف",
    description: "مدیریت و پیگیری وظایف روزانه",
    icon: "☷",
  },
  {
    type: "notes",
    title: "یادداشت سریع",
    description: "ثبت یادداشت‌های شخصی",
    icon: "▤",
  },
  {
    type: "habits",
    title: "پیگیری عادت‌ها",
    description: "ثبت و بررسی عادت‌های روزانه",
    icon: "◉",
  },
  {
    type: "calendar",
    title: "تقویم شمسی",
    description: "نمایش تقویم و مناسبت‌ها",
    icon: "▦",
  },
  {
    type: "pomodoro",
    title: "تایمر تمرکز",
    description: "مدیریت زمان تمرکز و استراحت",
    icon: "◷",
  },
  {
    type: "weather",
    title: "آب‌وهوا",
    description: "نمایش وضعیت فعلی و پیش‌بینی هوا",
    icon: "☀",
  },
  {
    type: "prices",
    title: "قیمت ارز و طلا",
    description: "نمایش قیمت روز ارز، طلا و سکه",
    icon: "◈",
  },
];

const sectionTitles: Record<Exclude<DashboardSection, "dashboard">, string> = {
  tasks: "مدیریت وظایف",
  calendar: "تقویم شمسی",
  notes: "یادداشت‌ها",
  habits: "مدیریت عادت‌ها",
  weather: "هواشناسی",
  prices: "قیمت ارز و طلا",
  settings: "تنظیمات",
};

const sectionDescriptions: Record<
  Exclude<DashboardSection, "dashboard">,
  string
> = {
  tasks: "برنامه‌ریزی و پیگیری کارهای روزانه",
  calendar: "مشاهده تاریخ‌ها و مناسبت‌های تقویم شمسی",
  notes: "ثبت، ویرایش و مدیریت یادداشت‌های شخصی",
  habits: "ساخت عادت‌های مفید و پیگیری پیشرفت روزانه",
  weather: "بررسی وضعیت آب‌وهوا و پیش‌بینی شرایط جوی",
  prices: "بررسی قیمت روز ارز، طلا و سکه در بازار آزاد",
  settings: "مدیریت تنظیمات و شخصی‌سازی وقت‌نگار",
};

const sectionIcons: Record<Exclude<DashboardSection, "dashboard">, string> = {
  tasks: "☷",
  calendar: "▦",
  notes: "▤",
  habits: "◷",
  weather: "☀",
  prices: "◈",
  settings: "⚙",
};

function getTodayKey() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDashboardStats(): DashboardStats {
  const rawTasks = readDashboardData<unknown>(DASHBOARD_STORAGE_KEYS.tasks, []);

  const rawHabits = readDashboardData<unknown>(
    DASHBOARD_STORAGE_KEYS.habits,
    [],
  );

  const rawNotes = readDashboardData<unknown>(DASHBOARD_STORAGE_KEYS.notes, []);

  const tasks: Task[] = Array.isArray(rawTasks)
    ? rawTasks.filter(
        (item): item is Task =>
          typeof item.id === "number" &&
          typeof item.title === "string" &&
          typeof item.completed === "boolean",
      )
    : [];

  const habits: Habit[] = Array.isArray(rawHabits)
    ? rawHabits.filter(
        (item): item is Habit =>
          typeof item.id === "number" &&
          typeof item.name === "string" &&
          Array.isArray(item.completedDates) &&
          item.completedDates.every(
            (date: unknown) => typeof date === "string",
          ),
      )
    : [];

  const notes: Note[] = Array.isArray(rawNotes)
    ? rawNotes.filter(
        (item): item is Note =>
          typeof item.id === "number" &&
          typeof item.title === "string" &&
          typeof item.content === "string" &&
          typeof item.updatedAt === "number",
      )
    : [];

  const today = getTodayKey();

  return {
    tasks: tasks.length,
    completedTasks: tasks.filter((task) => task.completed).length,
    habits: habits.length,
    completedHabits: habits.filter((habit) =>
      habit.completedDates.includes(today),
    ).length,
    notes: notes.length,
  };
}

export default function Workspace({
  widgets,
  onAddWidget,
  onRemoveWidget,
  onToggleWidget,
  onMoveWidget,
  onNavigate,
  activeSection,
}: WorkspaceProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats>(getDashboardStats);

  // فقط ویجت‌های فعال در داشبورد نمایش داده می‌شوند.
  const visibleWidgets = widgets.filter((widget) => widget.visible !== false);

  useEffect(() => {
    const updateStats = () => {
      setStats(getDashboardStats());
    };

    const unsubscribe = subscribeToDashboardData(updateStats);

    return unsubscribe;
  }, []);

  const handleAddWidget = (type: WidgetType) => {
    onAddWidget(type);
    setIsPickerOpen(false);
  };

  // Settings
  if (activeSection === "settings") {
    return (
      <SettingsPage
        widgets={widgets}
        onToggleWidget={onToggleWidget}
        onMoveWidget={onMoveWidget}
      />
    );
  }

  // Weather page
  if (activeSection === "weather") {
    return (
      <main className="workspace workspace--weather" dir="rtl">
        <section className="workspace__welcome">
          <div>
            <span className="workspace__eyebrow">فضای کاری من</span>
            <h2>هواشناسی</h2>
            <p>بررسی وضعیت آب‌وهوا و پیش‌بینی شرایط جوی</p>
          </div>

          <div className="workspace__welcome-icon">☀</div>
        </section>

        <WeatherPage />
      </main>
    );
  }

  // Prices page
  if (activeSection === "prices") {
    return (
      <main className="workspace workspace--prices" dir="rtl">
        <section className="workspace__welcome">
          <div>
            <span className="workspace__eyebrow">فضای کاری من</span>
            <h2>قیمت ارز و طلا</h2>
            <p>بررسی آخرین قیمت‌های بازار آزاد</p>
          </div>

          <div className="workspace__welcome-icon">◈</div>
        </section>

        <PricesPage />
      </main>
    );
  }

  // Other dashboard sections
  if (activeSection !== "dashboard") {
    return (
      <main className="workspace workspace--section" dir="rtl">
        <section className="workspace__welcome">
          <div>
            <span className="workspace__eyebrow">فضای کاری من</span>
            <h2>{sectionTitles[activeSection]}</h2>
            <p>{sectionDescriptions[activeSection]}</p>
          </div>

          <div className="workspace__welcome-icon">
            {sectionIcons[activeSection]}
          </div>
        </section>

        <section className="workspace__widgets workspace__widgets--page">
          <div className="workspace__widget-grid workspace__widget-grid--page">
            <article
              className={`workspace__widget workspace__widget--page workspace__widget--${activeSection}`}
            >
              {activeSection === "tasks" ? (
                <TasksWidget />
              ) : activeSection === "calendar" ? (
                <CalendarWidget />
              ) : activeSection === "notes" ? (
                <NotesWidget />
              ) : activeSection === "habits" ? (
                <HabitsWidget />
              ) : null}
            </article>
          </div>
        </section>
      </main>
    );
  }

  const summaryItems = [
    {
      id: "tasks",
      title: "وظایف امروز",
      value: stats.tasks.toLocaleString("fa-IR"),
      description: `${stats.completedTasks.toLocaleString("fa-IR")} انجام‌شده از ${stats.tasks.toLocaleString("fa-IR")} وظیفه`,
      icon: "☷",
    },
    {
      id: "habits",
      title: "عادت‌ها",
      value: stats.habits.toLocaleString("fa-IR"),
      description: `${stats.completedHabits.toLocaleString("fa-IR")} انجام‌شده امروز از ${stats.habits.toLocaleString("fa-IR")} عادت`,
      icon: "◷",
    },
    {
      id: "notes",
      title: "یادداشت‌ها",
      value: stats.notes.toLocaleString("fa-IR"),
      description: "یادداشت ذخیره‌شده",
      icon: "▤",
    },
  ];

  // Main dashboard
  return (
    <main className="workspace" dir="rtl">
      <Shortcuts />

      <section className="workspace__welcome">
        <div>
          <span className="workspace__eyebrow">فضای شخصی تو</span>
          <h2>امروز را با تمرکز شروع کن.</h2>
          <p>زمانت را مدیریت کن، به اهدافت نزدیک شو و پیشرفتت را دنبال کن.</p>
        </div>

        <div className="workspace__welcome-icon">✦</div>
      </section>

      <section className="workspace__summary">
        {summaryItems.map((item) => (
          <article className="workspace__card" key={item.id}>
            <div className="workspace__card-top">
              <span className="workspace__card-title">{item.title}</span>
              <span className="workspace__card-icon">{item.icon}</span>
            </div>

            <strong className="workspace__card-value">{item.value}</strong>

            <span className="workspace__card-description">
              {item.description}
            </span>
          </article>
        ))}
      </section>

      <section className="workspace__widgets">
        <div className="workspace__widgets-header">
          <h3>فضای کاری من</h3>

          <button
            className="workspace__add-button"
            type="button"
            onClick={() => setIsPickerOpen(true)}
          >
            <span>＋</span>
            افزودن ویجت
          </button>
        </div>

        {visibleWidgets.length === 0 ? (
          <div className="workspace__empty">
            <div className="workspace__empty-icon">
              {widgets.length === 0 ? "＋" : "◉"}
            </div>

            <h3>
              {widgets.length === 0
                ? "فضای کاری خودت را بساز"
                : "همه ویجت‌ها مخفی هستند"}
            </h3>

            <p>
              {widgets.length === 0
                ? "با افزودن ویجت، فضای کاری خودت را شخصی‌سازی کن."
                : "از بخش تنظیمات داشبورد می‌توانی ویجت‌ها را دوباره فعال کنی."}
            </p>
          </div>
        ) : (
          <div className="workspace__widget-grid">
            {visibleWidgets.map((widget) => (
              <article
                className={`workspace__widget workspace__widget--compact workspace__widget--${widget.type}`}
                key={widget.id}
              >
                <div className="workspace__widget-top">
                  <span className="workspace__widget-icon">{widget.icon}</span>

                  <button
                    className="workspace__widget-remove"
                    type="button"
                    onClick={() => onRemoveWidget(widget.id)}
                    aria-label={`حذف ${widget.title}`}
                    title="حذف ویجت"
                  >
                    ×
                  </button>
                </div>

                {widget.type === "pomodoro" ? (
                  <PomodoroWidget compact />
                ) : (
                  <DashboardWidgetPreview
                    widget={widget}
                    onNavigate={onNavigate}
                  />
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {isPickerOpen && (
        <div
          className="widget-picker__overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsPickerOpen(false);
            }
          }}
        >
          <section
            className="widget-picker"
            role="dialog"
            aria-modal="true"
            aria-labelledby="widget-picker-title"
          >
            <div className="widget-picker__header">
              <div>
                <h2 id="widget-picker-title">افزودن ویجت</h2>
                <p>ویجت مورد نظرت را برای فضای کاری انتخاب کن.</p>
              </div>

              <button
                className="widget-picker__close"
                type="button"
                onClick={() => setIsPickerOpen(false)}
                aria-label="بستن پنجره"
              >
                ×
              </button>
            </div>

            <div className="widget-picker__grid">
              {widgetOptions.map((option) => {
                const alreadyAdded = widgets.some(
                  (widget) => widget.type === option.type,
                );

                return (
                  <button
                    className={`widget-picker__option${alreadyAdded ? " widget-picker__option--added" : ""}`}
                    type="button"
                    key={option.type}
                    onClick={() => handleAddWidget(option.type)}
                    disabled={alreadyAdded}
                  >
                    <span className="widget-picker__icon">{option.icon}</span>

                    <span className="widget-picker__content">
                      <strong>{option.title}</strong>
                      <small>
                        {alreadyAdded
                          ? "از قبل در داشبورد هست"
                          : option.description}
                      </small>
                    </span>

                    <span className="widget-picker__plus" aria-hidden="true">
                      {alreadyAdded ? "✓" : "＋"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
