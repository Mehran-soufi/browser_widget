
import type { WidgetData } from "../../dashboard/Dashboard";

type DashboardSettingsProps = {
  widgets: WidgetData[];
  onToggleWidget: (id: number) => void;
  onMoveWidget: (id: number, direction: -1 | 1) => void;
};

export default function DashboardSettings({
  widgets,
  onToggleWidget,
  onMoveWidget,
}: DashboardSettingsProps) {
  return (
    <div className="settings-section">
      <div className="settings-group">
        <h2>مدیریت ویجت‌ها</h2>
        <p>
          ویجت‌های داشبورد را فعال یا مخفی کن و ترتیب نمایش آن‌ها را تغییر بده.
        </p>

        {widgets.length === 0 ? (
          <div className="settings-placeholder">
            <span>هنوز ویجتی به داشبورد اضافه نکرده‌ای.</span>
            <small>
              ابتدا از داشبورد یک ویجت اضافه کن تا اینجا بتوانی مدیریتش کنی.
            </small>
          </div>
        ) : (
          <div className="dashboard-settings__list">
            {widgets.map((widget, index) => {
              const isVisible = widget.visible !== false;

              return (
                <article
                  className={`dashboard-settings__item ${
                    !isVisible ? "dashboard-settings__item--hidden" : ""
                  }`}
                  key={widget.id}
                >
                  <div className="dashboard-settings__item-info">
                    <span className="dashboard-settings__item-icon">
                      {widget.icon}
                    </span>

                    <div className="dashboard-settings__item-content">
                      <strong>{widget.title}</strong>
                      <small>{widget.description}</small>
                    </div>
                  </div>

                  <div className="dashboard-settings__item-actions">
                    <span
                      className={`dashboard-settings__status ${
                        isVisible
                          ? "dashboard-settings__status--active"
                          : "dashboard-settings__status--hidden"
                      }`}
                    >
                      {isVisible ? "فعال" : "مخفی"}
                    </span>

                    <button
                      className="dashboard-settings__action"
                      type="button"
                      onClick={() => onMoveWidget(widget.id, -1)}
                      disabled={index === 0}
                      aria-label={`انتقال ${widget.title} به بالا`}
                      title="انتقال به بالا"
                    >
                      ↑
                    </button>

                    <button
                      className="dashboard-settings__action"
                      type="button"
                      onClick={() => onMoveWidget(widget.id, 1)}
                      disabled={index === widgets.length - 1}
                      aria-label={`انتقال ${widget.title} به پایین`}
                      title="انتقال به پایین"
                    >
                      ↓
                    </button>

                    <button
                      className={`dashboard-settings__toggle ${
                        isVisible
                          ? "dashboard-settings__toggle--active"
                          : ""
                      }`}
                      type="button"
                      onClick={() => onToggleWidget(widget.id)}
                      aria-pressed={isVisible}
                    >
                      {isVisible ? "مخفی کردن" : "فعال کردن"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
