import { useEffect, useState, type FormEvent } from "react";
import {
  notifyDashboardDataChanged,
  subscribeToDashboardData,
} from "../dashboardStorage";

type Task = {
  id: number;
  title: string;
  completed: boolean;
};

const STORAGE_KEY = "vaghtnegar-tasks";

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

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

export default function TasksWidget() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    notifyDashboardDataChanged();
  }, [tasks]);

  useEffect(
    () =>
      subscribeToDashboardData(() => {
        const incoming = loadTasks();

        setTasks((current) =>
          JSON.stringify(current) === JSON.stringify(incoming)
            ? current
            : incoming,
        );
      }),
    [],
  );

  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingCount = tasks.length - completedCount;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = newTask.trim();

    if (!title) return;

    const task: Task = {
      id: Date.now(),
      title,
      completed: false,
    };

    setTasks((current) => [task, ...current]);
    setNewTask("");
  };

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const removeTask = (id: number) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  return (
    <section className="tasks-widget" dir="rtl">
      <div className="tasks-widget__header">
        <div>
          <span className="tasks-widget__eyebrow">مدیریت کارها</span>
          <h3 className="tasks-widget__title">فهرست وظایف</h3>
        </div>

        <span className="tasks-widget__count">
          {remainingCount.toLocaleString("fa-IR")} باقی‌مانده
        </span>
      </div>

      <form className="tasks-widget__form" onSubmit={handleSubmit}>
        <input
          className="tasks-widget__input"
          type="text"
          value={newTask}
          onChange={(event) => setNewTask(event.target.value)}
          placeholder="چه کاری باید انجام بدی؟"
          aria-label="عنوان وظیفه جدید"
          maxLength={120}
        />

        <button
          className="tasks-widget__add"
          type="submit"
          disabled={!newTask.trim()}
        >
          <span>＋</span>
          افزودن
        </button>
      </form>

      <div className="tasks-widget__stats">
        <div className="tasks-widget__stat">
          <span>کل وظایف</span>
          <strong>{tasks.length.toLocaleString("fa-IR")}</strong>
        </div>

        <div className="tasks-widget__stat">
          <span>انجام‌شده</span>
          <strong>{completedCount.toLocaleString("fa-IR")}</strong>
        </div>

        <div className="tasks-widget__stat">
          <span>باقی‌مانده</span>
          <strong>{remainingCount.toLocaleString("fa-IR")}</strong>
        </div>
      </div>

      <div className="tasks-widget__list">
        {tasks.length === 0 ? (
          <div className="tasks-widget__empty">
            <span className="tasks-widget__empty-icon">✓</span>
            <strong>هنوز وظیفه‌ای ثبت نکردی</strong>
            <p>اولین وظیفه‌ات را اضافه کن و شروع کن.</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              className={`tasks-widget__item ${
                task.completed ? "is-completed" : ""
              }`}
              key={task.id}
            >
              <label className="tasks-widget__task">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                />

                <span className="tasks-widget__checkmark" />

                <span className="tasks-widget__task-title">{task.title}</span>
              </label>

              <button
                className="tasks-widget__remove"
                type="button"
                onClick={() => removeTask(task.id)}
                aria-label={`حذف وظیفه ${task.title}`}
                title="حذف وظیفه"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
