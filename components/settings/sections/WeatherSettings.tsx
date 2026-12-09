import { useEffect, useState } from "react";

import { useSettings } from "@/components/dashboard/settings/useSettings";

import {
  WEATHER_CITIES,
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

      setCity(selectedCity);
    }

    window.addEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChanged);

    return () => {
      window.removeEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChanged);
    };
  }, []);

  function handleCityChange(cityId: string) {
    const selectedCity = WEATHER_CITIES.find((item) => item.id === cityId);

    if (!selectedCity) return;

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
      <div className="settings-group">
        <h2>شهر پیش‌فرض</h2>
        <p>
          شهری که اطلاعات آب‌وهوا در داشبورد و صفحه هواشناسی بر اساس آن نمایش
          داده می‌شود.
        </p>

        <div className="settings-placeholder">
          <select
            value={city.id}
            onChange={(event) => handleCityChange(event.target.value)}
            aria-label="انتخاب شهر پیش‌فرض"
          >
            {!WEATHER_CITIES.some((item) => item.id === city.id) && (
              <option value={city.id}>
                {city.name}، {city.country || city.province}
              </option>
            )}

            {WEATHER_CITIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}، {item.province}
              </option>
            ))}
          </select>
        </div>

        <small>
          شهر انتخاب‌شده: {city.name}، {city.country || city.province}
        </small>
      </div>

      <div className="settings-group">
        <h2>واحد دما</h2>
        <p>واحد نمایش دما را در تمام بخش‌های هواشناسی مشخص کن.</p>

        <div className="settings-placeholder">
          <select
            value={settings.temperatureUnit}
            onChange={(event) =>
              setTemperatureUnit(event.target.value as "celsius" | "fahrenheit")
            }
            aria-label="انتخاب واحد دما"
          >
            <option value="celsius">سانتی‌گراد (°C)</option>
            <option value="fahrenheit">فارنهایت (°F)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
