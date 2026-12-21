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
import { AtlasDrawer } from "../components/AtlasDrawer";
import { AtlasMap } from "../components/AtlasMap";
import { JournalHero } from "../components/JournalHero";
import { PriceChart } from "../components/PriceChart";
import { RouteComparisonChart } from "../components/RouteComparisonChart";
import { RouteDossier } from "../components/RouteDossier";
import { RouteRow } from "../components/RouteRow";
import { SectionHeading } from "../components/SectionHeading";

interface OverviewPageProps {
  routes: RouteConfig[];
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
  onSelectRoute: (routeId: string) => void;
  onRoutesChange: (routes: RouteConfig[]) => void;
  onStartAddRoute: () => void;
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
  const revealMode =
    initialEntry && !reducedMotion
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
      <JournalHero
        views={views}
        selectedRoute={selectedRoute}
        summary={summary}
      />

      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <section id="atlas" className="scroll-mt-28 pt-10 sm:pt-14">
          <SectionHeading
            index="01"
            eyebrow={`${t("LIVE ATLAS")} · ${t("ROUTE WATCH")}`}
            title={t("A quiet atlas of observed fares.")}
            description={t(
              "Drag to explore the atlas. Every route and fare below is a real observation.",
            )}
            action={
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-secondary">
                  {plural(views.length, "{count} ROUTE", "{count} ROUTES")}
                  <span className="mx-1.5 text-ink/20">/</span>
                  {t("{count} ACTIVE", { count: summary.activeCount })}
                </span>
                <span className="postmark bg-paper/80 px-2.5 py-1">
                  OBSERVED ONLY
                </span>
              </div>
            }
          />
          <div className="mt-5">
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
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/45">
            <span>{t("OBSERVED FARES · NOT BOOKABLE")}</span>
            <span>
              {t("LAST UPDATED")} ·{" "}
              {summary.lastSuccessfulAt
                ? `${summary.lastSuccessfulAt.slice(0, 10)}`
                : t("NO SYNC")}
              <span className="mx-1.5 text-ink/20">/</span>
              {t(summary.feedLabel)}
            </span>
          </div>
        </section>

        {views.length === 0 ? (
          <section className="overview-empty-reveal pb-6 pt-12 sm:pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
              <div>
                <p className="eyebrow-coral">{t("HOW IT WORKS")}</p>
                <h2 className="mt-2 font-journal text-[32px] font-medium leading-tight tracking-[-0.01em] text-ink sm:text-[40px]">
                  {t("An atlas of your own.")}
                </h2>
              </div>
              <a
                href={navHref("routes")}
                className="focus-ring inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-coral"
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
                  <h3 className="mt-4 font-journal text-[21px] leading-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-ink/65">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <>
            <section className="overview-routes-reveal pt-12 sm:pt-16">
              <SectionHeading
                index="02"
                eyebrow={`${t("ROUTE LEDGER")} · ${t("Tracked Routes")}`}
                title={t("Tracked Routes")}
                description={t("Every route keeps its own observed fare history.")}
                action={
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
                }
              />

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
                <SectionHeading
                  index="03"
                  eyebrow={`${t("PRICE NOTES")} · ${t("Price Intelligence")}`}
                  title={t("Price Intelligence")}
                  description={t(
                    "Switch routes, open the dossier, or read the full fare trace.",
                  )}
                  action={
                    <a
                      href={navHref("analytics")}
                      className="focus-ring inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink underline decoration-ink/20 underline-offset-4 transition-colors hover:text-coral"
                    >
                      {t("Full analysis")}
                      <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
                    </a>
                  }
                />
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
