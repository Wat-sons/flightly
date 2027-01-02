import { useId, useMemo, useState, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { sourceName } from "../dataService";
import { useI18n } from "../i18n";
import { rezeArt } from "../lib/rezeArt";
import {
  formatCompactNumber,
  formatMoney,
  formatPercent,
  formatPlainNumber,
  formatTerminalDate,
  formatTerminalDateTime,
  formatTerminalDay,
  formatTerminalMonthYear,
} from "../lib/format";
import { quoteFreshness } from "../lib/routeStatus";
import type { CollectionRun, RouteView } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";

type RangeKey = "7D" | "30D" | "90D" | "ALL";

const RANGES: Array<{ key: RangeKey; days: number | null }> = [
  { key: "7D", days: 7 },
  { key: "30D", days: 30 },
  { key: "90D", days: 90 },
  { key: "ALL", days: null },
];

interface ChartPoint {
  ts: number;
  price: number;
  capturedAt: string;
  flightId: string | null;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  currency: string;
}

function PriceTooltip({ active, payload, currency }: TooltipProps) {
  const { t } = useI18n();
  if (!active || !payload?.length) {
    return null;
  }
  const point = payload[0].payload;
  return (
    <div className="max-w-[270px] border border-ink/15 bg-paper px-3 py-2.5 text-ink">
      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-secondary">
        {t("OBSERVED FARE")}
      </p>
      <p className="mt-1.5 font-mono text-[20px] leading-none text-ink">
        {formatMoney(point.price, currency)}
      </p>
      <p className="mt-2 font-mono text-[9px] leading-relaxed text-secondary">
        {formatTerminalDateTime(point.capturedAt)}
      </p>
      {point.flightId ? (
        <p className="mt-2 border-t border-ink/10 pt-2 font-mono text-[8px] leading-relaxed text-secondary">
          {point.flightId}
        </p>
      ) : null}
    </div>
  );
}

function Metric({
  label,
  value,
  note,
  accent = false,
  className = "",
  children,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  accent?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`bg-[#111325] px-4 py-4 ${className}`}>
      <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-white/45">
        {label}
      </p>
      <p
        className={`mt-2 font-mono text-[17px] leading-none ${
          accent ? "text-[#F6C07C]" : "text-white"
        }`}
      >
        {value}
      </p>
      {children}
      {note ? (
        <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-white/35">
          {note}
        </p>
      ) : null}
    </div>
  );
}

interface PriceChartProps {
  route: RouteView;
  lastRun?: CollectionRun | null;
  plotDelayMs?: number;
}

export function PriceChart({
  route,
  lastRun = null,
  plotDelayMs,
}: PriceChartProps) {
  const { t, plural } = useI18n();
  const gradientId = useId();
  const [range, setRange] = useState<RangeKey>("30D");
  const source = route.latest?.source ?? null;
  const freshness = quoteFreshness(route, lastRun);
  const change = route.analytics?.changeAmount ?? null;
  const changePercent = route.analytics?.changePercent ?? null;
  const targetComparison =
    route.targetPrice === null
      ? "not-set"
      : route.currentPrice === null
        ? "awaiting"
        : route.currentPrice < route.targetPrice
          ? "below"
          : route.currentPrice > route.targetPrice
            ? "above"
            : "at";

  const allPoints = useMemo<ChartPoint[]>(
    () =>
      route.history
        .map((record) => ({
          ts: new Date(record.capturedAt).getTime(),
          price: record.price,
          capturedAt: record.capturedAt,
          flightId: record.flightId,
        }))
        .filter((point) => Number.isFinite(point.ts))
        .sort((left, right) => left.ts - right.ts),
    [route.history],
  );

  const points = useMemo(() => {
    const rangeConfig = RANGES.find((item) => item.key === range);
    if (!rangeConfig || rangeConfig.days === null) {
      return allPoints;
    }
    const cutoff = Date.now() - rangeConfig.days * 24 * 60 * 60 * 1000;
    return allPoints.filter((point) => point.ts >= cutoff);
  }, [allPoints, range]);

  const domain = useMemo(() => {
    const ts = points.map((point) => point.ts);
    const minTs = ts.length ? Math.min(...ts) : 0;
    const maxTs = ts.length ? Math.max(...ts) : 1;
    const span = maxTs - minTs;
    const pad = span > 0 ? span * 0.04 : 12 * 60 * 60 * 1000;
    return [minTs - pad, maxTs + pad] as [number, number];
  }, [points]);

  const yDomain = useMemo(() => {
    const values = points.map((point) => point.price);
    if (route.targetPrice !== null) {
      values.push(route.targetPrice);
    }
    if (values.length === 0) {
      return [0, 1] as [number, number];
    }
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = Math.max((max - min) * 0.14, max * 0.02, 1);
    return [Math.max(0, min - pad), max + pad] as [number, number];
  }, [points, route.targetPrice]);

  const empty = points.length === 0;
  const hasHistory = allPoints.length > 0;
  const rangeLabel = range === "ALL" ? t("ALL") : range;
  const latestPoint = points.length > 0 ? points[points.length - 1] : null;
  const priceLabel =
    freshness === "current" || freshness === "awaiting"
      ? t("CURRENT OBSERVED")
      : t("LAST OBSERVED");

  return (
    <section
      className="ink-surface relative overflow-hidden rounded-[24px] border border-white/10 text-white shadow-lift"
      aria-label={t("Price trace for {origin} to {destination}", {
        origin: route.origin,
        destination: route.destination,
      })}
    >
      <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F0C36B]" aria-hidden="true" />
            <span className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-white/55">
              {t("PRICE TRACE")}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-hero text-[36px] font-semibold leading-none tracking-[0.015em]">
              {route.origin} <span className="text-coral">→</span>{" "}
              {route.destination}
            </span>
            <span className="font-mono text-[9px] text-white/40">/ {rangeLabel}</span>
          </div>
          <p className="mt-1.5 truncate text-[11px] text-white/45">
            {route.label || route.id}
          </p>
        </div>
        <div
          className="flex w-fit items-center gap-0.5 rounded-full border border-white/15 bg-white/[0.04] p-1"
          role="group"
          aria-label={t("History range")}
        >
          {RANGES.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={range === option.key}
              onClick={() => setRange(option.key)}
              className={`focus-ring-dark rounded-full px-3 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
                  range === option.key
                  ? "bg-[#F6F1E7] text-[#15172B]"
                  : "text-white/55 hover:text-white"
              }`}
            >
              {option.key === "ALL" ? t("ALL") : option.key}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-5">
        <Metric
          label={priceLabel}
          value={
            route.currentPrice !== null ? (
              <AnimatedPrice
                key={route.id}
                value={route.currentPrice}
                currency={route.currency}
                tone="dark"
              />
            ) : (
              "—"
            )
          }
        >
          {route.currentPrice !== null && change !== null ? (
            <p
              key={`${route.id}:${route.currentPrice}:${change}`}
              className={`price-delta-in mt-2 font-mono text-[9px] ${
                change < 0
                  ? "text-[#8fe0bd]"
                  : change > 0
                    ? "text-[#ff9a9a]"
                    : "text-white/45"
              }`}
            >
              {change < 0 ? "↓" : change > 0 ? "↑" : "•"}{" "}
              {formatPlainNumber(Math.abs(change), route.currency)} ·{" "}
              {formatPercent(changePercent)}
            </p>
          ) : (
            <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.08em] text-white/35">
              {route.currentPrice === null
                ? t("Awaiting first scan")
                : t("FIRST OBSERVATION")}
            </p>
          )}
        </Metric>
        <Metric
          label={t("HISTORIC LOW")}
          value={
            route.analytics
              ? formatMoney(route.analytics.lowestPrice, route.currency)
              : "—"
          }
          note={
            route.analytics?.lowestAt
              ? formatTerminalDate(route.analytics.lowestAt)
              : t("NO SAMPLE")
          }
        />
        <Metric
          label={t("AVERAGE")}
          value={
            route.analytics
              ? formatMoney(route.analytics.averagePrice, route.currency)
              : "—"
          }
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
        <Metric
          label={t("HIGHEST")}
          value={
            route.analytics
              ? formatMoney(route.analytics.highestPrice, route.currency)
              : "—"
          }
          note={
            route.analytics?.highestAt
              ? formatTerminalDate(route.analytics.highestAt)
              : t("NO SAMPLE")
          }
        />
        <Metric
          label={t("TARGET")}
          accent
          className="col-span-2 sm:col-span-1"
          value={
            route.targetPrice !== null
              ? formatMoney(route.targetPrice, route.currency)
              : "—"
          }
          note={
            targetComparison === "not-set"
              ? t("NOT SET")
              : targetComparison === "awaiting"
                ? t("Awaiting first scan")
                : targetComparison === "below"
                  ? t("BELOW TARGET")
                  : targetComparison === "above"
                    ? t("ABOVE TARGET")
                    : t("AT TARGET")
          }
        />
      </div>

      <div className="px-2 py-3 sm:px-4">
        {empty ? (
          <div className="relative flex h-[270px] items-center justify-center overflow-hidden border-y border-white/10 px-4 text-center sm:h-[320px]">
            <div
              className="pointer-events-none absolute inset-0 opacity-50"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px)",
                backgroundSize: "100% 48px",
              }}
              aria-hidden="true"
            />
            <div className="relative max-w-md">
              <img
                src={rezeArt("route")}
                alt=""
                aria-hidden="true"
                className="mx-auto mb-4 h-28 w-24 rounded-[10px] border border-white/15 object-cover opacity-95"
                loading="lazy"
              />
              <p className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-white/45">
                {hasHistory
                  ? t("NO OBSERVATIONS IN THIS WINDOW")
                  : t("NO PRICE HISTORY ON FILE")}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-white/55">
                {hasHistory
                  ? t(
                      "Choose a wider range or wait for the next successful collection.",
                    )
                  : t(
                      "A successful collector run will write observations to this route's history file.",
                    )}
              </p>
              {route.targetPrice !== null ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#f0c36b]/40 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#f0c36b]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f0c36b]" />
                  {t("TARGET")} {formatMoney(route.targetPrice, route.currency)}
                </p>
              ) : null}
            </div>
          </div>
        ) : (
          <div
            key={`${route.id}:${range}`}
            className="price-chart-plot h-[280px] w-full sm:h-[340px]"
            style={
              plotDelayMs !== undefined
                ? { animationDelay: `${plotDelayMs}ms` }
                : undefined
            }
            role="img"
            aria-label={plural(
              points.length,
              "Price history for {origin} to {destination}, {count} observation in the {range} window",
              "Price history for {origin} to {destination}, {count} observations in the {range} window",
              {
                origin: route.origin,
                destination: route.destination,
                range: rangeLabel,
              },
            )}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={points}
                margin={{ top: 20, right: 12, bottom: 2, left: 0 }}
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F08A7A" stopOpacity={0.38} />
                    <stop offset="100%" stopColor="#F08A7A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="rgba(255,255,255,0.09)"
                  strokeDasharray="2 6"
                />
                <XAxis
                  dataKey="ts"
                  type="number"
                  scale="time"
                  domain={domain}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={38}
                  tickMargin={9}
                  tick={{
                    fill: "rgba(255,255,255,0.48)",
                    fontSize: 9,
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                  tickFormatter={(value: number) =>
                    range === "ALL"
                      ? formatTerminalMonthYear(new Date(value))
                      : formatTerminalDay(new Date(value))
                  }
                />
                <YAxis
                  domain={yDomain}
                  width={58}
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fill: "rgba(255,255,255,0.48)",
                    fontSize: 9,
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                  tickFormatter={(value: number) => formatCompactNumber(value)}
                />
                <Tooltip
                  content={<PriceTooltip currency={route.currency} />}
                  cursor={{
                    stroke: "#F0C36B",
                    strokeOpacity: 0.4,
                    strokeWidth: 1,
                    strokeDasharray: "2 4",
                  }}
                />
                {route.targetPrice !== null ? (
                  <ReferenceLine
                    y={route.targetPrice}
                    stroke="#F0C36B"
                    strokeDasharray="4 4"
                    strokeOpacity={0.8}
                    ifOverflow="extendDomain"
                    label={{
                      value: t("TARGET {value}", {
                        value: formatPlainNumber(
                          route.targetPrice,
                          route.currency,
                        ),
                      }),
                      position: "insideTopRight",
                      fill: "#F0C36B",
                      fontSize: 8,
                      fontFamily: "IBM Plex Mono, monospace",
                    }}
                  />
                ) : null}
                <Area
                  type="stepAfter"
                  dataKey="price"
                  name={t("OBSERVED FARE")}
                  stroke="#F6A08C"
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  dot={
                    points.length <= 40
                      ? {
                          r: 2.2,
                          fill: "#15172B",
                          stroke: "#F6A08C",
                          strokeWidth: 1.1,
                        }
                      : false
                  }
                  activeDot={{
                    r: 4,
                    fill: "#F08A7A",
                    stroke: "#FFFDF8",
                    strokeWidth: 1.2,
                  }}
                  isAnimationActive={false}
                />
                {latestPoint ? (
                  <ReferenceDot
                    x={latestPoint.ts}
                    y={latestPoint.price}
                    r={3.6}
                    fill="#FFFDF8"
                    stroke="#F08A7A"
                    strokeWidth={1.8}
                  />
                ) : null}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 px-5 py-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-white/40 sm:px-6">
        <span>
          {plural(points.length, "{count} OBSERVATION", "{count} OBSERVATIONS")}
          {route.history.length > 0
            ? ` / ${plural(route.history.length, "{count} TOTAL RECORD", "{count} TOTAL RECORDS")}`
            : ""}
        </span>
        <span>{t(sourceName(source))}</span>
        <span className="text-white/30">
          {t("OBSERVED FARES — NOT A CURRENTLY BOOKABLE QUOTE")}
        </span>
      </div>
    </section>
  );
}
