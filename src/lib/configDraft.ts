import type { RouteConfig } from "../types";

export const CABIN_OPTIONS = [
  "ECONOMY",
  "PREMIUM_ECONOMY",
  "BUSINESS",
  "FIRST",
] as const;

const ROUTE_FIELDS: Array<keyof RouteConfig> = [
  "id",
  "label",
  "origin",
  "destination",
  "departureDate",
  "returnDate",
  "tripType",
  "passengers",
  "cabin",
  "targetPrice",
  "currency",
  "enabled",
];

const ROUTE_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const IATA_RE = /^[A-Z]{3}$/;
const CURRENCY_RE = /^[A-Z]{3}$/;

export function cloneRoutes(routes: RouteConfig[]): RouteConfig[] {
  return routes.map((route) => ({ ...route }));
}

export function routeSignature(route: RouteConfig): string {
  return JSON.stringify(ROUTE_FIELDS.map((field) => route[field]));
}

export function routesSignature(routes: RouteConfig[]): string {
  return JSON.stringify(routes.map(routeSignature));
}

export function routesEqual(left: RouteConfig[], right: RouteConfig[]): boolean {
  return routesSignature(left) === routesSignature(right);
}

export function updateTargetPrice(
  routes: RouteConfig[],
  routeId: string,
  targetPrice: number | null,
): RouteConfig[] {
  return routes.map((route) =>
    route.id === routeId ? { ...route, targetPrice } : route,
  );
}

export function toggleEnabled(
  routes: RouteConfig[],
  routeId: string,
): RouteConfig[] {
  return routes.map((route) =>
    route.id === routeId ? { ...route, enabled: !route.enabled } : route,
  );
}

export function removeRoute(
  routes: RouteConfig[],
  routeId: string,
): RouteConfig[] {
  return routes.filter((route) => route.id !== routeId);
}

export function appendRoute(
  routes: RouteConfig[],
  route: RouteConfig,
): RouteConfig[] {
  return [...routes, route];
}

export interface RouteImportError {
  error: string;
  index?: number;
}

const TRIP_TYPES = new Set(["one_way", "round_trip"]);
const DRAFT_STORAGE_KEY = "flightly.routesDraft";
const DRAFT_BASE_STORAGE_KEY = "flightly.routesDraftBase";

export function parseRouteImport(
  text: string,
): { routes: RouteConfig[] } | RouteImportError {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { error: "Import failed: the file is not valid JSON." };
  }
  if (!Array.isArray(raw)) {
    return { error: "Import failed: routes.json must contain an array." };
  }

  const routes: RouteConfig[] = [];
  for (let index = 0; index < raw.length; index += 1) {
    const item = raw[index];
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { error: "The entry must be a route object.", index };
    }
    const record = item as Record<string, unknown>;
    const label = record.label === undefined ? "" : record.label;
    if (
      typeof record.id !== "string" ||
      typeof label !== "string" ||
      typeof record.origin !== "string" ||
      typeof record.destination !== "string" ||
      typeof record.departureDate !== "string" ||
      (record.returnDate !== undefined &&
        record.returnDate !== null &&
        typeof record.returnDate !== "string") ||
      typeof record.tripType !== "string" ||
      typeof record.passengers !== "number" ||
      typeof record.cabin !== "string" ||
      (record.targetPrice !== undefined &&
        record.targetPrice !== null &&
        typeof record.targetPrice !== "number") ||
      typeof record.currency !== "string" ||
      typeof record.enabled !== "boolean"
    ) {
      return {
        error: "Some fields are missing or have invalid types.",
        index,
      };
    }
    if (!TRIP_TYPES.has(record.tripType)) {
      return {
        error: "Trip type must be one-way or round-trip.",
        index,
      };
    }
    const route: RouteConfig = {
      id: record.id.trim(),
      label: label.trim(),
      origin: record.origin.trim().toUpperCase(),
      destination: record.destination.trim().toUpperCase(),
      departureDate: record.departureDate,
      returnDate:
        record.returnDate === undefined || record.returnDate === null
          ? null
          : record.returnDate,
      tripType: record.tripType as RouteConfig["tripType"],
      passengers: record.passengers,
      cabin: record.cabin as RouteConfig["cabin"],
      targetPrice:
        record.targetPrice === undefined || record.targetPrice === null
          ? null
          : record.targetPrice,
      currency: record.currency.trim().toUpperCase(),
      enabled: record.enabled,
    };
    const problem = validateRoute(route, routes);
    if (problem) {
      return { error: problem, index };
    }
    routes.push(route);
  }
  return { routes };
}

export function loadRouteDraft(): RouteConfig[] | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = parseRouteImport(raw);
    if ("error" in parsed) {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      return null;
    }
    return parsed.routes;
  } catch {
    return null;
  }
}

export function loadRouteDraftBase(): string | null {
  try {
    return window.localStorage.getItem(DRAFT_BASE_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveRouteDraft(
  routes: RouteConfig[] | null,
  baseSignature: string | null = null,
): void {
  try {
    if (routes === null) {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      window.localStorage.removeItem(DRAFT_BASE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(routes));
      if (baseSignature) {
        window.localStorage.setItem(DRAFT_BASE_STORAGE_KEY, baseSignature);
      } else {
        window.localStorage.removeItem(DRAFT_BASE_STORAGE_KEY);
      }
    }
  } catch {
    // Local storage is optional; the in-memory working copy still works.
  }
}

function isIsoDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime());
}

export function validateRoute(
  route: RouteConfig,
  routes: RouteConfig[],
): string | null {
  if (!ROUTE_ID_RE.test(route.id)) {
    return "Route id must be 1–64 letters, digits, '_' or '-'. Use a stable id.";
  }
  if (routes.some((other) => other.id === route.id)) {
    return "That route id already exists in the working copy.";
  }
  if (route.label.length > 80) {
    return "Label must be 80 characters or fewer.";
  }
  if (!IATA_RE.test(route.origin) || !IATA_RE.test(route.destination)) {
    return "Origin and destination must be three-letter IATA codes.";
  }
  if (route.origin === route.destination) {
    return "Origin and destination must be different airports.";
  }
  if (!isIsoDateString(route.departureDate)) {
    return "Departure date is required.";
  }
  if (route.tripType === "round_trip") {
    if (!route.returnDate) {
      return "A round trip needs a return date.";
    }
    if (!isIsoDateString(route.returnDate)) {
      return "Return date is invalid.";
    }
    if (route.returnDate <= route.departureDate) {
      return "Return date must be after departure.";
    }
  } else if (route.returnDate) {
    return "A one-way route cannot have a return date.";
  }
  if (
    !Number.isInteger(route.passengers) ||
    route.passengers < 1 ||
    route.passengers > 9
  ) {
    return "Passengers must be an integer from 1 to 9.";
  }
  if (!CABIN_OPTIONS.includes(route.cabin)) {
    return "Choose a supported cabin.";
  }
  if (
    route.targetPrice !== null &&
    (!Number.isFinite(route.targetPrice) || route.targetPrice <= 0)
  ) {
    return "Target price must be greater than zero, or left empty.";
  }
  if (!CURRENCY_RE.test(route.currency)) {
    return "Currency must be a three-letter ISO code, e.g. JPY.";
  }
  return null;
}

export function validateTargetPrice(value: string): number | null | "invalid" {
  const trimmed = value.trim();
  if (trimmed === "") {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return "invalid";
  }
  return Math.round(parsed * 100) / 100;
}

export function serializeRoutes(routes: RouteConfig[]): string {
  return `${JSON.stringify(routes, null, 2)}\n`;
}

export function downloadRoutes(routes: RouteConfig[]): void {
  const blob = new Blob([serializeRoutes(routes)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "routes.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
