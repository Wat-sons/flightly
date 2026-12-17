import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildActivity,
  buildRouteViews,
  loadMonitorData,
  summarizeSystem,
} from "./dataService";
import { routesEqual } from "./lib/configDraft";
import { parseHash } from "./lib/router";
import type {
  AppLocation,
  MonitorData,
  RouteConfig,
  RouteView,
} from "./types";
import { FeedNotice } from "./components/FeedNotice";
import { Footer } from "./components/Footer";
import { SettingsPanel } from "./components/SettingsPanel";
import { BootScreen, ErrorScreen } from "./components/SystemScreens";
import { TopNav } from "./components/TopNav";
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

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "The data feed could not be read.";
}

export default function App() {
  const [loadState, setLoadState] = useState<LoadState>(INITIAL_STATE);
  const [location, setLocation] = useState<AppLocation>(() =>
    parseHash(window.location.hash),
  );
  const [draftRoutes, setDraftRoutes] = useState<RouteConfig[] | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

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
      const data = await loadMonitorData();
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
  const routes = draftRoutes ?? baseRoutes;
  const views = useMemo<RouteView[]>(
    () => (data ? buildRouteViews(routes, data) : []),
    [data, routes],
  );
  const summary = useMemo(
    () => (data ? summarizeSystem(views, data) : null),
    [data, views],
  );
  const activity = useMemo(
    () => (data ? buildActivity(views, data.analytics) : []),
    [data, views],
  );
  const hasDraftChanges =
    draftRoutes !== null && !routesEqual(draftRoutes, baseRoutes);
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

  function handleRoutesChange(nextRoutes: RouteConfig[]) {
    setDraftRoutes(routesEqual(nextRoutes, baseRoutes) ? null : nextRoutes);
  }

  if (!data && loadState.loading) {
    return <BootScreen />;
  }

  if (!data) {
    return (
      <ErrorScreen
        message={loadState.error ?? "No data could be loaded."}
        onRetry={() => void refresh(true)}
      />
    );
  }

  if (!summary) {
    return <BootScreen />;
  }

  const pageKey = `${location.page}:${location.routeId ?? ""}`;

  return (
    <div className="min-h-screen">
      <TopNav
        location={location}
        summary={summary}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <FeedNotice summary={summary} />

      <main key={pageKey} className="page-enter">
        {location.page === "overview" ? (
          <OverviewPage
            views={views}
            selectedRoute={selectedRoute}
            summary={summary}
            activity={activity}
            onSelectRoute={setSelectedRouteId}
          />
        ) : null}
        {location.page === "routes" ? (
          <RoutesPage
            routes={routes}
            views={views}
            summary={summary}
            hasDraftChanges={hasDraftChanges}
            onRoutesChange={handleRoutesChange}
            onResetDraft={() => setDraftRoutes(null)}
          />
        ) : null}
        {location.page === "analytics" ? (
          <AnalyticsPage
            views={views}
            selectedRoute={selectedRoute}
            summary={summary}
            onSelectRoute={setSelectedRouteId}
          />
        ) : null}
        {location.page === "route" ? (
          <RouteDetailPage routeId={location.routeId} views={views} />
        ) : null}
      </main>

      <Footer summary={summary} />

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
        onResetDraft={() => setDraftRoutes(null)}
      />
    </div>
  );
}

