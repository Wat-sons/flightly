import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../i18n";
import {
  removeRoute,
  toggleEnabled,
  updateTargetPrice,
} from "../lib/configDraft";
import { navHref } from "../lib/router";
import {
  claimInitialAtlasActivation,
  getPageReveal,
  pageRevealVars,
  useCompactViewport,
  usePrefersReducedMotion,
} from "../lib/motion";
import type {
  RouteConfig,
  RouteView,
  SystemSummary,
} from "../types";
import { AtlasMap } from "../components/AtlasMap";
import { AtlasDrawer } from "../components/AtlasDrawer";
import { PriceChart } from "../components/PriceChart";
import { RouteComparisonChart } from "../components/RouteComparisonChart";
import { RouteDossier } from "../components/RouteDossier";
import { RouteRow } from "../components/RouteRow";

interface OverviewPageProps {
  routes: RouteConfig[];
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
  onSelectRoute: (routeId: string) => void;
  onRoutesChange: (routes: RouteConfig[]) => void;
  onStartAddRoute: () => void;
}

function SectionTitle({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-6 bg-coral" aria-hidden="true" />
      <h2 className="font-display text-[25px] font-semibold tracking-[-0.02em] text-ink sm:text-[30px]">
        {children}
      </h2>
    </div>
  );
}

export function OverviewPage({
  routes,
  views,
  selectedRoute,
  summary,
  onSelectRoute,
  onRoutesChange,
  onStartAddRoute,
}: OverviewPageProps) {
  const { t, plural } = useI18n();
  const [initialEntry] = useState(() => claimInitialAtlasActivation());
  const reducedMotion = usePrefersReducedMotion();
  const compactViewport = useCompactViewport();
  const revealMode = initialEntry && !reducedMotion
    ? compactViewport
      ? "compact"
      : "full"
    : "short";
  const revealTiming = getPageReveal(revealMode);
  const [chartRevealPending, setChartRevealPending] = useState(
    initialEntry && !reducedMotion,
  );
  useEffect(() => {
    if (!chartRevealPending) {
      return;
    }
    const timer = window.setTimeout(() => setChartRevealPending(false), 2500);
    return () => window.clearTimeout(timer);
  }, [chartRevealPending]);
  const chartPlotDelay = chartRevealPending
    ? revealTiming.chartDelay + 100
    : 180;
  const [dossierId, setDossierId] = useState<string | null>(null);
  const dossier = dossierId
    ? views.find((route) => route.id === dossierId) ?? null
    : null;

  useEffect(() => {
    if (dossierId && !views.some((route) => route.id === dossierId)) {
      setDossierId(null);
    }
  }, [dossierId, views]);

  function handleUpdateTarget(routeId: string, targetPrice: number | null) {
    onRoutesChange(updateTargetPrice(routes, routeId, targetPrice));
  }

  function handleToggle(routeId: string) {
    onRoutesChange(toggleEnabled(routes, routeId));
  }

  function handleDelete(routeId: string) {
    onRoutesChange(removeRoute(routes, routeId));
  }

  function openDossier(routeId: string) {
    onSelectRoute(routeId);
    setDossierId(routeId);
  }

  return (
    <div
      className="overview-page"
      data-reveal-mode={revealMode}
      style={pageRevealVars(revealMode)}
    >
      <div className="mx-auto max-w-[1480px] px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <AtlasMap
          views={views}
          selectedRouteId={selectedRoute?.id ?? null}
          summary={summary}
          onSelectRoute={onSelectRoute}
          onOpenRoute={openDossier}
          onStartAddRoute={onStartAddRoute}
          initialEntry={initialEntry}
        />
      </div>

      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        {views.length === 0 ? (
          <section className="overview-empty-reveal pb-6 pt-12 sm:pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
              <div>
                <p className="eyebrow-coral">{t("HOW IT WORKS")}</p>
                <h2 className="mt-2 font-display text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[36px]">
                  {t("An atlas of your own.")}
                </h2>
              </div>
              <a
                href={navHref("routes")}
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-coral hover:text-coral"
              >
                {t("Open Route Studio")}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </a>
            </div>
            <div className="grid divide-y divide-ink/10 md:grid-cols-3 md:divide-x md:divide-y-0">
              {[
                {
                  index: "01",
                  title: t("Pick a route."),
                  body: t(
                    "Choose an airport pair and the date you care about.",
                  ),
                },
                {
                  index: "02",
                  title: t("FLIGHTLY does the looking."),
                  body: t(
                    "Scheduled scans record observed fares in your own atlas.",
                  ),
                },
                {
                  index: "03",
                  title: t("Read the pattern."),
                  body: t(
                    "Follow the price trace and set a target when you're ready.",
                  ),
                },
              ].map((step) => (
                <div key={step.index} className="py-6 md:px-7 md:first:pl-0">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-coral">
                    {step.index}
                  </p>
                  <h3 className="mt-4 font-display text-[18px] font-semibold tracking-[-0.01em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-ink/70">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <>
            <section className="overview-routes-reveal pt-12 sm:pt-16">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <SectionTitle>{t("Tracked Routes")}</SectionTitle>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-secondary">
                    {plural(views.length, "{count} ROUTE", "{count} ROUTES")}
                  </span>
                  <a
                    href={navHref("routes")}
                    className="focus-ring inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink underline decoration-ink/20 underline-offset-4 transition-colors hover:text-coral"
                  >
                    {t("Manage routes")}
                    <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
                  </a>
                </div>
              </div>

              <div className="mt-5 border-y border-ink/10">
                {views.map((route, index) => (
                  <RouteRow
                    key={route.id}
                    route={route}
                    index={index + 1}
                    selected={route.id === selectedRoute?.id}
                    motionIndex={index}
                    lastRun={summary.lastRun}
                    onSelect={() => onSelectRoute(route.id)}
                    onOpenDetails={() => openDossier(route.id)}
                    onUpdateTarget={handleUpdateTarget}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </section>

            {selectedRoute ? (
              <section className="overview-chart-reveal pb-10 pt-12 sm:pt-16">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <SectionTitle>{t("Price Intelligence")}</SectionTitle>
                    <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-secondary">
                      {selectedRoute.origin} → {selectedRoute.destination}
                      <span className="mx-2 text-ink/20">/</span>
                      {selectedRoute.label || selectedRoute.id}
                    </p>
                  </div>
                  <a
                    href={navHref("analytics")}
                    className="focus-ring inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink underline decoration-ink/20 underline-offset-4 transition-colors hover:text-coral"
                  >
                    {t("Full analysis")}
                    <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
                  </a>
                </div>
                <div className="mt-5">
                  <PriceChart
                    route={selectedRoute}
                    lastRun={summary.lastRun}
                    plotDelayMs={chartPlotDelay}
                  />
                </div>
              </section>
            ) : null}

            {views.some((route) => route.history.length > 0) ? (
              <div className="pb-10">
                <RouteComparisonChart
                  views={views}
                  selectedRouteId={selectedRoute?.id ?? null}
                  onSelectRoute={onSelectRoute}
                />
              </div>
            ) : null}
          </>
        )}
      </div>

      <AtlasDrawer
        open={Boolean(dossier)}
        onClose={() => setDossierId(null)}
        eyebrow={t("ROUTE DOSSIER")}
        title={
          dossier
            ? `${dossier.origin} → ${dossier.destination}`
            : t("Route Dossier")
        }
        tone="dark"
      >
        {dossier ? (
          <RouteDossier route={dossier} lastRun={summary.lastRun} />
        ) : null}
      </AtlasDrawer>
    </div>
  );
}
