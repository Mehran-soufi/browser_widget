import { useEffect, useState, type FormEvent } from "react";
import { notifyDashboardDataChanged } from "../dashboardStorage";

type Habit = {
  id: number;
  name: string;
  completedDates: string[];
};

const STORAGE_KEY = "vaghtnegar-habits";

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function loadHabits(): Habit[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is Habit =>
        typeof item.id === "number" &&
        typeof item.name === "string" &&
        Array.isArray(item.completedDates) &&
        item.completedDates.every((date: unknown) => typeof date === "string"),
    );
  } catch {
    return [];
  }
}

export default function HabitsWidget() {
  const [habits, setHabits] = useState<Habit[]>(loadHabits);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [habitName, setHabitName] = useState("");

  const today = getTodayKey();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    notifyDashboardDataChanged();
  }, [habits]);

  const completedCount = habits.filter((habit) =>
    habit.completedDates.includes(today),
  ).length;

  const progress =
    habits.length === 0
      ? 0
      : Math.round((completedCount / habits.length) * 100);

  const openNewHabit = () => {
    setEditingId(null);
    setHabitName("");
    setIsModalOpen(true);
  };

  const openEditHabit = (habit: Habit) => {
    setEditingId(habit.id);
    setHabitName(habit.name);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setHabitName("");
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanName = habitName.trim();

    if (!cleanName) return;

    if (editingId !== null) {
      setHabits((current) =>
        current.map((habit) =>
          habit.id === editingId ? { ...habit, name: cleanName } : habit,
        ),
      );
    } else {
      const newHabit: Habit = {
        id: Date.now(),
        name: cleanName,
        completedDates: [],
      };

      setHabits((current) => [...current, newHabit]);
    }

    closeModal();
  };

  const toggleHabit = (id: number) => {
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit;

        const isCompleted = habit.completedDates.includes(today);

        return {
          ...habit,
          completedDates: isCompleted
            ? habit.completedDates.filter((date) => date !== today)
            : [...habit.completedDates, today],
        };
      }),
    );
  };

  const deleteHabit = (id: number) => {
    setHabits((current) => current.filter((habit) => habit.id !== id));
  };

  return (
    <section className="habits-widget" dir="rtl">
      <div className="habits-widget__header">
        <div>
          <span className="habits-widget__eyebrow">
            قدم‌های کوچک، پیشرفت مداوم
          </span>
          <h3 className="habits-widget__title">عادت‌های من</h3>
        </div>

        <button
          className="habits-widget__new"
          type="button"
          onClick={openNewHabit}
        >
          <span>＋</span>
          عادت جدید
        </button>
      </div>

      <div className="habits-widget__progress">
        <div className="habits-widget__progress-info">
          <span>پیشرفت امروز</span>
          <strong>{progress.toLocaleString("fa-IR")}٪</strong>
        </div>

        <div
          className="habits-widget__progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="درصد پیشرفت عادت‌های امروز"
        >
          <div
            className="habits-widget__progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="habits-widget__progress-count">
          {completedCount.toLocaleString("fa-IR")} از{" "}
          {habits.length.toLocaleString("fa-IR")} عادت انجام شده
        </div>
      </div>

      <div className="habits-widget__list-header">
        <span>برنامه امروز</span>
        <span>{habits.length.toLocaleString("fa-IR")} عادت</span>
      </div>

      <div className="habits-widget__list">
        {habits.length === 0 ? (
          <div className="habits-widget__empty">
            <span className="habits-widget__empty-icon">◉</span>
            <strong>هنوز عادتی ثبت نکردی</strong>
            <p>عادت‌های کوچک و مفیدت را به برنامه روزانه اضافه کن.</p>
            <button type="button" onClick={openNewHabit}>
              افزودن اولین عادت
            </button>
          </div>
        ) : (
          habits.map((habit) => {
            const isCompleted = habit.completedDates.includes(today);

            return (
              <article
                className={`habits-widget__item ${
                  isCompleted ? "habits-widget__item--completed" : ""
                }`}
                key={habit.id}
              >
                <button
                  className="habits-widget__check"
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  aria-label={
                    isCompleted
                      ? `لغو انجام ${habit.name}`
                      : `ثبت انجام ${habit.name}`
                  }
                  aria-pressed={isCompleted}
                >
                  {isCompleted ? "✓" : ""}
                </button>

                <span className="habits-widget__item-name">{habit.name}</span>

                <button
                  className="habits-widget__edit"
                  type="button"
                  onClick={() => openEditHabit(habit)}
                  aria-label={`ویرایش ${habit.name}`}
                  title="ویرایش"
                >
                  ✎
                </button>

                <button
                  className="habits-widget__delete"
                  type="button"
                  onClick={() => deleteHabit(habit.id)}
                  aria-label={`حذف ${habit.name}`}
                  title="حذف"
                >
                  ×
                </button>
              </article>
            );
          })
        )}
      </div>

      {isModalOpen && (
        <div
          className="habits-modal__overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            className="habits-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="habits-modal-title"
          >
            <div className="habits-modal__header">
              <div>
                <span className="habits-modal__eyebrow">
                  ساخت برنامه روزانه
                </span>
                <h3 id="habits-modal-title">
                  {editingId !== null ? "ویرایش عادت" : "عادت جدید"}
                </h3>
              </div>

              <button
                className="habits-modal__close"
                type="button"
                onClick={closeModal}
                aria-label="بستن پنجره"
              >
                ×
              </button>
            </div>

            <form className="habits-modal__form" onSubmit={handleSave}>
              <label className="habits-modal__field">
                <span>نام عادت</span>
                <input
                  type="text"
                  value={habitName}
                  onChange={(event) => setHabitName(event.target.value)}
                  placeholder="مثلاً مطالعه روزانه"
                  maxLength={80}
                  autoFocus
                />
              </label>

              <div className="habits-modal__actions">
                <button
                  className="habits-modal__save"
                  type="submit"
                  disabled={!habitName.trim()}
                >
                  ذخیره عادت
                </button>

                <button
                  className="habits-modal__cancel"
                  type="button"
                  onClick={closeModal}
                >
                  انصراف
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
