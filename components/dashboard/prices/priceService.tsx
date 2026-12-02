const PRICE_API_URL =
  "https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/latest-toman.json";

const PRICE_CACHE_KEY = "vaghtnegar-prices-cache-v2";

export type PriceCategory = "currency" | "gold" | "coin" | "crypto";

export type PriceId = string;

export type MarketPrice = {
  id: PriceId;
  symbol: string;
  name: string;
  nameEn: string;
  category: PriceCategory;
  market: string;
  currency: string;
  unit: string;
  price: number;
  changePercent: number | null;
  timestamp: string | null;
  stale: boolean;
};

export type PriceData = {
  prices: MarketPrice[];
  updatedAt: string | null;
  fromCache: boolean;
};

type ApiPriceItem = {
  symbol?: string;
  name_fa?: string;
  name_en?: string;
  category?: string;
  market?: string;
  currency?: string;
  unit?: string;
  price?: number | null;
  change_pct?: number | null;
  timestamp_jalali?: string | null;
  stale?: boolean | null;
  quality?: string[];
};

type ApiResponse = {
  data: {
    generated_at?: string;
    categories: Record<string, ApiPriceItem[]>;
  };
};

const ALLOWED_CATEGORIES = new Set<PriceCategory>([
  "currency",
  "gold",
  "coin",
  "crypto",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isApiPriceItem(value: unknown): value is ApiPriceItem {
  return (
    isRecord(value) &&
    typeof value.symbol === "string" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price > 0
  );
}

function parseApiResponse(value: unknown): ApiResponse {
  if (
    !isRecord(value) ||
    !isRecord(value.data) ||
    !isRecord(value.data.categories)
  ) {
    throw new Error("ساختار پاسخ سرویس قیمت معتبر نیست.");
  }

  const categories: Record<string, ApiPriceItem[]> = {};

  for (const [category, items] of Object.entries(value.data.categories)) {
    if (!Array.isArray(items)) continue;

    categories[category] = items.filter(isApiPriceItem);
  }

  return {
    data: {
      generated_at:
        typeof value.data.generated_at === "string"
          ? value.data.generated_at
          : undefined,
      categories,
    },
  };
}

function isValidName(name: string | undefined, symbol: string): boolean {
  if (!name || !name.trim()) return false;

  const normalized = name.trim().toUpperCase();

  return (
    normalized !== symbol.toUpperCase() && !/^[A-Z0-9_]+$/.test(normalized)
  );
}

function mapPrices(categories: Record<string, ApiPriceItem[]>): MarketPrice[] {
  const prices: MarketPrice[] = [];

  for (const [categoryKey, items] of Object.entries(categories)) {
    if (!ALLOWED_CATEGORIES.has(categoryKey as PriceCategory)) continue;

    for (const item of items) {
      if (
        !item.symbol ||
        typeof item.price !== "number" ||
        !Number.isFinite(item.price) ||
        item.price <= 0 ||
        Boolean(item.stale) ||
        item.quality?.includes("spike")
      ) {
        continue;
      }

      if (!isValidName(item.name_fa, item.symbol)) continue;

      prices.push({
        id: item.symbol,
        symbol: item.symbol,
        name: item.name_fa!.trim(),
        nameEn: item.name_en ?? "",
        category: categoryKey as PriceCategory,
        market: item.market ?? "",
        currency: item.currency ?? "IRT",
        unit: item.unit ?? "unit",
        price: item.price,
        changePercent:
          typeof item.change_pct === "number" &&
          Number.isFinite(item.change_pct)
            ? item.change_pct
            : null,
        timestamp: item.timestamp_jalali ?? null,
        stale: item.stale === true,
      });
    }
  }

  return prices.sort((a, b) => a.name.localeCompare(b.name, "fa"));
}

function readPriceCache(): PriceData | null {
  try {
    const cached = localStorage.getItem(PRICE_CACHE_KEY);
    if (!cached) return null;

    const parsed: unknown = JSON.parse(cached);

    if (!isRecord(parsed) || !Array.isArray(parsed.prices)) {
      return null;
    }

    return {
      prices: parsed.prices as MarketPrice[],
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
      fromCache: true,
    };
  } catch {
    return null;
  }
}

function savePriceCache(data: PriceData): void {
  try {
    localStorage.setItem(
      PRICE_CACHE_KEY,
      JSON.stringify({ ...data, fromCache: false }),
    );
  } catch {
    // عدم دسترسی به localStorage نباید دریافت قیمت را مختل کند.
  }
}

export async function fetchPrices(signal?: AbortSignal): Promise<PriceData> {
  try {
    const response = await fetch(PRICE_API_URL, {
      signal,
      cache: "no-cache",
    });

    if (!response.ok) {
      throw new Error(`Price API error: ${response.status}`);
    }

    const rawData: unknown = await response.json();
    const payload = parseApiResponse(rawData);
    const prices = mapPrices(payload.data.categories);

    if (prices.length === 0) {
      throw new Error("قیمت معتبری از سرویس دریافت نشد.");
    }

    const result: PriceData = {
      prices,
      updatedAt: payload.data.generated_at ?? null,
      fromCache: false,
    };

    savePriceCache(result);
    return result;
  } catch (error) {
    if (signal?.aborted) throw error;

    const cached = readPriceCache();
    if (cached) return cached;

    throw error;
  }
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatPriceChange(changePercent: number | null): string {
  if (changePercent === null) return "—";

  const formatted = new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(Math.abs(changePercent));

  if (changePercent > 0) return `+${formatted}٪`;
  if (changePercent < 0) return `−${formatted}٪`;

  return `${formatted}٪`;
}

export function getPriceCurrencyLabel(currency: string): string {
  if (currency === "IRT") return "تومان";
  if (currency === "USD") return "دلار";
  return currency;
}

export function getPriceCategoryLabel(category: PriceCategory): string {
  const labels: Record<PriceCategory, string> = {
    currency: "ارز",
    gold: "طلا",
    coin: "سکه",
    crypto: "رمزارز",
  };

  return labels[category];
}
