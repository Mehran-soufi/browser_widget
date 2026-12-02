import { useEffect, useState } from "react";

import {
  searchWeatherCities,
  type WeatherCity,
  type WeatherCitySearchResult,
} from "./weatherService";

import "./weather-city-search.css";

type Props = {
  city: WeatherCity;
  onSelect: (city: WeatherCity) => void;
};

export default function WeatherCitySearch({ city, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<WeatherCitySearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const value = query.trim();

    if (value.length < 2) {
      return;
    }

    const controller = new AbortController();

    const timeoutId = window.setTimeout(async () => {
      setLoading(true);
      setError(false);

      try {
        const cities = await searchWeatherCities(value, controller.signal);

        if (!controller.signal.aborted) {
          setResults(cities);
          setIsOpen(true);
        }
      } catch {
        if (!controller.signal.aborted) {
          setResults([]);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  function handleSelect(selectedCity: WeatherCity) {
    onSelect(selectedCity);
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setError(false);
  }

  function handleQueryChange(nextValue: string) {
    setQuery(nextValue);

    if (nextValue.trim().length < 2) {
      setResults([]);
      setLoading(false);
      setError(false);
      setIsOpen(false);
    }
  }

  return (
    <div className="weather-city-search">
      <label className="weather-city-search__label">جستجوی شهر</label>

      <div className="weather-city-search__field">
        <input
          type="search"
          value={query}
          placeholder="نام شهر را وارد کنید..."
          aria-label="جستجوی شهر"
          aria-expanded={isOpen}
          onFocus={() => {
            if (results.length > 0) {
              setIsOpen(true);
            }
          }}
         onChange={(event) => handleQueryChange(event.target.value)}
        />

        {loading && (
          <span className="weather-city-search__status">در حال جستجو...</span>
        )}
      </div>

      {isOpen && query.trim().length >= 2 && (
        <div className="weather-city-search__results">
          {error && (
            <div className="weather-city-search__message">
              جستجوی شهر ناموفق بود. دوباره تلاش کنید.
            </div>
          )}

          {!loading && !error && results.length === 0 && (
            <div className="weather-city-search__message">
              شهری با این نام پیدا نشد.
            </div>
          )}

          {results.map((result) => (
            <button
              type="button"
              key={result.id}
              className="weather-city-search__result"
              onClick={() => handleSelect(result)}
            >
              <span className="weather-city-search__result-name">
                {result.name}
              </span>

              <span className="weather-city-search__result-location">
                {[result.province, result.country]
                  .filter(Boolean)
                  .filter(
                    (value, index, array) => array.indexOf(value) === index,
                  )
                  .join("، ")}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="weather-city-search__selected">
        شهر انتخاب‌شده:{" "}
        <strong>
          {city.name}
          {city.country ? `، ${city.country}` : `، ${city.province}`}
        </strong>
      </div>
    </div>
  );
}
