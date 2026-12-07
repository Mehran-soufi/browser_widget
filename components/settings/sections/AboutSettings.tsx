export default function AboutSettings() {
  return (
    <div className="settings-section">
      <div className="settings-group">
        <h2>وقت‌نگار</h2>
        <p>فضایی برای مدیریت زمان، برنامه‌ریزی و افزایش بهره‌وری.</p>

        <div className="settings-about">
          <div className="settings-about__logo">
            <img
              src="/icons/vaghtnegar-icon.svg"
              alt="لوگوی وقت‌نگار"
              width={56}
              height={56}
            />
          </div>

          <div>
            <strong>وقت‌نگار V2</strong>
            <span>نسخه ۲٫۰</span>
          </div>
        </div>
      </div>

      <div className="settings-group">
        <h2>اطلاعات پروژه</h2>
        <p>اطلاعات مربوط به نسخه فعلی افزونه.</p>

        <div className="settings-info-row">
          <span>نام برنامه</span>
          <strong>وقت‌نگار</strong>
        </div>

        <div className="settings-info-row">
          <span>نسخه</span>
          <strong>2.0</strong>
        </div>
      </div>
    </div>
  );
}
