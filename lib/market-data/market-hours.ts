import type { MarketSessionInfo } from "@/types/market";
import { INDIAN_MARKET_TIMEZONE } from "./constants";

/**
 * Sample NSE/BSE fixed market holidays (YYYY-MM-DD in IST).
 * Extend or replace with a live exchange calendar feed when connected.
 */
const NSE_BSE_HOLIDAYS: Record<string, string> = {
  "2026-01-26": "Republic Day",
  "2026-03-03": "Holi",
  "2026-03-20": "Id-Ul-Fitr (Ramzan Id)",
  "2026-03-31": "Mahavir Jayanti",
  "2026-04-03": "Good Friday",
  "2026-04-14": "Dr. Baba Saheb Ambedkar Jayanti",
  "2026-05-01": "Maharashtra Day",
  "2026-08-15": "Independence Day",
  "2026-10-02": "Mahatma Gandhi Jayanti",
  "2026-10-20": "Dussehra",
  "2026-11-10": "Diwali Balipratipada",
  "2026-11-24": "Guru Nanak Jayanti",
  "2026-12-25": "Christmas",
};

function getISTComponents(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: INDIAN_MARKET_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const dateKey = `${get("year")}-${get("month")}-${get("day")}`;
  const weekday = get("weekday");
  const hour = Number(get("hour"));
  const minute = Number(get("minute"));

  return { dateKey, weekday, totalMinutes: hour * 60 + minute };
}

/** Determine current NSE/BSE session state in Asia/Kolkata (IST). */
export function getIndianMarketSession(now = new Date()): MarketSessionInfo {
  const { dateKey, weekday, totalMinutes } = getISTComponents(now);
  const checkedAt = now.toISOString();

  const holidayName = NSE_BSE_HOLIDAYS[dateKey];
  if (holidayName) {
    return {
      state: "HOLIDAY",
      label: `Market Holiday (${holidayName})`,
      timezone: INDIAN_MARKET_TIMEZONE,
      holidayName,
      checkedAt,
    };
  }

  if (weekday === "Sat" || weekday === "Sun") {
    return {
      state: "CLOSED",
      label: "Market Closed (Weekend)",
      timezone: INDIAN_MARKET_TIMEZONE,
      checkedAt,
    };
  }

  // 09:00 - 09:15 IST Pre-Open
  if (totalMinutes >= 540 && totalMinutes < 555) {
    return {
      state: "PRE_OPEN",
      label: "Pre-Open Session (IST)",
      timezone: INDIAN_MARKET_TIMEZONE,
      checkedAt,
    };
  }

  // 09:15 - 15:30 IST Regular Trading
  if (totalMinutes >= 555 && totalMinutes <= 930) {
    return {
      state: "OPEN",
      label: "Market Open (IST)",
      timezone: INDIAN_MARKET_TIMEZONE,
      checkedAt,
    };
  }

  return {
    state: "CLOSED",
    label: "Market Closed (IST)",
    timezone: INDIAN_MARKET_TIMEZONE,
    checkedAt,
  };
}
