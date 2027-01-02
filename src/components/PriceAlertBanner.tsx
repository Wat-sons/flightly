import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  Minus,
  Target,
} from "lucide-react";
import { useI18n } from "../i18n";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
  formatTerminalDateTime,
} from "../lib/format";
import { rezeArt } from "../lib/rezeArt";
import { navHref, routeHref } from "../lib/router";
import type { RouteView } from "../types";

interface PriceAlertBannerProps {
  route: RouteView;
}

type AlertKind = "target" | "down" | "up" | "flat" | "waiting";

/**
 * Price alert driven ONLY by stored observations:
 * target reached, real change since the previous observation, or no change.
 * Never presents a forecast as an alert.
 */
export function PriceAlertBanner({ route }: PriceAlertBannerProps) {
  const { t } = useI18n();
  const current = route.currentPrice;
  const target = route.targetPrice;
  const change = route.analytics?.changeAmount ?? null;
  const changePct = route.analytics?.changePercent ?? null;
  const hitTarget =
    target !== null && current !== null && current <= target;

  const kind: AlertKind = hitTarget
    ? "target"
    : change === null
      ? "waiting"
      : change < 0
        ? "down"
        : change > 0
          ? "up"
          : "flat";

  const title =
    kind === "target"
      ? t("TARGET REACHED")
      : kind === "down"
        ? t("FARE DROPPED")
        : kind === "up"
          ? t("FARE ROSE")
          : kind === "flat"
            ? t("HOLDING STEADY")
            : t("AWAITING A FRESH OBSERVATION");

  const headline =
    kind === "target"
      ? t("The current observation is at or below your target.")
      : kind === "down"
        ? t("The fare is down {change} vs the previous observation.", {
            change: formatSignedMoney(change ?? 0, route.currency),
          })
        : kind === "up"
          ? t("The fare is up {change} vs the previous observation.", {
              change: formatSignedMoney(change ?? 0, route.currency),
            })
          : kind === "flat"
            ? t("No change since the previous observation.")
            : t("Only one stored observation so far — not enough for a direction.");

  const tone =
    kind === "target"
      ? {
          bar: "from-highlight via-coral to-transparent",
          chip: "border-highlight/60 bg-highlight/15 text-highlight",
          text: "text-highlight",
          Icon: Target,
        }
      : kind === "down"
        ? {
            bar: "from-down via-teal to-transparent",
            chip: "border-down/50 bg-down/10 text-down-soft",
            text: "text-down-soft",
            Icon: ArrowDownRight,
          }
        : kind === "up"
          ? {
              bar: "from-up via-coral to-transparent",
              chip: "border-up/50 bg-up/10 text-up-soft",
              text: "text-up-soft",
              Icon: ArrowUpRight,
            }
          : kind === "flat"
            ? {
                bar: "from-teal via-violet to-transparent",
                chip: "border-teal/50 bg-teal/10 text-teal",
                text: "text-teal",
                Icon: Minus,
              }
            : {
                bar: "from-violet via-secondary to-transparent",
                chip: "border-white/25 bg-white/[0.05] text-secondary",
                text: "text-secondary",
                Icon: BellRing,
              };

  const Icon = tone.Icon;
  const accent = tone.text;

  return (
    <section
      className="price-alert-in relative mt-6 overflow-hidden border border-white/12 bg-[#0d0f18] shadow-ticket"
      style={{ clipPath: "polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)" }}
      aria-live="polite"
      data-alert-kind={kind}
    >
      <span className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${tone.bar}`} aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="reze-dots absolute inset-0 opacity-[0.1]" />
        <div className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-coral/10 blur-3xl" />
      </div>
      <div className="relative grid gap-5 p-4 sm:p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="reze-kicker">{t("PRICE ALERT")}</span>
            <span className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[8px] font-medium uppercase tracking-[0.14em] ${tone.chip}`}>
              <Icon className="h-3 w-3" strokeWidth={2} />
              {title}
            </span>
            <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-secondary/70">
              {route.origin} → {route.destination} / {formatTerminalDateTime(route.latest?.observedAt ?? null)}
            </span>
          </div>
          <h2 className="mt-3 max-w-2xl font-hero text-[30px] leading-[1.05] tracking-[0.01em] text-ink sm:text-[38px]">
            {headline}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary">
            {current !== null ? (
              <span>
                {t("CURRENT OBSERVED")} ·{" "}
                <span className={`font-medium ${accent}`}>
                  {formatMoney(current, route.currency)}
                </span>
                {change !== null && kind !== "flat" ? (
                  <span className="ml-2 text-[8px] text-secondary/75">
                    {formatSignedMoney(change, route.currency)} / {formatPercent(changePct)}
                  </span>
                ) : null}
              </span>
            ) : null}
            {target !== null ? (
              <span className="inline-flex items-center gap-1.5">
                <Target className="h-3 w-3 text-highlight" strokeWidth={1.8} />
                {t("Target: {target} · current: {price}", {
                  target: formatMoney(target, route.currency),
                  price: current !== null ? formatMoney(current, route.currency) : "—",
                })}
              </span>
            ) : (
              <a
                href={navHref("routes")}
                className="focus-ring inline-flex items-center gap-1.5 text-ink/80 underline decoration-white/25 underline-offset-4 hover:text-coral"
              >
                {t("No target set yet.")} · {t("Set a target")}
                <ArrowRight className="h-3 w-3" strokeWidth={1.7} />
              </a>
            )}
          </div>
          <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary/60">
            {t("Reze's tip is a reading of stored data, not a prediction.")}
          </p>
          <a
            href={routeHref(route.id)}
            className="focus-ring mt-4 inline-flex items-center gap-2 rounded-sm bg-coral px-4 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#f04a5e]"
          >
            {t("OPEN FULL ROUTE")}
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
          </a>
        </div>

        <div className="lg:col-span-4">
          <div className="reze-cut relative ml-auto max-w-[320px] overflow-hidden border border-white/15 bg-[#080a11] shadow-lift">
            <img
              src={rezeArt("alert")}
              alt={t("Reze reacting to a fare alert, an original fan illustration")}
              className="block aspect-[16/10] w-full object-cover object-[52%_24%]"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-transparent" aria-hidden="true" />
            <span
              className="pointer-events-none absolute right-3 top-3 inline-flex h-11 w-11 rotate-6 items-center justify-center rounded-full border-2 border-[#0b0c12] bg-highlight font-hero text-[24px] leading-none text-[#0b0c12] shadow-[0_8px_24px_rgba(0,0,0,0.55)]"
              aria-hidden="true"
            >
              !!
            </span>
            <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/90">
                REZE / PRICE WATCH
              </span>
              <span className="font-mono text-[7px] uppercase tracking-[0.12em] text-secondary">
                {kind === "target" ? "TARGET" : kind === "down" ? "DOWN" : kind === "up" ? "UP" : kind === "flat" ? "FLAT" : "WAIT"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
