import {
  ACCENT_COLORS,
  type AppTheme,
} from "@/components/dashboard/settings/settingsService";
import { useSettings } from "@/components/dashboard/settings/useSettings";

const themes: {
  id: AppTheme;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    id: "dark",
    label: "تاریک",
    description: "مناسب محیط‌های کم‌نور",
    icon: "☾",
  },
  {
    id: "light",
    label: "روشن",
    description: "نمای روشن و ساده",
    icon: "☀",
  },
  {
    id: "system",
    label: "سیستم",
    description: "هماهنگ با تنظیمات دستگاه",
    icon: "◐",
  },
];

export default function AppearanceSettings() {
  const { settings, setTheme, setAccentColor } = useSettings();

  return (
    <div className="settings-section">
      <div className="settings-group">
        <h2>تم برنامه</h2>
        <p>نحوه نمایش محیط وقت‌نگار را انتخاب کن.</p>

        <div className="appearance-themes">
          {themes.map((theme) => {
            const selected = settings.theme === theme.id;

            return (
              <button
                key={theme.id}
                type="button"
                className={`appearance-theme ${
                  selected ? "appearance-theme--active" : ""
                }`}
                onClick={() => setTheme(theme.id)}
                aria-pressed={selected}
              >
                <span className="appearance-theme__icon">{theme.icon}</span>

                <span className="appearance-theme__content">
                  <strong>{theme.label}</strong>
                  <small>{theme.description}</small>
                </span>

                <span className="appearance-theme__check">
                  {selected ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="settings-group">
        <h2>رنگ اصلی برنامه</h2>
        <p>
          رنگ تأکیدی مورد استفاده در دکمه‌ها و اجزای رابط کاربری را انتخاب کن.
        </p>

        <div className="appearance-colors">
          {ACCENT_COLORS.map((color) => {
            const selected = settings.accentColor === color.id;

            return (
              <button
                key={color.id}
                type="button"
                className={`appearance-color ${
                  selected ? "appearance-color--active" : ""
                }`}
                onClick={() => setAccentColor(color.id)}
                aria-label={color.label}
                aria-pressed={selected}
                title={color.label}
              >
                <span
                  className="appearance-color__swatch"
                  style={{ backgroundColor: color.color }}
                >
                  {selected && <span style={{ color: color.contrast }}>✓</span>}
                </span>

                <span className="appearance-color__label">{color.label}</span>
              </button>
            );
          })}
        </div>

        <div className="appearance-preview">
          <div className="appearance-preview__info">
            <span
              className="appearance-preview__dot"
              style={{
                backgroundColor: ACCENT_COLORS.find(
                  (color) => color.id === settings.accentColor,
                )?.color,
              }}
            />
            <span>پیش‌نمایش رنگ انتخابی</span>
          </div>

          <button type="button" className="appearance-preview__button">
            دکمه نمونه
          </button>
        </div>
      </div>
    </div>
  );
}
