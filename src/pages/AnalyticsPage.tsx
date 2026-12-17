import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalDateTime,
} from "../lib/format";
import { navHref } from "../lib/router";
import { sourceName } from "../dataService";
import type { RouteView, SystemSummary } from "../types";
import { EmptyPanel } from "../components/EmptyPanel";
import { FareChartPanel } from "../components/FareChartPanel";
import { ObservationLog } from "../components/ObservationLog";
import { PageBand } from "../components/PageBand";
import { SectionHeader } from "../components/SectionHeader";
import { SourceBadge } from "../components/SourceBadge";
import { translateDataError, useI18n } from "../i18n";

interface AnalyticsPageProps {
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
  onSelectRoute: (routeId: string) => void;
}

function StatCell({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="bg-paper p-4">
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

export function AnalyticsPage({
  views,
  selectedRoute,
  summary,
  onSelectRoute,
}: AnalyticsPageProps) {
  const { t, plural } = useI18n();
  const candidates = views.filter(
    (route) => route.currentPrice !== null || route.history.length > 0,
  );
  const route =
    candidates.find((candidate) => candidate.id === selectedRoute?.id) ??
    candidates[0] ??
    null;

  return (
    <>
      <PageBand
        eyebrow={t("FARE ANALYTICS / TERMINAL 02")}
        title={t("FARE ANALYTICS")}
        meta={
          <SourceBadge
            kind={summary.feedKind}
            label={summary.feedLabel}
            detail={summary.feedDetail}
          />
        }
      >
        {candidates.length > 0 ? (
          <div
            className="flex gap-1 overflow-x-auto pb-1"
            role="group"
            aria-label={t("Analytics route")}
          >
            {candidates.map((candidate) => (
              <button
                key={candidate.id}
                type="button"
                aria-pressed={route?.id === candidate.id}
                onClick={() => onSelectRoute(candidate.id)}
                className={`focus-ring-dark shrink-0 border px-3 py-2 text-left font-mono uppercase transition-colors ${
                  route?.id === candidate.id
                    ? "border-amber bg-amber text-terminal"
                    : "border-line text-muted hover:border-amber/60 hover:text-chalk"
                }`}
              >
                <span className="block text-[10px] tracking-[0.08em]">
                  {candidate.origin}/{candidate.destination}
                </span>
                <span
                  className={`mt-1 block text-[8px] tracking-[0.04em] ${
                    route?.id === candidate.id ? "text-terminal/65" : "text-muted"
                  }`}
                >
                  {formatMoney(candidate.currentPrice, candidate.currency)}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            {t("NO OBSERVED ROUTES IN THE FEED")}
          </p>
        )}
      </PageBand>

      <div className="mx-auto max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
        {!route ? (
          <EmptyPanel
            code={t("NO ANALYTICS SOURCE")}
            title={t("No fare history to analyse")}
            description={t(
              "Activate a route and complete a collector run. Analytics is built from stored observations only; no synthetic series are generated.",
            )}
            action={
              <a
                href={navHref("routes")}
                className="focus-ring inline-flex items-center bg-terminal px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-chalk"
              >
                {t("OPEN ROUTE REGISTER")}
              </a>
            }
          />
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label-light">{t("SELECTED CHANNEL")}</p>
                <h2 className="mt-2 font-display text-xl font-medium uppercase tracking-terminal text-terminal">
                  {route.origin}/{route.destination}
                  <span className="ml-3 font-mono text-[10px] text-terminal/65">
                    {route.label || route.id}
                  </span>
                </h2>
              </div>
              <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-terminal/65">
                {t("LAST OBSERVED")}{" "}
                {route.latest?.observedAt
                  ? formatTerminalDateTime(route.latest.observedAt)
                  : "—"}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-px border border-terminal/15 bg-terminal/15 lg:grid-cols-5">
              <div className="col-span-2 bg-terminal p-4 text-chalk lg:col-span-1">
                <p className="label">{t("CURRENT OBSERVED")}</p>
                <p
                  key={`${route.id}:${route.currentPrice ?? "none"}`}
                  className="price-tick mt-2.5 font-mono text-xl leading-none text-amber"
                >
                  {formatMoney(route.currentPrice, route.currency)}
                </p>
                {route.analytics?.changeAmount !== null &&
                route.analytics?.changeAmount !== undefined ? (
                  <div
                    className={`mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[9px] ${
                      route.analytics.changeAmount < 0
                        ? "text-down"
                        : route.analytics.changeAmount > 0
                          ? "text-up"
                          : "text-muted"
                    }`}
                  >
                    {route.analytics.changeAmount < 0 ? (
                      <ArrowDownRight className="h-3 w-3" strokeWidth={1.6} />
                    ) : route.analytics.changeAmount > 0 ? (
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                    ) : (
                      <Minus className="h-3 w-3" strokeWidth={1.6} />
                    )}
                    {formatSignedMoney(route.analytics.changeAmount, route.currency)}
                    <span className="opacity-70">
                      {formatPercent(route.analytics.changePercent)}
                    </span>
                  </div>
                ) : (
                  <p className="mt-2.5 font-mono text-[8px] uppercase tracking-[0.06em] text-muted">
                    {t("FIRST OBSERVATION")}
                  </p>
                )}
              </div>
              <StatCell
                label={t("HISTORIC LOW")}
                value={formatMoney(route.analytics?.lowestPrice, route.currency)}
                note={
                  route.analytics?.lowestAt
                    ? formatTerminalDate(route.analytics.lowestAt)
                    : t("NO SAMPLE")
                }
              />
              <StatCell
                label={t("AVERAGE")}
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
              <StatCell
                label={t("HIGHEST")}
                value={formatMoney(route.analytics?.highestPrice, route.currency)}
                note={
                  route.analytics?.highestAt
                    ? formatTerminalDate(route.analytics.highestAt)
                    : t("NO SAMPLE")
                }
              />
              <StatCell
                label={t("TARGET")}
                value={formatMoney(route.targetPrice, route.currency)}
                note={
                  route.targetPrice === null
                    ? t("NOT SET")
                    : route.belowTarget
                      ? t("BELOW TARGET")
                      : t("ABOVE TARGET")
                }
              />
            </div>

            {route.historyError ? (
              <div className="mt-4 bg-up px-3 py-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.06em] text-terminal">
                {t("HISTORY FILE UNAVAILABLE — {error}", {
                  error: translateDataError(route.historyError, t),
                })}
              </div>
            ) : null}

            <section className="pt-8">
              <SectionHeader
                index="01"
                title={t("PRICE HISTORY")}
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
                index="02"
                title={t("PRICE OBSERVATION LOG")}
                aside={plural(
                  route.history.length,
                  "{count} RECORD · {source}",
                  "{count} RECORDS · {source}",
                  { source: t(sourceName(route.latest?.source)) },
                )}
              />
              <div className="mt-4">
                <ObservationLog route={route} />
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
