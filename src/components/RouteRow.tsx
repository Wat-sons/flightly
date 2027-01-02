import { useEffect, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Minus,
  Pause,
  Pencil,
  Play,
  Trash2,
  X,
} from "lucide-react";
import { useI18n } from "../i18n";
import { validateTargetPrice } from "../lib/configDraft";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDate,
  formatTerminalTime,
  tripLabel,
} from "../lib/format";
import { quoteFreshness } from "../lib/routeStatus";
import { routeHref } from "../lib/router";
import type { CollectionRun, RouteView } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";
import { CityStamp } from "./CityStamp";

interface RouteRowProps {
  route: RouteView;
  index: number;
  selected?: boolean;
  motionIndex?: number;
  lastRun: CollectionRun | null;
  onSelect?: () => void;
  onOpenDetails?: () => void;
  onUpdateTarget: (routeId: string, targetPrice: number | null) => void;
  onToggle: (routeId: string) => void;
  onDelete: (routeId: string) => void;
}

const iconButton =
  "focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-ink/12 bg-white/55 text-secondary transition-colors hover:border-coral hover:bg-[#fbeee9] hover:text-coral";

/**
 * V2 route card: a cream film-programme row with a serif route title, a rose
 * archive seal and a large fare. No ticket-stub clipping, no dark strip.
 */
export function RouteRow({
  route,
  index,
  selected = false,
  motionIndex,
  lastRun,
  onSelect,
  onOpenDetails,
  onUpdateTarget,
  onToggle,
  onDelete,
}: RouteRowProps) {
  const { t } = useI18n();
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(
    route.targetPrice !== null ? String(route.targetPrice) : "",
  );
  const [targetError, setTargetError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!editingTarget) {
      setTargetInput(
        route.targetPrice !== null ? String(route.targetPrice) : "",
      );
    }
  }, [editingTarget, route.targetPrice]);

  const freshness = quoteFreshness(route, lastRun);
  const change = route.analytics?.changeAmount ?? null;
  const changePercent = route.analytics?.changePercent ?? null;
  const movingDown = change !== null && change < 0;
  const movingUp = change !== null && change > 0;
  const ChangeIcon = movingDown
    ? ArrowDownRight
    : movingUp
      ? ArrowUpRight
      : Minus;
  const priceLabel =
    freshness === "current" || freshness === "awaiting"
      ? t("CURRENT OBSERVED")
      : t("LAST OBSERVED");
  const stateLabel =
    freshness === "awaiting"
      ? t("AWAITING FIRST SCAN")
      : freshness === "paused"
        ? t("PAUSED")
        : freshness === "failed"
          ? t("LATEST SCAN FAILED")
          : t("MONITORING");
  const stateDot =
    freshness === "current"
      ? "bg-[#3a9a7c]"
      : freshness === "failed"
        ? "bg-coral"
        : freshness === "awaiting"
          ? "bg-highlight"
          : "bg-secondary/60";
  const label = route.label || t("Untitled route");

  function handleRowClick(event: ReactMouseEvent<HTMLElement>) {
    if (!onSelect) {
      return;
    }
    const target = event.target as Element | null;
    if (target?.closest("button, a, input, textarea, select, label")) {
      return;
    }
    onSelect();
  }

  function startTargetEdit() {
    setTargetInput(
      route.targetPrice !== null ? String(route.targetPrice) : "",
    );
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

  const routeTitle = (
    <span className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      <span className="font-mono text-[9px] tracking-[0.1em] text-coral">
        {String(index).padStart(2, "0")}
      </span>
      <CityStamp code={route.origin} size={30} />
      <span className="font-hero text-[34px] font-semibold leading-none tracking-[0.015em] text-ink sm:text-[38px]">
        {route.origin}
      </span>
      <span className="font-hero text-[24px] italic leading-none text-coral" aria-hidden="true">
        to
      </span>
      <span className="font-hero text-[34px] font-semibold leading-none tracking-[0.015em] text-ink sm:text-[38px]">
        {route.destination}
      </span>
      <CityStamp code={route.destination} size={30} />
    </span>
  );

  const detailsButton = onOpenDetails ? (
    <button
      type="button"
      onClick={onOpenDetails}
      aria-label={t("View details")}
      title={t("View details")}
      className={iconButton}
    >
      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
    </button>
  ) : (
    <a
      href={routeHref(route.id)}
      aria-label={t("View details")}
      title={t("View details")}
      className={iconButton}
    >
      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
    </a>
  );

  return (
    <article
      className={`route-row-reveal relative grid grid-cols-2 gap-x-4 gap-y-4 rounded-[18px] border px-4 py-5 backdrop-blur-sm transition-all sm:px-5 lg:grid-cols-12 lg:items-center lg:gap-2 ${
        selected
          ? "border-coral/45 bg-[#fffaf5] shadow-ticket before:absolute before:bottom-5 before:left-0 before:top-5 before:w-[3px] before:rounded-full before:bg-coral before:content-['']"
          : "border-ink/10 bg-[#fffdf8]/75 hover:border-ink/20 hover:bg-[#fffdf8]"
      } ${onSelect ? "cursor-pointer" : ""}`}
      style={
        motionIndex !== undefined
          ? ({ "--row-index": motionIndex } as CSSProperties)
          : undefined
      }
      onClick={onSelect ? handleRowClick : undefined}
    >
      <div className="col-span-2 min-w-0 lg:col-span-4">
        <div className="flex items-center gap-2">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${selected ? "bg-coral" : "bg-transparent"}`}
            aria-hidden="true"
          />
          {onSelect ? (
            <button
              type="button"
              onClick={onSelect}
              aria-pressed={selected}
              className="focus-ring min-w-0 text-left"
            >
              {routeTitle}
            </button>
          ) : (
            <a href={routeHref(route.id)} className="focus-ring min-w-0">
              {routeTitle}
            </a>
          )}
        </div>
        <p className="mt-2 truncate text-[12px] leading-snug text-secondary" title={label}>
          {label}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
          <span className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${stateDot}`} aria-hidden="true" />
            {stateLabel}
          </span>
          <span className="text-ink/15">/</span>
          <span>{formatTerminalDate(route.departureDate)}</span>
          <span className="text-ink/15">/</span>
          <span>{t(tripLabel(route.tripType))}</span>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <p className="label">{priceLabel}</p>
        {route.currentPrice !== null ? (
          <>
            <AnimatedPrice
              value={route.currentPrice}
              currency={route.currency}
              className="mt-1.5 font-hero text-[40px] font-semibold leading-none tracking-[0.01em] text-ink sm:text-[44px]"
            />
            {change !== null ? (
              <p
                key={`${route.id}:${route.currentPrice}:${change}`}
                className={`price-delta-in mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[9px] ${
                  movingDown
                    ? "text-down"
                    : movingUp
                      ? "text-up"
                      : "text-secondary"
                }`}
              >
                <ChangeIcon className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                {formatSignedMoney(change, route.currency)}
                <span className="text-secondary">
                  {formatPercent(changePercent)}
                </span>
              </p>
            ) : (
              <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.08em] text-secondary">
                {t("FIRST OBSERVATION")}
              </p>
            )}
          </>
        ) : (
          <>
            <p className="mt-1.5 font-hero text-[38px] leading-none text-secondary/60">
              —
            </p>
            <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.08em] text-secondary">
              {t("Awaiting first scan")}
            </p>
          </>
        )}
      </div>

      <div className="min-w-0 lg:col-span-2">
        <p className="label">{t("TARGET")}</p>
        {editingTarget ? (
          <div className="mt-1">
            <div className="flex items-center gap-1">
              <input
                type="text"
                inputMode="decimal"
                value={targetInput}
                onChange={(event) => setTargetInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    saveTarget();
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    setEditingTarget(false);
                    setTargetError(null);
                  }
                }}
                aria-label={t("Target price for {origin} to {destination}", {
                  origin: route.origin,
                  destination: route.destination,
                })}
                placeholder={t("Optional")}
                className="h-8 w-full min-w-0 border-b border-coral bg-transparent font-mono text-[15px] text-ink outline-none placeholder:text-secondary/60"
                autoFocus
              />
              <button
                type="button"
                onClick={saveTarget}
                aria-label={t("Save target price")}
                title={t("Save target price")}
                className="focus-ring flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-down hover:bg-down/10"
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
                className="focus-ring flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-secondary hover:bg-ink/5"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </div>
            {targetError ? (
              <p className="mt-1.5 font-mono text-[8px] leading-relaxed text-coral">
                {t(targetError)}
              </p>
            ) : (
              <p className="mt-1.5 font-mono text-[8px] text-secondary">
                {t("Enter to save · Esc to cancel")}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-1.5">
            <p
              className={`font-mono text-[15px] leading-none ${
                route.targetPrice === null ? "text-secondary" : "text-ink"
              }`}
            >
              {route.targetPrice !== null
                ? formatMoney(route.targetPrice, route.currency)
                : t("NO TARGET")}
            </p>
            {route.targetPrice !== null ? (
              <p
                className={`mt-1.5 font-mono text-[8px] uppercase tracking-[0.08em] ${
                  route.currentPrice === null
                    ? "text-secondary"
                    : route.currentPrice < route.targetPrice
                      ? "text-coral"
                      : "text-secondary"
                }`}
              >
                {route.currentPrice === null
                  ? t("Awaiting first scan")
                  : route.currentPrice < route.targetPrice
                    ? t("BELOW TARGET")
                    : route.currentPrice > route.targetPrice
                      ? t("ABOVE TARGET")
                      : t("AT TARGET")}
              </p>
            ) : null}
          </div>
        )}
      </div>

      <div className="min-w-0 lg:col-span-1">
        <p className="label">{t("HISTORIC LOW")}</p>
        <p className="mt-1.5 font-mono text-[13px] leading-none text-ink">
          {route.analytics
            ? formatMoney(route.analytics.lowestPrice, route.currency)
            : "—"}
        </p>
      </div>

      <div className="min-w-0 lg:col-span-1">
        <p className="label">{t("LAST OBSERVED")}</p>
        <p className="mt-1.5 font-mono text-[11px] leading-tight text-ink">
          {route.latest?.observedAt
            ? formatTerminalDate(route.latest.observedAt)
            : "—"}
        </p>
        <p className="mt-1 font-mono text-[9px] leading-none text-secondary">
          {route.latest?.observedAt
            ? formatTerminalTime(route.latest.observedAt)
            : ""}
        </p>
      </div>

      <div className="col-span-2 flex flex-wrap items-center justify-end gap-1.5 lg:col-span-2">
        {confirmDelete ? (
          <>
            <span className="mr-1 font-mono text-[8px] uppercase tracking-[0.1em] text-coral">
              {t("DELETE?")}
            </span>
            <button
              type="button"
              onClick={() => {
                onDelete(route.id);
                setConfirmDelete(false);
              }}
              aria-label={t("Confirm delete route")}
              title={t("Confirm delete route")}
              className="focus-ring flex h-8 w-8 items-center justify-center rounded-full bg-coral text-white transition-colors hover:bg-up"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              aria-label={t("Cancel delete route")}
              title={t("Cancel delete")}
              className={iconButton}
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </>
        ) : (
          <>
            {detailsButton}
            <button
              type="button"
              onClick={startTargetEdit}
              aria-label={t("Edit target price for {origin} to {destination}", {
                origin: route.origin,
                destination: route.destination,
              })}
              title={t("Edit target price")}
              className={iconButton}
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => onToggle(route.id)}
              aria-label={
                route.enabled ? t("Pause monitoring") : t("Resume monitoring")
              }
              title={
                route.enabled ? t("Pause monitoring") : t("Resume monitoring")
              }
              className={iconButton}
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
              className={`${iconButton} hover:border-coral hover:bg-coral hover:text-white`}
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
