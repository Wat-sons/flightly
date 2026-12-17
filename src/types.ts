export type TripType = "one_way" | "round_trip";
export type Cabin = "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST";

export type SourceKind = "production" | "sandbox" | "mock" | "unknown";
export type FeedKind = SourceKind | "mixed" | "empty";

export type RouteState = "monitoring" | "paused" | "waiting";

export interface RouteConfig {
  id: string;
  label: string;
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string | null;
  tripType: TripType;
  passengers: number;
  cabin: Cabin;
  targetPrice: number | null;
  currency: string;
  enabled: boolean;
}

export interface ItinerarySegment {
  carrierCode: string;
  number: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureAt: string;
  arrivalAt: string;
  aircraft: string | null;
  duration: string | null;
}

export interface Itinerary {
  duration: string | null;
  segments: ItinerarySegment[];
}

export interface Offer {
  flightId: string;
  price: number;
  currency: string;
  source: string | null;
  validatingAirlines: string[];
  lastTicketingDate: string | null;
  seatsRemaining: number | null;
  itineraries: Itinerary[];
}

export interface LatestRoute {
  routeId: string;
  status: "observed" | "pending";
  source: string | null;
  currency: string | null;
  observedAt: string | null;
  currentPrice: number | null;
  flightId: string | null;
  offers: Offer[];
}

export interface LatestFile {
  schemaVersion: number;
  lastSuccessfulAt: string | null;
  routes: LatestRoute[];
}

export interface AnalyticsRoute {
  routeId: string;
  source: string | null;
  currency: string;
  currentPrice: number;
  currentFlightId: string | null;
  previousPrice: number | null;
  previousAt: string | null;
  changeAmount: number | null;
  changePercent: number | null;
  lowestPrice: number;
  lowestAt: string | null;
  highestPrice: number;
  highestAt: string | null;
  averagePrice: number;
  sampleCount: number;
  lastSampleAt: string | null;
  targetPrice: number | null;
  belowTarget: boolean;
}

export interface AlertState {
  status: "below" | "above";
  currentPrice: number;
  targetPrice: number;
  currency: string;
  source: string | null;
  updatedAt: string;
  triggeredAt?: string;
  triggerPrice?: number;
  resolvedAt?: string;
}

export interface AlertEvent {
  id: string;
  type: string;
  routeId: string;
  label: string;
  origin: string;
  destination: string;
  price: number;
  targetPrice: number;
  currency: string;
  capturedAt: string;
  source: string | null;
  notifiedAt: string | null;
}

export interface AlertsSection {
  schemaVersion: number;
  updatedAt: string | null;
  states: Record<string, AlertState>;
  events: AlertEvent[];
}

export interface CollectionRun {
  id: string;
  at: string;
  source: string | null;
  activeRouteCount: number;
  successCount: number;
  failureCount: number;
  successRouteIds: string[];
  failedRouteIds: string[];
  complete: boolean;
}

export interface AnalyticsFile {
  schemaVersion: number;
  lastSuccessfulAt: string | null;
  routes: AnalyticsRoute[];
  alerts: AlertsSection;
  runs: CollectionRun[];
}

export interface HistoryRecord {
  observationId: string;
  capturedAt: string;
  routeId: string;
  source: string;
  currency: string;
  price: number;
  flightId: string;
  offers: Array<{ flightId: string; price: number }>;
}

export interface MonitorData {
  routes: RouteConfig[];
  latest: LatestFile;
  analytics: AnalyticsFile;
  histories: Record<string, HistoryRecord[]>;
  historyErrors: Record<string, string>;
  loadedAt: string;
}

export interface TargetDistance {
  amount: number;
  percent: number;
  direction: "below" | "above" | "at";
}

export interface RouteView extends RouteConfig {
  latest: LatestRoute | null;
  analytics: AnalyticsRoute | null;
  history: HistoryRecord[];
  state: RouteState;
  sourceKind: SourceKind;
  currentPrice: number | null;
  targetDistance: TargetDistance | null;
  belowTarget: boolean;
  historyError: string | null;
}

export interface SystemSummary {
  activeCount: number;
  configuredCount: number;
  observedCount: number;
  lastSuccessfulAt: string | null;
  feedKind: FeedKind;
  feedLabel: string;
  feedDetail: string;
  historyErrorCount: number;
  lastRun: CollectionRun | null;
}

export type ActivityKind =
  | "price_recorded"
  | "price_updated"
  | "price_stable"
  | "collection_complete"
  | "collection_partial"
  | "collection_failed"
  | "target_crossed";

export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  at: string;
  routeId: string | null;
  origin: string | null;
  destination: string | null;
  routeLabel: string | null;
  currency: string | null;
  price: number | null;
  previousPrice: number | null;
  priceChange: number | null;
  targetPrice: number | null;
  routeCount: number | null;
  activeRouteCount: number | null;
  source: string | null;
}

export interface AppLocation {
  page: "overview" | "routes" | "analytics" | "route";
  routeId: string | null;
}
