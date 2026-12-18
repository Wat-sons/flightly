import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import {
  formatMoney,
  formatTerminalDate,
  tripLabel,
} from "../lib/format";
import { navHref, routeHref } from "../lib/router";
import type {
  ActivityEvent,
  RouteView,
  SystemSummary,
} from "../types";
import { ActivityLog } from "../components/ActivityLog";
import { ObservationLog } from "../components/ObservationLog";
import { PageHeader } from "../components/PageHeader";
import { PriceChart } from "../components/PriceChart";
import { RouteComparisonChart } from "../components/RouteComparisonChart";
import { SourceBadge } from "../components/SourceBadge";
import { translateDataError, useI18n } from "../i18n";

interface AnalyticsPageProps {
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
  activity: ActivityEvent[];
  onSelectRoute: (routeId: string) => void;
}

export function AnalyticsPage({
  views,
  selectedRoute,
  summary,
  activity,
  onSelectRoute,
}: AnalyticsPageProps) {
  const { t } = useI18n();
  const candidates = views.filter(
    (route) => route.currentPrice !== null || route.history.length > 0,
  );
  const route =
    candidates.find((candidate) => candidate.id === selectedRoute?.id) ??
    candidates[0] ??
    null;
  const routeEvents = useMemo(() => {
    if (!route) {
      return [];
    }
    return activity.filter(
      (event) =>
        event.kind.startsWith("collection_") || event.routeId === route.id,
    );
  }, [activity, route]);

  return (
    <div className="analytics-page mx-auto max-w-[1480px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <PageHeader
        eyebrow={t("AERIAL ANALYTICS")}
        title={t("Price Intelligence")}
        description={t(
          "Observed fares over time, with the target line in view. Built only from stored observations.",
        )}
      >
        <SourceBadge
          kind={summary.feedKind}
          label={summary.feedLabel}
          detail={summary.feedDetail}
        />
      </PageHeader>

      {!route ? (
        <section className="border-b border-ink/10 py-16">
          <div className="mx-auto max-w-xl text-center">
            <svg
              viewBox="0 0 260 90"
              className="mx-auto h-auto w-60"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 12 18 V 72 H 248"
                stroke="#183344"
                strokeOpacity="0.2"
                strokeWidth="1"
              />
              <path
                d="M 12 50 H 248"
                stroke="#183344"
                strokeOpacity="0.08"
                strokeDasharray="2 6"
              />
              <path
                d="M 12 62 C 68 18, 174 18, 248 44"
                stroke="#EC674F"
                strokeWidth="1.5"
                strokeDasharray="4 7"
                strokeLinecap="round"
              />
              <circle cx="12" cy="62" r="4" fill="#183344" />
              <circle cx="248" cy="44" r="4" fill="#3D8985" />
            </svg>
            <p className="eyebrow-coral mt-8">{t("NO OBSERVED FARES YET")}</p>
            <h2 className="mt-3 font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[38px]">
              {t("The trace starts with the first scan.")}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-ink/70">
              {t(
                "Once a monitored route completes a collection, its observed fares appear here. No synthetic series are generated.",
              )}
            </p>
            <a
              href={navHref("routes")}
              className="focus-ring mt-7 inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-ink"
            >
              {t("Open Route Studio")}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </a>
          </div>
        </section>
      ) : (
        <>
          <div
            className="mt-7 flex gap-2 overflow-x-auto pb-1 no-scrollbar"
            role="group"
            aria-label={t("Analytics route")}
          >
            {candidates.map((candidate) => {
              const active = route.id === candidate.id;
              return (
                <button
                  key={candidate.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectRoute(candidate.id)}
                  className={`focus-ring shrink-0 rounded-full border px-4 py-2 text-left transition-colors ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-ink/15 bg-white/40 text-ink hover:border-coral"
                  }`}
                >
                  <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.1em]">
                    {candidate.origin}/{candidate.destination}
                  </span>
                  <span
                    className={`mt-1 block font-mono text-[9px] ${
                      active ? "text-white/55" : "text-secondary"
                    }`}
                  >
                    {formatMoney(candidate.currentPrice, candidate.currency)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">{t("SELECTED CHANNEL")}</p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <h2 className="font-display text-[32px] font-semibold leading-none tracking-[-0.035em] text-ink sm:text-[40px]">
                  {route.origin} <span className="text-coral">→</span>{" "}
                  {route.destination}
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-secondary">
                  {route.label || route.id}
                </span>
              </div>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary">
                {formatTerminalDate(route.departureDate)}
                <span className="mx-2 text-ink/20">/</span>
                {t(tripLabel(route.tripType))}
              </p>
            </div>
            <a
              href={routeHref(route.id)}
              className="focus-ring inline-flex items-center gap-2 self-start rounded-full border border-ink/15 px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-coral hover:text-coral sm:self-auto"
            >
              {t("Open full route")}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </a>
          </div>

          {route.historyError ? (
            <div className="mt-5 border border-coral/40 bg-coral/10 px-4 py-3 font-mono text-[9px] leading-relaxed tracking-[0.05em] text-ink">
              {t("HISTORY FILE UNAVAILABLE — {error}", {
                error: translateDataError(route.historyError, t),
              })}
            </div>
          ) : null}

          <div className="mt-5">
            <PriceChart route={route} lastRun={summary.lastRun} />
          </div>

          {views.some((candidate) => candidate.history.length > 0) ? (
            <div className="mt-6">
              <RouteComparisonChart
                views={views}
                selectedRouteId={route.id}
                onSelectRoute={onSelectRoute}
              />
            </div>
          ) : null}

          <div className="mt-10 grid gap-8 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <ObservationLog route={route} />
            </div>
            <div className="xl:col-span-5">
              <ActivityLog events={routeEvents} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
