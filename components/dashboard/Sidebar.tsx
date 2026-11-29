import { useState } from "react";

const navigationItems = [
  { id: "dashboard", label: "داشبورد", icon: "⌂" },
  { id: "tasks", label: "وظایف", icon: "☷" },
  { id: "calendar", label: "تقویم", icon: "▦" },
  { id: "notes", label: "یادداشت‌ها", icon: "▤" },
  { id: "habits", label: "عادت‌ها", icon: "◷" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState("dashboard");

  return (
    <aside
      className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}
      dir="rtl"
    >
      <div className="sidebar__top">
        <div className="sidebar__brand">
          <span className="sidebar__brand-icon">و</span>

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
              onClick={() => setActiveItem(item.id)}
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
          className="sidebar__item"
          title={collapsed ? "تنظیمات" : undefined}
        >
          <span className="sidebar__item-icon">⚙</span>
          {!collapsed && <span className="sidebar__item-label">تنظیمات</span>}
        </button>
      </div>
    </aside>
  );
}
