import { useEffect, useState } from "react";
import {
  DEFAULT_POMODORO_STATS,
  POMODORO_MODES,
  POMODORO_STORAGE_KEY,
  POMODORO_SETTINGS_KEY,
  readPomodoroSettings,
  formatTime,
  type PomodoroMode,
  type PomodoroStats,
  type PomodoroSettings as PomodoroSettingsType,
} from "./pomodoroUtils";

import PomodoroSettings from "./PomodoroSettings";

type TimerStatus = "idle" | "running" | "paused";

function getToday(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getCurrentTimestamp(): number {
  return Date.now();
}

function readStats(): PomodoroStats {
  try {
    const saved = localStorage.getItem(POMODORO_STORAGE_KEY);

    if (!saved) return DEFAULT_POMODORO_STATS;

    const parsed: unknown = JSON.parse(saved);

    if (!parsed || typeof parsed !== "object") {
      return DEFAULT_POMODORO_STATS;
    }

    const data = parsed as Record<string, unknown>;

    if (data.lastUpdated !== getToday()) {
      return DEFAULT_POMODORO_STATS;
    }

    return {
      completedSessions:
        typeof data.completedSessions === "number" &&
        Number.isInteger(data.completedSessions) &&
        data.completedSessions >= 0
          ? data.completedSessions
          : 0,

      totalFocusSeconds:
        typeof data.totalFocusSeconds === "number" &&
        Number.isFinite(data.totalFocusSeconds) &&
        data.totalFocusSeconds >= 0
          ? data.totalFocusSeconds
          : 0,

      lastUpdated: getToday(),
    };
  } catch {
    return DEFAULT_POMODORO_STATS;
  }
}
function playCompletionSound() {
  try {
    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = 880;
    oscillator.type = "sine";

    gain.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.7,
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.7);

    oscillator.onended = () => {
      void audioContext.close();
    };
  } catch {
    // Audio may be unavailable or blocked by the browser.
  }
}

function showCompletionNotification(mode: PomodoroMode) {
  if (!("Notification" in window)) return;

  const title =
    mode === "focus"
      ? "زمان تمرکز به پایان رسید"
      : "زمان استراحت به پایان رسید";

  const body =
    mode === "focus"
      ? "آفرین! حالا کمی استراحت کن."
      : "استراحت تمام شد؛ آماده شروع تمرکز بعدی باش.";

  if (Notification.permission === "granted") {
    new Notification(title, { body });
  }
}

export default function PomodoroWidget({ compact = false }: { compact?: boolean }) {
  const [settings, setSettings] = useState<PomodoroSettingsType>(
    readPomodoroSettings(),
  );
  const [mode, setMode] = useState<PomodoroMode>("focus");
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [remainingSeconds, setRemainingSeconds] = useState(settings.focus * 60);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [stats, setStats] = useState<PomodoroStats>(readStats);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const checkNewDay = () => {
      const today = getToday();

      setStats((previous) => {
        if (previous.lastUpdated === today) return previous;

        return {
          ...DEFAULT_POMODORO_STATS,
          lastUpdated: today,
        };
      });
    };

    const interval = window.setInterval(checkNewDay, 30000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem(POMODORO_SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (status !== "running" || endTime === null) return;

    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        playCompletionSound();
        showCompletionNotification(mode);

        setStatus("idle");
        setEndTime(null);

        let nextMode: PomodoroMode;

        if (mode === "focus") {
          setStats((previous) => ({
            completedSessions: previous.completedSessions + 1,
            totalFocusSeconds: previous.totalFocusSeconds + settings.focus * 60,
            lastUpdated: getToday(),
          }));

          nextMode =
            (stats.completedSessions + 1) % 4 === 0
              ? "longBreak"
              : "shortBreak";
        } else {
          nextMode = "focus";
        }

        setMode(nextMode);
        setRemainingSeconds(settings[nextMode] * 60);
      }
    };

    updateTimer();

    const interval = window.setInterval(updateTimer, 250);

    return () => window.clearInterval(interval);
  }, [status, endTime, mode, stats.completedSessions, settings]);

  useEffect(() => {
    localStorage.setItem(POMODORO_STORAGE_KEY, JSON.stringify(stats));
  }, [stats]);

  function startTimer() {
    if (remainingSeconds <= 0) return;

    requestNotificationPermission();

    setEndTime(getCurrentTimestamp() + remainingSeconds * 1000);
    setStatus("running");
  }

  function pauseTimer() {
    if (endTime === null) return;

    setRemainingSeconds(Math.max(0, Math.ceil((endTime - Date.now()) / 1000)));
    setEndTime(null);
    setStatus("paused");
  }

  function resetTimer() {
    setStatus("idle");
    setEndTime(null);
    setRemainingSeconds(settings[mode] * 60);
  }

  function changeMode(nextMode: PomodoroMode) {
    setMode(nextMode);
    setStatus("idle");
    setEndTime(null);
    setRemainingSeconds(settings[nextMode] * 60);
  }

  function skipMode() {
    if (mode === "focus") {
      changeMode("shortBreak");
    } else if (mode === "shortBreak") {
      changeMode("longBreak");
    } else {
      changeMode("focus");
    }
  }
  const progress =
    ((settings[mode] * 60 - remainingSeconds) / (settings[mode] * 60)) * 100;

  const totalMinutes = Math.floor(stats.totalFocusSeconds / 60);
  const toPersianNumber = (value: number) => value.toLocaleString("fa-IR");

  function requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
      void Notification.requestPermission();
    }
  }

  function saveSettings(newSettings: PomodoroSettingsType) {
    setSettings(newSettings);

    setStatus("idle");
    setEndTime(null);
    setRemainingSeconds(newSettings[mode] * 60);
  }

  return (
    <div className={`pomodoro${compact ? " pomodoro--compact" : ""}`}>
      <div className="pomodoro__modes">
        {(Object.keys(POMODORO_MODES) as PomodoroMode[]).map((item) => (
          <button
            key={item}
            type="button"
            className={`pomodoro__mode ${mode === item ? "is-active" : ""}`}
            disabled={status === "running"}
            onClick={() => changeMode(item)}
          >
            {POMODORO_MODES[item].label}
          </button>
        ))}
      </div>

      <div className="pomodoro__timer">
        <div
          className="pomodoro__progress"
          style={{ "--progress": `${progress}%` } as React.CSSProperties}
        >
          <span className="pomodoro__time">{formatTime(remainingSeconds)}</span>
          <span className="pomodoro__status">
            {status === "running"
              ? "در حال اجرا"
              : status === "paused"
                ? "متوقف شده"
                : "آماده شروع"}
          </span>
        </div>
      </div>

      <div className="pomodoro__controls">
        {status === "running" ? (
          <button
            type="button"
            className="pomodoro__button pomodoro__button--primary"
            onClick={pauseTimer}
          >
            توقف
          </button>
        ) : (
          <button
            type="button"
            className="pomodoro__button pomodoro__button--primary"
            onClick={startTimer}
          >
            {status === "paused" ? "ادامه" : "شروع"}
          </button>
        )}

        {compact ? (
          <button
            type="button"
            className="pomodoro__button pomodoro__button--settings"
            onClick={() => setIsSettingsOpen(true)}
            title="تنظیمات تایمر"
            aria-label="تنظیمات تایمر"
          >
            ⚙
          </button>
        ) : (
          <>
            <button
              type="button"
              className="pomodoro__button"
              onClick={resetTimer}
              title="بازنشانی تایمر"
            >
              بازنشانی
            </button>

            <button
              type="button"
              className="pomodoro__button"
              onClick={skipMode}
              title="رفتن به مرحله بعد"
            >
              مرحله بعد
            </button>

            <button
              type="button"
              className="pomodoro__button"
              onClick={() => setIsSettingsOpen(true)}
              title="تنظیمات تایمر"
            >
              تنظیمات
            </button>
          </>
        )}
      </div>

      <div className="pomodoro__stats">
        <div className="pomodoro__stat">
          <span>جلسات تکمیل‌شده</span>
          <strong>{toPersianNumber(stats.completedSessions)}</strong>
        </div>

        <div className="pomodoro__stat">
          <span>زمان تمرکز امروز</span>
          <strong>{toPersianNumber(totalMinutes)} دقیقه</strong>
        </div>
      </div>
      {isSettingsOpen && (
        <PomodoroSettings
          settings={settings}
          onSave={saveSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
}
