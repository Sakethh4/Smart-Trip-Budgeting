/**
 * useExchangeRates — fetches live exchange rates from open.er-api.com (free, no key needed).
 * Caches in sessionStorage for 1 hour to avoid hammering the API.
 */
import { useState, useEffect } from "react";

const CACHE_KEY = "exchange_rates_cache";
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface RateCache {
  base: string;
  rates: Record<string, number>;
  fetchedAt: number;
}

export const useExchangeRates = (baseCurrency: string = "USD") => {
  const [rates, setRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed: RateCache = JSON.parse(cached);
          if (
            parsed.base === baseCurrency &&
            Date.now() - parsed.fetchedAt < CACHE_TTL_MS
          ) {
            setRates(parsed.rates);
            return;
          }
        }

        setLoading(true);
        const res = await fetch(
          `https://open.er-api.com/v6/latest/${baseCurrency}`
        );
        if (!res.ok) throw new Error("Rate fetch failed");
        const json = await res.json();
        const newRates: Record<string, number> = json.rates ?? {};
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ base: baseCurrency, rates: newRates, fetchedAt: Date.now() })
        );
        setRates(newRates);
      } catch {
        // Silently fail — components fall back to no conversion
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [baseCurrency]);

  /** Convert `amount` from `fromCurrency` to `toCurrency` using fetched rates */
  const convert = (amount: number, fromCurrency: string, toCurrency: string): number => {
    if (fromCurrency === toCurrency || !rates[fromCurrency] || !rates[toCurrency]) {
      return amount;
    }
    // rates are relative to baseCurrency
    const inBase = amount / rates[fromCurrency];
    return inBase * rates[toCurrency];
  };

  return { rates, loading, convert };
};
