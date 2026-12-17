import type { CollectionRun, RouteView } from "../types";

export type QuoteFreshness = "current" | "paused" | "failed" | "awaiting";

export function quoteFreshness(
  route: RouteView,
  lastRun: CollectionRun | null,
): QuoteFreshness {
  if (!route.enabled) {
    return "paused";
  }
  if (route.currentPrice === null) {
    return "awaiting";
  }
  if (lastRun?.failedRouteIds.includes(route.id)) {
    return "failed";
  }
  return "current";
}
