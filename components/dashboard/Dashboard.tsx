import { useEffect, useState } from "react";

import Header from "./Header";
import Sidebar from "./Sidebar";
import Workspace from "./Workspace";
import { widgetCatalog } from "./widgetCatalog";
import { SettingsProvider } from "./settings/SettingsProvider";

export type WidgetType =
  | "clock"
  | "tasks"
  | "notes"
  | "habits"
  | "calendar"
  | "pomodoro"
  | "weather"
  | "prices";

export type DashboardSection =
  | "dashboard"
  | "tasks"
  | "calendar"
  | "notes"
  | "habits"
  | "weather"
  | "prices"
  | "settings";

export type WidgetData = {
  id: number;
  type: WidgetType;
  title: string;
  description: string;
  icon: string;
  visible?: boolean;
};

const STORAGE_KEY = "vaghtnegar-widgets";

function loadWidgets(): WidgetData[] {
  try {
    const savedWidgets = localStorage.getItem(STORAGE_KEY);

    if (!savedWidgets) return [];

    const parsed: unknown = JSON.parse(savedWidgets);

    if (!Array.isArray(parsed)) return [];

    return parsed.map((widget) => ({
      ...widget,
      type: widget.type || "tasks",
      visible: widget.visible !== false,
    }));
  } catch {
    return [];
  }
}

export default function Dashboard() {
  const [widgets, setWidgets] = useState<WidgetData[]>(loadWidgets);

  const [activeSection, setActiveSection] =
    useState<DashboardSection>("dashboard");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets));
  }, [widgets]);

  const addWidget = (type: WidgetType) => {
    const selectedWidget = widgetCatalog.find((widget) => widget.type === type);

    if (!selectedWidget) return;

    const newWidget: WidgetData = {
      ...selectedWidget,
      id: Date.now(),
    };

    setWidgets((current) =>
      current.some((widget) => widget.type === type)
        ? current
        : [...current, newWidget],
    );
  };

  const removeWidget = (id: number) => {
    setWidgets((current) => current.filter((widget) => widget.id !== id));
  };

  const toggleWidget = (id: number) => {
    setWidgets((current) =>
      current.map((widget) =>
        widget.id === id
          ? { ...widget, visible: widget.visible === false }
          : widget,
      ),
    );
  };

  const moveWidget = (id: number, direction: -1 | 1) => {
    setWidgets((current) => {
      const currentIndex = current.findIndex((widget) => widget.id === id);

      const nextIndex = currentIndex + direction;

      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= current.length) {
        return current;
      }

      const reordered = [...current];

      const currentWidget = reordered[currentIndex];
      const nextWidget = reordered[nextIndex];

      if (!currentWidget || !nextWidget) return current;

      reordered[currentIndex] = nextWidget;
      reordered[nextIndex] = currentWidget;

      return reordered;
    });
  };

  return (
    <SettingsProvider>
      <div className="dashboard" dir="rtl">
        <Sidebar activeItem={activeSection} onSelect={setActiveSection} />

        <div className="dashboard__main">
          <Header onNavigate={setActiveSection} />

          <Workspace
            widgets={widgets}
            onAddWidget={addWidget}
            onRemoveWidget={removeWidget}
            onToggleWidget={toggleWidget}
            onMoveWidget={moveWidget}
            onNavigate={setActiveSection}
            activeSection={activeSection}
          />
        </div>
      </div>
    </SettingsProvider>
  );
}
