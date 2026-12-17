import type { AppLocation } from "../types";

export function parseHash(hash: string): AppLocation {
  const clean = hash.replace(/^#\/?/, "").replace(/\/+$/, "");
  const segments = clean.split("/").filter(Boolean);

  if (segments[0] === "routes" && segments[1]) {
    let routeId = segments[1];
    try {
      routeId = decodeURIComponent(routeId);
    } catch {
      // Leave the raw value for a route-not-found state.
    }
    return { page: "route", routeId };
  }
  if (segments[0] === "routes") {
    return { page: "routes", routeId: null };
  }
  if (segments[0] === "analytics") {
    return { page: "analytics", routeId: null };
  }
  return { page: "overview", routeId: null };
}

export function routeHref(routeId: string): string {
  return `#/routes/${encodeURIComponent(routeId)}`;
}

export function navHref(page: "overview" | "routes" | "analytics"): string {
  return `#/${page}`;
}

export function isNavActive(
  location: AppLocation,
  page: "overview" | "routes" | "analytics",
): boolean {
  if (page === "routes") {
    return location.page === "routes" || location.page === "route";
  }
  return location.page === page;
}

