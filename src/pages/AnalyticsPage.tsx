import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import {
  formatMoney,
  formatPercent,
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
import { PriceAlertBanner } from "../components/PriceAlertBanner";
import { RezeAssistant } from "../components/RezeAssistant";
import { CityStamp } from "../components/CityStamp";
import { ObservationLog } from "../components/ObservationLog";
import { PageHeader } from "../components/PageHeader";
import { PriceChart } from "../components/PriceChart";
import { RouteComparisonChart } from "../components/RouteComparisonChart";
import { SectionHeading } from "../components/SectionHeading";
import { SourceBadge } from "../components/SourceBadge";
import { translateDataError, useI18n } from "../i18n";
import { rezeArt } from "../lib/rezeArt";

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

  let rezeRead = t("The fare pages are still blank.");
  if (route) {
    const routeName = `${route.origin} → ${route.destination}`;
    if (route.currentPrice !== null) {
      const latest = formatMoney(route.currentPrice, route.currency);
      const low = route.analytics
        ? formatMoney(route.analytics.lowestPrice, route.currency)
        : null;
      const high = route.analytics
        ? formatMoney(route.analytics.highestPrice, route.currency)
        : null;
      const change = route.analytics?.changeAmount ?? null;
      if (low && high && change !== null) {
        rezeRead = t(
          "{route} latest {price}, {change} vs previous; range {low} – {high}.",
          {
            route: routeName,
            price: latest,
            change: formatPercent(route.analytics?.changePercent ?? null),
            low,
            high,
          },
        );
      } else if (low && high) {
        rezeRead = t(
          "{route} latest {price}; range {low} – {high} across {count} observations.",
          {
            route: routeName,
            price: latest,
            low,
            high,
            count: Math.max(route.history.length, 1),
          },
        );
      } else {
        rezeRead = t(
          "{route} has one observation on file; latest {price}.",
          { route: routeName, price: latest },
        );
      }
    } else {
      rezeRead = t("{route} is waiting for its first successful scan.", {
        route: routeName,
      });
    }
  }

  return (
    <>
      <PageHeader
        chapter="03"
        eyebrow={t("REZE ANALYTICS")}
        title={t("Price Intelligence")}
        description={t(
          "Observed fares over time, with the target line in view. Built only from stored observations.",
        )}
        jp="運命の運賃"
        art={{
          src: rezeArt("smile"),
          alt: t("Reze holding a flower and smiling, from a fan illustration by @kvwj9j"),
          tag: "FARE ANALYSIS",
          caption: t("Reze reads the stored curve. No forecast, no invented point — only what the scans recorded."),
          credit: "REZE-103 · @kvwj9j",
          aspectClass: "aspect-[5/8]",
        }}
      >
        <SourceBadge
          kind={summary.feedKind}
          label={summary.feedLabel}
          detail={summary.feedDetail}
        />
      </PageHeader>
      <div className="analytics-page mx-auto max-w-[1480px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">

      {!route ? (
        <section className="border-b border-ink/10 py-16">
          <div className="mx-auto max-w-xl text-center">
            <img
              src={rezeArt("smile")}
              alt={t("Reze, the FLIGHTLY sky navigator")}
              className="mx-auto h-52 w-40 rounded-[16px] border border-ink/10 object-cover object-top shadow-ticket"
              loading="lazy"
            />
            <p className="eyebrow-coral mt-8">{t("NO OBSERVED FARES YET")}</p>
            <h2 className="mt-3 font-hero text-[34px] font-semibold leading-[1.08] text-ink sm:text-[42px]">
              {t("The trace starts with the first scan.")}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-secondary">
              {t(
                "Once a monitored route completes a collection, its observed fares appear here. No synthetic series are generated.",
              )}
            </p>
            <a
              href={navHref("routes")}
              className="focus-ring mt-7 inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#b8424f]"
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
                  className={`focus-ring flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2.5 text-left transition-colors ${
                    active
                      ? "border-coral bg-coral text-white shadow-crimson"
                      : "border-ink/12 bg-[#fffdf8]/70 text-ink hover:border-coral"
                  }`}
                >
                  <CityStamp code={candidate.origin} size={26} />
                  <span className="block">
                    <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.1em]">
                      {candidate.origin} → {candidate.destination}
                    </span>
                    <span
                      className={`mt-1 block font-mono text-[9px] ${
                        active ? "text-white/70" : "text-secondary"
                      }`}
                    >
                      {formatMoney(candidate.currentPrice, candidate.currency)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-7 xl:col-span-8">
              <div>
                <p className="eyebrow">{t("SELECTED CHANNEL")}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <CityStamp code={route.origin} size={42} />
                  <h2 className="font-hero text-[46px] font-semibold leading-none tracking-[0.015em] text-ink sm:text-[58px]">
                    {route.origin} <span className="text-coral">→</span>{" "}
                    {route.destination}
                  </h2>
                  <CityStamp code={route.destination} size={42} />
                </div>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-secondary">
                  {route.label || route.id}
                  <span className="mx-2 text-ink/20">/</span>
                  {formatTerminalDate(route.departureDate)}
                  <span className="mx-2 text-ink/20">/</span>
                  {t(tripLabel(route.tripType))}
                </p>
              </div>
              <a
                href={routeHref(route.id)}
                className="focus-ring mt-4 inline-flex w-fit items-center gap-2 self-start rounded-full border border-ink/15 bg-white/55 px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-coral hover:text-coral"
              >
                {t("Open full route")}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </a>
            </div>
            <div className="lg:col-span-5 xl:col-span-4">
              <RezeAssistant
                state="analyzing"
                eyebrow={t("REZE'S READ")}
                title={t("REZE is reading the fare notes.")}
                body={
                  <>
                    {rezeRead}
                    <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.08em] text-ink/40">
                      {t("Reading the latest observed fares — not a forecast.")}
                    </span>
                  </>
                }
                className="h-full"
                imageClassName="h-24 w-24 sm:h-28 sm:w-28"
              />
            </div>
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

          <PriceAlertBanner route={route} />

          {views.some((candidate) => candidate.history.length > 0) ? (
            <div className="mt-6">
              <RouteComparisonChart
                views={views}
                selectedRouteId={route.id}
                onSelectRoute={onSelectRoute}
              />
            </div>
          ) : null}

          <div className="mt-12" id="history">
            <SectionHeading
              index="04"
              eyebrow={`${t("HISTORY")} · ${t("OBSERVATION ARCHIVE")}`}
              title={t("History, kept like a roll of film.")}
              description={t(
                "Every observed fare and collector run below is a stored record. No synthetic rows are added.",
              )}
            />
          </div>
          <div className="mt-6 grid gap-8 xl:grid-cols-12">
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
    </>
  );
}
