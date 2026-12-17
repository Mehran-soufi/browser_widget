import { useEffect, useState, type FormEvent } from "react";

type Task = {
  id: number;
  title: string;
  completed: boolean;
};

type Shortcut = {
  id: number;
  name: string;
  url: string;
  favicon: string;
};

const TASKS_KEY = "vaghtnegar-tasks";
const SHORTCUTS_KEY = "vaghtnegar-shortcuts";

const defaultShortcuts: Shortcut[] = [
  {
    id: 1,
    name: "تقویم",
    url: "https://calendar.google.com",
    favicon: "https://www.google.com/s2/favicons?sz=64&domain=calendar.google.com",
  },
  {
    id: 2,
    name: "جیمیل",
    url: "https://mail.google.com",
    favicon: "https://www.google.com/s2/favicons?sz=64&domain=gmail.com",
  },
  {
    id: 3,
    name: "درایو",
    url: "https://drive.google.com",
    favicon: "https://www.google.com/s2/favicons?sz=64&domain=drive.google.com",
  },
  {
    id: 4,
    name: "تلگرام",
    url: "https://web.telegram.org",
    favicon: "https://www.google.com/s2/favicons?sz=64&domain=telegram.org",
  },
];

function readTasks(): Task[] {
  try {
    const saved = localStorage.getItem(TASKS_KEY);
    const parsed: unknown = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is Task =>
        typeof item.id === "number" &&
        typeof item.title === "string" &&
        typeof item.completed === "boolean",
    );
  } catch {
    return [];
  }
}

function readShortcuts(): Shortcut[] {
  try {
    const saved = localStorage.getItem(SHORTCUTS_KEY);
    if (!saved) return defaultShortcuts;

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return defaultShortcuts;

    return parsed.filter(
      (item): item is Shortcut =>
        typeof item.id === "number" &&
        typeof item.name === "string" &&
        typeof item.url === "string" &&
        typeof item.favicon === "string",
    );
  } catch {
    return defaultShortcuts;
  }
}

export default function QuickPopup() {
  const [now, setNow] = useState(() => new Date());
  const [tasks, setTasks] = useState(readTasks);
  const [shortcuts, setShortcuts] = useState(readShortcuts);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncFromStorage = (event: StorageEvent) => {
      if (event.key === TASKS_KEY) setTasks(readTasks());
      if (event.key === SHORTCUTS_KEY) setShortcuts(readShortcuts());
    };

    window.addEventListener("storage", syncFromStorage);
    return () => window.removeEventListener("storage", syncFromStorage);
  }, []);

  const openTasks = tasks.filter((task) => !task.completed);
  const dateLabel = new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
  const timeLabel = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);

  const saveTasks = (updated: Task[]) => {
    setTasks(updated);
    localStorage.setItem(TASKS_KEY, JSON.stringify(updated));
  };

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;

    saveTasks([{ id: Date.now(), title, completed: false }, ...tasks]);
    setNewTask("");
  };

  const toggleTask = (id: number) => {
    saveTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  return (
    <main className="quick-popup" dir="rtl">
      <header className="quick-popup__header">
        <div className="quick-popup__brand">
          <img src="/icons/vaghtnegar-16.png" alt="" />
          <div>
            <strong>وقت‌نگار</strong>
            <span>{dateLabel}</span>
          </div>
        </div>
        <time className="quick-popup__time">{timeLabel}</time>
      </header>

      <a className="quick-popup__dashboard" href="/newtab.html" target="_blank">
        <span className="quick-popup__dashboard-icon">⌂</span>
        <span>
          <strong>باز کردن داشبورد</strong>
          <small>همه‌ی ابزارهای وقت‌نگار</small>
        </span>
        <span className="quick-popup__arrow">←</span>
      </a>

      <section className="quick-popup__section" aria-labelledby="quick-tasks-title">
        <div className="quick-popup__section-heading">
          <div>
            <h2 id="quick-tasks-title">کارهای باز</h2>
            <span>{openTasks.length.toLocaleString("fa-IR")} کار باقی‌مانده</span>
          </div>
          <a href="/newtab.html" target="_blank" aria-label="دیدن همه‌ی کارها">
            همه
          </a>
        </div>

        <form className="quick-popup__add-form" onSubmit={addTask}>
          <input
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            placeholder="یک کار جدید بنویس..."
            aria-label="عنوان کار جدید"
            maxLength={120}
          />
          <button type="submit" disabled={!newTask.trim()} aria-label="افزودن کار">
            ＋
          </button>
        </form>

        {openTasks.length ? (
          <ul className="quick-popup__task-list">
            {openTasks.slice(0, 3).map((task) => (
              <li key={task.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span>{task.title}</span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="quick-popup__empty">فعلاً کاری در فهرستت نیست. یک کار اضافه کن.</p>
        )}

        {openTasks.length > 3 && (
          <p className="quick-popup__more">
            و { (openTasks.length - 3).toLocaleString("fa-IR") } کار دیگر در داشبورد
          </p>
        )}
      </section>

      <section className="quick-popup__section quick-popup__section--shortcuts">
        <div className="quick-popup__section-heading">
          <div>
            <h2>دسترسی سریع</h2>
            <span>سایت‌های ذخیره‌شده</span>
          </div>
        </div>

        {shortcuts.length ? (
          <div className="quick-popup__shortcuts">
            {shortcuts.slice(0, 6).map((shortcut) => (
              <a
                className="quick-popup__shortcut"
                href={shortcut.url}
                target="_blank"
                rel="noreferrer"
                key={shortcut.id}
                title={shortcut.name}
              >
                <span>
                  <img
                    src={shortcut.favicon}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </span>
                <small>{shortcut.name}</small>
              </a>
            ))}
          </div>
        ) : (
          <a className="quick-popup__manage" href="/newtab.html" target="_blank">
            داشبورد را باز کن و میانبر بساز
          </a>
        )}
      </section>
    </main>
  );
}
