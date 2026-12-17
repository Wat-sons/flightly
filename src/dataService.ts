import type {
  ActivityEvent,
  AlertEvent,
  AlertsSection,
  AnalyticsFile,
  AnalyticsRoute,
  CollectionRun,
  FeedKind,
  HistoryRecord,
  LatestFile,
  LatestRoute,
  MonitorData,
  RouteConfig,
  RouteView,
  SourceKind,
  SystemSummary,
  TargetDistance,
} from "./types";

const EMPTY_ALERTS: AlertsSection = {
  schemaVersion: 1,
  updatedAt: null,
  states: {},
  events: [],
};

export class DataServiceError extends Error {
  readonly path: string;
  readonly status: number | null;

  constructor(message: string, path: string, status: number | null = null) {
    super(message);
    this.name = "DataServiceError";
    this.path = path;
    this.status = status;
  }
}

function dataUrl(file: string): string {
  const base = import.meta.env.BASE_URL || "./";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return new URL(`${normalizedBase}${file}`, window.location.href).toString();
}

async function fetchJson<T>(file: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(dataUrl(file), { cache: "no-store" });
  } catch {
    throw new DataServiceError(`Network request failed for ${file}`, file);
  }
  if (!response.ok) {
    throw new DataServiceError(
      `Could not load ${file} (HTTP ${response.status})`,
      file,
      response.status,
    );
  }
  let text: string;
  try {
    text = await response.text();
  } catch {
    throw new DataServiceError(`Could not read ${file}`, file);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new DataServiceError(`Invalid JSON in ${file}`, file);
  }
}

async function fetchJsonl<T>(file: string): Promise<T[]> {
  let response: Response;
  try {
    response = await fetch(dataUrl(file), { cache: "no-store" });
  } catch {
    throw new DataServiceError(`Network request failed for ${file}`, file);
  }
  if (!response.ok) {
    throw new DataServiceError(
      `Could not load ${file} (HTTP ${response.status})`,
      file,
      response.status,
    );
  }
  const text = await response.text();
  const records: T[] = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) {
      continue;
    }
    try {
      const value = JSON.parse(line) as unknown;
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("not an object");
      }
      records.push(value as T);
    } catch {
      throw new DataServiceError(
        `Invalid JSONL in ${file} at line ${index + 1}`,
        file,
      );
    }
  }
  return records;
}

function assertShape(
  value: unknown,
  file: string,
): asserts value is MonitorData["latest"] {
  if (!value || typeof value !== "object") {
    throw new DataServiceError(`Unexpected shape in ${file}`, file);
  }
}

function verifyRoutes(value: unknown): RouteConfig[] {
  if (!Array.isArray(value)) {
    throw new DataServiceError("routes.json must contain an array", "routes.json");
  }
  return value as RouteConfig[];
}

function verifyLatest(value: unknown): LatestFile {
  assertShape(value, "latest.json");
  if (!Array.isArray((value as LatestFile).routes)) {
    throw new DataServiceError("latest.json is missing the routes array", "latest.json");
  }
  return value as LatestFile;
}

function verifyAnalytics(value: unknown): AnalyticsFile {
  if (!value || typeof value !== "object") {
    throw new DataServiceError("Unexpected shape in analytics.json", "analytics.json");
  }
  const analytics = value as Partial<AnalyticsFile>;
  if (!Array.isArray(analytics.routes)) {
    throw new DataServiceError(
      "analytics.json is missing the routes array",
      "analytics.json",
    );
  }
  return {
    ...(analytics as AnalyticsFile),
    alerts:
      analytics.alerts && typeof analytics.alerts === "object"
        ? analytics.alerts
        : EMPTY_ALERTS,
    runs: Array.isArray(analytics.runs) ? analytics.runs : [],
  };
}

export async function loadMonitorData(): Promise<MonitorData> {
  const [rawRoutes, rawLatest, rawAnalytics] = await Promise.all([
    fetchJson<unknown>("routes.json"),
    fetchJson<unknown>("latest.json"),
    fetchJson<unknown>("analytics.json"),
  ]);
  const routes = verifyRoutes(rawRoutes);
  const latest = verifyLatest(rawLatest);
  const analytics = verifyAnalytics(rawAnalytics);
  const histories: Record<string, HistoryRecord[]> = {};
  const historyErrors: Record<string, string> = {};
  const latestSourceByRoute = new Map(
    latest.routes.map((route) => [route.routeId, route.source]),
  );

  await Promise.all(
    routes.map(async (route) => {
      if (!latestSourceByRoute.get(route.id)) {
        histories[route.id] = [];
        return;
      }
      const file = `history/${encodeURIComponent(route.id)}.jsonl`;
      try {
        histories[route.id] = await fetchJsonl<HistoryRecord>(file);
      } catch (error) {
        if (error instanceof DataServiceError && error.status === 404) {
          histories[route.id] = [];
          return;
        }
        histories[route.id] = [];
        historyErrors[route.id] =
          error instanceof Error ? error.message : "History could not be read";
      }
    }),
  );

  return {
    routes,
    latest,
    analytics,
    histories,
    historyErrors,
    loadedAt: new Date().toISOString(),
  };
}

export function classifySource(source: string | null | undefined): SourceKind {
  if (!source) {
    return "unknown";
  }
  const normalized = source.toLowerCase();
  if (/(mock|demo|fixture|synthetic)/.test(normalized)) {
    return "mock";
  }
  if (/(sandbox|test)/.test(normalized)) {
    return "sandbox";
  }
  if (/(production|prod\b|amadeus|fliggy|flyai)/.test(normalized)) {
    return "production";
  }
  return "unknown";
}

export function sourceName(source: string | null | undefined): string {
  if (!source) {
    return "No source";
  }
  if (source === "amadeus_test") {
    return "Amadeus test environment";
  }
  if (source === "amadeus_production") {
    return "Amadeus production";
  }
  if (source === "fliggy_flyai") {
    return "Fliggy FlyAI";
  }
  if (classifySource(source) === "mock") {
    return "Mock / fixture source";
  }
  return source.replaceAll("_", " ");
}

function makeTargetDistance(
  current: number | null,
  target: number | null,
): TargetDistance | null {
  if (current === null || target === null || target <= 0) {
    return null;
  }
  const amount = current - target;
  const percent = (amount / target) * 100;
  return {
    amount,
    percent,
    direction: amount < 0 ? "below" : amount > 0 ? "above" : "at",
  };
}

export function buildRouteViews(
  routes: RouteConfig[],
  data: MonitorData,
): RouteView[] {
  const latestByRoute = new Map<string, LatestRoute>();
  for (const latest of data.latest.routes) {
    latestByRoute.set(latest.routeId, latest);
  }
  const analyticsByRoute = new Map<string, AnalyticsRoute>();
  for (const analytics of data.analytics.routes) {
    analyticsByRoute.set(analytics.routeId, analytics);
  }

  return routes.map((route) => {
    const latest = latestByRoute.get(route.id) ?? null;
    const analytics = analyticsByRoute.get(route.id) ?? null;
    const source = latest?.source ?? null;
    const history = (data.histories[route.id] ?? [])
      .filter((record) => source !== null && record.source === source)
      .sort((left, right) => left.capturedAt.localeCompare(right.capturedAt));
    const currentPrice = latest?.currentPrice ?? null;
    const targetDistance = makeTargetDistance(currentPrice, route.targetPrice);
    const state = !route.enabled
      ? "paused"
      : currentPrice === null
        ? "waiting"
        : "monitoring";
    return {
      ...route,
      latest,
      analytics,
      history,
      state,
      sourceKind: classifySource(source),
      currentPrice,
      targetDistance,
      belowTarget:
        currentPrice !== null &&
        route.targetPrice !== null &&
        currentPrice < route.targetPrice,
      historyError: data.historyErrors[route.id] ?? null,
    };
  });
}

function feedDetails(kind: FeedKind): {
  feedLabel: string;
  feedDetail: string;
} {
  switch (kind) {
    case "production":
      return {
        feedLabel: "PRODUCTION FEED",
        feedDetail: "OBSERVED FARES — NOT A BOOKING ENGINE",
      };
    case "sandbox":
      return {
        feedLabel: "SANDBOX FEED",
        feedDetail: "TEST-ENVIRONMENT OBSERVATIONS — NOT LIVE RETAIL FARES",
      };
    case "mock":
      return {
        feedLabel: "MOCK DATA",
        feedDetail: "FIXTURE OBSERVATIONS — NOT COLLECTED FARES",
      };
    case "mixed":
      return {
        feedLabel: "MIXED FEED",
        feedDetail: "CONTAINS NON-PRODUCTION OR UNVERIFIED OBSERVATIONS",
      };
    case "empty":
      return {
        feedLabel: "NO FEED",
        feedDetail: "NO OBSERVED FARES ARE AVAILABLE",
      };
    default:
      return {
        feedLabel: "UNVERIFIED FEED",
        feedDetail: "SOURCE ENVIRONMENT IS NOT IDENTIFIED",
      };
  }
}

export function summarizeSystem(
  routes: RouteView[],
  data: MonitorData,
): SystemSummary {
  const observed = routes.filter(
    (route) => route.latest && route.latest.currentPrice !== null,
  );
  const kinds = new Set<SourceKind>(
    observed.map((route) => route.sourceKind),
  );
  let feedKind: FeedKind;
  if (kinds.has("mock")) {
    feedKind = "mock";
  } else if (kinds.size === 0) {
    feedKind = "empty";
  } else if (kinds.size > 1) {
    feedKind = "mixed";
  } else {
    feedKind = [...kinds][0];
  }
  const { feedLabel, feedDetail } = feedDetails(feedKind);
  const successfulAt = [
    data.latest.lastSuccessfulAt,
    data.analytics.lastSuccessfulAt,
  ]
    .filter((value): value is string => Boolean(value))
    .sort()
    .pop() ?? null;
  const runs: CollectionRun[] = [...data.analytics.runs].sort((left, right) =>
    left.at.localeCompare(right.at),
  );

  return {
    activeCount: routes.filter((route) => route.enabled).length,
    configuredCount: routes.length,
    observedCount: observed.length,
    lastSuccessfulAt: successfulAt,
    feedKind,
    feedLabel,
    feedDetail,
    historyErrorCount: Object.keys(data.historyErrors).length,
    lastRun: runs.length > 0 ? runs[runs.length - 1] : null,
  };
}

function activityFromAlert(event: AlertEvent): ActivityEvent {
  return {
    id: `alert:${event.id}`,
    kind: "target_crossed",
    at: event.capturedAt,
    routeId: event.routeId,
    origin: event.origin,
    destination: event.destination,
    routeLabel: event.label,
    currency: event.currency,
    price: event.price,
    previousPrice: null,
    priceChange: null,
    targetPrice: event.targetPrice,
    routeCount: null,
    activeRouteCount: null,
    source: event.source,
  };
}

function activityPriority(kind: ActivityEvent["kind"]): number {
  switch (kind) {
    case "target_crossed":
      return 0;
    case "price_updated":
    case "price_recorded":
    case "price_stable":
      return 1;
    case "collection_complete":
    case "collection_partial":
    case "collection_failed":
      return 2;
  }
}

export function buildActivity(
  views: RouteView[],
  analytics: AnalyticsFile,
): ActivityEvent[] {
  const { alerts, runs } = analytics;
  const events: ActivityEvent[] = [];
  const captures = new Map<string, Set<string>>();
  const currentSources = new Set(
    views
      .map((view) => view.latest?.source)
      .filter((source): source is string => Boolean(source)),
  );
  const currentSourceByRoute = new Map(
    views.map((view) => [view.id, view.latest?.source ?? null]),
  );

  for (const view of views) {
    let previous: HistoryRecord | null = null;
    for (const record of view.history) {
      const priceChange = previous ? record.price - previous.price : null;
      let kind: ActivityEvent["kind"] = "price_recorded";
      if (previous) {
        kind =
          Math.abs(record.price - previous.price) < 0.005
            ? "price_stable"
            : "price_updated";
      }
      events.push({
        id: `price:${record.observationId}`,
        kind,
        at: record.capturedAt,
        routeId: view.id,
        origin: view.origin,
        destination: view.destination,
        routeLabel: view.label,
        currency: record.currency,
        price: record.price,
        previousPrice: previous?.price ?? null,
        priceChange,
        targetPrice: null,
        routeCount: null,
        activeRouteCount: null,
        source: record.source,
      });
      previous = record;

      const capture = captures.get(record.capturedAt) ?? new Set<string>();
      capture.add(view.id);
      captures.set(record.capturedAt, capture);
    }
  }

  if (runs.length > 0) {
    for (const run of runs) {
      if (run.source && !currentSources.has(run.source)) {
        continue;
      }
      const kind: ActivityEvent["kind"] =
        run.failureCount === 0 && run.successCount >= run.activeRouteCount
          ? "collection_complete"
          : run.successCount > 0
            ? "collection_partial"
            : "collection_failed";
      events.push({
        id: `collection:${run.id}`,
        kind,
        at: run.at,
        routeId: null,
        origin: null,
        destination: null,
        routeLabel: null,
        currency: null,
        price: null,
        previousPrice: null,
        priceChange: null,
        targetPrice: null,
        routeCount: run.successCount,
        activeRouteCount: run.activeRouteCount,
        source: run.source,
      });
    }
  } else {
    // Compatibility path for data written before run summaries existed.
    for (const [at, routeIds] of captures.entries()) {
      events.push({
        id: `collection:${at}`,
        kind: "collection_complete",
        at,
        routeId: null,
        origin: null,
        destination: null,
        routeLabel: null,
        currency: null,
        price: null,
        previousPrice: null,
        priceChange: null,
        targetPrice: null,
        routeCount: routeIds.size,
        activeRouteCount: null,
        source: null,
      });
    }
  }

  for (const alert of alerts.events) {
    if (
      alert.type === "price_below_target" &&
      currentSourceByRoute.get(alert.routeId) === alert.source
    ) {
      events.push(activityFromAlert(alert));
    }
  }

  return events.sort((left, right) => {
    const byTime = right.at.localeCompare(left.at);
    if (byTime !== 0) {
      return byTime;
    }
    return activityPriority(left.kind) - activityPriority(right.kind);
  });
}
