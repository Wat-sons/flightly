import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDateTime,
} from "../lib/format";
import { sourceName } from "../dataService";
import type { RouteView } from "../types";
import { TargetGauge } from "./TargetGauge";
import { useI18n } from "../i18n";

interface PriceIndicatorProps {
  routes: RouteView[];
  selected: RouteView;
  onSelect: (routeId: string) => void;
}

function movementClass(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || amount === 0) {
    return "text-muted";
  }
  return amount < 0 ? "text-down" : "text-up";
}

export function PriceIndicator({
  routes,
  selected,
  onSelect,
}: PriceIndicatorProps) {
  const { t } = useI18n();
  const change = selected.analytics?.changeAmount;
  const changePercent = selected.analytics?.changePercent;
  const movingDown = change !== null && change !== undefined && change < 0;
  const movingUp = change !== null && change !== undefined && change > 0;
  const ChangeIcon = movingDown ? ArrowDownRight : movingUp ? ArrowUpRight : Minus;
  const distance = selected.targetDistance;
  const source = selected.latest?.source ?? null;

  return (
    <aside className="display-surface self-start border border-line text-chalk xl:sticky xl:top-24">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          <span className="h-1.5 w-1.5 bg-amber" aria-hidden="true" />
          {t("PRICE INDICATOR")}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
          {t("CH / 01")}
        </span>
      </div>

      <div className="p-4">
        <div
          className="flex gap-1 overflow-x-auto pb-1"
          role="group"
          aria-label={t("Indicator route")}
        >
          {routes.map((route, index) => (
            <button
              key={route.id}
              type="button"
              aria-pressed={route.id === selected.id}
              onClick={() => onSelect(route.id)}
              className={`focus-ring-dark shrink-0 border px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
                route.id === selected.id
                  ? "border-amber bg-amber text-terminal"
                  : "border-line text-muted hover:border-amber/60 hover:text-chalk"
              }`}
              title={route.label}
            >
              <span className="mr-1.5 opacity-60">{String(index + 1).padStart(2, "0")}</span>
              {route.origin}/{route.destination}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              {selected.label || selected.id}
            </p>
            <p className="mt-1 font-display text-lg font-medium tracking-terminal text-chalk">
              {selected.origin} → {selected.destination}
            </p>
          </div>
          <span className="mt-0.5 font-mono text-[9px] text-muted">
            {selected.currency}
          </span>
        </div>

        <div className="mt-7">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            {t("CURRENT OBSERVED PRICE")}
          </p>
          <div
            key={`${selected.id}:${selected.currentPrice ?? "none"}`}
            className="price-tick mt-2 font-mono text-[2.15rem] font-medium leading-none text-amber sm:text-[2.45rem]"
          >
            {formatMoney(selected.currentPrice, selected.currency)}
          </div>
          {selected.currentPrice === null ? (
            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
              {t("NO OBSERVATION ON FILE")}
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px]">
              {change !== null && change !== undefined ? (
                <span className={`flex items-center gap-1 ${movementClass(change)}`}>
                  <ChangeIcon className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                  {formatSignedMoney(change, selected.currency)}
                  <span className="opacity-75">{formatPercent(changePercent)}</span>
                </span>
              ) : (
                <span className="text-muted">{t("FIRST OBSERVATION")}</span>
              )}
              <span className="text-muted">{t("/ VS PREV")}</span>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              {t("TARGET PRICE")}
            </p>
            <p className="mt-2 font-mono text-lg leading-none text-chalk">
              {formatMoney(selected.targetPrice, selected.currency)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              {t("DISTANCE TO TARGET")}
            </p>
            {distance ? (
              <>
                <p
                  className={`mt-2 font-mono text-lg leading-none ${
                    distance.direction === "below" ? "text-amber" : "text-chalk"
                  }`}
                >
                  {formatMoney(Math.abs(distance.amount), selected.currency)}
                </p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
                  {distance.direction === "below"
                    ? t("BELOW TARGET")
                    : distance.direction === "above"
                      ? t("ABOVE TARGET")
                      : t("AT TARGET")}{" "}
                  · {Math.abs(distance.percent).toFixed(1)}%
                </p>
              </>
            ) : (
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                {selected.targetPrice === null
                  ? t("NO TARGET SET")
                  : t("WAITING FOR DATA")}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <TargetGauge
            currentPrice={selected.currentPrice}
            targetPrice={selected.targetPrice}
            currency={selected.currency}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-muted">
          <span>{t(sourceName(source))}</span>
          <span title={selected.latest?.observedAt ?? undefined}>
            {selected.latest?.observedAt
              ? t("{date} LOCAL", {
                  date: formatTerminalDateTime(selected.latest.observedAt),
                })
              : t("NO SYNC")}
          </span>
        </div>
        <p className="mt-2 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-muted">
          {t("OBSERVED FARE · NOT A LIVE BOOKABLE QUOTE")}
        </p>
      </div>
    </aside>
  );
}
