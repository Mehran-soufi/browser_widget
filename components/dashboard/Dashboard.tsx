import { useEffect, useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Workspace from "./Workspace";
import { widgetCatalog } from "./widgetCatalog";

export type WidgetType =
  | "clock"
  | "tasks"
  | "notes"
  | "habits"
  | "calendar"
  | "pomodoro";

export type WidgetData = {
  id: number;
  type: WidgetType;
  title: string;
  description: string;
  icon: string;
};

const STORAGE_KEY = "vaghtnegar-widgets";

function loadWidgets(): WidgetData[] {
  try {
    const savedWidgets = localStorage.getItem(STORAGE_KEY);

    if (!savedWidgets) return [];

    const parsed = JSON.parse(savedWidgets);

    if (!Array.isArray(parsed)) return [];

    return parsed.map((widget) => ({
      ...widget,
      type: widget.type || "tasks",
    }));
  } catch {
    return [];
  }
}

export default function Dashboard() {
  const [widgets, setWidgets] = useState<WidgetData[]>(loadWidgets);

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

    setWidgets((current) => [...current, newWidget]);
  };

  const removeWidget = (id: number) => {
    setWidgets((current) => current.filter((widget) => widget.id !== id));
  };

  return (
    <div className="dashboard" dir="rtl">
      <Sidebar />

      <div className="dashboard__main">
        <Header />

        <Workspace
          widgets={widgets}
          onAddWidget={addWidget}
          onRemoveWidget={removeWidget}
        />
      </div>
    </div>
  );
}
