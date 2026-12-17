import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { sourceName } from "../dataService";
import { useI18n } from "../i18n";
import {
  flightNumbersFromId,
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalTime,
} from "../lib/format";
import type { RouteView } from "../types";

interface ObservationLogProps {
  route: RouteView;
}

interface Row {
  record: RouteView["history"][number];
  previousPrice: number | null;
  change: number | null;
  changePercent: number | null;
}

export function ObservationLog({ route }: ObservationLogProps) {
  const { t, plural } = useI18n();
  const rows: Row[] = [];
  let previousPrice: number | null = null;
  for (const record of route.history) {
    const change = previousPrice === null ? null : record.price - previousPrice;
    rows.push({
      record,
      previousPrice,
      change,
      changePercent:
        previousPrice !== null && previousPrice > 0 && change !== null
          ? (change / previousPrice) * 100
          : null,
    });
    previousPrice = record.price;
  }
  rows.reverse();

  return (
    <section className="rounded-[20px] border border-ink/10 bg-white/45" aria-label={t("PRICE OBSERVATION LOG")}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />
          <h3 className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-ink">
            {t("PRICE OBSERVATION LOG")}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
          <span>
            {plural(rows.length, "{count} RECORD", "{count} RECORDS")}
          </span>
          <span className="text-ink/20">/</span>
          <span>{t(sourceName(route.latest?.source))}</span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="px-5 py-10">
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-secondary">
            {t("NO OBSERVATIONS RECORDED")}
          </p>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-ink/70">
            {t(
              "This route has no stored price observations. Nothing is estimated or back-filled here.",
            )}
          </p>
        </div>
      ) : (
        <>
          <div className="hidden grid-cols-12 gap-3 border-b border-ink/10 px-5 py-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-secondary sm:grid">
            <span className="col-span-4">{t("CAPTURED / LOCAL")}</span>
            <span className="col-span-5">{t("OBSERVED FARE / CHANGE")}</span>
            <span className="col-span-3">{t("FLIGHT")}</span>
          </div>
          <ol className="max-h-[480px] overflow-y-auto">
            {rows.map(({ record, change, changePercent }) => {
              const movingDown = change !== null && change < 0;
              const movingUp = change !== null && change > 0;
              const ChangeIcon = movingDown
                ? ArrowDownRight
                : movingUp
                  ? ArrowUpRight
                  : Minus;
              const changeTone = movingDown
                ? "text-down"
                : movingUp
                  ? "text-up"
                  : "text-secondary";
              const flight = flightNumbersFromId(record.flightId);
              return (
                <li
                  key={record.observationId}
                  className="grid grid-cols-2 items-center gap-2 border-t border-ink/10 px-5 py-3.5 first:border-t-0 sm:grid-cols-12 sm:gap-3"
                  title={t("Captured at {date}", { date: record.capturedAt })}
                >
                  <div className="sm:col-span-4">
                    <div className="font-mono text-[11px] leading-none text-ink">
                      {formatTerminalDate(record.capturedAt)}
                    </div>
                    <div className="mt-1.5 font-mono text-[9px] leading-none text-secondary">
                      {formatTerminalTime(record.capturedAt)}
                    </div>
                  </div>

                  <div className="sm:col-span-5">
                    <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]">
                      <span className="text-ink">
                        {formatMoney(record.price, record.currency)}
                      </span>
                      {change === null ? (
                        <span className="rounded-full border border-ink/10 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.08em] text-secondary">
                          {t("FIRST SAMPLE")}
                        </span>
                      ) : (
                        <span
                          className={`flex items-center gap-1 text-[9px] ${changeTone}`}
                        >
                          <ChangeIcon
                            className="h-3 w-3"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                          {change === 0
                            ? t("STABLE")
                            : `${formatSignedMoney(change, record.currency)} ${
                                changePercent !== null
                                  ? `(${formatPercent(changePercent)})`
                                  : ""
                              }`}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-3">
                    <span
                      className="block truncate font-mono text-[10px] uppercase tracking-[0.05em] text-secondary"
                      title={flight}
                    >
                      {flight || "—"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}
