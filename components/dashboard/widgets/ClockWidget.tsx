import { useEffect, useState } from "react";

type ClockMode = "digital" | "analog";

export default function ClockWidget() {
  const [now, setNow] = useState(() => new Date());
  const [mode, setMode] = useState<ClockMode>("digital");

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const time = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  const jalaliDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const gregorianDate = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours() % 12;

  const secondAngle = seconds * 6;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = hours * 30 + minutes * 0.5;

  return (
    <section className="clock-widget" dir="rtl">
      <div className="clock-widget__header">
        <div>
          <span className="clock-widget__eyebrow">زمان اکنون</span>
          <h3 className="clock-widget__title">ساعت و تاریخ</h3>
        </div>

        <div className="clock-widget__modes">
          <button
            type="button"
            className={`clock-widget__mode ${
              mode === "digital" ? "is-active" : ""
            }`}
            onClick={() => setMode("digital")}
            aria-label="نمایش دیجیتال"
            title="دیجیتال"
          >
            ۱۲:۳۰
          </button>

          <button
            type="button"
            className={`clock-widget__mode ${
              mode === "analog" ? "is-active" : ""
            }`}
            onClick={() => setMode("analog")}
            aria-label="نمایش آنالوگ"
            title="آنالوگ"
          >
            ◷
          </button>
        </div>
      </div>

      <div className="clock-widget__body">
        {mode === "digital" ? (
          <div className="clock-widget__digital">
            <div className="clock-widget__time" dir="ltr">
              {time}
            </div>
            <span className="clock-widget__live">
              <span />
              ساعت محلی دستگاه
            </span>
          </div>
        ) : (
          <div className="clock-widget__analog">
            <div className="clock-widget__dial">
              {Array.from({ length: 12 }, (_, index) => {
                const angle = index * 30;

                return (
                  <span
                    key={index}
                    className="clock-widget__number"
                    style={{
                      transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-82px) rotate(-${angle}deg)`,
                    }}
                  >
                    {index === 0 ? "۱۲" : index}
                  </span>
                );
              })}

              <span
                className="clock-widget__hand clock-widget__hand--hour"
                style={{
                  transform: `translateX(-50%) rotate(${hourAngle}deg)`,
                }}
              />

              <span
                className="clock-widget__hand clock-widget__hand--minute"
                style={{
                  transform: `translateX(-50%) rotate(${minuteAngle}deg)`,
                }}
              />

              <span
                className="clock-widget__hand clock-widget__hand--second"
                style={{
                  transform: `translateX(-50%) rotate(${secondAngle}deg)`,
                }}
              />

              <span className="clock-widget__center" />
            </div>
          </div>
        )}
      </div>

      <div className="clock-widget__dates">
        <div className="clock-widget__date-item">
          <span className="clock-widget__date-label">تاریخ شمسی</span>
          <strong>{jalaliDate}</strong>
        </div>

        <div className="clock-widget__date-item">
          <span className="clock-widget__date-label">تاریخ میلادی</span>
          <strong>{gregorianDate}</strong>
        </div>
      </div>
    </section>
  );
}
