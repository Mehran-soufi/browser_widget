import { useEffect, useState } from "react";

type ShortcutItem = {
  id: number;
  name: string;
  url: string;
  favicon: string;
};

const STORAGE_KEY = "vaghtnegar-shortcuts";

const defaultShortcuts: ShortcutItem[] = [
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

const previousDefaultShortcuts = [
  ["گوگل", "https://www.google.com"],
  ["یوتیوب", "https://www.youtube.com"],
  ["جیمیل", "https://mail.google.com"],
  ["تلگرام", "https://web.telegram.org"],
  ["گیت‌هاب", "https://github.com"],
  ["ردیت", "https://www.reddit.com"],
];

function loadShortcuts(): ShortcutItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaultShortcuts;

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return defaultShortcuts;

    const validShortcuts = parsed.filter(
      (item): item is ShortcutItem =>
        typeof item.id === "number" &&
        typeof item.name === "string" &&
        typeof item.url === "string" &&
        typeof item.favicon === "string",
    );

    const isPreviousDefault =
      validShortcuts.length === previousDefaultShortcuts.length &&
      validShortcuts.every(
        (item, index) =>
          item.name === previousDefaultShortcuts[index][0] &&
          item.url === previousDefaultShortcuts[index][1],
      );

    return isPreviousDefault ? defaultShortcuts : validShortcuts;
  } catch {
    return defaultShortcuts;
  }
}

function getFavicon(url: string) {
  const hostname = new URL(url).hostname;

  return `https://www.google.com/s2/favicons?sz=64&domain=${hostname}`;
}

export default function Shortcuts() {
  const [shortcuts, setShortcuts] = useState<ShortcutItem[]>(loadShortcuts);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shortcuts));
  }, [shortcuts]);

  const openAddEditor = () => {
    setEditingId(null);
    setName("");
    setUrl("");
    setError("");
    setIsEditorOpen(true);
    setMenuId(null);
  };

  const openEditEditor = (item: ShortcutItem) => {
    setEditingId(item.id);
    setName(item.name);
    setUrl(item.url);
    setError("");
    setIsEditorOpen(true);
    setMenuId(null);
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    let normalizedUrl = url.trim();

    if (!trimmedName || !normalizedUrl) {
      setError("نام سایت و آدرس آن را وارد کن.");
      return;
    }

    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(normalizedUrl);
    } catch {
      setError("آدرس سایت معتبر نیست.");
      return;
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      setError("فقط آدرس‌های وب قابل استفاده هستند.");
      return;
    }

    const favicon = getFavicon(normalizedUrl);

    if (editingId !== null) {
      setShortcuts((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: trimmedName,
                url: normalizedUrl,
                favicon,
              }
            : item,
        ),
      );
    } else {
      if (shortcuts.length >= 16) {
        setError("حداکثر می‌توانی ۱۶ شورتکات داشته باشی.");
        return;
      }

      setShortcuts((current) => [
        ...current,
        {
          id: Date.now(),
          name: trimmedName,
          url: normalizedUrl,
          favicon,
        },
      ]);
    }

    setIsEditorOpen(false);
  };

  const handleDelete = (id: number) => {
    setShortcuts((current) => current.filter((item) => item.id !== id));
    setMenuId(null);
  };

  return (
    <section className="shortcuts" dir="rtl">
      <div className="shortcuts__list">
        {shortcuts.map((item) => (
          <div className="shortcut" key={item.id}>
            <a
              className="shortcut__link"
              href={item.url}
              target="_blank"
              rel="noreferrer"
              title={item.name}
            >
              <span className="shortcut__favicon">
                <img
                  src={item.favicon}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </span>
              <span className="shortcut__name">{item.name}</span>
            </a>

            <button
              className="shortcut__menu-button"
              type="button"
              aria-label={`مدیریت ${item.name}`}
              onClick={() =>
                setMenuId((current) => (current === item.id ? null : item.id))
              }
            >
              ⋯
            </button>

            {menuId === item.id && (
              <div className="shortcut__menu">
                <button type="button" onClick={() => openEditEditor(item)}>
                  ویرایش
                </button>
                <button type="button" onClick={() => handleDelete(item.id)}>
                  حذف
                </button>
              </div>
            )}
          </div>
        ))}

        {shortcuts.length < 16 && (
          <button
            className="shortcut shortcut--add"
            type="button"
            onClick={openAddEditor}
          >
            <span className="shortcut__add-icon">＋</span>
            <span className="shortcut__name">افزودن</span>
          </button>
        )}
      </div>

      {isEditorOpen && (
        <div
          className="shortcuts__overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsEditorOpen(false);
            }
          }}
        >
          <form className="shortcuts__editor" onSubmit={handleSave}>
            <div className="shortcuts__editor-header">
              <h3>
                {editingId === null ? "افزودن شورتکات" : "ویرایش شورتکات"}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                aria-label="بستن"
                className="shortcut__add-icon"
              >
                ×
              </button>
            </div>

            <label>
              نام سایت
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="مثلاً گیت‌هاب"
                autoFocus
              />
            </label>

            <label>
              آدرس سایت
              <input
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://github.com"
                dir="ltr"
              />
            </label>

            {error && <p className="shortcuts__error">{error}</p>}

            <button className="shortcuts__save" type="submit">
              ذخیره
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
