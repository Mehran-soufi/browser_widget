import { useState } from "react";
import type { DashboardSection } from "./Dashboard";

type SidebarProps = {
  activeItem: DashboardSection;
  onSelect: (section: DashboardSection) => void;
};

const navigationItems: {
  id: DashboardSection;
  label: string;
  icon: string;
}[] = [
  { id: "dashboard", label: "داشبورد", icon: "⌂" },
  { id: "tasks", label: "وظایف", icon: "☷" },
  { id: "calendar", label: "تقویم", icon: "▦" },
  { id: "notes", label: "یادداشت‌ها", icon: "▤" },
  { id: "habits", label: "عادت‌ها", icon: "◷" },
  { id: "weather", label: "هواشناسی", icon: "☀" },
  { id: "prices", label: "قیمت ارز و طلا", icon: "◈" },
];

export default function Sidebar({ activeItem, onSelect }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}
      dir="rtl"
    >
      <div className="sidebar__top">
        <div className="sidebar__brand">
          <img
            src="/icons/vaghtnegar-icon.svg"
            alt="وقت‌نگار"
            width={40}
            height={40}
          />
          {!collapsed && <span className="sidebar__brand-name">وقت‌نگار</span>}
        </div>

        <button
          className="sidebar__toggle"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "باز کردن منو" : "جمع کردن منو"}
          title={collapsed ? "باز کردن منو" : "جمع کردن منو"}
        >
          {collapsed ? "‹" : "›"}
        </button>
      </div>

      <div className="sidebar__section">
        {!collapsed && (
          <span className="sidebar__section-title">فضای کاری</span>
        )}

        <nav className="sidebar__navigation">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar__item ${
                activeItem === item.id ? "sidebar__item--active" : ""
              }`}
              onClick={() => onSelect(item.id)}
              title={collapsed ? item.label : undefined}
            >
              <span className="sidebar__item-icon">{item.icon}</span>
              {!collapsed && (
                <span className="sidebar__item-label">{item.label}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar__bottom">
        <button
          className={`sidebar__item ${
            activeItem === "settings" ? "sidebar__item--active" : ""
          }`}
          onClick={() => onSelect("settings")}
          title={collapsed ? "تنظیمات" : undefined}
        >
          <span className="sidebar__item-icon">⚙</span>
          {!collapsed && <span className="sidebar__item-label">تنظیمات</span>}
        </button>
      </div>
    </aside>
  );
}
