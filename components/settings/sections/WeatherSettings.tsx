export default function WeatherSettings() {
  return (
    <div className="settings-section">
      <div className="settings-group">
        <h2>شهر پیش‌فرض</h2>
        <p>شهری که اطلاعات آب‌وهوای آن در داشبورد و سربرگ نمایش داده می‌شود.</p>

        <div className="settings-placeholder">
          <span>انتخاب شهر</span>
          <small>در مرحله بعد به سرویس هواشناسی متصل می‌شود.</small>
        </div>
      </div>

      <div className="settings-group">
        <h2>واحد دما</h2>
        <p>واحد نمایش دمای هوا را مشخص کن.</p>

        <div className="settings-placeholder">
          <span>سانتی‌گراد (°C) و فارنهایت (°F)</span>
          <small>در مرحله بعد فعال می‌شود.</small>
        </div>
      </div>
    </div>
  );
}
