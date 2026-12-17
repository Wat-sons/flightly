import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
} from "lucide-react";
import { sourceName } from "../dataService";
import {
  cabinLabel,
  flightNumber,
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalDateTime,
  stopsLabel,
  tripLabel,
} from "../lib/format";
import { navHref } from "../lib/router";
import type { RouteView } from "../types";
import { EmptyPanel } from "../components/EmptyPanel";
import { FareChartPanel } from "../components/FareChartPanel";
import { ObservationLog } from "../components/ObservationLog";
import { RouteSchematic } from "../components/RouteSchematic";
import { SectionHeader } from "../components/SectionHeader";
import { SourceBadge } from "../components/SourceBadge";
import { translateDataError, useI18n } from "../i18n";

interface RouteDetailPageProps {
  routeId: string | null;
  views: RouteView[];
}

function DetailMetric({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="bg-chalk p-4">
      <p className="label-light">{label}</p>
      <p className="mt-2.5 font-mono text-[17px] leading-none text-terminal">
        {value}
      </p>
      {note ? (
        <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.06em] text-terminal/65">
          {note}
        </p>
      ) : null}
    </div>
  );
}

export function RouteDetailPage({
  routeId,
  views,
}: RouteDetailPageProps) {
  const { t, plural } = useI18n();
  const route = routeId ? views.find((item) => item.id === routeId) ?? null : null;

  if (!route) {
    return (
      <>
        <section className="border-b border-line bg-terminal px-4 py-7 text-chalk sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1480px]">
            <p className="label text-muted">{t("ROUTE DETAIL / ERROR")}</p>
            <h1 className="mt-2 font-display text-[26px] font-medium uppercase tracking-terminal">
              {t("SIGNAL LOST")}
            </h1>
          </div>
        </section>
        <div className="mx-auto max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
          <EmptyPanel
            code={t("ROUTE NOT FOUND")}
            title={t("No route matches that channel")}
            description={t(
              "The route id {routeId} is not in the current working copy. It may have been deleted locally or removed from the configuration.",
              { routeId: routeId ? `"${routeId}"` : "(missing)" },
            )}
            action={
              <a
                href={navHref("routes")}
                className="focus-ring inline-flex items-center bg-terminal px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-chalk"
              >
                {t("RETURN TO ROUTE REGISTER")}
              </a>
            }
          />
        </div>
      </>
    );
  }

  const change = route.analytics?.changeAmount;
  const changePercent = route.analytics?.changePercent;
  const movingDown = change !== null && change !== undefined && change < 0;
  const movingUp = change !== null && change !== undefined && change > 0;
  const ChangeIcon = movingDown ? ArrowDownRight : movingUp ? ArrowUpRight : Minus;
  const changeTone = movingDown
    ? "text-down"
    : movingUp
      ? "text-up"
      : "text-muted";
  const currentOffer = route.latest?.offers[0] ?? null;
  const distance = route.targetDistance;
  const stateLabel =
    route.state === "monitoring"
      ? t("MONITORING")
      : route.state === "paused"
        ? t("PAUSED")
        : t("AWAITING FIRST CAPTURE");

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-terminal text-chalk">
        <div
          aria-hidden="true"
          className="terminal-grid pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative mx-auto max-w-[1480px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href={navHref("routes")}
              className="focus-ring-dark inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-chalk"
            >
              ← {t("ROUTE REGISTER")}
            </a>
            <SourceBadge
              kind={route.latest?.source ? route.sourceKind : "empty"}
              label={sourceName(route.latest?.source)}
              detail="Source attached to the latest observation for this route."
              compact
            />
          </div>

          <h1 className="sr-only">
            {t("Route detail {origin} to {destination}", {
              origin: route.origin,
              destination: route.destination,
            })}
          </h1>

          <div className="mt-6 grid gap-8 xl:grid-cols-12 xl:items-center">
            <div className="xl:col-span-7">
              <p className="font-mono text-[9px] uppercase tracking-label text-muted">
                {route.label || route.id}
              </p>
              <div className="mt-4 flex items-center gap-3 sm:gap-5">
                <div className="shrink-0">
                  <span className="label">{t("FROM")}</span>
                  <div className="mt-1.5 font-mono text-[2.8rem] font-medium leading-none tracking-[-0.07em] sm:text-[3.4rem]">
                    {route.origin}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <RouteSchematic
                    animated={route.enabled && route.currentPrice !== null}
                  />
                  <p className="mt-1 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    {formatTerminalDate(route.departureDate)}
                    {route.returnDate
                      ? ` → ${formatTerminalDate(route.returnDate)}`
                      : ` / ${t("One way")}`}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="label">{t("TO")}</span>
                  <div className="mt-1.5 font-mono text-[2.8rem] font-medium leading-none tracking-[-0.07em] sm:text-[3.4rem]">
                    {route.destination}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-3 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                <span>{t(tripLabel(route.tripType))}</span>
                <span>{t("{count} PAX", { count: route.passengers })}</span>
                <span>{t(cabinLabel(route.cabin))}</span>
                <span
                  className={
                    route.state === "monitoring"
                      ? "text-amber"
                      : route.state === "paused"
                        ? "text-muted"
                        : "text-amber/70"
                  }
                >
                  {stateLabel}
                </span>
                {route.historyError ? (
                  <span className="text-up">{t("HISTORY UNAVAILABLE")}</span>
                ) : null}
              </div>
            </div>

            <div className="xl:col-span-5 xl:border-l xl:border-line xl:pl-8">
              <p className="label">{t("CURRENT OBSERVED QUOTE")}</p>
              <p
                key={`${route.id}:${route.currentPrice ?? "none"}`}
                className="price-tick mt-2 font-mono text-[2.4rem] font-medium leading-none text-amber sm:text-[2.8rem]"
              >
                {formatMoney(route.currentPrice, route.currency)}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px]">
                {route.currentPrice !== null &&
                change !== null &&
                change !== undefined ? (
                  <span className={`flex items-center gap-1 ${changeTone}`}>
                    <ChangeIcon className="h-3.5 w-3.5" strokeWidth={1.7} />
                    {formatSignedMoney(change, route.currency)}
                    <span className="opacity-75">{formatPercent(changePercent)}</span>
                  </span>
                ) : (
                  <span className="text-muted">{t("NO PRIOR OBSERVATION")}</span>
                )}
                <span className="text-muted">{t("/ VS PREV")}</span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-3">
                <div>
                  <p className="label">{t("TARGET PRICE")}</p>
                  <p className="mt-1.5 font-mono text-base text-chalk">
                    {formatMoney(route.targetPrice, route.currency)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="label">{t("DISTANCE")}</p>
                  {distance ? (
                    <>
                      <p
                        className={`mt-1.5 font-mono text-base ${
                          distance.direction === "below" ? "text-amber" : "text-chalk"
                        }`}
                      >
                        {formatMoney(Math.abs(distance.amount), route.currency)}
                      </p>
                      <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.06em] text-muted">
                        {distance.direction === "below"
                          ? t("BELOW TARGET")
                          : distance.direction === "above"
                            ? t("ABOVE TARGET")
                            : t("AT TARGET")}{" "}
                        · {Math.abs(distance.percent).toFixed(1)}%
                      </p>
                    </>
                  ) : (
                    <p className="mt-1.5 font-mono text-[9px] uppercase text-muted">
                      {route.targetPrice === null
                        ? t("NO TARGET SET")
                        : t("NO OBSERVATION")}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-3">
                <div>
                  <p className="label">{t("TRACKED FLIGHT")}</p>
                  <p className="mt-1.5 font-mono text-[10px] text-chalk">
                    {flightNumber(currentOffer)}
                  </p>
                </div>
                <div>
                  <p className="label">{t("ROUTING")}</p>
                  <p className="mt-1.5 font-mono text-[10px] text-chalk">
                    {t(stopsLabel(currentOffer))}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-line pt-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-muted">
                <p>
                  {t(sourceName(route.latest?.source))}
                  {route.latest?.observedAt
                    ? ` / ${formatTerminalDateTime(route.latest.observedAt)}`
                    : ` / ${t("NO SUCCESSFUL OBSERVATION")}`}
                </p>
                <p className="mt-2 text-muted">
                  {t("OBSERVED FARE — NOT A CURRENTLY BOOKABLE QUOTE")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
        {route.historyError ? (
          <div className="mb-6 bg-up px-3 py-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.06em] text-terminal">
            {t("HISTORY FILE UNAVAILABLE — {error}", {
              error: translateDataError(route.historyError, t),
            })}
          </div>
        ) : null}

        <section>
          <SectionHeader
            index="01"
            title={t("ROUTE METRICS")}
            aside={t("CALCULATED FROM STORED OBSERVATIONS")}
          />
          <div className="mt-4 grid grid-cols-2 gap-px border border-terminal/15 bg-terminal/15 lg:grid-cols-4">
            <DetailMetric
              label={t("HISTORIC LOW")}
              value={formatMoney(route.analytics?.lowestPrice, route.currency)}
              note={
                route.analytics?.lowestAt
                  ? formatTerminalDate(route.analytics.lowestAt)
                  : t("NO SAMPLE")
              }
            />
            <DetailMetric
              label={t("AVERAGE OBSERVED")}
              value={formatMoney(route.analytics?.averagePrice, route.currency)}
              note={
                route.analytics
                  ? plural(
                      route.analytics.sampleCount,
                      "{count} OBSERVATION",
                      "{count} OBSERVATIONS",
                    )
                  : t("NO SAMPLE")
              }
            />
            <DetailMetric
              label={t("HIGHEST OBSERVED")}
              value={formatMoney(route.analytics?.highestPrice, route.currency)}
              note={
                route.analytics?.highestAt
                  ? formatTerminalDate(route.analytics.highestAt)
                  : t("NO SAMPLE")
              }
            />
            <DetailMetric
              label={t("OBSERVATIONS")}
              value={
                route.analytics
                  ? String(route.analytics.sampleCount).padStart(2, "0")
                  : "00"
              }
              note={
                route.history.length > 0
                  ? t("REF {date}", {
                      date: formatTerminalDate(
                        route.history[route.history.length - 1].capturedAt,
                      ),
                    })
                  : t("NO RECORD")
              }
            />
          </div>
        </section>

        <section className="pt-8">
          <SectionHeader
            index="02"
            title={t("HISTORICAL TREND")}
            aside={plural(
              route.history.length,
              "{count} OBSERVATION FROM THE CURRENT SOURCE",
              "{count} OBSERVATIONS FROM THE CURRENT SOURCE",
            )}
          />
          <div className="mt-4">
            <FareChartPanel route={route} />
          </div>
        </section>

        <section className="pb-16 pt-10">
          <SectionHeader
            index="03"
            title={t("COLLECTION RECORDS")}
            aside={plural(
              route.history.length,
              "{count} STORED RECORD",
              "{count} STORED RECORDS",
            )}
          />
          <div className="mt-4">
            <ObservationLog route={route} />
          </div>
        </section>
      </div>
    </>
  );
}
