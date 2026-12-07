export default function AppearanceSettings() {
  return (
    <div className="settings-section">
      <div className="settings-group">
        <h2>تم برنامه</h2>
        <p>نحوه نمایش محیط وقت‌نگار را انتخاب کن.</p>

        <div className="settings-placeholder">
          <span>روشن، تاریک و هماهنگ با سیستم</span>
          <small>در مرحله بعد فعال می‌شود.</small>
        </div>
      </div>

      <div className="settings-group">
        <h2>رنگ اصلی برنامه</h2>
        <p>رنگ تأکیدی مورد استفاده در دکمه‌ها و اجزای رابط کاربری.</p>

        <div className="settings-placeholder">
          <span>سبزآبی، آبی، بنفش، سبز و رنگ‌های دیگر</span>
          <small>در مرحله بعد فعال می‌شود.</small>
        </div>
      </div>
    </div>
  );
}
