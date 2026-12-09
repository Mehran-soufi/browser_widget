import { useRef, useState } from "react";

import { notifyDashboardDataChanged } from "@/components/dashboard/dashboardStorage";
import { useSettings } from "@/components/dashboard/settings/useSettings";

const BACKUP_FORMAT = "vaghtnegar-backup";
const BACKUP_VERSION = 1;
const BACKUP_KEYS = [
  "vaghtnegar-tasks",
  "vaghtnegar-habits",
  "vaghtnegar-notes",
  "vaghtnegar-shortcuts",
  "vaghtnegar-widgets",
  "vaghtnegar-pomodoro-stats",
  "vaghtnegar-pomodoro-settings",
  "vaghtnegar-settings",
  "vaghtnegar-weather-selected-city",
  "vaghtnegar-theme",
] as const;

type BackupData = Record<string, string>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createBackup(): BackupData {
  const data: BackupData = {};

  for (const key of BACKUP_KEYS) {
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  }

  return data;
}

function parseBackup(value: unknown): BackupData {
  if (
    !isRecord(value) ||
    value.format !== BACKUP_FORMAT ||
    value.version !== BACKUP_VERSION ||
    !isRecord(value.data)
  ) {
    throw new Error("ساختار فایل پشتیبان معتبر نیست.");
  }

  const data: BackupData = {};

  for (const [key, item] of Object.entries(value.data)) {
    if (!(BACKUP_KEYS as readonly string[]).includes(key) || typeof item !== "string") {
      throw new Error("فایل پشتیبان شامل داده نامعتبر است.");
    }

    data[key] = item;
  }

  return data;
}

function restoreBackup(data: BackupData) {
  const previous = new Map<string, string | null>();

  try {
    for (const key of BACKUP_KEYS) {
      previous.set(key, localStorage.getItem(key));
      if (Object.hasOwn(data, key)) {
        localStorage.setItem(key, data[key]!);
      } else {
        localStorage.removeItem(key);
      }
    }
  } catch (error) {
    for (const [key, value] of previous) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {
        // در صورت محدودیت ذخیره‌سازی، بازیابی بهترین تلاش را انجام می‌دهد.
      }
    }

    throw error;
  }
}

export default function DataSettings() {
  const { resetSettings } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  function handleExport() {
    try {
      const backup = {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        data: createBackup(),
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `vaghtnegar-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError(false);
      setMessage("فایل پشتیبان با موفقیت آماده شد.");
    } catch {
      setError(true);
      setMessage("ساخت فایل پشتیبان ناموفق بود.");
    }
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());
      const data = parseBackup(parsed);
      restoreBackup(data);
      notifyDashboardDataChanged();
      setError(false);
      setMessage("اطلاعات بازیابی شد؛ برنامه در حال بارگذاری دوباره است.");
      window.setTimeout(() => window.location.reload(), 700);
    } catch (cause) {
      setError(true);
      setMessage(
        cause instanceof Error
          ? cause.message
          : "بازیابی اطلاعات ناموفق بود.",
      );
    }
  }

  function handleReset() {
    resetSettings();
    setConfirmReset(false);
    setError(false);
    setMessage("تنظیمات به حالت پیش‌فرض برگشت.");
  }

  return (
    <div className="settings-section">
      <section className="settings-group">
        <h2>پشتیبان‌گیری</h2>
        <p>از وظایف، عادت‌ها، یادداشت‌ها و تنظیماتت یک فایل پشتیبان بگیر.</p>
        <button
          type="button"
          className="data-settings__button"
          onClick={handleExport}
        >
          دریافت فایل پشتیبان
        </button>
      </section>

      <section className="settings-group">
        <h2>بازیابی اطلاعات</h2>
        <p>فایل پشتیبان وقت‌نگار را انتخاب کن تا اطلاعات فعلی جایگزین شود.</p>
        <input
          ref={fileInputRef}
          className="data-settings__file-input"
          type="file"
          accept="application/json,.json"
          aria-label="انتخاب فایل پشتیبان"
          onChange={handleImport}
        />
        <button
          type="button"
          className="data-settings__button data-settings__button--secondary"
          onClick={() => fileInputRef.current?.click()}
        >
          انتخاب فایل پشتیبان
        </button>
      </section>

      <section className="settings-group">
        <h2>بازگردانی تنظیمات</h2>
        <p>تم، رنگ اصلی، واحد دما و ترجیحات زمان و تقویم را پیش‌فرض کن.</p>
        {confirmReset ? (
          <div className="data-settings__confirm">
            <span>تنظیمات فعلی با مقادیر پیش‌فرض جایگزین شوند؟</span>
            <button type="button" onClick={handleReset}>
              بله، بازگردانی کن
            </button>
            <button type="button" onClick={() => setConfirmReset(false)}>
              انصراف
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="data-settings__button data-settings__button--danger"
            onClick={() => setConfirmReset(true)}
          >
            بازگردانی تنظیمات پیش‌فرض
          </button>
        )}
      </section>

      {message && (
        <p
          className={`data-settings__message${error ? " data-settings__message--error" : ""}`}
          role="status"
        >
          {message}
        </p>
      )}
    </div>
  );
}
