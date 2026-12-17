import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalTime,
} from "../lib/format";
import type { ActivityEvent } from "../types";
import { useI18n } from "../i18n";

interface ActivityLogProps {
  events: ActivityEvent[];
  limit?: number;
}

function eventLabel(event: ActivityEvent): string {
  switch (event.kind) {
    case "price_recorded":
      return "PRICE RECORDED";
    case "price_updated":
      return "PRICE UPDATED";
    case "price_stable":
      return "PRICE STABLE";
    case "target_crossed":
      return "TARGET CROSSED";
    case "collection_complete":
      return "COLLECTION COMPLETE";
    case "collection_partial":
      return "COLLECTION PARTIAL";
    case "collection_failed":
      return "COLLECTION FAILED";
  }
}

function eventTone(event: ActivityEvent): string {
  switch (event.kind) {
    case "price_recorded":
    case "target_crossed":
      return "text-amber";
    case "price_updated":
      if (event.priceChange !== null && event.priceChange < 0) {
        return "text-down";
      }
      if (event.priceChange !== null && event.priceChange > 0) {
        return "text-up";
      }
      return "text-muted";
    case "price_stable":
      return "text-muted";
    case "collection_complete":
      return "text-chalk";
    case "collection_partial":
      return "text-amber";
    case "collection_failed":
      return "text-up";
  }
}

function eventCode(event: ActivityEvent): string {
  if (event.kind.startsWith("collection_")) {
    return "SYS";
  }
  return event.origin && event.destination
    ? `${event.origin} → ${event.destination}`
    : "—";
}

function EventDetail({ event }: { event: ActivityEvent }) {
  const { t } = useI18n();
  if (event.kind.startsWith("collection_")) {
    if (event.kind === "collection_failed") {
      return (
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-up">
          {t("NO ROUTES RECORDED")}
        </span>
      );
    }
    return (
      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-chalk">
        {t(
          event.activeRouteCount === 1
            ? "{count} / {active} ROUTE"
            : "{count} / {active} ROUTES",
          {
            count: event.routeCount ?? 0,
            active: event.activeRouteCount ?? 0,
          },
        )}
      </span>
    );
  }

  if (event.kind === "target_crossed") {
    return (
      <span className="font-mono text-[10px] tracking-[0.04em] text-chalk">
        <span className="text-amber">{formatMoney(event.price, event.currency)}</span>{" "}
        {t("below {target}", {
          target: formatMoney(event.targetPrice, event.currency),
        })}
      </span>
    );
  }

  if (event.kind === "price_updated" && event.previousPrice !== null) {
    const delta = event.priceChange ?? 0;
    const percent =
      event.previousPrice > 0
        ? (delta / event.previousPrice) * 100
        : null;
    const tone = delta < 0 ? "text-down" : delta > 0 ? "text-up" : "text-muted";
    return (
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px]">
        <span className="text-muted">{formatMoney(event.previousPrice, event.currency)}</span>
        <span className="text-muted">→</span>
        <span className="text-amber">{formatMoney(event.price, event.currency)}</span>
        <span className={tone}>
          {formatSignedMoney(delta, event.currency)}
          {percent !== null ? ` · ${formatPercent(percent)}` : ""}
        </span>
      </span>
    );
  }

  return (
    <span className="font-mono text-[10px] tracking-[0.04em] text-chalk">
      <span className="text-amber">{formatMoney(event.price, event.currency)}</span>
    </span>
  );
}

export function ActivityLog({ events, limit }: ActivityLogProps) {
  const { t } = useI18n();
  const visible = limit ? events.slice(0, limit) : events;
  return (
    <div className="display-surface border border-line text-chalk">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          <span className="h-1.5 w-1.5 bg-amber" aria-hidden="true" />
          {t("FLIGHT ACTIVITY LOG")}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
          {t("{visible} / {total} EVENTS", {
            visible: visible.length,
            total: events.length,
          })}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="px-4 py-9">
          <p className="font-mono text-[9px] uppercase tracking-label text-muted">
            {t("NO ACTIVITY RECORDED")}
          </p>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            {t(
              "Successful collector runs will appear here as price updates, stable observations and completed collection batches.",
            )}
          </p>
        </div>
      ) : (
        <ol>
          {visible.map((event) => (
            <li
              key={event.id}
              className="grid gap-1 border-t border-line/70 px-4 py-3 first:border-t-0 sm:grid-cols-12 sm:items-center sm:gap-3"
            >
              <div className="flex items-baseline justify-between gap-3 sm:col-span-2 sm:block">
                <span className="font-mono text-[11px] leading-none text-chalk">
                  {formatTerminalTime(event.at)}
                </span>
                <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
                  {formatTerminalDate(event.at)}
                </span>
              </div>
              <div className="sm:col-span-3">
                <span
                  className={`font-mono text-[9px] font-medium uppercase tracking-[0.1em] ${eventTone(event)}`}
                >
                  {t(eventLabel(event))}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-chalk">
                  {t(eventCode(event))}
                </span>
              </div>
              <div className="sm:col-span-5 sm:text-right">
                <EventDetail event={event} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
