import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useI18n } from "../i18n";
import {
  formatCompactNumber,
  formatMoney,
  formatTerminalDate,
  formatTerminalDateTime,
  formatTerminalDay,
  formatTerminalMonthYear,
} from "../lib/format";
import type { RouteView } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";

type RangeKey = "7D" | "30D" | "90D" | "ALL";

const RANGES: Array<{ key: RangeKey; days: number | null }> = [
  { key: "7D", days: 7 },
  { key: "30D", days: 30 },
  { key: "90D", days: 90 },
  { key: "ALL", days: null },
];

const SERIES_COLORS = [
  "#F6A08C",
  "#B7A5F0",
  "#86C9ED",
  "#F0C36B",
  "#8FE0BD",
  "#F5B5A6",
];

interface ChartRow {
  ts: number;
  [routeId: string]: number | undefined;
}

interface ComparisonRoute {
  view: RouteView;
  color: string;
  points: Array<{ ts: number; price: number }>;
}

interface ComparisonTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string | number;
    value?: number | string;
    color?: string;
    payload?: ChartRow;
  }>;
  routes: ComparisonRoute[];
}

function ComparisonTooltip({
  active,
  payload,
  routes,
}: ComparisonTooltipProps) {
  const { t } = useI18n();
  if (!active || !payload?.length) {
    return null;
  }
  const row = payload[0]?.payload;
  if (!row) {
    return null;
  }
  const visible = routes.filter((item) => typeof row[item.view.id] === "number");
  if (!visible.length) {
    return null;
  }
  return (
    <div className="max-w-[280px] border border-ink/15 bg-paper px-3 py-2.5 text-ink">
      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-secondary">
        {formatTerminalDateTime(new Date(row.ts).toISOString())}
      </p>
      <ul className="mt-2 space-y-2">
        {visible.map((item) => (
          <li key={item.view.id} className="flex items-start justify-between gap-4">
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-mono text-[9px] font-medium uppercase tracking-[0.08em]">
                  {item.view.origin} → {item.view.destination}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-ink/55">
                  {formatTerminalDate(item.view.departureDate)}
                </span>
              </span>
            </span>
            <span className="shrink-0 font-mono text-[11px]">
              {formatMoney(row[item.view.id] ?? null, item.view.currency)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-ink/10 pt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
        {t("OBSERVED FARES — NOT A CURRENTLY BOOKABLE QUOTE")}
      </p>
    </div>
  );
}

interface RouteComparisonChartProps {
  views: RouteView[];
  selectedRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
}

export function RouteComparisonChart({
  views,
  selectedRouteId,
  onSelectRoute,
}: RouteComparisonChartProps) {
  const { t, plural } = useI18n();
  const [range, setRange] = useState<RangeKey>("ALL");

  const comparisonRoutes = useMemo<ComparisonRoute[]>(
    () =>
      views
        .map((view, index) => {
          const points = view.history
            .map((record) => ({
              ts: new Date(record.capturedAt).getTime(),
              price: record.price,
            }))
            .filter((point) => Number.isFinite(point.ts))
            .sort((left, right) => left.ts - right.ts);
          return {
            view,
            color: SERIES_COLORS[index % SERIES_COLORS.length],
            points,
          };
        })
        .filter((item) => item.points.length > 0),
    [views],
  );

  const { rows, domain, yDomain, routeCount } = useMemo(() => {
    const rangeConfig = RANGES.find((item) => item.key === range);
    const cutoff =
      rangeConfig && rangeConfig.days !== null
        ? Date.now() - rangeConfig.days * 24 * 60 * 60 * 1000
        : null;
    const visibleRoutes = comparisonRoutes
      .map((item) => ({
        ...item,
        points:
          cutoff === null
            ? item.points
            : item.points.filter((point) => point.ts >= cutoff),
      }))
      .filter((item) => item.points.length > 0);

    const times = new Set<number>();
    const byRoute = new Map<string, Map<number, number>>();
    for (const item of visibleRoutes) {
      const map = new Map<number, number>();
      for (const point of item.points) {
        map.set(point.ts, point.price);
        times.add(point.ts);
      }
      byRoute.set(item.view.id, map);
    }
    const sortedTimes = [...times].sort((left, right) => left - right);
    const latest = new Map<string, number>();
    const nextRows: ChartRow[] = sortedTimes.map((ts) => {
      const row: ChartRow = { ts };
      for (const item of visibleRoutes) {
        const point = byRoute.get(item.view.id)?.get(ts);
        if (point !== undefined) {
          latest.set(item.view.id, point);
        }
        const current = latest.get(item.view.id);
        if (current !== undefined) {
          row[item.view.id] = current;
        }
      }
      return row;
    });

    const ts = nextRows.map((row) => row.ts);
    const minTs = ts.length ? Math.min(...ts) : 0;
    const maxTs = ts.length ? Math.max(...ts) : 1;
    const span = maxTs - minTs;
    const pad = span > 0 ? span * 0.04 : 12 * 60 * 60 * 1000;
    const prices = nextRows.flatMap((row) =>
      visibleRoutes
        .map((item) => row[item.view.id])
        .filter((value): value is number => typeof value === "number"),
    );
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 1;
    const pricePad = Math.max((maxPrice - minPrice) * 0.14, maxPrice * 0.02, 1);

    return {
      rows: nextRows,
      domain: [minTs - pad, maxTs + pad] as [number, number],
      yDomain: [Math.max(0, minPrice - pricePad), maxPrice + pricePad] as [
        number,
        number,
      ],
      routeCount: visibleRoutes.length,
    };
  }, [comparisonRoutes, range]);

  if (!comparisonRoutes.length) {
    return null;
  }

  const rangeLabel = range === "ALL" ? t("ALL") : range;
  const totalObservations = comparisonRoutes.reduce(
    (total, item) => total + item.points.length,
    0,
  );
  const empty = rows.length === 0;
  const spanDays =
    domain[1] > domain[0]
      ? (domain[1] - domain[0]) / (24 * 60 * 60 * 1000)
      : 0;

  return (
    <section
      className="comparison-chart ink-surface relative overflow-hidden rounded-[24px] border border-white/10 text-white shadow-lift"
      aria-label={t("Route comparison for {count} routes", {
        count: comparisonRoutes.length,
      })}
    >
      <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F0C36B]" aria-hidden="true" />
            <span className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-white/50">
              {t("ROUTE COMPARISON")}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h3 className="font-hero text-[36px] font-semibold leading-none tracking-[0.015em]">
              {t("All routes")}
            </h3>
            <span className="font-mono text-[9px] text-white/40">
              / {rangeLabel}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-white/45">
            {t("Compare every monitored route on one time axis.")}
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
                  : "text-white/50 hover:text-white"
              }`}
            >
              {option.key === "ALL" ? t("ALL") : option.key}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2 px-5 pb-2 sm:grid-cols-2 sm:px-6 xl:grid-cols-5">
        {comparisonRoutes.map((item) => {
          const selected = item.view.id === selectedRouteId;
          return (
            <button
              key={item.view.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelectRoute(item.view.id)}
              className={`focus-ring-dark flex min-w-0 items-start justify-between gap-2 rounded-[14px] border px-3 py-2.5 text-left transition-colors ${
                selected
                  ? "border-[#f09a86]/70 bg-[#f09a86]/15"
                  : "border-white/10 bg-white/[0.025] hover:border-white/25"
              }`}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[9px] font-medium uppercase tracking-[0.08em]">
                    {item.view.origin} → {item.view.destination}
                  </span>
                </span>
                <span className="mt-1 block truncate font-mono text-[8px] text-white/40">
                  {formatTerminalDate(item.view.departureDate)}
                </span>
              </span>
              <AnimatedPrice
                value={item.view.currentPrice}
                currency={item.view.currency}
                compact
                tone="dark"
                className="shrink-0 font-mono text-[11px] text-white/80"
              />
            </button>
          );
        })}
      </div>

      <div className="px-2 py-3 sm:px-4">
        {empty ? (
          <div className="flex h-[230px] items-center justify-center border-y border-white/10 px-4 text-center">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/45">
              {t("No route histories in this window.")}
            </p>
          </div>
        ) : (
          <div
            key={`${range}:${comparisonRoutes.map((item) => item.view.id).join("|")}`}
            className="comparison-chart-plot h-[260px] w-full sm:h-[300px]"
            role="img"
            aria-label={t("Route comparison for {count} routes", {
              count: comparisonRoutes.length,
            })}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={rows}
                margin={{ top: 18, right: 14, bottom: 2, left: 0 }}
              >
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
                    range === "ALL" && spanDays > 60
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
                  content={<ComparisonTooltip routes={comparisonRoutes} />}
                  cursor={{
                    stroke: "#F6D58B",
                    strokeOpacity: 0.35,
                    strokeWidth: 1,
                    strokeDasharray: "2 4",
                  }}
                />
                {comparisonRoutes.map((item) => {
                  const selected = item.view.id === selectedRouteId;
                  return (
                    <Line
                      key={item.view.id}
                      type="stepAfter"
                      dataKey={item.view.id}
                      name={`${item.view.origin} → ${item.view.destination}`}
                      stroke={item.color}
                      strokeWidth={selected ? 2.3 : 1.5}
                      strokeOpacity={selected ? 1 : 0.7}
                      connectNulls
                      dot={
                        comparisonRoutes.length <= 8
                          ? {
                              r: selected ? 2.7 : 1.9,
                              fill: "#15172B",
                              stroke: item.color,
                              strokeWidth: 1.1,
                            }
                          : false
                      }
                      activeDot={{
                        r: 4,
                        fill: item.color,
                        stroke: "#FFFDF8",
                        strokeWidth: 1.2,
                      }}
                      isAnimationActive={false}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 px-5 py-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-white/40 sm:px-6">
        <span>
          {plural(routeCount, "{count} ROUTE", "{count} ROUTES")}
          <span className="mx-1.5 text-white/15">/</span>
          {plural(totalObservations, "{count} OBSERVATION", "{count} OBSERVATIONS")}
        </span>
        <span>{t("Different departure dates — observed fares only.")}</span>
        <span className="text-white/30">
          {t("OBSERVED FARES — NOT A CURRENTLY BOOKABLE QUOTE")}
        </span>
      </div>
    </section>
  );
}
