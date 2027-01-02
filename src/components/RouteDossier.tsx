import {
  ArrowDownRight,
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
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalDateTime,
  tripLabel,
} from "../lib/format";
import { quoteFreshness } from "../lib/routeStatus";
import { routeHref } from "../lib/router";
import { useAirportCatalog } from "../lib/useAirportCatalog";
import type { CollectionRun, RouteView } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";
import { CityStamp } from "./CityStamp";
import { SourceBadge } from "./SourceBadge";

interface RouteDossierProps {
  route: RouteView;
  lastRun: CollectionRun | null;
}

export function RouteDossier({ route, lastRun }: RouteDossierProps) {
  const { language, t, plural } = useI18n();
  const { catalog } = useAirportCatalog(true);
  const origin = airportByCode(catalog, route.origin);
  const destination = airportByCode(catalog, route.destination);
  const freshness = quoteFreshness(route, lastRun);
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
    <div className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
            {route.label || route.id}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2">
            <CityStamp code={route.origin} size={40} />
            <span className="font-hero text-[48px] font-semibold leading-none tracking-[0.015em] text-white">
              {route.origin}
            </span>
            <span className="font-mono text-[15px] text-[#f09a86]">→</span>
            <span className="font-hero text-[48px] font-semibold leading-none tracking-[0.015em] text-white">
              {route.destination}
            </span>
            <CityStamp code={route.destination} size={40} />
          </div>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white/45">
            {origin ? airportCity(origin, language) : route.origin}
            <span className="mx-2 text-white/20">→</span>
            {destination
              ? airportCity(destination, language)
              : route.destination}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-white/70">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              freshness === "current"
                ? "bg-[#86c9ed]"
                : freshness === "failed"
                  ? "bg-[#f09a86]"
                  : freshness === "awaiting"
                    ? "bg-[#f0c36b]"
                    : "bg-white/35"
            }`}
          />
          {statusLabel}
        </span>
      </div>

      <div className="mt-7 border-t border-white/10 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
              {priceLabel}
            </p>
            <AnimatedPrice
              key={route.id}
              value={route.currentPrice}
              currency={route.currency}
              tone="dark"
              className="mt-2 font-hero text-[48px] font-semibold leading-none tracking-[0.01em] text-white"
            />
          </div>
          <span className="mt-1 font-mono text-[9px] text-white/40">
            {route.currency}
          </span>
        </div>
        {route.currentPrice !== null && change !== null ? (
          <p
            key={`${route.id}:${route.currentPrice}:${change}`}
            className={`price-delta-in mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] ${
              movingDown
                ? "text-[#8fe0bd]"
                : movingUp
                  ? "text-[#ff9a9a]"
                  : "text-white/45"
            }`}
          >
            <ChangeIcon className="h-3.5 w-3.5" strokeWidth={1.7} />
            {formatSignedMoney(change, route.currency)}
            <span className="text-white/40">{formatPercent(changePercent)}</span>
          </p>
        ) : route.currentPrice !== null ? (
          <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-white/40">
            {t("FIRST OBSERVATION")}
          </p>
        ) : (
          <p className="mt-3 max-w-sm text-[12px] leading-relaxed text-white/50">
            {t(
              "No observed fare has been recorded yet. FLIGHTLY will plot the first fare as soon as a collection succeeds.",
            )}
          </p>
        )}
      </div>

      <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-5 border-t border-white/10 pt-5">
        <div>
          <p className="label-light">{t("TARGET PRICE")}</p>
          <p className="mt-2 font-mono text-[16px] leading-none text-[#F0C36B]">
            {route.targetPrice !== null
              ? formatMoney(route.targetPrice, route.currency)
              : "—"}
          </p>
          <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-white/35">
            {route.targetPrice === null
              ? t("NO TARGET SET")
              : distance
                ? `${distance.direction === "below" ? t("BELOW TARGET") : distance.direction === "above" ? t("ABOVE TARGET") : t("AT TARGET")} · ${Math.abs(distance.percent).toFixed(1)}%`
                : t("WAITING FOR DATA")}
          </p>
        </div>
        <div>
          <p className="label-light">{t("HISTORIC LOW")}</p>
          <p className="mt-2 font-mono text-[16px] leading-none text-white">
            {route.analytics
              ? formatMoney(route.analytics.lowestPrice, route.currency)
              : "—"}
          </p>
          <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-white/35">
            {route.analytics?.lowestAt
              ? formatTerminalDate(route.analytics.lowestAt)
              : t("NO SAMPLE")}
          </p>
        </div>
        <div>
          <p className="label-light">{t("AVERAGE")}</p>
          <p className="mt-2 font-mono text-[16px] leading-none text-white">
            {route.analytics
              ? formatMoney(route.analytics.averagePrice, route.currency)
              : "—"}
          </p>
          <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-white/35">
            {route.analytics
              ? plural(
                  route.analytics.sampleCount,
                  "{count} OBSERVATION",
                  "{count} OBSERVATIONS",
                )
              : t("NO SAMPLE")}
          </p>
        </div>
        <div>
          <p className="label-light">{t("TRAVEL DATE")}</p>
          <p className="mt-2 font-mono text-[16px] leading-none text-white">
            {formatTerminalDate(route.departureDate)}
          </p>
          <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-white/35">
            {t(tripLabel(route.tripType))}
            {route.returnDate
              ? ` · ${t("RETURN")} ${formatTerminalDate(route.returnDate)}`
              : ""}
          </p>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <div className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-white/40">
          <p>
            {route.latest?.observedAt
              ? `${t("LAST OBSERVED")} ${formatTerminalDateTime(route.latest.observedAt)}`
              : t("NO SUCCESSFUL OBSERVATION")}
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2">
            <SourceBadge
              kind={route.latest?.source ? route.sourceKind : "empty"}
              label={sourceName(route.latest?.source)}
              detail="Source attached to the latest observation for this route."
              compact
              tone="dark"
            />
          </p>
        </div>
        <a
          href={routeHref(route.id)}
          className="focus-ring-dark inline-flex items-center gap-2 rounded-full bg-coral px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#b8424f]"
        >
          {t("OPEN FULL ROUTE")}
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
        </a>
      </div>
      <p className="mt-4 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-white/30">
        {t("OBSERVED FARE — NOT A CURRENTLY BOOKABLE QUOTE")}
      </p>
    </div>
  );
}
