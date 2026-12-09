import { useEffect, useMemo, useState } from "react";

import {
  readWeatherCity,
  saveWeatherCity,
  WEATHER_CITY_CHANGED_EVENT,
  fetchWeather,
  type WeatherCity,
  type WeatherData,
} from "./weatherService";

import {
  convertTemperature,
  formatTemperature,
  formatWeatherDay,
  formatWeatherHour,
  getWeatherCondition,
} from "./weatherUtils";

import WeatherCitySearch from "./WeatherCitySearch";

import "./weather-page.css";
import { useSettings } from "../settings/useSettings";

function getCurrentTehranHour() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}`;
}

function getChartStep(range: number) {
  const roughStep = range / 5;

  if (roughStep <= 1) return 1;
  if (roughStep <= 2) return 2;
  if (roughStep <= 5) return 5;
  if (roughStep <= 10) return 10;
  if (roughStep <= 20) return 20;

  return Math.ceil(roughStep / 10) * 10;
}

export default function WeatherPage() {
  const [city, setCity] = useState<WeatherCity>(readWeatherCity);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [chartRange, setChartRange] = useState<12 | 24>(24);
  const { settings } = useSettings();
  const temperatureUnit = settings.temperatureUnit;

  useEffect(() => {
    const controller = new AbortController();

    fetchWeather(city, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setWeather(data);
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(true);
          console.error("Weather page loading error:", err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [city]);

  useEffect(() => {
    function handleCityChanged(event: Event) {
      const customEvent = event as CustomEvent<WeatherCity>;
      const selectedCity = customEvent.detail;

      if (
        !selectedCity ||
        typeof selectedCity.lat !== "number" ||
        typeof selectedCity.lon !== "number"
      ) {
        return;
      }

      setWeather(null);
      setLoading(true);
      setError(false);
      setCity(selectedCity);
    }

    window.addEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChanged);

    return () => {
      window.removeEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChanged);
    };
  }, []);

  function handleCityChange(selectedCity: WeatherCity) {
    setWeather(null);
    setLoading(true);
    setError(false);
    setCity(selectedCity);

    saveWeatherCity(selectedCity);

    window.dispatchEvent(
      new CustomEvent<WeatherCity>(WEATHER_CITY_CHANGED_EVENT, {
        detail: selectedCity,
      }),
    );
  }

  function handleRetry() {
    setWeather(null);
    setLoading(true);
    setError(false);
    setCity({ ...city });
  }

  const hourlyForecast = useMemo(() => {
    if (!weather) return [];

    const currentHour = getCurrentTehranHour();

    const startIndex = weather.hourly.time.findIndex((time) =>
      time.startsWith(currentHour),
    );

    const start = startIndex >= 0 ? startIndex : 0;

    return weather.hourly.time
      .slice(start, start + chartRange)
      .map((time, index) => {
        const i = start + index;

        return {
          time,
          temperature: convertTemperature(
            weather.hourly.temperature_2m[i] ?? 0,
            temperatureUnit,
          ),
          code: weather.hourly.weather_code[i] ?? 0,
          precipitation: weather.hourly.precipitation_probability[i] ?? 0,
          humidity: weather.hourly.relative_humidity_2m[i] ?? 0,
          wind: weather.hourly.wind_speed_10m[i] ?? 0,
        };
      });
  }, [weather, chartRange, temperatureUnit]);

  const chartScale = useMemo(() => {
    if (hourlyForecast.length === 0) {
      return {
        min: 0,
        max: 10,
        ticks: [] as number[],
      };
    }

    const values = hourlyForecast.map((item) => item.temperature);

    const dataMin = Math.min(...values) - 2;
    const dataMax = Math.max(...values) + 2;

    const step = getChartStep(dataMax - dataMin);

    const min = Math.floor(dataMin / step) * step;
    const max = Math.ceil(dataMax / step) * step;

    const ticks: number[] = [];

    for (let value = min; value <= max; value += step) {
      ticks.push(value);
    }

    return { min, max, ticks };
  }, [hourlyForecast]);

  const chartPoints = useMemo(() => {
    if (hourlyForecast.length === 0) return [];

    const values = hourlyForecast.map((item) => item.temperature);

    const range = chartScale.max - chartScale.min || 1;

    const chartLeft = 75;
    const chartRight = 770;
    const chartTop = 40;
    const chartBottom = 180;

    return values.map((value, index) => ({
      x:
        chartLeft +
        (index / Math.max(values.length - 1, 1)) * (chartRight - chartLeft),
      y:
        chartBottom -
        ((value - chartScale.min) / range) * (chartBottom - chartTop),
      value,
    }));
  }, [hourlyForecast, chartScale]);

  const condition = weather
    ? getWeatherCondition(weather.current.weather_code)
    : null;

  if (loading) {
    return (
      <main className="weather-page" dir="rtl">
        <div className="weather-page__message">
          در حال دریافت اطلاعات آب‌وهوا...
        </div>
      </main>
    );
  }

  if (error || !weather || !condition) {
    return (
      <main className="weather-page" dir="rtl">
        <div className="weather-page__message weather-page__message--error">
          دریافت اطلاعات هواشناسی ناموفق بود.
          <button type="button" onClick={handleRetry}>
            تلاش مجدد
          </button>
        </div>
      </main>
    );
  }

  const today = weather.daily;

  return (
    <main className="weather-page" dir="rtl">
      <header className="weather-page__header">
        <div>
          <span className="weather-page__eyebrow">گزارش وضعیت جوی</span>
          <h2>هواشناسی</h2>
          <p>پیش‌بینی و بررسی وضعیت آب‌وهوا</p>
        </div>

        <div className="weather-page__city-picker">
          <WeatherCitySearch city={city} onSelect={handleCityChange} />
        </div>
      </header>

      <section className="weather-page__current">
        <div className="weather-page__current-main">
          <div>
            <span className="weather-page__city-name">
              {city.name}، {city.country || city.province}
            </span>

            <strong className="weather-page__temperature">
              {formatTemperature(
                weather.current.temperature_2m,
                temperatureUnit,
              )}
            </strong>

            <span className="weather-page__condition">{condition.title}</span>
          </div>

          <span className="weather-page__current-icon" aria-hidden="true">
            {condition.icon}
          </span>
        </div>

        <div className="weather-page__current-details">
          <div>
            <span>رطوبت</span>
            <strong>
              {weather.current.relative_humidity_2m.toLocaleString("fa-IR")}٪
            </strong>
          </div>

          <div>
            <span>سرعت باد</span>
            <strong>
              {Math.round(weather.current.wind_speed_10m).toLocaleString(
                "fa-IR",
              )}
              <small> km/h</small>
            </strong>
          </div>

          <div>
            <span>بیشینه امروز</span>
            <strong>
              {formatTemperature(
                today.temperature_2m_max[0] ?? 0,
                temperatureUnit,
              )}
            </strong>
          </div>

          <div>
            <span>کمینه امروز</span>
            <strong>
              {formatTemperature(
                today.temperature_2m_min[0] ?? 0,
                temperatureUnit,
              )}
            </strong>
          </div>
        </div>
      </section>

      <section className="weather-page__section">
        <div className="weather-page__section-header">
          <div>
            <h3>پیش‌بینی ساعتی</h3>
            <p>وضعیت هوا در ساعات آینده</p>
          </div>

          <span className="weather-page__section-note">
            {chartRange.toLocaleString("fa-IR")} ساعت آینده
          </span>
        </div>

        <div className="weather-page__hourly">
          {hourlyForecast.map((item) => {
            const itemCondition = getWeatherCondition(item.code);

            return (
              <article className="weather-page__hour" key={item.time}>
                <span>{formatWeatherHour(item.time)}</span>

                <strong aria-label={itemCondition.title}>
                  {itemCondition.icon}
                </strong>

                <b>{formatTemperature(item.temperature,temperatureUnit)}</b>

                <small>
                  بارش {item.precipitation.toLocaleString("fa-IR")}٪
                </small>
              </article>
            );
          })}
        </div>
      </section>

      <section className="weather-page__section">
        <div className="weather-page__section-header">
          <div>
            <h3>نمودار تغییرات دما</h3>
            <p>روند دما در ساعات آینده</p>
          </div>

          <div className="weather-page__chart-controls">
            <button
              type="button"
              className={chartRange === 12 ? "is-active" : ""}
              onClick={() => setChartRange(12)}
            >
              ۱۲ ساعت
            </button>

            <button
              type="button"
              className={chartRange === 24 ? "is-active" : ""}
              onClick={() => setChartRange(24)}
            >
              ۲۴ ساعت
            </button>
          </div>
        </div>

        <div className="weather-page__chart">
          {chartPoints.length > 1 ? (
            <svg
              viewBox="0 0 800 220"
              role="img"
              aria-label={`نمودار تغییرات دما بر حسب ${
                temperatureUnit === "celsius" ? "سانتی‌گراد" : "فارنهایت"
              }`}
            >
              <defs>
                <linearGradient
                  id="weather-chart-fill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--color-accent)"
                    stopOpacity="0.25"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-accent)"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {chartScale.ticks.map((temperature) => {
                const range = chartScale.max - chartScale.min || 1;

                const y = 180 - ((temperature - chartScale.min) / range) * 140;

                return (
                  <g key={temperature}>
                    <line
                      x1="75"
                      x2="770"
                      y1={y}
                      y2={y}
                      className="weather-page__chart-grid"
                    />

                    <text
                      x="60"
                      y={y + 4}
                      textAnchor="end"
                      className="weather-page__chart-y-label"
                    >
                      {temperature.toLocaleString("fa-IR")}°
                    </text>
                  </g>
                );
              })}

              <polygon
                points={`75,180 ${chartPoints
                  .map((point) => `${point.x},${point.y}`)
                  .join(" ")} 770,180`}
                fill="url(#weather-chart-fill)"
              />

              <polyline
                points={chartPoints
                  .map((point) => `${point.x},${point.y}`)
                  .join(" ")}
                className="weather-page__chart-line"
              />

              {chartPoints.map((point, index) => (
                <circle
                  key={index}
                  cx={point.x}
                  cy={point.y}
                  r="4"
                  className="weather-page__chart-dot"
                />
              ))}
            </svg>
          ) : (
            <p>اطلاعات کافی برای رسم نمودار وجود ندارد.</p>
          )}

          <div className="weather-page__chart-labels">
            {hourlyForecast
              .filter((_, index) => index % (chartRange === 12 ? 3 : 4) === 0)
              .map((item) => (
                <span key={item.time}>{formatWeatherHour(item.time)}</span>
              ))}
          </div>
        </div>
      </section>

      <section className="weather-page__section">
        <div className="weather-page__section-header">
          <div>
            <h3>پیش‌بینی هفت روز آینده</h3>
            <p>بررسی وضعیت جوی روزهای آینده</p>
          </div>
        </div>

        <div className="weather-page__daily">
          {today.time.map((date, index) => {
            const dayCondition = getWeatherCondition(
              today.weather_code[index] ?? 0,
            );

            return (
              <article className="weather-page__day" key={date}>
                <span className="weather-page__day-name">
                  {formatWeatherDay(date)}
                </span>

                <span className="weather-page__day-icon">
                  {dayCondition.icon}
                </span>

                <span className="weather-page__day-condition">
                  {dayCondition.title}
                </span>

                <span className="weather-page__day-rain">
                  بارش{" "}
                  {(
                    today.precipitation_probability_max[index] ?? 0
                  ).toLocaleString("fa-IR")}
                  ٪
                </span>

                <div className="weather-page__day-temperatures">
                  <strong>
                    {formatTemperature(today.temperature_2m_max[index] ?? 0,temperatureUnit)}
                  </strong>

                  <span>
                    {formatTemperature(today.temperature_2m_min[index] ?? 0,temperatureUnit)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
