import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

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

type SpeechRecognitionResult = {
  transcript: string;
};

type SpeechRecognitionEvent = {
  results: ArrayLike<ArrayLike<SpeechRecognitionResult>>;
};

type SpeechRecognitionInstance = {
  lang: string;
  start: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

export default function Header() {
  const { settings, setTheme } = useSettings();

  const [time, setTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [weatherSummary, setWeatherSummary] = useState<{
    city: WeatherCity;
    data: WeatherData;
  } | null>(null);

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
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => window.removeEventListener("keydown", handleShortcut);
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

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      searchInputRef.current?.focus();
      return;
    }

    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleVoiceSearch = () => {
    const speechWindow = window as SpeechRecognitionWindow;
    const SpeechRecognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      window.alert("مرورگر شما از جستجوی صوتی پشتیبانی نمی‌کند.");
      return;
    }

    const recognition = new SpeechRecognition();
    const searchTab = window.open("about:blank", "_blank");
    let hasTranscript = false;

    recognition.lang = "fa-IR";

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;

      if (!transcript) return;

      hasTranscript = true;
      setSearchQuery(transcript);

      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(transcript)}`;

      if (searchTab && !searchTab.closed) {
        searchTab.location.href = searchUrl;
      } else {
        window.open(searchUrl, "_blank", "noopener,noreferrer");
      }
    };

    recognition.onerror = () => {
      searchTab?.close();
      setIsListening(false);
    };

    recognition.onend = () => {
      if (!hasTranscript) searchTab?.close();
      setIsListening(false);
    };

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      searchTab?.close();
      setIsListening(false);
    }
  };

  const handleLensSearch = () => {
    window.open("https://lens.google.com/", "_blank", "noopener,noreferrer");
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
        <div className="header__search-container">
          <form
            className={`header__search ${isListening ? "header__search--listening" : ""}`}
            onSubmit={handleSearch}
            onClick={() => {
              searchInputRef.current?.focus();
            }}
          >
            <span className="header__search-icon" aria-hidden="true">
              ⌕
            </span>

            <input
              ref={searchInputRef}
              type="search"
              placeholder="در گوگل جستجو کن..."
              aria-label="جستجو در گوگل"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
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
                    searchInputRef.current?.focus();
                  }}
                >
                  ×
                </button>
              )}

              <button
                className="header__search-tool"
                type="button"
                aria-label="جستجوی صوتی"
                title={isListening ? "در حال شنیدن..." : "جستجوی صوتی"}
                onClick={(event) => {
                  event.stopPropagation();
                  handleVoiceSearch();
                }}
              >
                {isListening ? "●" : "🎙"}
              </button>

              <button
                className="header__search-tool"
                type="button"
                aria-label="Google Lens"
                title="Google Lens"
                onClick={(event) => {
                  event.stopPropagation();
                  handleLensSearch();
                }}
              >
                ◈
              </button>

              <button
                className="header__search-submit"
                type="submit"
                aria-label="جستجو در گوگل"
                title="جستجو در گوگل"
              >
                ↵
              </button>
            </div>
          </form>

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
