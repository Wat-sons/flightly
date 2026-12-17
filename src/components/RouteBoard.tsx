import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
} from "../lib/format";
import { routeHref } from "../lib/router";
import type { RouteView } from "../types";
import { useI18n } from "../i18n";
import { RouteConnector } from "./RouteConnector";

interface RouteBoardProps {
  route: RouteView;
  index: number;
}

export function RouteBoard({ route, index }: RouteBoardProps) {
  const { t } = useI18n();
  const change = route.analytics?.changeAmount;
  const changePercent = route.analytics?.changePercent;
  const movingDown = change !== null && change !== undefined && change < 0;
  const movingUp = change !== null && change !== undefined && change > 0;
  const ChangeIcon = movingDown ? ArrowDownRight : movingUp ? ArrowUpRight : Minus;
  const changeColor = movingDown
    ? "text-down"
    : movingUp
      ? "text-up"
      : "text-muted";

  return (
    <a
      href={routeHref(route.id)}
      className="focus-ring group block border border-terminal/20 bg-chalk transition-colors hover:border-terminal/60"
      aria-label={t("Open route {origin} to {destination}", {
        origin: route.origin,
        destination: route.destination,
      })}
    >
      <div className="flex items-center justify-between gap-3 bg-terminal px-3 py-2 text-chalk">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
          {t("FLIGHT MONITOR / {index}", {
            index: String(index).padStart(3, "0"),
          })}
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-amber">
          <span
            className={`h-1.5 w-1.5 bg-amber ${
              route.state === "monitoring" ? "status-pulse" : "opacity-50"
            }`}
            aria-hidden="true"
          />
          {route.state === "waiting" ? t("AWAITING DATA") : t("MONITORING")}
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <div className="min-w-0">
            <span className="label-light">{t("FROM")}</span>
            <div className="font-mono text-[2.35rem] font-medium leading-none tracking-[-0.07em] sm:text-[2.7rem]">
              {route.origin}
            </div>
          </div>
          <RouteConnector />
          <div className="min-w-0 text-right">
            <span className="label-light">{t("TO")}</span>
            <div className="font-mono text-[2.35rem] font-medium leading-none tracking-[-0.07em] sm:text-[2.7rem]">
              {route.destination}
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <p
            className="min-w-0 truncate font-sans text-[11px] leading-tight text-terminal/65"
            title={route.label}
          >
            {route.label || route.id}
          </p>
          <p className="shrink-0 font-mono text-[9px] uppercase tracking-[0.1em] text-terminal/65">
            <span className="text-terminal/65">{t("DATE")}</span>{" "}
            {formatTerminalDate(route.departureDate)}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] gap-2">
          <div className="display-surface overflow-hidden border border-line px-2.5 py-2.5 text-chalk">
            <div className="flex items-center justify-between gap-2">
              <span className="label">{t("CURRENT OBSERVED")}</span>
              <span className="font-mono text-[8px] text-muted">{route.currency}</span>
            </div>
            <div
              key={`${route.id}:${route.currentPrice ?? "none"}`}
              className="price-tick mt-1.5 font-mono text-[1.35rem] font-medium leading-none text-amber"
            >
              {formatMoney(route.currentPrice, route.currency)}
            </div>
            {route.currentPrice !== null &&
            change !== null &&
            change !== undefined &&
            change !== 0 ? (
              <div
                className={`mt-2 flex items-center gap-1.5 font-mono text-[9px] ${changeColor}`}
              >
                <ChangeIcon className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                {formatSignedMoney(change, route.currency)}
                <span className="opacity-70">{formatPercent(changePercent)}</span>
              </div>
            ) : route.currentPrice !== null ? (
              <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                {change === 0 ? t("NO CHANGE") : t("FIRST OBSERVATION")}
              </div>
            ) : (
              <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                {t("NO OBSERVATION")}
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col justify-between border border-terminal/15 px-2.5 py-2.5">
            <div>
              <div className="label-light">{t("TARGET")}</div>
              <div className="mt-1.5 font-mono text-[1.05rem] font-medium leading-none">
                {formatMoney(route.targetPrice, route.currency)}
              </div>
            </div>
            {route.targetPrice === null ? (
              <span className="mt-3 font-mono text-[8px] uppercase tracking-[0.08em] text-terminal/65">
                {t("NO TARGET SET")}
              </span>
            ) : route.currentPrice === null ? (
              <span className="mt-3 font-mono text-[8px] uppercase tracking-[0.08em] text-terminal/65">
                {t("AWAITING FIRST SAMPLE")}
              </span>
            ) : route.belowTarget ? (
              <span className="mt-3 w-fit bg-amber px-1.5 py-1 font-mono text-[8px] font-medium uppercase tracking-[0.08em] text-terminal">
                {t("BELOW TARGET")}
              </span>
            ) : (
              <span className="mt-3 w-fit border border-terminal/20 px-1.5 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-terminal/65">
                {t("ABOVE TARGET")}
              </span>
            )}
          </div>
        </div>
      </div>
    </a>
  );
}
