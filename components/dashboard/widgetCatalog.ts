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
        id: 1,
        type: "tasks",
        title: "فهرست وظایف",
        description: "مدیریت و پیگیری وظایف روزانه",
        icon: "☷",
    },
    {
        id: 2,
        type: "notes",
        title: "یادداشت سریع",
        description: "ثبت یادداشت‌های شخصی",
        icon: "▤",
    },
    {
        id: 3,
        type: "habits",
        title: "پیگیری عادت‌ها",
        description: "ثبت و بررسی عادت‌های روزانه",
        icon: "◉",
    },
    {
        id: 4,
        type: "calendar",
        title: "تقویم شمسی",
        description: "نمایش تقویم و مناسبت‌های رسمی و ملی",
        icon: "▦",
    },
    {
        id: 5,
        type: "pomodoro",
        title: "تایمر تمرکز",
        description: "مدیریت زمان تمرکز و استراحت",
        icon: "◷",
    },
    {
        id: 6,
        type: "weather",
        title: "آب‌وهوا",
        description: "نمایش وضعیت فعلی و پیش‌بینی هوا",
        icon: "☀",
    },
    {
        id: 7,
        type: "prices",
        title: "قیمت ارز و طلا",
        description: "نمایش قیمت روز ارز، طلا و سکه",
        icon: "◈",
    },
];