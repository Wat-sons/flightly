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
import { airportByCode, airportCity } from "../lib/airports";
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
import { rezeArt } from "../lib/rezeArt";
import { useAirportCatalog } from "../lib/useAirportCatalog";
import type { ActivityEvent, RouteView, SystemSummary } from "../types";
import { ActivityLog } from "../components/ActivityLog";
import { CityStamp } from "../components/CityStamp";
import { ObservationLog } from "../components/ObservationLog";
import { PriceChart } from "../components/PriceChart";
import { AnimatedPrice } from "../components/AnimatedPrice";
import { SectionHeading } from "../components/SectionHeading";
import { SourceBadge } from "../components/SourceBadge";
import { translateDataError } from "../i18n";

interface RouteDetailPageProps {
  routeId: string | null;
  views: RouteView[];
  summary: SystemSummary;
  activity: ActivityEvent[];
}

/**
 * V2 route dossier: a cream editorial spread with the selected official
 * film poster (REZE-302) as the scene image and a light fare slip — the dark
 * cinema treatment is reserved for the charts below.
 */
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
          <h1 className="mt-3 font-hero text-[48px] font-semibold leading-[1.02] tracking-[0.01em] text-ink sm:text-[64px]">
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
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#b8424f]"
            >
              {t("Return to routes")}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </a>
            <a
              href={navHref("overview")}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/55 px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-coral hover:text-coral"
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
      <section className="relative overflow-hidden border-b border-ink/10">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <img
            src={rezeArt("clouds")}
            alt=""
            className="absolute right-0 top-0 h-[520px] w-[72%] object-cover object-[72%_25%] opacity-45"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#f6f1e8_0%,rgba(246,241,232,0.95)_38%,rgba(246,241,232,0.6)_68%,rgba(246,241,232,0.35)_100%)]" />
          <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#f0d9cf]/50 blur-[110px]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#f4efe5] to-transparent" />
          <div
            className="absolute inset-0 opacity-30 mix-blend-multiply"
            style={{ backgroundImage: `url(${rezeArt("grain")})`, backgroundSize: "620px auto" }}
          />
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
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/55 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-coral hover:text-coral"
              >
                {t("View on atlas")}
                <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
              </a>
            </div>
          </div>

          <div className="mt-7 grid gap-8 xl:grid-cols-12 xl:items-center xl:gap-10">
            <div className="min-w-0 xl:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="reze-kicker">{t("ROUTE DOSSIER")} · REEL 03</span>
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-secondary">
                  {route.label || route.id}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <CityStamp code={route.origin} size={44} />
                <CityStamp code={route.destination} size={44} />
                <div className="flex flex-wrap items-center gap-x-2 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary">
                  <span>{route.origin}</span>
                  <span className="text-ink/20">→</span>
                  <span>{route.destination}</span>
                  <span className="text-ink/20">/</span>
                  <span>{formatTerminalDate(route.departureDate)}</span>
                </div>
              </div>

              <h1
                className="mt-3 font-hero text-[66px] font-semibold leading-[0.82] tracking-[0.005em] text-ink sm:text-[88px] lg:text-[96px]"
                aria-label={t("Route detail {origin} to {destination}", {
                  origin: route.origin,
                  destination: route.destination,
                })}
              >
                <span>{route.origin}</span>
                <span className="mx-3 font-mono text-[0.38em] font-normal text-coral">
                  →
                </span>
                <span>{route.destination}</span>
              </h1>

              <p className="mt-3 font-hero text-[24px] font-medium leading-snug text-ink-soft sm:text-[28px]">
                {origin ? airportCity(origin, language) : route.origin}
                <span className="mx-3 font-mono text-[14px] text-coral">→</span>
                {destination
                  ? airportCity(destination, language)
                  : route.destination}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[9px] uppercase tracking-[0.08em] text-secondary">
                <span className="text-ink">
                  {formatTerminalDate(route.departureDate)}
                </span>
                <span className="text-ink/20">/</span>
                <span>{t(tripLabel(route.tripType))}</span>
                <span className="text-ink/20">/</span>
                <span>{t("{count} PAX", { count: route.passengers })}</span>
                <span className="text-ink/20">/</span>
                <span>{t(cabinLabel(route.cabin))}</span>
                <span className="text-ink/20">/</span>
                <span className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      freshness === "current"
                        ? "bg-[#3a9a7c]"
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

              {/* Light fare slip */}
              <div className="paper-card relative mt-6 max-w-[560px] overflow-hidden rounded-[20px] p-5 sm:p-6">
                <span
                  className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-coral via-peach to-transparent"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-secondary">
                    {priceLabel}
                  </p>
                  <span className="font-mono text-[9px] text-secondary/70">
                    {route.currency}
                  </span>
                </div>
                <AnimatedPrice
                  key={route.id}
                  value={route.currentPrice}
                  currency={route.currency}
                  className="mt-2 font-hero text-[64px] font-semibold leading-[0.9] tracking-[0.005em] text-ink sm:text-[70px]"
                />
                {route.currentPrice !== null && change !== null ? (
                  <p
                    key={`${route.id}:${route.currentPrice}:${change}`}
                    className={`price-delta-in mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] ${
                      movingDown
                        ? "text-down"
                        : movingUp
                          ? "text-up"
                          : "text-secondary"
                    }`}
                  >
                    <ChangeIcon className="h-3.5 w-3.5" strokeWidth={1.7} />
                    {formatSignedMoney(change, route.currency)}
                    <span className="text-secondary">
                      {formatPercent(changePercent)}
                    </span>
                    <span className="text-secondary/60">/ {t("VS PREV")}</span>
                  </p>
                ) : route.currentPrice !== null ? (
                  <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary">
                    {t("FIRST OBSERVATION")}
                  </p>
                ) : (
                  <p className="mt-3 text-[12px] leading-relaxed text-secondary">
                    {t(
                      "No observed fare has been recorded yet. FLIGHTLY will plot the first fare as soon as a collection succeeds.",
                    )}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink/10 pt-4 font-mono text-[8px] uppercase tracking-[0.08em] text-secondary">
                  <span>
                    {route.latest?.observedAt
                      ? `${t("LAST OBSERVED")} ${formatTerminalDateTime(route.latest.observedAt)}`
                      : t("NO SUCCESSFUL OBSERVATION")}
                  </span>
                  {distance ? (
                    <span className="text-gold-deep">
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

            {/* Film scene: REZE-302 official final poster, bright and complete. */}
            <div className="xl:col-span-5">
              <div className="relative mx-auto w-full max-w-[400px] xl:mr-0 xl:ml-auto">
                <span
                  className="reze-vertical pointer-events-none absolute -left-8 top-10 hidden font-mono text-[9px] uppercase text-ink/35 xl:block"
                  aria-hidden="true"
                >
                  運命の切符、夜の海。
                </span>
                <div className="film-frame rotate-[-0.5deg]">
                  <div className="relative overflow-hidden rounded-[3px] bg-[#eadfd0]">
                    <img
                      src={rezeArt("poster")}
                      alt={t("Official final poster of the Chainsaw Man Reze Arc film, REZE-302")}
                      className="block aspect-[5/7] w-full object-cover object-center"
                      width={1400}
                      height={1980}
                      loading="eager"
                      decoding="async"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#1d1f33]/45 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#f09a86]" />
                      FILM SCENE · REZE-302
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-1">
                  <p className="max-w-[260px] text-[11px] leading-[1.7] text-secondary">
                    {t("The film is still running between the fares. Official final poster — 劇場版『チェンソーマン レゼ篇』.")}
                  </p>
                  <span className="font-mono text-[7px] uppercase tracking-[0.12em] text-secondary/70">
                    REZE-302 · © MAPPA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        {route.historyError ? (
          <div className="mb-5 mt-6 border border-coral/40 bg-coral/10 px-4 py-3 font-mono text-[9px] leading-relaxed tracking-[0.05em] text-ink">
            {t("HISTORY FILE UNAVAILABLE — {error}", {
              error: translateDataError(route.historyError, t),
            })}
          </div>
        ) : null}

        <div className="detail-chart-reveal mt-7">
          <PriceChart route={route} lastRun={summary.lastRun} />
        </div>

        <div className="detail-logs-reveal mt-12" id="history">
          <SectionHeading
            index="04"
            eyebrow={`${t("HISTORY")} · ${t("OBSERVATION ARCHIVE")}`}
            title={t("History, kept like a roll of film.")}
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
