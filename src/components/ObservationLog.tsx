import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import {
  flightNumbersFromId,
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalTime,
} from "../lib/format";
import type { RouteView } from "../types";
import { useI18n } from "../i18n";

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
  const { t } = useI18n();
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
    <div className="border border-terminal/15 bg-chalk">
      <div className="hidden grid-cols-12 gap-3 border-b border-line bg-terminal px-4 py-2 font-mono text-[8px] uppercase tracking-[0.14em] text-muted sm:grid">
        <span className="col-span-4">{t("CAPTURED / LOCAL")}</span>
        <span className="col-span-5">{t("OBSERVED FARE / CHANGE")}</span>
        <span className="col-span-3">{t("FLIGHT")}</span>
      </div>

      {rows.length === 0 ? (
        <div className="px-4 py-10">
          <p className="font-mono text-[9px] uppercase tracking-label text-terminal/65">
            {t("NO OBSERVATIONS RECORDED")}
          </p>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-terminal/65">
            {t(
              "This route has no stored price observations. Nothing is estimated or back-filled here.",
            )}
          </p>
        </div>
      ) : (
        <ol className="max-h-[440px] overflow-y-auto sm:max-h-[560px]">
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
                : "text-muted";
            const flight = flightNumbersFromId(record.flightId);
            return (
              <li
                key={record.observationId}
                className="grid gap-2 border-t border-terminal/10 px-4 py-3 first:border-t-0 sm:grid-cols-12 sm:items-center sm:gap-3"
                title={t("Captured at {date}", { date: record.capturedAt })}
              >
                <div className="sm:col-span-4">
                  <div className="font-mono text-[11px] leading-none text-terminal">
                    {formatTerminalDate(record.capturedAt)}
                  </div>
                  <div className="mt-1.5 font-mono text-[9px] leading-none text-terminal/65">
                    {formatTerminalTime(record.capturedAt)}
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <div className="display-surface inline-flex flex-wrap items-center gap-x-2 gap-y-1 border border-line px-2.5 py-1.5 font-mono text-[10px]">
                    <span className="text-amber">
                      {formatMoney(record.price, record.currency)}
                    </span>
                    {change === null ? (
                      <span className="text-[8px] uppercase tracking-[0.08em] text-muted">
                        {t("FIRST SAMPLE")}
                      </span>
                    ) : (
                      <span
                        className={`flex items-center gap-1 text-[9px] ${changeTone}`}
                      >
                        <ChangeIcon className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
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

                <div className="sm:col-span-3">
                  <span
                    className="block truncate font-mono text-[9px] uppercase tracking-[0.06em] text-terminal/65"
                    title={flight}
                  >
                    {flight || "—"}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

