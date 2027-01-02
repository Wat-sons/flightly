import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Minus,
} from "lucide-react";
import { sourceName } from "../dataService";
import { useI18n } from "../i18n";
import {
  airportByCode,
  airportCity,
} from "../lib/airports";
import {
  cabinLabel,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalDateTime,
  tripLabel,
} from "../lib/format";
import { quoteFreshness } from "../lib/routeStatus";
import { navHref } from "../lib/router";
import { useAirportCatalog } from "../lib/useAirportCatalog";
import type {
  ActivityEvent,
  RouteView,
  SystemSummary,
} from "../types";
import { ActivityLog } from "../components/ActivityLog";
import { CityStamp } from "../components/CityStamp";
import { ObservationLog } from "../components/ObservationLog";
import { PriceChart } from "../components/PriceChart";
import { AnimatedPrice } from "../components/AnimatedPrice";
import { SectionHeading } from "../components/SectionHeading";
import { SourceBadge } from "../components/SourceBadge";
import { translateDataError } from "../i18n";
import { rezeArt } from "../lib/rezeArt";

interface RouteDetailPageProps {
  routeId: string | null;
  views: RouteView[];
  summary: SystemSummary;
  activity: ActivityEvent[];
}

export function RouteDetailPage({
  routeId,
  views,
  summary,
  activity,
}: RouteDetailPageProps) {
  const { language, t } = useI18n();
  const { catalog } = useAirportCatalog(true);
  const route = routeId
    ? views.find((item) => item.id === routeId) ?? null
    : null;

  const routeEvents = useMemo(() => {
    if (!route) {
      return [];
    }
    return activity.filter(
      (event) =>
        event.kind.startsWith("collection_") || event.routeId === route.id,
    );
  }, [activity, route]);

  if (!route) {
    return (
      <div className="mx-auto max-w-[1480px] px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <a
          href={navHref("routes")}
          className="focus-ring inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-secondary transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          {t("ROUTES")}
        </a>
        <div className="mt-14 max-w-2xl">
          <p className="eyebrow-coral">{t("ROUTE NOT FOUND")}</p>
          <h1 className="mt-3 font-hero text-[48px] font-normal leading-[1.02] tracking-[0.015em] text-ink sm:text-[64px]">
            {t("This route is not on the map.")}
          </h1>
          <p className="mt-5 max-w-lg text-[13px] leading-relaxed text-ink/70">
            {t(
              "The route id {routeId} is not in the current working copy. It may have been deleted locally or removed from the configuration.",
              { routeId: routeId ? `"${routeId}"` : "(missing)" },
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={navHref("routes")}
              className="focus-ring inline-flex items-center gap-2 rounded-sm bg-coral px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#f04a5e]"
            >
              {t("Return to routes")}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </a>
            <a
              href={navHref("overview")}
              className="focus-ring inline-flex items-center gap-2 rounded-sm border border-white/20 px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-coral hover:text-coral"
            >
              {t("Back to atlas")}
            </a>
          </div>
        </div>
      </div>
    );
  }

  const origin = airportByCode(catalog, route.origin);
  const destination = airportByCode(catalog, route.destination);
  const freshness = quoteFreshness(route, summary.lastRun);
  const change = route.analytics?.changeAmount ?? null;
  const changePercent = route.analytics?.changePercent ?? null;
  const distance = route.targetDistance;
  const movingDown = change !== null && change < 0;
  const movingUp = change !== null && change > 0;
  const ChangeIcon = movingDown
    ? ArrowDownRight
    : movingUp
      ? ArrowUpRight
      : Minus;
  const statusLabel =
    freshness === "awaiting"
      ? t("AWAITING FIRST SCAN")
      : freshness === "paused"
        ? t("PAUSED")
        : freshness === "failed"
          ? t("LATEST SCAN FAILED")
          : t("MONITORING");
  const priceLabel =
    freshness === "current" || freshness === "awaiting"
      ? t("CURRENT OBSERVED")
      : t("LAST OBSERVED");
  return (
    <>
      <section className="detail-hero relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="hero-art absolute inset-y-0 right-0 hidden w-[56%] lg:block">
            <img
              src={rezeArt("routes")}
              alt=""
              className="h-full w-full object-cover object-[58%_24%] opacity-80"
              loading="eager"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#07080d] via-[#07080d]/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-[#07080d]/30" />
            <div className="reze-scan absolute inset-0 opacity-25" />
          </div>
          <div className="reze-dots absolute inset-0 opacity-[0.12]" />
          <div className="reze-rule absolute inset-x-0 top-0" />
          <svg
            viewBox="0 0 1400 560"
            className="absolute left-1/2 top-0 h-full w-[1400px] max-w-none -translate-x-1/2"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <g
              className="detail-grid-lines"
              stroke="#F4F1EA"
              strokeOpacity="0.08"
              strokeWidth="1"
            >
              <path d="M 0 110 H 1400" />
              <path d="M 0 230 H 1400" />
              <path d="M 0 350 H 1400" />
              <path d="M 0 470 H 1400" />
              <path d="M 210 0 V 560" />
              <path d="M 470 0 V 560" />
              <path d="M 730 0 V 560" />
              <path d="M 990 0 V 560" />
              <path d="M 1250 0 V 560" />
            </g>
            <path
              d="M 110 510 C 390 150, 1010 130, 1300 410"
              stroke="#E23A4E"
              strokeOpacity="0.35"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength={1}
              className="detail-route-line"
            />
            <path
              d="M 110 510 C 390 150, 1010 130, 1300 410"
              stroke="#8B5CF6"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="4 10"
              strokeLinecap="round"
              className="detail-route-dash"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-[1480px] px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a
              href={navHref("routes")}
              className="focus-ring inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-secondary transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
              {t("Back to routes")}
            </a>
            <div className="flex flex-wrap items-center gap-2">
              <SourceBadge
                kind={route.latest?.source ? route.sourceKind : "empty"}
                label={sourceName(route.latest?.source)}
                detail="Source attached to the latest observation for this route."
              />
              <a
                href={navHref("overview")}
                className="focus-ring inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-coral hover:text-coral"
              >
                {t("View on atlas")}
                <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
              </a>
            </div>
          </div>

          <div className="relative mt-6 lg:hidden">
            <div className="reze-cut relative overflow-hidden border border-white/15 bg-[#0b0d15] shadow-lift">
              <img
                src={rezeArt("routes")}
                alt={t("Reze holding a flight dossier and boarding pass")}
                className="block aspect-[16/10] w-full object-cover object-[58%_24%]"
                loading="lazy"
                decoding="async"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-transparent" />
              <div className="reze-scan pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-coral/50 bg-[#07080d]/75 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-ink backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                REZE / ROUTE DOSSIER
              </span>
            </div>
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-12 xl:items-end">
            <div className="xl:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <CityStamp code={route.origin} size={48} />
                <CityStamp code={route.destination} size={48} />
                <p className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-coral">
                  {route.label || route.id}
                </p>
              </div>
              <h1
                className="mt-4 font-hero text-[62px] font-normal leading-[0.86] tracking-[0.015em] text-ink sm:text-[86px] lg:text-[104px]"
                aria-label={t("Route detail {origin} to {destination}", {
                  origin: route.origin,
                  destination: route.destination,
                })}
              >
                <span>{route.origin}</span>
                <span className="mx-3 font-mono text-[0.42em] font-normal text-coral">
                  →
                </span>
                <span>{route.destination}</span>
              </h1>
            <p className="mt-4 font-display text-[15px] font-medium text-secondary sm:text-[17px]">
                {origin ? airportCity(origin, language) : route.origin}
                <span className="mx-3 text-ink/20">→</span>
                {destination
                  ? airportCity(destination, language)
                  : route.destination}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary">
                <span className="text-ink">
                  {formatTerminalDate(route.departureDate)}
                </span>
                <span className="text-ink/20">/</span>
                <span>{t(tripLabel(route.tripType))}</span>
                <span className="text-ink/20">/</span>
                <span>
                  {t("{count} PAX", { count: route.passengers })}
                </span>
                <span className="text-ink/20">/</span>
                <span>{t(cabinLabel(route.cabin))}</span>
                <span className="text-ink/20">/</span>
                <span className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      freshness === "current"
                        ? "bg-teal"
                        : freshness === "failed"
                          ? "bg-coral"
                          : freshness === "awaiting"
                            ? "bg-highlight"
                            : "bg-secondary/60"
                    }`}
                  />
                  {statusLabel}
                </span>
              </div>
              {route.returnDate ? (
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary">
                  {t("Return date")} {formatTerminalDate(route.returnDate)}
                </p>
              ) : null}
            </div>

            <div className="xl:col-span-4">
              <div className="detail-price-card ink-surface reze-cut relative overflow-hidden border border-white/12 p-5 text-white sm:p-6">
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-coral via-violet to-transparent" aria-hidden="true" />
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                    {priceLabel}
                  </p>
                  <span className="font-mono text-[9px] text-white/35">
                    {route.currency}
                  </span>
                </div>
                <AnimatedPrice
                  key={route.id}
                  value={route.currentPrice}
                  currency={route.currency}
                  tone="dark"
                  className="mt-3 font-hero text-[54px] font-normal leading-none tracking-[0.01em] text-white sm:text-[62px]"
                />
                {route.currentPrice !== null && change !== null ? (
                  <p
                    key={`${route.id}:${route.currentPrice}:${change}`}
                    className={`price-delta-in mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] ${
                      movingDown
                        ? "text-down-soft"
                        : movingUp
                          ? "text-up-soft"
                          : "text-white/45"
                    }`}
                  >
                    <ChangeIcon className="h-3.5 w-3.5" strokeWidth={1.7} />
                    {formatSignedMoney(change, route.currency)}
                    <span className="text-white/40">
                      {formatPercent(changePercent)}
                    </span>
                    <span className="text-white/30">/ {t("VS PREV")}</span>
                  </p>
                ) : route.currentPrice !== null ? (
                  <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-white/40">
                    {t("FIRST OBSERVATION")}
                  </p>
                ) : (
                  <p className="mt-3 text-[12px] leading-relaxed text-white/50">
                    {t(
                      "No observed fare has been recorded yet. FLIGHTLY will plot the first fare as soon as a collection succeeds.",
                    )}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 pt-4 font-mono text-[8px] uppercase tracking-[0.08em] text-white/40">
                  <span>
                    {route.latest?.observedAt
                      ? `${t("LAST OBSERVED")} ${formatTerminalDateTime(route.latest.observedAt)}`
                      : t("NO SUCCESSFUL OBSERVATION")}
                  </span>
                  {distance ? (
                    <span className="text-highlight">
                      {distance.direction === "below"
                        ? t("BELOW TARGET")
                        : distance.direction === "above"
                          ? t("ABOVE TARGET")
                          : t("AT TARGET")}{" "}
                      · {Math.abs(distance.percent).toFixed(1)}%
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        {route.historyError ? (
          <div className="mb-5 border border-coral/40 bg-coral/10 px-4 py-3 font-mono text-[9px] leading-relaxed tracking-[0.05em] text-ink">
            {t("HISTORY FILE UNAVAILABLE — {error}", {
              error: translateDataError(route.historyError, t),
            })}
          </div>
        ) : null}

        <div className="detail-chart-reveal">
          <PriceChart route={route} lastRun={summary.lastRun} />
        </div>

        <div className="detail-logs-reveal mt-12" id="history">
          <SectionHeading
            index="04"
            eyebrow={`${t("HISTORY")} · ${t("OBSERVATION ARCHIVE")}`}
            title={t("History, kept like ticket stubs.")}
            description={t("Every row is a stored observation or a real collector run.")}
          />
        </div>
        <div className="detail-logs-reveal mt-6 grid gap-8 pb-16 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <ObservationLog route={route} />
          </div>
          <div className="xl:col-span-5">
            <ActivityLog events={routeEvents} />
          </div>
        </div>
      </div>
    </>
  );
}
