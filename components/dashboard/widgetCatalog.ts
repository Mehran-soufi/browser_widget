import type { WidgetData } from "./Dashboard";

export const widgetCatalog: WidgetData[] = [
    {
        id: 0,
        type: "clock",
        title: "ساعت و تاریخ",
        description: "نمایش ساعت و تاریخ امروز",
        icon: "◷",
    },
    {
        id: 0,
        type: "tasks",
        title: "فهرست وظایف",
        description: "مدیریت و پیگیری وظایف روزانه",
        icon: "☷",
    },
    {
        id: 0,
        type: "notes",
        title: "یادداشت سریع",
        description: "ثبت یادداشت‌های شخصی",
        icon: "▤",
    },
    {
        id: 0,
        type: "habits",
        title: "پیگیری عادت‌ها",
        description: "ثبت و بررسی عادت‌های روزانه",
        icon: "◉",
    },
];