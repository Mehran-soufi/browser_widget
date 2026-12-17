import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";

import {
  WEATHER_CITY_CHANGED_EVENT,
  WEATHER_CITY_STORAGE_KEY,
  fetchWeather,
  readWeatherCity,
  type WeatherCity,
  type WeatherData,
} from "./weather/weatherService";

import {
  formatTemperature,
  getWeatherCondition,
} from "./weather/weatherUtils";

import { useSettings } from "./settings/useSettings";

type SearchSection = "tasks" | "notes" | "habits";

type SearchResult = {
  id: number;
  key: string;
  title: string;
  description: string;
  section: SearchSection;
  type: string;
};

type HeaderProps = {
  onNavigate: (section: SearchSection) => void;
};

function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase("fa")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function searchLocalData(query: string): SearchResult[] {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) return [];

  const readData = (key: string): unknown[] => {
    try {
      const value = localStorage.getItem(key);
      const parsed: unknown = value ? JSON.parse(value) : [];

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const tasks = readData("vaghtnegar-tasks");
  const notes = readData("vaghtnegar-notes");
  const habits = readData("vaghtnegar-habits");

  const results: SearchResult[] = [];

  const createSnippet = (value: string, maxLength = 90) => {
    const normalized = value.replace(/\s+/g, " ").trim();

    if (normalized.length <= maxLength) return normalized;

    return `${normalized.slice(0, maxLength)}...`;
  };

  // Tasks
  for (const item of tasks) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("title" in item) ||
      typeof item.title !== "string"
    ) {
      continue;
    }

    if (normalizeText(item.title).includes(normalizedQuery)) {
      const id = "id" in item && typeof item.id === "number" ? item.id : 0;

      const completed =
        "completed" in item && item.completed === true;

      results.push({
        id,
        key: `task-${id}`,
        title: item.title,
        description: completed ? "وظیفه انجام‌شده" : "وظیفه در انتظار انجام",
        section: "tasks",
        type: "وظیفه",
      });
    }
  }

  // Notes
  for (const item of notes) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("title" in item) ||
      typeof item.title !== "string"
    ) {
      continue;
    }

    const content =
      "content" in item && typeof item.content === "string"
        ? item.content
        : "";

    const searchableText = normalizeText(`${item.title} ${content}`);

    if (searchableText.includes(normalizedQuery)) {
      const id = "id" in item && typeof item.id === "number" ? item.id : 0;

      results.push({
        id,
        key: `note-${id}`,
        title: item.title,
        description: createSnippet(content || "یادداشت"),
        section: "notes",
        type: "یادداشت",
      });
    }
  }

  // Habits
  for (const item of habits) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("name" in item) ||
      typeof item.name !== "string"
    ) {
      continue;
    }

    if (normalizeText(item.name).includes(normalizedQuery)) {
      const id = "id" in item && typeof item.id === "number" ? item.id : 0;

      results.push({
        id,
        key: `habit-${id}`,
        title: item.name,
        description: "عادت روزانه",
        section: "habits",
        type: "عادت",
      });
    }
  }

  return results.slice(0, 10);
}

export default function Header({ onNavigate }: HeaderProps) {
  const { settings, setTheme } = useSettings();

  const [time, setTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeResultIndex, setActiveResultIndex] = useState(0);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [weatherSummary, setWeatherSummary] = useState<{
    city: WeatherCity;
    data: WeatherData;
  } | null>(null);

  const searchResults = searchLocalData(searchQuery);

  // Clock
  useEffect(() => {
    const updateTime = () => setTime(new Date());

    updateTime();

    const interval = window.setInterval(updateTime, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // Weather
  useEffect(() => {
    let controller: AbortController | null = null;

    const loadWeather = (selectedCity: WeatherCity) => {
      controller?.abort();
      controller = new AbortController();

      setWeatherSummary(null);

      fetchWeather(selectedCity, controller.signal)
        .then((data) => {
          setWeatherSummary({
            city: selectedCity,
            data,
          });
        })
        .catch((error: unknown) => {
          if (error instanceof Error && error.name !== "AbortError") {
            console.error("Header weather error:", error);
          }
        });
    };

    loadWeather(readWeatherCity());

    const handleCityChange = () => {
      loadWeather(readWeatherCity());
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === WEATHER_CITY_STORAGE_KEY) {
        loadWeather(readWeatherCity());
      }
    };

    window.addEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      controller?.abort();

      window.removeEventListener(
        WEATHER_CITY_CHANGED_EVENT,
        handleCityChange,
      );

      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Ctrl + K
  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();

        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Close search when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const formattedTime = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: settings.timeFormat === "12",
  }).format(time);

  const calendar =
    settings.calendarType === "persian" ? "persian" : "gregory";

  const resolvedTheme =
    settings.theme === "system"
      ? window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark"
      : settings.theme;

  const formattedDate = new Intl.DateTimeFormat(
    `fa-IR-u-ca-${calendar}`,
    {
      weekday: "long",
      day: "numeric",
      month: "long",
    },
  ).format(time);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const selectResult = (result: SearchResult) => {
    onNavigate(result.section);

    setSearchQuery("");
    setIsSearchOpen(false);
    setActiveResultIndex(0);

    searchInputRef.current?.blur();
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (searchResults.length === 0) {
      setIsSearchOpen(true);
      return;
    }

    const selectedResult =
      searchResults[activeResultIndex] ?? searchResults[0];

    if (selectedResult) {
      selectResult(selectedResult);
    }
  };

  const handleSearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Escape") {
      setIsSearchOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsSearchOpen(true);

      setActiveResultIndex((current) =>
        searchResults.length === 0
          ? 0
          : (current + 1) % searchResults.length,
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsSearchOpen(true);

      setActiveResultIndex((current) =>
        searchResults.length === 0
          ? 0
          : (current - 1 + searchResults.length) %
            searchResults.length,
      );
    }
  };

  return (
    <header className="header" dir="rtl">
      <div className="header__start">
        <div className="header__page-info">
          <h1 className="header__title">داشبورد</h1>
          <span className="header__subtitle">
            به وقت‌نگار خوش آمدی
          </span>
        </div>

        <div className="header__datetime">
          <span className="header__clock">{formattedTime}</span>
          <span className="header__date">{formattedDate}</span>
        </div>

        {weatherSummary && (
          <div className="header__weather">
            <span className="header__weather-icon" aria-hidden="true">
              {
                getWeatherCondition(
                  weatherSummary.data.current.weather_code,
                ).icon
              }
            </span>

            <div className="header__weather-info">
              <strong className="header__weather-temperature">
                {formatTemperature(
                  weatherSummary.data.current.temperature_2m,
                  settings.temperatureUnit,
                )}
              </strong>

              <span className="header__weather-city">
                {weatherSummary.city.name}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="header__actions">
        <div
          className="header__search-container"
          ref={searchContainerRef}
        >
          <form
            className="header__search"
            onSubmit={handleSearch}
            onClick={() => {
              searchInputRef.current?.focus();
              setIsSearchOpen(true);
            }}
          >
            <span className="header__search-icon" aria-hidden="true">
              ⌕
            </span>

            <input
              ref={searchInputRef}
              type="search"
              placeholder="جستجو در وقت‌نگار..."
              aria-label="جستجو در وقت‌نگار"
              aria-expanded={isSearchOpen}
              aria-controls="header-search-results"
              value={searchQuery}
              onFocus={() => setIsSearchOpen(true)}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setActiveResultIndex(0);
                setIsSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
            />

            <kbd>Ctrl K</kbd>

            <div className="header__search-tools">
              {searchQuery && (
                <button
                  className="header__search-tool"
                  type="button"
                  aria-label="پاک کردن جستجو"
                  title="پاک کردن"
                  onClick={(event) => {
                    event.stopPropagation();
                    setSearchQuery("");
                    setActiveResultIndex(0);
                    setIsSearchOpen(true);
                    searchInputRef.current?.focus();
                  }}
                >
                  ×
                </button>
              )}

              <button
                className="header__search-submit"
                type="submit"
                aria-label="جستجو"
                title="جستجو"
              >
                ↵
              </button>
            </div>
          </form>

          {isSearchOpen && searchQuery.trim() && (
            <div
              className="header__search-results"
              id="header-search-results"
              role="listbox"
              aria-label="نتایج جستجو"
            >
              {searchResults.length > 0 ? (
                <>
                  <div className="header__search-results-heading">
                    نتایج جستجو
                    <span>{searchResults.length} مورد</span>
                  </div>

                  {searchResults.map((result, index) => (
                    <button
                      key={result.key}
                      type="button"
                      role="option"
                      aria-selected={activeResultIndex === index}
                      className={`header__search-result ${
                        activeResultIndex === index
                          ? "header__search-result--active"
                          : ""
                      }`}
                      onMouseEnter={() =>
                        setActiveResultIndex(index)
                      }
                      onClick={() => selectResult(result)}
                    >
                      <span className="header__search-result-icon">
                        {result.section === "tasks"
                          ? "✓"
                          : result.section === "notes"
                            ? "▤"
                            : "◷"}
                      </span>

                      <span className="header__search-result-content">
                        <strong>{result.title}</strong>
                        <small>{result.description}</small>
                      </span>

                      <span className="header__search-result-type">
                        {result.type}
                      </span>
                    </button>
                  ))}
                </>
              ) : (
                <div className="header__search-empty">
                  <span>⌕</span>
                  <strong>نتیجه‌ای پیدا نشد</strong>
                  <small>
                    عبارت دیگری را در وظایف، یادداشت‌ها یا عادت‌ها امتحان کن.
                  </small>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          className="header__action"
          type="button"
          onClick={toggleTheme}
          aria-label="تغییر تم"
          title="تغییر تم"
        >
          {resolvedTheme === "dark" ? "☀" : "☾"}
        </button>
      </div>
    </header>
  );
}