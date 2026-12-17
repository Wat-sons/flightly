import type { Offer, RouteConfig } from "../types";

const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW", "VND", "CLP", "ISK"]);

let formatLanguage: "en" | "zh" = "en";

export function setFormatLanguage(language: "en" | "zh"): void {
  formatLanguage = language;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function fractionDigits(currency: string): number {
  return ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : 2;
}

function parseValue(value: string): Date {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
    );
  }
  return new Date(value);
}

function validDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  const date = parseValue(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatMoney(
  value: number | null | undefined,
  currency: string | null | undefined,
): string {
  if (value === null || value === undefined || !currency) {
    return "—";
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: fractionDigits(currency),
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(fractionDigits(currency))}`;
  }
}

export function formatMoneyCode(
  value: number | null | undefined,
  currency: string | null | undefined,
): string {
  if (value === null || value === undefined || !currency) {
    return "—";
  }
  const digits = fractionDigits(currency);
  return `${currency} ${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)}`;
}

export function formatMoneyCompact(
  value: number | null | undefined,
  currency: string | null | undefined,
): string {
  if (value === null || value === undefined || !currency) {
    return "—";
  }
  try {
    return `${currency} ${new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(value)}`;
  } catch {
    return `${currency} ${Math.round(value)}`;
  }
}

export function formatPlainNumber(value: number, currency: string): string {
  const digits = fractionDigits(currency);
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: Math.abs(value) >= 100_000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 100_000 ? 1 : 0,
  }).format(value);
}

export function formatSignedMoney(
  value: number | null | undefined,
  currency: string | null | undefined,
): string {
  if (value === null || value === undefined || !currency) {
    return "—";
  }
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatMoney(Math.abs(value), currency)}`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "—";
  }
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(1)}%`;
}

export function formatTerminalDate(value: string | Date | null | undefined): string {
  if (!value) {
    return "—";
  }
  const date = typeof value === "string" ? validDate(value) : value;
  if (!date) {
    return "—";
  }
  if (formatLanguage === "zh") {
    return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(
      date.getDate(),
    )}`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase()
    .replace(/\./g, "");
}

export function formatTerminalDay(value: string | Date | null | undefined): string {
  if (!value) {
    return "—";
  }
  const date = typeof value === "string" ? validDate(value) : value;
  if (!date) {
    return "—";
  }
  if (formatLanguage === "zh") {
    return `${pad2(date.getMonth() + 1)}.${pad2(date.getDate())}`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
  })
    .format(date)
    .toUpperCase()
    .replace(/\./g, "");
}

export function formatTerminalTime(value: string | Date | null | undefined): string {
  if (!value) {
    return "—";
  }
  const date = typeof value === "string" ? validDate(value) : value;
  if (!date) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatTerminalDateTime(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }
  return `${formatTerminalDate(value)} · ${formatTerminalTime(value)}`;
}

export function formatTerminalMonthYear(
  value: string | Date | null | undefined,
): string {
  if (!value) {
    return "—";
  }
  const date = typeof value === "string" ? validDate(value) : value;
  if (!date) {
    return "—";
  }
  if (formatLanguage === "zh") {
    return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "2-digit",
  })
    .format(date)
    .toUpperCase()
    .replace(/\./g, "");
}

export function formatLongDate(value: string | null | undefined): string {
  const date = validDate(value);
  if (!date) {
    return "—";
  }
  if (formatLanguage === "zh") {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function todayTerminalDate(): string {
  return formatTerminalDate(new Date());
}

export function routeCode(route: Pick<RouteConfig, "origin" | "destination">): string {
  return `${route.origin}/${route.destination}`;
}

export function tripLabel(tripType: RouteConfig["tripType"]): string {
  return tripType === "round_trip" ? "Return" : "One way";
}

export function cabinLabel(cabin: string): string {
  return cabin
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function flightNumber(offer: Offer | null | undefined): string {
  const outbound = offer?.itineraries[0];
  if (!outbound) {
    return "—";
  }
  return outbound.segments.map((segment) => segment.flightNumber).join("·");
}

export function stopsLabel(offer: Offer | null | undefined): string {
  const outbound = offer?.itineraries[0];
  if (!outbound || outbound.segments.length === 0) {
    return "—";
  }
  const stops = Math.max(outbound.segments.length - 1, 0);
  if (stops === 0) {
    return "DIRECT";
  }
  return `${stops} STOP${stops > 1 ? "S" : ""}`;
}

export function offerItineraryLabel(offer: Offer | null | undefined): string {
  const outbound = offer?.itineraries[0];
  if (!outbound) {
    return "NO ITINERARY DETAIL";
  }
  const segments = outbound.segments;
  if (segments.length === 0) {
    return "NO ITINERARY DETAIL";
  }
  return segments
    .map(
      (segment) =>
        `${segment.flightNumber} ${segment.origin}→${segment.destination}`,
    )
    .join(" / ");
}

export function shortRouteId(id: string): string {
  return id.length > 24 ? `${id.slice(0, 21)}…` : id;
}

export function flightNumbersFromId(flightId: string): string {
  return flightId
    .split("|")
    .map((part) => part.split(":")[0])
    .filter(Boolean)
    .join(" / ");
}
