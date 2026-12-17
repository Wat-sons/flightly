import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Minus,
  Pause,
  Pencil,
  Play,
  Trash2,
  X,
} from "lucide-react";
import {
  cabinLabel,
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalTime,
  tripLabel,
} from "../lib/format";
import { validateTargetPrice } from "../lib/configDraft";
import { routeHref } from "../lib/router";
import type { RouteView } from "../types";
import { useI18n } from "../i18n";

interface RouteRegisterRowProps {
  route: RouteView;
  index: number;
  onUpdateTarget: (routeId: string, targetPrice: number | null) => void;
  onToggle: (routeId: string) => void;
  onDelete: (routeId: string) => void;
}

const actionButtonClass =
  "focus-ring flex h-7 w-7 items-center justify-center border border-terminal/20 text-terminal/65 transition-colors hover:border-terminal hover:text-terminal";

export function RouteRegisterRow({
  route,
  index,
  onUpdateTarget,
  onToggle,
  onDelete,
}: RouteRegisterRowProps) {
  const { t } = useI18n();
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(
    route.targetPrice !== null ? String(route.targetPrice) : "",
  );
  const [targetError, setTargetError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!editingTarget) {
      setTargetInput(route.targetPrice !== null ? String(route.targetPrice) : "");
    }
  }, [route.targetPrice, editingTarget]);

  function startTargetEdit() {
    setTargetInput(route.targetPrice !== null ? String(route.targetPrice) : "");
    setTargetError(null);
    setEditingTarget(true);
  }

  function saveTarget() {
    const parsed = validateTargetPrice(targetInput);
    if (parsed === "invalid") {
      setTargetError("Must be a positive number or empty.");
      return;
    }
    onUpdateTarget(route.id, parsed);
    setEditingTarget(false);
    setTargetError(null);
  }

  const change = route.analytics?.changeAmount ?? null;
  const changePercent = route.analytics?.changePercent ?? null;
  const movingDown = change !== null && change < 0;
  const movingUp = change !== null && change > 0;
  const ChangeIcon = movingDown ? ArrowDownRight : movingUp ? ArrowUpRight : Minus;
  const changeTone = movingDown
    ? "text-down"
    : movingUp
      ? "text-up"
      : "text-muted";
  const stateLabel =
    route.state === "monitoring"
      ? t("MONITORING")
      : route.state === "paused"
        ? t("PAUSED")
        : t("AWAITING DATA");
  const stateDot =
    route.state === "monitoring"
      ? "bg-amber"
      : route.state === "paused"
        ? "bg-terminal/25"
        : "bg-amber/55";

  return (
    <article className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-terminal/15 px-3 py-4 first:border-t-0 xl:grid-cols-12 xl:items-center xl:gap-2 xl:px-4 xl:py-3">
      <div className="col-span-2 min-w-0 xl:col-span-2">
        <div className="flex items-center gap-1.5 font-mono text-[15px] font-medium leading-none tracking-[-0.04em]">
          <span className="text-terminal/65">{String(index).padStart(2, "0")}</span>
          <span>{route.origin}</span>
          <span className="text-terminal/25">→</span>
          <span>{route.destination}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <span
            className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-terminal/65"
          >
            <span className={`h-1.5 w-1.5 ${stateDot}`} aria-hidden="true" />
            {stateLabel}
          </span>
          <span className="truncate font-mono text-[8px] text-terminal/65">
            {route.id}
          </span>
        </div>
        <p
          className="mt-1.5 truncate text-[11px] leading-tight text-terminal/65"
          title={route.label}
        >
          {route.label || t("Untitled route")}
        </p>
      </div>

      <div className="min-w-0 xl:col-span-1">
        <span className="label-light xl:hidden">{t("DEPARTURE")}</span>
        <div className="mt-1.5 font-mono text-[9px] uppercase leading-tight tracking-[0.04em] text-terminal">
          {formatTerminalDate(route.departureDate)}
        </div>
        <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.04em] text-terminal/65">
          {route.returnDate
            ? t("RET {date}", { date: formatTerminalDate(route.returnDate) })
            : t(tripLabel(route.tripType))}
        </div>
        <div className="mt-1 font-mono text-[8px] text-terminal/65">
          {t("{count} PAX · {cabin}", {
            count: route.passengers,
            cabin: t(cabinLabel(route.cabin)),
          })}
        </div>
      </div>

      <div className="min-w-0 xl:col-span-2">
        <span className="label-light xl:hidden">{t("CURRENT OBSERVED")}</span>
        <div className="mt-1.5 display-surface border border-line px-2.5 py-2 text-chalk">
          <div className="font-mono text-[13px] leading-none text-amber">
            {formatMoney(route.currentPrice, route.currency)}
          </div>
          <div className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.06em] text-muted">
            {route.currentPrice !== null
              ? t("OBSERVED {time}", {
                  time: formatTerminalTime(route.latest?.observedAt),
                })
              : t("NO OBSERVATION")}
          </div>
        </div>
      </div>

      <div className="min-w-0 xl:col-span-2">
        <span className="label-light xl:hidden">{t("TARGET")}</span>
        {editingTarget ? (
          <div className="mt-1.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="font-mono text-[9px] text-terminal/65">
                {route.currency}
              </span>
              <input
                value={targetInput}
                autoFocus
                inputMode="decimal"
                onChange={(event) => {
                  setTargetInput(event.target.value);
                  setTargetError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    saveTarget();
                  }
                  if (event.key === "Escape") {
                    setEditingTarget(false);
                    setTargetError(null);
                  }
                }}
                aria-label={t("Target price for {origin} to {destination}", {
                  origin: route.origin,
                  destination: route.destination,
                })}
                className="h-7 w-24 border border-terminal/30 bg-chalk px-1.5 font-mono text-[10px] text-terminal outline-none focus:border-terminal"
              />
              <button
                type="button"
                onClick={saveTarget}
                aria-label={t("Save target price")}
                title={t("Save target price")}
                className="focus-ring flex h-7 w-7 items-center justify-center bg-amber text-terminal"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingTarget(false);
                  setTargetError(null);
                }}
                aria-label={t("Cancel target price edit")}
                title={t("Cancel target price edit")}
                className="focus-ring flex h-7 w-7 items-center justify-center border border-terminal/20 text-terminal/65"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
            {targetError ? (
              <span className="mt-1.5 inline-block bg-up px-1.5 py-0.5 font-mono text-[8px] uppercase leading-none text-terminal">
                {t(targetError)}
              </span>
            ) : (
              <p className="mt-1.5 font-mono text-[8px] text-terminal/65">
                {t("Enter to save · Esc to cancel")}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-1.5">
            <div className="font-mono text-[11px] leading-none text-terminal">
              {formatMoney(route.targetPrice, route.currency)}
            </div>
            {route.targetPrice === null ? (
              <span className="mt-1.5 block font-mono text-[8px] uppercase tracking-[0.06em] text-terminal/65">
                {t("NO TARGET")}
              </span>
            ) : route.currentPrice === null ? (
              <span className="mt-1.5 block font-mono text-[8px] uppercase tracking-[0.06em] text-terminal/65">
                {t("WAITING FOR DATA")}
              </span>
            ) : route.belowTarget ? (
              <span className="mt-1.5 inline-block bg-amber px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.06em] text-terminal">
                {t("BELOW TARGET")}
              </span>
            ) : (
              <span className="mt-1.5 inline-block border border-terminal/20 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.06em] text-terminal/65">
                {t("ABOVE TARGET")}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="min-w-0 xl:col-span-1">
        <span className="label-light xl:hidden">{t("HIST. LOW")}</span>
        <div className="mt-1.5 font-mono text-[10px] leading-none text-terminal">
          {formatMoney(route.analytics?.lowestPrice, route.currency)}
        </div>
        <div className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.04em] text-terminal/65">
          {route.analytics?.lowestAt
            ? formatTerminalDate(route.analytics.lowestAt)
            : t("NO DATA")}
        </div>
      </div>

      <div className="min-w-0 xl:col-span-1">
        <span className="label-light xl:hidden">{t("CHANGE")}</span>
        {change === null ? (
          <span className="mt-1.5 block font-mono text-[8px] uppercase tracking-[0.06em] text-terminal/65">
            —          </span>
        ) : (
          <span
            className={`mt-1.5 inline-flex items-center gap-1 border border-line bg-terminal px-1.5 py-1 font-mono text-[9px] ${changeTone}`}
          >
            <ChangeIcon className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            {formatSignedMoney(change, route.currency)}
            {changePercent !== null ? (
              <span className="opacity-75">{formatPercent(changePercent)}</span>
            ) : null}
          </span>
        )}
      </div>

      <div className="min-w-0 xl:col-span-1">
        <span className="label-light xl:hidden">{t("LAST OBSERVED")}</span>
        <div className="mt-1.5 font-mono text-[9px] leading-tight text-terminal">
          {route.latest?.observedAt
            ? formatTerminalDate(route.latest.observedAt)
            : "—"}
        </div>
        <div className="mt-1 font-mono text-[8px] text-terminal/65">
          {route.latest?.observedAt
            ? formatTerminalTime(route.latest.observedAt)
            : t("NO SYNC")}
        </div>
      </div>

      <div className="col-span-2 flex flex-wrap items-center justify-end gap-1 xl:col-span-2">
        {confirmDelete ? (
          <>
            <span className="mr-1 bg-amber px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-terminal">
              {t("DELETE?")}
            </span>
            <button
              type="button"
              onClick={() => onDelete(route.id)}
              aria-label={t("Confirm delete route")}
              title={t("Confirm delete route")}
              className="focus-ring flex h-7 w-7 items-center justify-center bg-amber text-terminal"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              aria-label={t("Cancel delete route")}
              title={t("Cancel delete")}
              className="focus-ring flex h-7 w-7 items-center justify-center border border-terminal/20 text-terminal/65"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </>
        ) : (
          <>
            <a
              href={routeHref(route.id)}
              aria-label={t("View details for {origin} to {destination}", {
                origin: route.origin,
                destination: route.destination,
              })}
              title={t("View details")}
              className={actionButtonClass}
            >
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
            <button
              type="button"
              onClick={startTargetEdit}
              aria-label={t("Edit target price for {origin} to {destination}", {
                origin: route.origin,
                destination: route.destination,
              })}
              title={t("Edit target price")}
              className={actionButtonClass}
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => onToggle(route.id)}
              aria-label={route.enabled ? t("Pause monitoring") : t("Resume monitoring")}
              title={route.enabled ? t("Pause monitoring") : t("Resume monitoring")}
              className={actionButtonClass}
            >
              {route.enabled ? (
                <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={t("Delete route")}
              title={t("Delete route from working copy")}
              className="focus-ring flex h-7 w-7 items-center justify-center border border-terminal/20 text-terminal/65 transition-colors hover:border-amber hover:bg-amber hover:text-terminal"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
