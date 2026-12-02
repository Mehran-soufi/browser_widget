import { useEffect, useRef, useState } from "react";

import {
  WEATHER_CITIES,
  WEATHER_CITY_CHANGED_EVENT,
  WEATHER_CITY_STORAGE_KEY,
  fetchWeather,
  type WeatherCity,
  type WeatherData,
} from "./weather/weatherService";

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
  const [time, setTime] = useState(new Date());
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      const savedTheme = localStorage.getItem("vaghtnegar-theme");

      return savedTheme === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [weatherSummary, setWeatherSummary] = useState<{
    city: WeatherCity;
    data: WeatherData;
  } | null>(null);

  useEffect(() => {
    const updateTime = () => setTime(new Date());

    updateTime();

    const interval = window.setInterval(updateTime, 1000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let controller: AbortController | null = null;

    const loadWeather = (cityId: string | null) => {
      const selectedCity =
        WEATHER_CITIES.find((item) => item.id === cityId) ??
        WEATHER_CITIES.find((item) => item.id === "tehran");

      if (!selectedCity) return;

      controller?.abort();
      controller = new AbortController();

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

    const savedCity = localStorage.getItem(WEATHER_CITY_STORAGE_KEY);
    loadWeather(savedCity);

    const handleCityChange = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      loadWeather(customEvent.detail);
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === WEATHER_CITY_STORAGE_KEY) {
        loadWeather(event.newValue);
      }
    };

    window.addEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChange);

    window.addEventListener("storage", handleStorageChange);

    return () => {
      controller?.abort();

      window.removeEventListener(WEATHER_CITY_CHANGED_EVENT, handleCityChange);

      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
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
    hour12: false,
  }).format(time);

  const formattedDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(time);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";

    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;

    try {
      localStorage.setItem("vaghtnegar-theme", nextTheme);
    } catch {
      // اگر ذخیره‌سازی در دسترس نبود، تغییر تم همچنان اعمال می‌شود.
    }
  };

  const handleSearch = (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      searchInputRef.current?.focus();
      return;
    }

    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;

    window.open(searchUrl, "_blank", "noopener,noreferrer");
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

    recognition.lang = "fa-IR";

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;

      if (!transcript) {
        setIsListening(false);
        return;
      }

      setSearchQuery(transcript);

      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(transcript)}`;
      window.open(searchUrl, "_blank", "noopener,noreferrer");
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
    setIsListening(true);
  };

  const handleLensSearch = () => {
    window.open("https://lens.google.com/", "_blank", "noopener,noreferrer");
  };

  return (
    <header className="header" dir="rtl">
      <div className="header__start">
        <div className="header__page-info">
          <h1 className="header__title">داشبورد</h1>
          <span className="header__subtitle">به وقت‌نگار خوش آمدی</span>
        </div>

        <div className="header__datetime">
          <span className="header__clock">{formattedTime}</span>
          <span className="header__date">{formattedDate}</span>
        </div>

        {weatherSummary && (
          <div className="header__weather">
            <span className="header__weather-icon" aria-hidden="true">
              {weatherSummary.data.current.weather_code === 0
                ? "☀️"
                : weatherSummary.data.current.weather_code <= 3
                  ? "🌤️"
                  : weatherSummary.data.current.weather_code >= 95
                    ? "⛈️"
                    : "🌧️"}
            </span>

            <div className="header__weather-info">
              <strong className="header__weather-temperature">
                {Math.round(
                  weatherSummary.data.current.temperature_2m,
                ).toLocaleString("fa-IR")}
                °
              </strong>

              <span className="header__weather-city">
                {weatherSummary.city.name}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="header__actions">
        <form
          className={`header__search ${isListening ? "header__search--listening" : ""}`}
          onSubmit={handleSearch}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("button")) {
              return;
            }

            searchInputRef.current?.focus();
          }}
        >
          <span className="header__search-icon" aria-hidden="true">
            ⌕
          </span>

          <input
            ref={searchInputRef}
            type="search"
            placeholder="جستجو در وب..."
            aria-label="جستجو در وب"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />

          <kbd>Ctrl K</kbd>

          <div className="header__search-tools">
            <button
              className="header__search-tool"
              type="button"
              aria-label="جستجوی صوتی"
              title="جستجوی صوتی"
              onClick={handleVoiceSearch}
            >
              {isListening ? "●" : "🎙"}
            </button>

            <button
              className="header__search-tool"
              type="button"
              aria-label="Google Lens"
              title="Google Lens"
              onClick={handleLensSearch}
            >
              ◈
            </button>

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

        <button
          className="header__action"
          type="button"
          aria-label="اعلان‌ها"
          title="اعلان‌ها"
        >
          ♧
          <span className="header__notification-dot" />
        </button>

        <button
          className="header__action"
          type="button"
          onClick={toggleTheme}
          aria-label="تغییر تم"
          title="تغییر تم"
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>

        <button
          className="header__profile"
          type="button"
          aria-label="پروفایل"
          title="پروفایل"
        >
          م
        </button>
      </div>
    </header>
  );
}
