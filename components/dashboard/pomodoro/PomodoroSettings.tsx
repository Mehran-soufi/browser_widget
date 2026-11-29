import { useState } from "react";
import {
  DEFAULT_POMODORO_SETTINGS,
  type PomodoroSettings as PomodoroSettingsType,
} from "./pomodoroUtils";

type Props = {
  settings: PomodoroSettingsType;
  onSave: (settings: PomodoroSettingsType) => void;
  onClose: () => void;
};

export default function PomodoroSettings({ settings, onSave, onClose }: Props) {
  const [values, setValues] = useState(settings);


  function updateValue(key: keyof PomodoroSettingsType, value: string) {
    if (value === "") {
      setValues((previous) => ({
        ...previous,
        [key]: 0,
      }));
      return;
    }

    const parsed = Number(value);

    if (!Number.isFinite(parsed)) return;

    setValues((previous) => ({
      ...previous,
      [key]: Math.min(180, Math.max(1, Math.floor(parsed))),
    }));
  }

  function handleSave() {
    const isValid = Object.values(values).every(
      (value) => Number.isInteger(value) && value >= 1 && value <= 180,
    );

    if (!isValid) return;

    onSave(values);
    onClose();
  }

  return (
    <div className="pomodoro-settings__overlay" onClick={onClose}>
      <div
        className="pomodoro-settings"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pomodoro-settings__header">
          <h3>تنظیمات تایمر</h3>
          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="pomodoro-settings__fields">
          <label>
            <span>زمان تمرکز (دقیقه)</span>
            <input
              type="number"
              min="1"
              max="180"
              step="1"
              value={values.focus || ""}
              onChange={(event) => updateValue("focus", event.target.value)}
            />
          </label>

          <label>
            <span>استراحت کوتاه (دقیقه)</span>
            <input
              type="number"
              min="1"
              max="180"
              step="1"
              value={values.shortBreak || ""}
              onChange={(event) =>
                updateValue("shortBreak", event.target.value)
              }
            />
          </label>

          <label>
            <span>استراحت بلند (دقیقه)</span>
            <input
              type="number"
              min="1"
              max="180"
              step="1"
              value={values.longBreak || ""}
              onChange={(event) => updateValue("longBreak", event.target.value)}
            />
          </label>
        </div>

        <div className="pomodoro-settings__actions">
          <button
            type="button"
            onClick={() => setValues(DEFAULT_POMODORO_SETTINGS)}
          >
            بازنشانی پیش‌فرض
          </button>

          <button type="button" onClick={handleSave}>
            ذخیره تنظیمات
          </button>
        </div>
      </div>
    </div>
  );
}
