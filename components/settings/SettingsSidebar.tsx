export type SettingsCategory =
  | "appearance"
  | "weather"
  | "dashboard"
  | "time"
  | "data"
  | "about";

type SettingsSidebarProps = {
  activeCategory: SettingsCategory;
  onSelect: (category: SettingsCategory) => void;
};

const categories: {
  id: SettingsCategory;
  title: string;
  description: string;
  icon: string;
}[] = [
  {
    id: "appearance",
    title: "ظاهر و شخصی‌سازی",
    description: "تم و رنگ‌های برنامه",
    icon: "◐",
  },
  {
    id: "weather",
    title: "هواشناسی",
    description: "شهر و واحد دما",
    icon: "☀",
  },
  {
    id: "dashboard",
    title: "داشبورد و ویجت‌ها",
    description: "مدیریت فضای کاری",
    icon: "▦",
  },
  {
    id: "time",
    title: "زمان و تقویم",
    description: "ساعت و تاریخ",
    icon: "◷",
  },
  {
    id: "data",
    title: "داده‌ها و پشتیبان‌گیری",
    description: "ذخیره و بازیابی اطلاعات",
    icon: "▤",
  },
  {
    id: "about",
    title: "درباره وقت‌نگار",
    description: "نسخه و اطلاعات برنامه",
    icon: "ⓘ",
  },
];

export default function SettingsSidebar({
  activeCategory,
  onSelect,
}: SettingsSidebarProps) {
  return (
    <aside className="settings-sidebar">
      <div className="settings-sidebar__heading">
        <span>دسته‌بندی تنظیمات</span>
      </div>

      <nav className="settings-sidebar__navigation">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`settings-sidebar__item ${
              activeCategory === category.id
                ? "settings-sidebar__item--active"
                : ""
            }`}
            onClick={() => onSelect(category.id)}
          >
            <span className="settings-sidebar__item-icon">{category.icon}</span>

            <span className="settings-sidebar__item-content">
              <strong>{category.title}</strong>
              <small>{category.description}</small>
            </span>

            <span className="settings-sidebar__item-arrow">‹</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
