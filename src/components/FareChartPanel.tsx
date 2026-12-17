import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { sourceName } from "../dataService";
import {
  formatCompactNumber,
  formatMoney,
  formatPlainNumber,
  formatTerminalDateTime,
  formatTerminalDay,
  formatTerminalMonthYear,
} from "../lib/format";
import type { RouteView } from "../types";
import { useI18n } from "../i18n";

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

function FareTooltip({ active, payload, currency }: TooltipProps) {
  const { t } = useI18n();
  if (!active || !payload?.length) {
    return null;
  }
  const point = payload[0].payload;
  return (
    <div className="max-w-[270px] border border-amber/60 bg-surface px-3 py-2 text-chalk">
      <p className="font-mono text-[8px] uppercase tracking-label text-muted">
        {t("OBSERVED FARE")}
      </p>
      <p className="mt-1.5 font-mono text-xl leading-none text-amber">
        {formatMoney(point.price, currency)}
      </p>
      <p className="mt-2 font-mono text-[9px] leading-relaxed text-muted">
        {formatTerminalDateTime(point.capturedAt)}
      </p>
      {point.flightId ? (
        <p className="mt-2 break-all border-t border-line pt-1.5 font-mono text-[8px] leading-relaxed text-muted">
          {point.flightId}
        </p>
      ) : null}
    </div>
  );
}

interface FareChartPanelProps {
  route: RouteView;
}

export function FareChartPanel({ route }: FareChartPanelProps) {
  const { t, plural } = useI18n();
  const [range, setRange] = useState<RangeKey>("30D");
  const source = route.latest?.source ?? null;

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

  return (
    <div className="border border-line bg-terminal text-chalk">
      <div className="flex flex-col gap-4 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-amber" aria-hidden="true" />
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              {t("PRICE TRACE")}
            </span>
          </div>
          <div className="mt-1.5 font-display text-base font-medium uppercase tracking-terminal text-chalk">
            {route.origin}/{route.destination}
            <span className="ml-2 font-mono text-[9px] text-muted">
              / {rangeLabel}
            </span>
          </div>
        </div>
        <div
          className="flex items-center gap-1"
          role="group"
          aria-label={t("History range")}
        >
          {RANGES.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={range === option.key}
              onClick={() => setRange(option.key)}
              className={`focus-ring-dark border px-2.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
                range === option.key
                  ? "border-amber bg-amber text-terminal"
                  : "border-line text-muted hover:border-amber/60 hover:text-chalk"
              }`}
            >
              {option.key === "ALL" ? t("ALL") : option.key}
            </button>
          ))}
        </div>
      </div>

      <div className="px-2 py-3 sm:px-4">
        {empty ? (
          <div className="flex h-[270px] flex-col items-center justify-center border border-dashed border-line px-4 text-center sm:h-[320px]">
            <p className="font-mono text-[9px] uppercase tracking-label text-muted">
              {hasHistory
                ? t("NO OBSERVATIONS IN THIS WINDOW")
                : t("NO PRICE HISTORY ON FILE")}
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              {hasHistory
                ? t(
                    "Choose a wider range or wait for the next successful collection.",
                  )
                : t(
                    "A successful collector run will write observations to this route's history file.",
                  )}
            </p>
          </div>
        ) : (
          <div
            className="h-[270px] w-full sm:h-[330px]"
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
                margin={{ top: 18, right: 10, bottom: 2, left: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#34434B"
                  strokeDasharray="2 5"
                  strokeOpacity={0.85}
                />
                <XAxis
                  dataKey="ts"
                  type="number"
                  scale="time"
                  domain={domain}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={36}
                  tickMargin={8}
                  tick={{
                    fill: "#879398",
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
                    fill: "#879398",
                    fontSize: 9,
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                  tickFormatter={(value: number) => formatCompactNumber(value)}
                />
                <Tooltip
                  content={<FareTooltip currency={route.currency} />}
                  cursor={{
                    stroke: "#F0B94D",
                    strokeOpacity: 0.28,
                    strokeWidth: 1,
                    strokeDasharray: "2 4",
                  }}
                />
                {route.targetPrice !== null ? (
                  <ReferenceLine
                    y={route.targetPrice}
                    stroke="#F0B94D"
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
                      fill: "#F0B94D",
                      fontSize: 8,
                      fontFamily: "IBM Plex Mono, monospace",
                    }}
                  />
                ) : null}
                <Area
                  type="stepAfter"
                  dataKey="price"
                  name={t("OBSERVED FARE")}
                  stroke="#F0B94D"
                  strokeWidth={1.5}
                  fill="#F0B94D"
                  fillOpacity={0.06}
                  dot={
                    points.length <= 40
                      ? {
                          r: 2,
                          fill: "#111D25",
                          stroke: "#F0B94D",
                          strokeWidth: 1,
                        }
                      : false
                  }
                  activeDot={{
                    r: 4,
                    fill: "#F0B94D",
                    stroke: "#F2F0E8",
                    strokeWidth: 1,
                  }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-4 py-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-muted">
        <span>
          {plural(
            points.length,
            "{count} OBSERVATION IN WINDOW",
            "{count} OBSERVATIONS IN WINDOW",
          )}
        </span>
        <span>
          {t("TARGET")}{" "}
          {route.targetPrice !== null
            ? formatMoney(route.targetPrice, route.currency)
            : t("NOT SET")}
        </span>
        <span>
          {t(sourceName(source))}
          {route.history.length > 0
            ? ` / ${plural(
                route.history.length,
                "{count} TOTAL RECORD",
                "{count} TOTAL RECORDS",
              )}`
            : ""}
        </span>
      </div>
    </div>
  );
}
