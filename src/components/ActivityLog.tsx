import { useI18n } from "../i18n";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalTime,
} from "../lib/format";
import type { ActivityEvent } from "../types";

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
      return "text-teal";
    case "price_updated":
      if (event.priceChange !== null && event.priceChange < 0) {
        return "text-down";
      }
      if (event.priceChange !== null && event.priceChange > 0) {
        return "text-up";
      }
      return "text-secondary";
    case "price_stable":
      return "text-secondary";
    case "target_crossed":
      return "text-coral";
    case "collection_complete":
      return "text-teal";
    case "collection_partial":
    case "collection_failed":
      return "text-coral";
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
    return (
      <span className="font-mono text-[10px] tracking-[0.02em] text-ink">
        {t(
          event.activeRouteCount === 1
            ? "{count} / {active} ROUTE"
            : "{count} / {active} ROUTES",
          {
            count: event.routeCount ?? 0,
            active: event.activeRouteCount ?? event.routeCount ?? 0,
          },
        )}
      </span>
    );
  }

  if (event.kind === "target_crossed") {
    return (
      <span className="font-mono text-[10px] tracking-[0.02em] text-ink">
        <span className="text-coral">
          {formatMoney(event.price, event.currency)}
        </span>{" "}
        {t("below {target}", {
          target: formatMoney(event.targetPrice, event.currency),
        })}
      </span>
    );
  }

  if (event.kind === "price_updated" && event.previousPrice !== null) {
    const delta = event.priceChange ?? 0;
    const percent =
      event.previousPrice > 0 ? (delta / event.previousPrice) * 100 : null;
    const tone =
      delta < 0 ? "text-down" : delta > 0 ? "text-up" : "text-secondary";
    return (
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px]">
        <span className="text-secondary">
          {formatMoney(event.previousPrice, event.currency)}
        </span>
        <span className="text-secondary">→</span>
        <span className="text-ink">
          {formatMoney(event.price, event.currency)}
        </span>
        <span className={tone}>
          {formatSignedMoney(delta, event.currency)}
          {percent !== null ? ` · ${formatPercent(percent)}` : ""}
        </span>
      </span>
    );
  }

  return (
    <span className="font-mono text-[10px] tracking-[0.02em] text-ink">
      {formatMoney(event.price, event.currency)}
    </span>
  );
}

export function ActivityLog({ events, limit }: ActivityLogProps) {
  const { t } = useI18n();
  const visible = limit ? events.slice(0, limit) : events;
  return (
    <section
      className="journal-paper reze-cut relative overflow-hidden"
      aria-label={t("COLLECTION JOURNAL")}
    >
      <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-coral via-violet to-transparent" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
          <h3 className="font-hero text-[24px] font-normal leading-none tracking-[0.02em] text-ink">
            {t("COLLECTION JOURNAL")}
          </h3>
        </div>
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
          {t("{visible} / {total} EVENTS", {
            visible: visible.length,
            total: events.length,
          })}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="px-5 py-10">
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-secondary">
            {t("NO ACTIVITY RECORDED")}
          </p>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-ink/70">
            {t(
              "Successful collector runs will appear here as price updates, stable observations and completed collection batches.",
            )}
          </p>
        </div>
      ) : (
        <ol className="max-h-[480px] overflow-y-auto">
          {visible.map((event) => (
            <li
              key={event.id}
              className="grid grid-cols-[52px_minmax(0,1fr)] gap-3 border-t border-dashed border-white/10 px-5 py-4 first:border-t-0"
            >
              <div className="font-mono leading-none">
                <p className="text-[11px] text-ink">
                  {formatTerminalTime(event.at)}
                </p>
                <p className="mt-1.5 text-[8px] uppercase tracking-[0.06em] text-secondary">
                  {formatTerminalDate(event.at)}
                </p>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span
                    className={`font-mono text-[9px] font-medium uppercase tracking-[0.1em] ${eventTone(event)}`}
                  >
                    {t(eventLabel(event))}
                  </span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.04em] text-secondary">
                    {t(eventCode(event))}
                  </span>
                </div>
                <div className="mt-2">
                  <EventDetail event={event} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
