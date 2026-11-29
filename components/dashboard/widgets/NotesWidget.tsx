import { useEffect, useState, type FormEvent } from "react";
import { notifyDashboardDataChanged } from "../dashboardStorage";

type Note = {
  id: number;
  title: string;
  content: string;
  updatedAt: number;
};

const STORAGE_KEY = "vaghtnegar-notes";

function loadNotes(): Note[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is Note =>
        typeof item.id === "number" &&
        typeof item.title === "string" &&
        typeof item.content === "string" &&
        typeof item.updatedAt === "number",
    );
  } catch {
    return [];
  }
}

export default function NotesWidget() {
  const [notes, setNotes] = useState<Note[]>(loadNotes);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    notifyDashboardDataChanged();
  }, [notes]);

  const sortedNotes = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);

  const openNewNote = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
    setIsModalOpen(true);
  };

  const openEditNote = (note: Note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setTitle("");
    setContent("");
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (!cleanTitle && !cleanContent) return;

    const updatedAt = Date.now();

    if (editingId !== null) {
      setNotes((current) =>
        current.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: cleanTitle || "بدون عنوان",
                content: cleanContent,
                updatedAt,
              }
            : note,
        ),
      );
    } else {
      const newNote: Note = {
        id: updatedAt,
        title: cleanTitle || "بدون عنوان",
        content: cleanContent,
        updatedAt,
      };

      setNotes((current) => [newNote, ...current]);
    }

    closeModal();
  };

  const handleDelete = (id: number) => {
    setNotes((current) => current.filter((note) => note.id !== id));
  };

  const formatDate = (timestamp: number) =>
    new Intl.DateTimeFormat("fa-IR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));

  return (
    <section className="notes-widget" dir="rtl">
      <div className="notes-widget__header">
        <div>
          <span className="notes-widget__eyebrow">ثبت ایده‌ها و نوشته‌ها</span>
          <h3 className="notes-widget__title">یادداشت‌های من</h3>
        </div>

        <button
          className="notes-widget__new"
          type="button"
          onClick={openNewNote}
        >
          <span>＋</span>
          یادداشت جدید
        </button>
      </div>

      <div className="notes-widget__list-header">
        <span>همه یادداشت‌ها</span>
        <span>{notes.length.toLocaleString("fa-IR")} یادداشت</span>
      </div>

      <div className="notes-widget__list">
        {sortedNotes.length === 0 ? (
          <div className="notes-widget__empty">
            <span className="notes-widget__empty-icon">▤</span>
            <strong>هنوز یادداشتی نداری</strong>
            <p>ایده‌ها و نوشته‌هایت را اینجا ذخیره کن.</p>
            <button type="button" onClick={openNewNote}>
              ساخت اولین یادداشت
            </button>
          </div>
        ) : (
          sortedNotes.map((note) => (
            <article className="notes-widget__item" key={note.id}>
              <button
                className="notes-widget__item-content"
                type="button"
                onClick={() => openEditNote(note)}
              >
                <span className="notes-widget__item-icon">▤</span>

                <span className="notes-widget__item-text">
                  <strong>{note.title}</strong>
                  <span>{note.content || "بدون متن"}</span>
                </span>

                <small>{formatDate(note.updatedAt)}</small>
              </button>

              <button
                className="notes-widget__delete"
                type="button"
                onClick={() => handleDelete(note.id)}
                aria-label={`حذف یادداشت ${note.title}`}
                title="حذف یادداشت"
              >
                ×
              </button>
            </article>
          ))
        )}
      </div>

      {isModalOpen && (
        <div
          className="notes-modal__overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            className="notes-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notes-modal-title"
          >
            <div className="notes-modal__header">
              <div>
                <span className="notes-modal__eyebrow">فضای ثبت ایده‌ها</span>
                <h3 id="notes-modal-title">
                  {editingId !== null ? "ویرایش یادداشت" : "یادداشت جدید"}
                </h3>
              </div>

              <button
                className="notes-modal__close"
                type="button"
                onClick={closeModal}
                aria-label="بستن پنجره"
              >
                ×
              </button>
            </div>

            <form className="notes-modal__form" onSubmit={handleSave}>
              <label className="notes-modal__field">
                <span>عنوان</span>
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="عنوان یادداشت را وارد کن..."
                  maxLength={100}
                  autoFocus
                />
              </label>

              <label className="notes-modal__field notes-modal__field--content">
                <span>متن یادداشت</span>
                <textarea
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="هر چیزی که می‌خواهی اینجا بنویس..."
                />
              </label>

              <div className="notes-modal__actions">
                <button
                  className="notes-modal__save"
                  type="submit"
                  disabled={!title.trim() && !content.trim()}
                >
                  ذخیره یادداشت
                </button>

                <button
                  className="notes-modal__cancel"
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
