export default function TimeSettings() {
  return (
    <div className="settings-section">
      <div className="settings-group">
        <h2>فرمت ساعت</h2>
        <p>نحوه نمایش ساعت در برنامه را انتخاب کن.</p>

        <div className="settings-placeholder">
          <span>۲۴ ساعته یا ۱۲ ساعته</span>
          <small>در مرحله بعد فعال می‌شود.</small>
        </div>
      </div>

      <div className="settings-group">
        <h2>تقویم پیش‌فرض</h2>
        <p>تقویم مورد استفاده در نمایش تاریخ‌ها را انتخاب کن.</p>

        <div className="settings-placeholder">
          <span>شمسی یا میلادی</span>
          <small>در مرحله بعد فعال می‌شود.</small>
        </div>
      </div>

      <div className="settings-group">
        <h2>شروع هفته</h2>
        <p>روز آغاز هفته در تقویم را مشخص کن.</p>

        <div className="settings-placeholder">
          <span>شنبه یا یکشنبه</span>
          <small>در مرحله بعد فعال می‌شود.</small>
        </div>
      </div>
    </div>
  );
}
