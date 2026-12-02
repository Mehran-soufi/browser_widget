import { useCallback, useEffect, useMemo, useState } from "react";

import {
  fetchPrices,
  formatPrice,
  formatPriceChange,
  getPriceCategoryLabel,
  getPriceCurrencyLabel,
  type PriceCategory,
  type PriceData,
  type MarketPrice,
} from "./priceService";

type CategoryFilter = "all" | PriceCategory;
type SortOption = "name" | "price-desc" | "price-asc";

const CATEGORIES: CategoryFilter[] = [
  "all",
  "currency",
  "gold",
  "coin",
  "crypto",
];

const FEATURED_ASSETS = [
  { symbol: "USD_IRR_FREE", label: "دلار آزاد", icon: "$" },
  { symbol: "GOLD_18K_740_IRR", label: "طلای ۱۸ عیار", icon: "Au" },
  { symbol: "EUR_IRR_FREE", label: "یورو آزاد", icon: "€" },
  { symbol: "COIN_EMAMI_IRR", label: "سکه امامی", icon: "◈" },
] as const;

const CATEGORY_ICONS: Record<PriceCategory, string> = {
  currency: "$",
  gold: "Au",
  coin: "◈",
  crypto: "₿",
};

function getItemUnit(item: MarketPrice): string {
  const currency = getPriceCurrencyLabel(item.currency);

  if (!item.unit || item.unit === "unit") {
    return currency;
  }

  return `${currency} / ${item.unit}`;
}

function getChangeClass(change: number | null): string {
  if (change === null || change === 0) return "";

  return change > 0 ? "prices-page__change--up" : "prices-page__change--down";
}

export default function PricesPage() {
  const [data, setData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name");

  const loadPrices = useCallback(async () => {
    try {
      const result = await fetchPrices();

      setData(result);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadPrices();
    }, 0);

    const intervalId = window.setInterval(
      () => {
        void loadPrices();
      },
      30 * 60 * 1000,
    );

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [loadPrices]);

  const handleRefresh = () => {
    setLoading(true);
    void loadPrices();
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: data?.prices.length ?? 0,
      currency: 0,
      gold: 0,
      coin: 0,
      crypto: 0,
    };

    data?.prices.forEach((item) => {
      counts[item.category] += 1;
    });

    return counts;
  }, [data]);

  const filteredPrices = useMemo(() => {
    if (!data) return [];

    const normalizedSearch = search.trim().toLocaleLowerCase();

    const result = data.prices.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.category === activeCategory;

      const searchableText = [item.name, item.nameEn, item.symbol]
        .join(" ")
        .toLocaleLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });

    return result.sort((a, b) => {
      switch (sortBy) {
        case "price-desc":
          return b.price - a.price;

        case "price-asc":
          return a.price - b.price;

        default:
          return a.name.localeCompare(b.name, "fa");
      }
    });
  }, [data, activeCategory, search, sortBy]);

  const featuredPrices = useMemo(() => {
    if (!data) return [];

    return FEATURED_ASSETS.map((asset) => ({
      ...asset,
      item: data.prices.find((price) => price.symbol === asset.symbol),
    }));
  }, [data]);

  const updatedAt = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleString("fa-IR")
    : null;

  return (
    <div className="prices-page" dir="rtl">
      <div className="prices-page__toolbar">
        <div>
          <span className="prices-page__eyebrow">اطلاعات بازار</span>

          <h3>آخرین قیمت‌ها</h3>

          <p>قیمت روز ارز، طلا، سکه و رمزارز</p>
        </div>

        <button
          type="button"
          className="prices-page__refresh"
          onClick={handleRefresh}
          disabled={loading}
        >
          <span>{loading ? "در حال دریافت..." : "↻ به‌روزرسانی"}</span>
        </button>
      </div>

      {error && !data && (
        <div className="prices-page__message prices-page__message--error">
          دریافت اطلاعات قیمت‌ها ناموفق بود.
          <button type="button" onClick={handleRefresh}>
            تلاش مجدد
          </button>
        </div>
      )}

      {loading && !data && !error && (
        <div className="prices-page__message">
          در حال دریافت آخرین قیمت‌ها...
        </div>
      )}

      {data && (
        <>
          <div className="prices-page__grid">
            {featuredPrices.map(({ symbol, label, icon, item }) => {
              if (!item) {
                return (
                  <article className="prices-page__card" key={symbol}>
                    <div className="prices-page__card-header">
                      <span className="prices-page__name">{label}</span>
                    </div>

                    <span className="prices-page__message">
                      اطلاعات در دسترس نیست
                    </span>
                  </article>
                );
              }

              const change = item.changePercent;

              return (
                <article className="prices-page__card" key={item.id}>
                  <div className="prices-page__card-header">
                    <span className="prices-page__icon">{icon}</span>

                    <span className="prices-page__name">{label}</span>
                  </div>

                  <strong className="prices-page__price">
                    {formatPrice(item.price)}
                    <small>{getItemUnit(item)}</small>
                  </strong>

                  <span
                    className={`prices-page__change ${getChangeClass(change)}`}
                  >
                    {formatPriceChange(change)}
                  </span>
                </article>
              );
            })}
          </div>

          <section className="prices-page__table-section">
            <div className="prices-page__table-header">
              <div>
                <h3>جزئیات قیمت‌ها</h3>

                <span>
                  {filteredPrices.length.toLocaleString("fa-IR")} از{" "}
                  {data.prices.length.toLocaleString("fa-IR")} دارایی
                </span>
              </div>
            </div>

            <div className="prices-page__filters">
              <div className="prices-page__categories">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={
                      activeCategory === category
                        ? "prices-page__category prices-page__category--active"
                        : "prices-page__category"
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category === "all"
                      ? "همه"
                      : getPriceCategoryLabel(category)}

                    <span>
                      {categoryCounts[category].toLocaleString("fa-IR")}
                    </span>
                  </button>
                ))}
              </div>

              <div className="prices-page__filter-controls">
                <input
                  type="search"
                  className="prices-page__search"
                  placeholder="جست‌وجوی نام یا نماد دارایی..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <select
                  className="prices-page__sort"
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as SortOption)
                  }
                  aria-label="مرتب‌سازی قیمت‌ها"
                >
                  <option value="name">مرتب‌سازی بر اساس نام</option>
                  <option value="price-desc">بیشترین قیمت</option>
                  <option value="price-asc">کمترین قیمت</option>
                </select>
              </div>
            </div>

            <div className="prices-page__table-wrapper">
              <table className="prices-page__table">
                <thead>
                  <tr>
                    <th>دارایی</th>
                    <th>دسته‌بندی</th>
                    <th>قیمت فعلی</th>
                    <th>تغییرات</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPrices.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="prices-page__asset">
                          <span className="prices-page__asset-icon">
                            {CATEGORY_ICONS[item.category]}
                          </span>

                          <div>
                            <strong>{item.name}</strong>
                            <small>{item.symbol}</small>
                          </div>
                        </div>
                      </td>

                      <td>{getPriceCategoryLabel(item.category)}</td>

                      <td>
                        <div className="prices-page__table-price">
                          <strong>{formatPrice(item.price)}</strong>
                          <small>{getItemUnit(item)}</small>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`prices-page__change ${getChangeClass(item.changePercent)}`}
                        >
                          {formatPriceChange(item.changePercent)}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {filteredPrices.length === 0 && (
                    <tr>
                      <td colSpan={4}>
                        <div className="prices-page__empty">
                          دارایی‌ای با این مشخصات پیدا نشد.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="prices-page__footer">
            <span>
              {data.fromCache
                ? "نمایش آخرین اطلاعات ذخیره‌شده"
                : "منبع: Iran Market Data"}
            </span>

            <span>
              {updatedAt
                ? `آخرین به‌روزرسانی: ${updatedAt}`
                : "زمان به‌روزرسانی نامشخص"}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
