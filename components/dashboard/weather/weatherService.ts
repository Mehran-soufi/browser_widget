
export type WeatherCurrent = {
    temperature_2m: number;
    weather_code: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
};

export type WeatherHourly = {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
};

export type WeatherDaily = {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    sunrise: string[];
    sunset: string[];
};

export type WeatherData = {
    current: WeatherCurrent;
    hourly: WeatherHourly;
    daily: WeatherDaily;
};

export type WeatherCity = {
    id: string;
    name: string;
    province: string;
    country?: string;
    lat: number;
    lon: number;
};

export type WeatherCitySearchResult = WeatherCity & {
    country: string;
};

export const WEATHER_CITIES: WeatherCity[] = [
    { id: "tehran", name: "تهران", province: "تهران", lat: 35.6892, lon: 51.389 },
    { id: "karaj", name: "کرج", province: "البرز", lat: 35.8400, lon: 50.9391 },
    { id: "isfahan", name: "اصفهان", province: "اصفهان", lat: 32.6546, lon: 51.668 },
    { id: "mashhad", name: "مشهد", province: "خراسان رضوی", lat: 36.2605, lon: 59.6168 },
    { id: "shiraz", name: "شیراز", province: "فارس", lat: 29.5918, lon: 52.5837 },
    { id: "tabriz", name: "تبریز", province: "آذربایجان شرقی", lat: 38.0962, lon: 46.2738 },
    { id: "rasht", name: "رشت", province: "گیلان", lat: 37.2808, lon: 49.5832 },
    { id: "qom", name: "قم", province: "قم", lat: 34.6416, lon: 50.8746 },
    { id: "ahvaz", name: "اهواز", province: "خوزستان", lat: 31.3183, lon: 48.6706 },
    { id: "kerman", name: "کرمان", province: "کرمان", lat: 30.2839, lon: 57.0834 },
    { id: "yazd", name: "یزد", province: "یزد", lat: 31.8974, lon: 54.3569 },
    { id: "bandar-abbas", name: "بندرعباس", province: "هرمزگان", lat: 27.1865, lon: 56.2808 },
    { id: "sari", name: "ساری", province: "مازندران", lat: 36.5633, lon: 53.0601 },
    { id: "sanandaj", name: "سنندج", province: "کردستان", lat: 35.3149, lon: 46.9988 },
    { id: "urmia", name: "ارومیه", province: "آذربایجان غربی", lat: 37.5527, lon: 45.0761 },
    { id: "arak", name: "اراک", province: "مرکزی", lat: 34.0917, lon: 49.6892 },
];

const GEOCODING_API_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

export async function searchWeatherCities(
    query: string,
    signal?: AbortSignal,
): Promise<WeatherCitySearchResult[]> {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
        return [];
    }

    const params = new URLSearchParams({
        name: trimmedQuery,
        count: "10",
        language: "fa",
        format: "json",
    });

    const response = await fetch(
        `${GEOCODING_API_URL}?${params.toString()}`,
        { signal },
    );

    if (!response.ok) {
        throw new Error("CITY_SEARCH_FAILED");
    }

    const data: unknown = await response.json();

    if (!isRecord(data) || !Array.isArray(data.results)) {
        return [];
    }

    return data.results
        .filter(
            (item): item is Record<string, unknown> =>
                isRecord(item) &&
                typeof item.name === "string" &&
                typeof item.latitude === "number" &&
                typeof item.longitude === "number",
        )
        .map((item) => {
            const name = String(item.name);
            const country = String(item.country ?? "");
            const province = String(item.admin1 ?? item.country ?? "");

            return {
                id: `geo:${item.latitude}:${item.longitude}`,
                name,
                province,
                country,
                lat: item.latitude as number,
                lon: item.longitude as number,
            };
        });
}

const pendingRequests = new Map<string, Promise<WeatherData>>();

export const DEFAULT_WEATHER_CITY: WeatherCity = {
    id: "tehran",
    name: "تهران",
    province: "تهران",
    lat: 35.6892,
    lon: 51.389,
};

export function saveWeatherCity(city: WeatherCity) {
  try {
    localStorage.setItem(
      WEATHER_CITY_STORAGE_KEY,
      JSON.stringify(city),
    );
  } catch {
    // انتخاب شهر در همین نشست قابل استفاده است.
  }
}

export function readWeatherCity(): WeatherCity {
  try {
    const saved = localStorage.getItem(WEATHER_CITY_STORAGE_KEY);

    if (!saved) {
      return DEFAULT_WEATHER_CITY;
    }

    // سازگاری با نسخه قبلی که فقط شناسه شهر ذخیره می‌کرد.
    const savedCity = WEATHER_CITIES.find(
      (city) => city.id === saved,
    );

    if (savedCity) {
      return savedCity;
    }

    const parsed: unknown = JSON.parse(saved);

    if (
      isRecord(parsed) &&
      typeof parsed.id === "string" &&
      typeof parsed.name === "string" &&
      typeof parsed.province === "string" &&
      typeof parsed.lat === "number" &&
      typeof parsed.lon === "number"
    ) {
      return {
        id: parsed.id,
        name: parsed.name,
        province: parsed.province,
        country:
          typeof parsed.country === "string"
            ? parsed.country
            : undefined,
        lat: parsed.lat,
        lon: parsed.lon,
      };
    }

    return DEFAULT_WEATHER_CITY;
  } catch {
    return DEFAULT_WEATHER_CITY;
  }
}

export const WEATHER_CITY_STORAGE_KEY =
    "vaghtnegar-weather-selected-city";

export const WEATHER_CITY_CHANGED_EVENT =
    "vaghtnegar:weather-city-changed";

const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";
const WEATHER_CACHE_PREFIX = "vaghtnegar-weather-";
const WEATHER_CACHE_DURATION = 30 * 60 * 1000;

type WeatherCacheEntry = {
    savedAt: number;
    data: WeatherData;
};

const memoryCache = new Map<string, WeatherCacheEntry>();

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isNumberArray(value: unknown): value is number[] {
    return Array.isArray(value) && value.every(
        (item) => typeof item === "number" && Number.isFinite(item),
    );
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every(
        (item) => typeof item === "string",
    );
}

function isWeatherData(value: unknown): value is WeatherData {
    if (!isRecord(value)) return false;

    const current = value.current;
    const hourly = value.hourly;
    const daily = value.daily;

    if (!isRecord(current) || !isRecord(hourly) || !isRecord(daily)) {
        return false;
    }

    const currentIsValid = [
        current.temperature_2m,
        current.weather_code,
        current.relative_humidity_2m,
        current.wind_speed_10m,
    ].every((item) => typeof item === "number" && Number.isFinite(item));

    const hourlyIsValid =
        isStringArray(hourly.time) &&
        isNumberArray(hourly.temperature_2m) &&
        isNumberArray(hourly.weather_code) &&
        isNumberArray(hourly.precipitation_probability) &&
        isNumberArray(hourly.relative_humidity_2m) &&
        isNumberArray(hourly.wind_speed_10m);

    const dailyIsValid =
        isStringArray(daily.time) &&
        isNumberArray(daily.weather_code) &&
        isNumberArray(daily.temperature_2m_max) &&
        isNumberArray(daily.temperature_2m_min) &&
        isNumberArray(daily.precipitation_probability_max) &&
        isNumberArray(daily.wind_speed_10m_max) &&
        isStringArray(daily.sunrise) &&
        isStringArray(daily.sunset);

    return currentIsValid && hourlyIsValid && dailyIsValid;
}

function getCacheKey(city: WeatherCity) {
    return `${WEATHER_CACHE_PREFIX}${city.id}`;
}

function readCachedWeather(city: WeatherCity): WeatherCacheEntry | null {
    const key = getCacheKey(city);
    const memoryEntry = memoryCache.get(key);

    if (memoryEntry) return memoryEntry;

    try {
        const saved = localStorage.getItem(key);

        if (!saved) return null;

        const parsed: unknown = JSON.parse(saved);

        if (
            !isRecord(parsed) ||
            typeof parsed.savedAt !== "number" ||
            !isWeatherData(parsed.data)
        ) {
            return null;
        }

        const entry: WeatherCacheEntry = {
            savedAt: parsed.savedAt,
            data: parsed.data,
        };

        memoryCache.set(key, entry);

        return entry;
    } catch {
        return null;
    }
}

function saveCachedWeather(city: WeatherCity, data: WeatherData) {
    const key = getCacheKey(city);

    const entry: WeatherCacheEntry = {
        savedAt: Date.now(),
        data,
    };

    memoryCache.set(key, entry);

    try {
        localStorage.setItem(key, JSON.stringify(entry));
    } catch {
        // اگر ذخیره‌سازی در مرورگر ممکن نبود، کش حافظه همچنان فعال می‌ماند.
    }
}

async function requestWeather(
    city: WeatherCity,
    signal?: AbortSignal,
): Promise<WeatherData> {
    const params = new URLSearchParams({
        latitude: String(city.lat),
        longitude: String(city.lon),
        current:
            "temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m",
        hourly:
            "temperature_2m,weather_code,precipitation_probability,relative_humidity_2m,wind_speed_10m",
        daily:
            "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset",
        forecast_days: "7",
        timezone: "Asia/Tehran",
    });

    const response = await fetch(`${WEATHER_API_URL}?${params}`, {
        signal,
    });

    if (!response.ok) {
        throw new Error("WEATHER_FETCH_FAILED");
    }

    const data: unknown = await response.json();

    if (!isWeatherData(data)) {
        throw new Error("INVALID_WEATHER_DATA");
    }

    return data;
}

export async function fetchWeather(
    city: WeatherCity,
    signal?: AbortSignal,
): Promise<WeatherData> {
    if (signal?.aborted) {
        throw new DOMException("Request aborted", "AbortError");
    }

    const cached = readCachedWeather(city);

    if (cached && Date.now() - cached.savedAt < WEATHER_CACHE_DURATION) {
        return cached.data;
    }

    const key = getCacheKey(city);

    try {
        let request = pendingRequests.get(key);

        if (!request) {
            request = requestWeather(city)
                .then((data) => {
                    saveCachedWeather(city, data);
                    return data;
                })
                .finally(() => {
                    pendingRequests.delete(key);
                });

            pendingRequests.set(key, request);
        }

        const data = await request;

        if (signal?.aborted) {
            throw new DOMException("Request aborted", "AbortError");
        }

        return data;
    } catch (error) {
        if (signal?.aborted) {
            throw error;
        }

        if (cached) {
            return cached.data;
        }

        throw error;
    }
}