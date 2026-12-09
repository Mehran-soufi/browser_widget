import { useState } from "react";

import SettingsSidebar, { type SettingsCategory } from "./SettingsSidebar";

import AppearanceSettings from "./sections/AppearanceSettings";
import WeatherSettings from "./sections/WeatherSettings";
import DashboardSettings from "./sections/DashboardSettings";
import TimeSettings from "./sections/TimeSettings";
import DataSettings from "./sections/DataSettings";
import AboutSettings from "./sections/AboutSettings";
import type { WidgetData } from "../dashboard/Dashboard";

type SettingsPageProps = {
  widgets: WidgetData[];
  onToggleWidget: (id: number) => void;
  onMoveWidget: (id: number, direction: -1 | 1) => void;
};

const sectionContent: Record<
  SettingsCategory,
  {
    title: string;
    description: string;
    component: React.ReactNode;
  }
> = {
  appearance: {
    title: "ظاهر و شخصی‌سازی",
    description: "ظاهر وقت‌نگار را مطابق سلیقه خودت تنظیم کن.",
    component: <AppearanceSettings />,
  },
  weather: {
    title: "هواشناسی",
    description: "تنظیمات مربوط به شهر و نمایش اطلاعات آب‌وهوا.",
    component: <WeatherSettings />,
  },
  dashboard: {
    title: "داشبورد و ویجت‌ها",
    description: "فضای کاری خودت را مدیریت و شخصی‌سازی کن.",
    component: null,
  },
  time: {
    title: "زمان و تقویم",
    description: "تنظیم ساعت، تاریخ و شیوه نمایش تقویم.",
    component: <TimeSettings />,
  },
  data: {
    title: "داده‌ها و پشتیبان‌گیری",
    description: "مدیریت اطلاعات و تنظیمات ذخیره‌شده.",
    component: <DataSettings />,
  },
  about: {
    title: "درباره وقت‌نگار",
    description: "اطلاعات نسخه و پروژه وقت‌نگار.",
    component: <AboutSettings />,
  },
};

export default function SettingsPage({
  widgets,
  onToggleWidget,
  onMoveWidget,
}: SettingsPageProps) {
  const [activeCategory, setActiveCategory] =
    useState<SettingsCategory>("appearance");

  const currentSection = sectionContent[activeCategory];

  return (
    <main className="settings-page" dir="rtl">
      <div className="settings-page__layout">
        <SettingsSidebar
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />

        <section className="settings-content">
          <header className="settings-content__header">
            <div>
              <span className="settings-content__eyebrow">
                تنظیمات وقت‌نگار
              </span>

              <h1>{currentSection.title}</h1>

              <p>{currentSection.description}</p>
            </div>

            <div className="settings-content__icon">⚙</div>
          </header>

          <div className="settings-content__body">
            {activeCategory === "dashboard" ? (
              <DashboardSettings
                widgets={widgets}
                onToggleWidget={onToggleWidget}
                onMoveWidget={onMoveWidget}
              />
            ) : (
              currentSection.component
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
