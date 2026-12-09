import { useEffect, useState } from "react";

import {
  DEFAULT_WEATHER_CITY,
  WEATHER_CITIES,
  fetchWeather,
  readWeatherCity,
  saveWeatherCity,
  type WeatherCity,
  type WeatherData,
  WEATHER_CITY_CHANGED_EVENT,
} from "../weather/weatherService";

import {
  getWeatherCondition,
  formatTemperature,
} from "../weather/weatherUtils";
import { useSettings } from "../settings/useSettings";


function getSavedCity(): WeatherCity {
  try {
    return readWeatherCity();
  } catch {
    return DEFAULT_WEATHER_CITY;
  }
}

export default function WeatherWidget() {
  const { settings } = useSettings();
  const temperatureUnit = settings.temperatureUnit;

  const [city, setCity] = useState<WeatherCity>(getSavedCity);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    function handleCityChanged(event: Event) {
      const customEvent = event as CustomEvent<WeatherCity>;
      const selectedCity = customEvent.detail;

      if (
        !selectedCity ||
        typeof selectedCity.id !== "string" ||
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
          console.error("Weather loading error:", err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [city]);

  function handleCityChange(cityId: string) {
    const selectedCity = WEATHER_CITIES.find((item) => item.id === cityId);

    if (!selectedCity) return;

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

  const condition = weather
    ? getWeatherCondition(weather.current.weather_code)
    : null;

  const today = weather?.daily;

  return (
    <section className="weather-widget" dir="rtl">
      <header className="weather-widget__header">
        <div>
          <h3 className="weather-widget__title">آب‌وهوا</h3>
          <span className="weather-widget__location">
            {city.name}، {city.country || city.province}
          </span>
        </div>

        <select
          className="weather-widget__city-select"
          value={city.id}
          onChange={(event) => handleCityChange(event.target.value)}
          aria-label="انتخاب شهر"
        >
          {!WEATHER_CITIES.some((item) => item.id === city.id) && (
            <option value={city.id}>{city.name}</option>
          )}

          {WEATHER_CITIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </header>

      {loading && (
        <div className="weather-widget__message">
          در حال دریافت اطلاعات آب‌وهوا...
        </div>
      )}

      {!loading && error && (
        <div className="weather-widget__message weather-widget__message--error">
          دریافت اطلاعات آب‌وهوا ناموفق بود.
          <button
            type="button"
            className="weather-widget__retry"
            onClick={() => {
              setWeather(null);
              setLoading(true);
              setError(false);
              setCity({ ...city });
            }}
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {!loading && weather && condition && today && (
        <div className="weather-widget__content">
          <div className="weather-widget__current">
            <span className="weather-widget__icon" aria-hidden="true">
              {condition.icon}
            </span>

            <div>
              <strong className="weather-widget__temperature">
                {formatTemperature(
                  weather.current.temperature_2m,
                  temperatureUnit,
                )}
              </strong>

              <span className="weather-widget__condition">
                {condition.title}
              </span>
            </div>
          </div>

          <div className="weather-widget__range">
            <span>
              کمینه:{" "}
              {formatTemperature(
                today.temperature_2m_min[0] ?? weather.current.temperature_2m,
                temperatureUnit,
              )}
            </span>

            <span>
              بیشینه:{" "}
              {formatTemperature(
                today.temperature_2m_max[0] ?? weather.current.temperature_2m,
                temperatureUnit,
              )}
            </span>
          </div>

          <div className="weather-widget__details">
            <div className="weather-widget__detail">
              <span>رطوبت</span>
              <strong>
                {weather.current.relative_humidity_2m.toLocaleString("fa-IR")}٪
              </strong>
            </div>

            <div className="weather-widget__detail">
              <span>سرعت باد</span>
              <strong>
                {Math.round(weather.current.wind_speed_10m).toLocaleString(
                  "fa-IR",
                )}
                <small> km/h</small>
              </strong>
            </div>

            <div className="weather-widget__detail">
              <span>احتمال بارش</span>
              <strong>
                {(today.precipitation_probability_max[0] ?? 0).toLocaleString(
                  "fa-IR",
                )}
                ٪
              </strong>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
