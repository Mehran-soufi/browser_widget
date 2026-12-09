import type {
  CalendarType,
  TimeFormat,
  WeekStart,
} from "@/components/dashboard/settings/settingsService";
import { useSettings } from "@/components/dashboard/settings/useSettings";

type Choice<T extends string> = {
  id: T;
  title: string;
  description: string;
};

function ChoiceGroup<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: Choice<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="time-settings__choices" role="group" aria-label={label}>
      {choices.map((choice) => {
        const selected = choice.id === value;

        return (
          <button
            key={choice.id}
            type="button"
            className={`time-settings__choice${selected ? " time-settings__choice--active" : ""}`}
            aria-pressed={selected}
            onClick={() => onChange(choice.id)}
          >
            <span className="time-settings__choice-copy">
              <strong>{choice.title}</strong>
              <small>{choice.description}</small>
            </span>
            <span className="time-settings__check" aria-hidden="true">
              {selected ? "✓" : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const timeChoices: Choice<TimeFormat>[] = [
  { id: "24", title: "۲۴ ساعته", description: "نمونه: ۱۸:۳۰" },
  { id: "12", title: "۱۲ ساعته", description: "نمونه: ۶:۳۰ بعدازظهر" },
];

const calendarChoices: Choice<CalendarType>[] = [
  {
    id: "persian",
    title: "شمسی",
    description: "تقویم هجری شمسی",
  },
  {
    id: "gregorian",
    title: "میلادی",
    description: "تقویم میلادی",
  },
];

const weekChoices: Choice<WeekStart>[] = [
  { id: "saturday", title: "شنبه", description: "شروع هفته از شنبه" },
  { id: "sunday", title: "یکشنبه", description: "شروع هفته از یکشنبه" },
];

export default function TimeSettings() {
  const {
    settings,
    setTimeFormat,
    setCalendarType,
    setWeekStartsOn,
  } = useSettings();

  return (
    <div className="settings-section">
      <section className="settings-group">
        <h2>فرمت ساعت</h2>
        <p>نحوه نمایش ساعت را در هدر و ویجت ساعت انتخاب کن.</p>
        <ChoiceGroup
          label="فرمت ساعت"
          value={settings.timeFormat}
          choices={timeChoices}
          onChange={setTimeFormat}
        />
      </section>

      <section className="settings-group">
        <h2>تقویم پیش‌فرض</h2>
        <p>تقویم اصلی را برای نمایش تاریخ‌ها و نمای تقویم انتخاب کن.</p>
        <ChoiceGroup
          label="تقویم پیش‌فرض"
          value={settings.calendarType}
          choices={calendarChoices}
          onChange={setCalendarType}
        />
      </section>

      <section className="settings-group">
        <h2>شروع هفته</h2>
        <p>روز آغاز هفته را در نمای تقویم مشخص کن.</p>
        <ChoiceGroup
          label="روز آغاز هفته"
          value={settings.weekStartsOn}
          choices={weekChoices}
          onChange={setWeekStartsOn}
        />
      </section>
    </div>
  );
}
