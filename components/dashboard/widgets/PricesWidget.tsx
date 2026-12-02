import { useEffect, useState } from "react";

import {
  fetchPrices,
  formatPrice,
  formatPriceChange,
  type PriceData,
} from "../prices/priceService";

const PRICE_NAMES: Record<string, string> = {
  dollar: "دلار آمریکا",
  euro: "یورو",
  gold18: "طلای ۱۸ عیار",
  emamiCoin: "سکه امامی",
};

const PRICE_ICONS: Record<string, string> = {
  dollar: "$",
  euro: "€",
  gold18: "Au",
  emamiCoin: "◈",
};

export default function PricesWidget() {
  const [data, setData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadPrices = async () => {
      try {
        const result = await fetchPrices(controller.signal);

        if (!controller.signal.aborted) {
          setData(result);
          setError(false);
          setLoading(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
          setLoading(false);
        }
      }
    };

    void loadPrices();

    const intervalId = window.setInterval(
      () => {
        void loadPrices();
      },
      30 * 60 * 1000,
    );

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, []);

  const updatedAt = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleString("fa-IR")
    : null;

  return (
    <div className="prices-widget" dir="rtl">
      <div className="prices-widget__header">
        <div>
          <h3 className="prices-widget__title">قیمت ارز و طلا</h3>
          <span className="prices-widget__subtitle">نرخ بازار آزاد</span>
        </div>

        <span className="prices-widget__header-icon">◈</span>
      </div>

      <div className="prices-widget__list">
        {loading && !data ? (
          <div className="prices-widget__message">در حال دریافت قیمت‌ها...</div>
        ) : error && !data ? (
          <div className="prices-widget__message prices-widget__message--error">
            دریافت اطلاعات ناموفق بود.
            <button type="button" onClick={() => window.location.reload()}>
              تلاش مجدد
            </button>
          </div>
        ) : (
          data?.prices.map((item) => {
            const change = item.changePercent;

            return (
              <div className="prices-widget__item" key={item.id}>
                <div className="prices-widget__item-info">
                  <span className="prices-widget__item-icon">
                    {PRICE_ICONS[item.id]}
                  </span>

                  <div className="prices-widget__item-name">
                    <strong>{PRICE_NAMES[item.id] ?? item.name}</strong>
                    <span>تومان</span>
                  </div>
                </div>

                <div className="prices-widget__item-value">
                  <strong>{formatPrice(item.price)}</strong>

                  <span
                    className={
                      change === null || change === 0
                        ? "prices-widget__change"
                        : change > 0
                          ? "prices-widget__change prices-widget__change--up"
                          : "prices-widget__change prices-widget__change--down"
                    }
                  >
                    {formatPriceChange(change)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="prices-widget__footer">
        <span>
          {data?.fromCache
            ? "نمایش آخرین اطلاعات ذخیره‌شده"
            : data
              ? "منبع: Iran Market Data"
              : error
                ? "اتصال به منبع قیمت برقرار نشد"
                : "در انتظار دریافت اطلاعات"}
        </span>

        {updatedAt && <span>{updatedAt}</span>}
      </div>
    </div>
  );
}
