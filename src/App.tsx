import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildActivity,
  buildRouteViews,
  loadMonitorData,
  summarizeSystem,
} from "./dataService";
import {
  loadRouteDraftBase,
  loadRouteDraft,
  routesEqual,
  routesSignature,
  saveRouteDraft,
} from "./lib/configDraft";
import { loadAirportCatalog } from "./lib/airports";
import { hideBootSplash, showBootSplash } from "./lib/bootSplash";
import { navHref, parseHash } from "./lib/router";
import { rezeArt } from "./lib/rezeArt";
import type {
  AppLocation,
  MonitorData,
  RouteConfig,
  RouteView,
} from "./types";
import { FeedNotice } from "./components/FeedNotice";
import { Footer } from "./components/Footer";
import { SettingsPanel } from "./components/SettingsPanel";
import { ErrorScreen } from "./components/SystemScreens";
import { TopNav } from "./components/TopNav";
import { UpdateNotice } from "./components/UpdateNotice";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { OverviewPage } from "./pages/OverviewPage";
import { RouteDetailPage } from "./pages/RouteDetailPage";
import { RoutesPage } from "./pages/RoutesPage";

interface LoadState {
  data: MonitorData | null;
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  refreshError: string | null;
}

const INITIAL_STATE: LoadState = {
  data: null,
  loading: true,
  error: null,
  refreshing: false,
  refreshError: null,
};

const BACKGROUND_POLL_MS = 90_000;

function monitorSignature(data: MonitorData): string {
  return JSON.stringify({
    routes: data.routes,
    latest: data.latest,
    analytics: data.analytics,
  });
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "No data could be loaded.";
}

export default function App() {
  const [loadState, setLoadState] = useState<LoadState>(INITIAL_STATE);
  const [location, setLocation] = useState<AppLocation>(() =>
    parseHash(window.location.hash),
  );
  const [draftRoutes, setDraftRoutes] = useState<RouteConfig[] | null>(() =>
    loadRouteDraft(),
  );
  const [draftBaseSignature, setDraftBaseSignature] = useState<string | null>(
    () => loadRouteDraftBase(),
  );
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pendingAddRoute, setPendingAddRoute] = useState(false);
  const dataRef = useRef<MonitorData | null>(null);
  const refreshingRef = useRef(false);
  const pollingRef = useRef(false);

  const refresh = useCallback(async (initial = false) => {
    setLoadState((previous) => {
      if (initial || !previous.data) {
        return {
          ...previous,
          loading: true,
          error: null,
          refreshError: null,
        };
      }
      return { ...previous, refreshing: true, refreshError: null };
    });
    try {
      // The boot stage stays up until both the ledger files and the airport
      // catalog needed by the map are ready. The catalog is warmed in main.tsx
      // and cached, so this mostly removes a post-boot map wait rather than
      // adding one.
      const data = initial
        ? (await Promise.all([
            loadMonitorData(),
            loadAirportCatalog().catch(() => null),
          ]))[0]
        : await loadMonitorData();
      setLoadState({
        data,
        loading: false,
        error: null,
        refreshing: false,
        refreshError: null,
      });
    } catch (error) {
      const message = errorMessage(error);
      setLoadState((previous) => {
        if (!previous.data) {
          return {
            ...previous,
            loading: false,
            error: message,
            refreshing: false,
          };
        }
        return {
          ...previous,
          loading: false,
          refreshing: false,
          refreshError: message,
        };
      });
    }
  }, []);

  useEffect(() => {
    void refresh(true);
  }, [refresh]);

  useEffect(() => {
    dataRef.current = loadState.data;
    refreshingRef.current = loadState.refreshing;
  }, [loadState.data, loadState.refreshing]);

  const hasData = Boolean(loadState.data);

  useEffect(() => {
    if (!hasData) {
      return;
    }
    let cancelled = false;
    let lastCheck = Date.now();

    async function pollForUpdates() {
      if (
        cancelled ||
        pollingRef.current ||
        refreshingRef.current ||
        document.visibilityState !== "visible"
      ) {
        return;
      }
      pollingRef.current = true;
      try {
        const next = await loadMonitorData();
        if (cancelled) {
          return;
        }
        const previous = dataRef.current;
        if (!previous || monitorSignature(next) !== monitorSignature(previous)) {
          dataRef.current = next;
          setLoadState((state) =>
            state.data
              ? {
                  ...state,
                  data: next,
                  error: null,
                  refreshError: null,
                }
              : state,
          );
        }
      } catch {
        // A quiet poll must never replace a working atlas with an error screen.
      } finally {
        pollingRef.current = false;
      }
    }

    const timer = window.setInterval(() => {
      lastCheck = Date.now();
      void pollForUpdates();
    }, BACKGROUND_POLL_MS);

    function handleVisibility() {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastCheck >= BACKGROUND_POLL_MS
      ) {
        lastCheck = Date.now();
        void pollForUpdates();
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [hasData]);

  useEffect(() => {
    function handleHashChange() {
      setLocation(parseHash(window.location.hash));
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (location.page === "route" && location.routeId) {
      setSelectedRouteId(location.routeId);
    }
  }, [location]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.page, location.routeId]);

  const data = loadState.data;
  const baseRoutes = data?.routes ?? [];
  const baseSignature = useMemo(
    () => (data ? routesSignature(baseRoutes) : null),
    [baseRoutes, data],
  );
  const draftIsCurrent =
    draftRoutes !== null &&
    baseSignature !== null &&
    draftBaseSignature === baseSignature;
  const routes = draftIsCurrent ? draftRoutes : baseRoutes;
  const views = useMemo<RouteView[]>(
    () => (data ? buildRouteViews(routes, data) : []),
    [data, routes],
  );
  const summary = useMemo(
    () => (data ? summarizeSystem(views, data) : null),
    [data, views],
  );

  // The static boot stage in index.html owns the loading state; React only
  // dismisses it after the real data render has been committed. Waiting two
  // frames guarantees the boot frame is painted instead of being skipped
  // between data resolution and the first map frame.
  useEffect(() => {
    const dataReady = Boolean(loadState.data && summary);
    if (dataReady) {
      let first = 0;
      let second = 0;
      const dismiss = () => {
        first = window.requestAnimationFrame(() => {
          second = window.requestAnimationFrame(() => hideBootSplash());
        });
      };
      if (document.visibilityState === "visible") {
        dismiss();
      } else {
        const onVisible = () => {
          if (document.visibilityState === "visible") {
            document.removeEventListener("visibilitychange", onVisible);
            dismiss();
          }
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => {
          document.removeEventListener("visibilitychange", onVisible);
          window.cancelAnimationFrame(first);
          window.cancelAnimationFrame(second);
        };
      }
      return () => {
        window.cancelAnimationFrame(first);
        window.cancelAnimationFrame(second);
      };
    }
    if (!loadState.loading) {
      hideBootSplash(true);
    }
  }, [loadState.data, loadState.loading, summary]);

  const activity = useMemo(
    () => (data ? buildActivity(views, data.analytics) : []),
    [data, views],
  );
  const hasDraftChanges =
    draftIsCurrent && draftRoutes !== null && !routesEqual(draftRoutes, baseRoutes);
  const selectedRoute = useMemo(() => {
    if (!views.length) {
      return null;
    }
    return (
      views.find((route) => route.id === selectedRouteId) ??
      views.find((route) => route.enabled && route.currentPrice !== null) ??
      views.find((route) => route.enabled) ??
      views.find((route) => route.currentPrice !== null) ??
      views[0]
    );
  }, [selectedRouteId, views]);

  useEffect(() => {
    if (!data || !baseSignature) {
      return;
    }
    if (draftRoutes !== null && draftBaseSignature !== baseSignature) {
      // A working copy belongs to the repository revision it was edited against.
      // If the repository routes changed (new routes, dates, etc.), the old
      // draft must not silently hide those changes.
      setDraftRoutes(null);
      setDraftBaseSignature(null);
      saveRouteDraft(null);
    }
  }, [baseSignature, data, draftBaseSignature, draftRoutes]);

  useEffect(() => {
    if (
      data &&
      draftIsCurrent &&
      draftRoutes &&
      routesEqual(draftRoutes, baseRoutes)
    ) {
      setDraftRoutes(null);
      setDraftBaseSignature(null);
      saveRouteDraft(null);
    }
  }, [baseRoutes, data, draftBaseSignature, draftIsCurrent, draftRoutes]);

  const handleRoutesChange = useCallback(
    (nextRoutes: RouteConfig[]) => {
      const normalized = routesEqual(nextRoutes, baseRoutes)
        ? null
        : nextRoutes;
      setDraftRoutes(normalized);
      const nextBaseSignature = normalized ? baseSignature : null;
      setDraftBaseSignature(nextBaseSignature);
      saveRouteDraft(normalized, nextBaseSignature);
    },
    [baseRoutes, baseSignature],
  );

  const handleResetDraft = useCallback(() => {
    setDraftRoutes(null);
    setDraftBaseSignature(null);
    saveRouteDraft(null);
  }, []);

  const handleStartAddRoute = useCallback(() => {
    setPendingAddRoute(true);
    if (location.page !== "routes") {
      window.location.hash = navHref("routes");
    }
  }, [location.page]);

  const handlePendingAddHandled = useCallback(() => {
    setPendingAddRoute(false);
  }, []);

  if (!data && loadState.loading) {
    // The static boot stage in index.html is still on screen.
    return null;
  }

  if (!data) {
    return (
      <ErrorScreen
        message={loadState.error ?? "No data could be loaded."}
        onRetry={() => {
          showBootSplash();
          void refresh(true);
        }}
      />
    );
  }

  if (!summary) {
    return null;
  }

  const pageKey = `${location.page}:${location.routeId ?? ""}`;
  const pageVariant =
    location.page === "route" ? "detail" : location.page;

  return (
    <div className="min-h-screen">
      <div
        className="grain-overlay"
        style={{ backgroundImage: `url(${rezeArt("grain")})` }}
        aria-hidden="true"
      />
      <TopNav
        location={location}
        summary={summary}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <FeedNotice summary={summary} />

      <main key={pageKey} data-page={pageVariant} className="page-motion">
        {location.page === "overview" ? (
          <OverviewPage
            routes={routes}
            views={views}
            selectedRoute={selectedRoute}
            summary={summary}
            onSelectRoute={setSelectedRouteId}
            onRoutesChange={handleRoutesChange}
            onStartAddRoute={handleStartAddRoute}
          />
        ) : null}
        {location.page === "routes" ? (
          <RoutesPage
            routes={routes}
            views={views}
            summary={summary}
            hasDraftChanges={hasDraftChanges}
            pendingAddRoute={pendingAddRoute}
            onPendingAddHandled={handlePendingAddHandled}
            onRoutesChange={handleRoutesChange}
            onResetDraft={handleResetDraft}
          />
        ) : null}
        {location.page === "analytics" ? (
          <AnalyticsPage
            views={views}
            selectedRoute={selectedRoute}
            summary={summary}
            activity={activity}
            onSelectRoute={setSelectedRouteId}
          />
        ) : null}
        {location.page === "route" ? (
          <RouteDetailPage
            routeId={location.routeId}
            views={views}
            summary={summary}
            activity={activity}
          />
        ) : null}
      </main>

      <Footer summary={summary} />

      <UpdateNotice />

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        summary={summary}
        loadedAt={data.loadedAt}
        refreshing={loadState.refreshing}
        refreshError={loadState.refreshError}
        hasDraftChanges={hasDraftChanges}
        routeCount={routes.length}
        onRefresh={() => void refresh()}
        onResetDraft={handleResetDraft}
      />
    </div>
  );
}
