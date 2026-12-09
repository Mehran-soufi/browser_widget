import { useEffect, useState } from "react";

import { useSettings } from "@/components/dashboard/settings/useSettings";
import WeatherCitySearch from "@/components/dashboard/weather/WeatherCitySearch";

import {
  readWeatherCity,
  saveWeatherCity,
  WEATHER_CITY_CHANGED_EVENT,
  type WeatherCity,
} from "../../dashboard/weather/weatherService";

export default function WeatherSettings() {
  const { settings, setTemperatureUnit } = useSettings();
  const [city, setCity] = useState<WeatherCity>(readWeatherCity);

  useEffect(() => {
    function handleCityChanged(event: Event) {
      const selectedCity = (event as CustomEvent<WeatherCity>).detail;

      if (
        !selectedCity ||
        typeof selectedCity.id !== "string" ||
        typeof selectedCity.lat !== "number" ||
        typeof selectedCity.lon !== "number"
      ) {
        return;
      }

      setCity(selectedCity);
    }

    window.addEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChanged);
    return () => {
      window.removeEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChanged);
    };
  }, []);

  function handleCityChange(selectedCity: WeatherCity) {
    setCity(selectedCity);
    saveWeatherCity(selectedCity);
    window.dispatchEvent(
      new CustomEvent<WeatherCity>(WEATHER_CITY_CHANGED_EVENT, {
        detail: selectedCity,
      }),
    );
  }

  return (
    <div className="settings-section">
      <section className="settings-group">
        <h2>شهر پیش‌فرض</h2>
        <p>
          شهری که اطلاعات آب‌وهوا در داشبورد و صفحه هواشناسی بر اساس آن نمایش
          داده می‌شود.
        </p>
        <WeatherCitySearch city={city} onSelect={handleCityChange} />
      </section>

      <section className="settings-group">
        <h2>واحد دما</h2>
        <p>واحد نمایش دما را در تمام بخش‌های هواشناسی مشخص کن.</p>

        <div className="weather-settings__units" role="group" aria-label="انتخاب واحد دما">
          <button
            type="button"
            className={`weather-settings__unit${settings.temperatureUnit === "celsius" ? " weather-settings__unit--active" : ""}`}
            aria-pressed={settings.temperatureUnit === "celsius"}
            onClick={() => setTemperatureUnit("celsius")}
          >
            <span className="weather-settings__unit-symbol">°C</span>
            <span className="weather-settings__unit-copy">
              <strong>سانتی‌گراد</strong>
              <small>نمایش دما بر پایه سلسیوس</small>
            </span>
            <span className="weather-settings__unit-check" aria-hidden="true">
              {settings.temperatureUnit === "celsius" ? "✓" : ""}
            </span>
          </button>

          <button
            type="button"
            className={`weather-settings__unit${settings.temperatureUnit === "fahrenheit" ? " weather-settings__unit--active" : ""}`}
            aria-pressed={settings.temperatureUnit === "fahrenheit"}
            onClick={() => setTemperatureUnit("fahrenheit")}
          >
            <span className="weather-settings__unit-symbol">°F</span>
            <span className="weather-settings__unit-copy">
              <strong>فارنهایت</strong>
              <small>نمایش دما بر پایه فارنهایت</small>
            </span>
            <span className="weather-settings__unit-check" aria-hidden="true">
              {settings.temperatureUnit === "fahrenheit" ? "✓" : ""}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
