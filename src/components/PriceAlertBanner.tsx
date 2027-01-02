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
import { rezeArt, type RezeArtKey } from "../lib/rezeArt";
import { navHref, routeHref } from "../lib/router";
import type { RouteView } from "../types";

interface PriceAlertBannerProps {
  route: RouteView;
}

type AlertKind = "target" | "down" | "up" | "flat" | "waiting";

const ALERT_ART: Record<AlertKind, { key: RezeArtKey; aspect: string; credit: string }> = {
  target: { key: "smile", aspect: "aspect-[5/8]", credit: "REZE-103 · @kvwj9j" },
  down: { key: "smile", aspect: "aspect-[5/8]", credit: "REZE-103 · @kvwj9j" },
  up: { key: "poster", aspect: "aspect-[5/7]", credit: "REZE-302 · © MAPPA" },
  flat: { key: "route", aspect: "aspect-[5/7]", credit: "REZE-205 · @winterrlark" },
  waiting: { key: "hero", aspect: "aspect-[5/7]", credit: "REZE-003 · © MAPPA" },
};

/**
 * Price alert driven ONLY by stored observations:
 * target reached, real change since the previous observation, or no change.
 * Never presents a forecast as an alert.
 *
 * V2: a light film-note instead of a dark alert console; the still changes
 * with the real state (smile on a drop/target, daytime pose when steady,
 * poster when the fare rises, after-the-rain for a waiting route).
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
          bar: "from-[#e7b662] via-coral to-transparent",
          chip: "border-[#d9b77a] bg-[#f8edda] text-[#8b6425]",
          text: "text-[#946b2a]",
          Icon: Target,
        }
      : kind === "down"
        ? {
            bar: "from-down via-[#7fc8b1] to-transparent",
            chip: "border-[#a9d2c2] bg-[#e3f2ec] text-down",
            text: "text-down",
            Icon: ArrowDownRight,
          }
        : kind === "up"
          ? {
              bar: "from-up via-peach to-transparent",
              chip: "border-[#e7b4b5] bg-[#fae4e4] text-up",
              text: "text-up",
              Icon: ArrowUpRight,
            }
          : kind === "flat"
            ? {
                bar: "from-teal via-violet to-transparent",
                chip: "border-[#b7cee0] bg-teal-soft text-teal",
                text: "text-teal",
                Icon: Minus,
              }
            : {
                bar: "from-violet via-[#cbbfe8] to-transparent",
                chip: "border-[#d1c8e6] bg-[#f0ecf8] text-violet",
                text: "text-violet",
                Icon: BellRing,
              };

  const Icon = tone.Icon;
  const art = ALERT_ART[kind];

  return (
    <section
      className="price-alert-in relative mt-6 overflow-hidden rounded-[22px] border border-ink/10 bg-[#fffdf8] shadow-journal"
      aria-live="polite"
      data-alert-kind={kind}
    >
      <span className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${tone.bar}`} aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-20 -top-28 h-64 w-64 rounded-full bg-[#f6d8cc]/45 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-[#e4dcf3]/50 blur-3xl" />
      </div>
      <div className="relative grid gap-6 p-5 sm:p-6 lg:grid-cols-12 lg:items-center lg:p-7">
        <div className="min-w-0 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="reze-kicker">{t("PRICE ALERT")}</span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[8px] font-medium uppercase tracking-[0.14em] ${tone.chip}`}>
              <Icon className="h-3 w-3" strokeWidth={2} />
              {title}
            </span>
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-secondary/80">
              {route.origin} → {route.destination} / {formatTerminalDateTime(route.latest?.observedAt ?? null)}
            </span>
          </div>
          <h2 className="mt-3 max-w-2xl font-hero text-[30px] font-semibold leading-[1.12] tracking-[0.005em] text-ink sm:text-[38px]">
            {headline}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[9px] uppercase tracking-[0.08em] text-secondary">
            {current !== null ? (
              <span>
                {t("CURRENT OBSERVED")} ·{" "}
                <span className={`font-medium ${tone.text}`}>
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
                <Target className="h-3 w-3 text-gold-deep" strokeWidth={1.8} />
                {t("Target: {target} · current: {price}", {
                  target: formatMoney(target, route.currency),
                  price: current !== null ? formatMoney(current, route.currency) : "—",
                })}
              </span>
            ) : (
              <a
                href={navHref("routes")}
                className="focus-ring inline-flex items-center gap-1.5 text-ink/75 underline decoration-ink/25 underline-offset-4 hover:text-coral"
              >
                {t("No target set yet.")} · {t("Set a target")}
                <ArrowRight className="h-3 w-3" strokeWidth={1.7} />
              </a>
            )}
          </div>
          <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary/65">
            {t("Reze's tip is a reading of stored data, not a prediction.")}
          </p>
          <a
            href={routeHref(route.id)}
            className="focus-ring mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#fffdf8] transition-colors hover:bg-coral"
          >
            {t("OPEN FULL ROUTE")}
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
          </a>
        </div>

        <div className="lg:col-span-4">
          <div className="relative mx-auto w-full max-w-[248px] lg:ml-auto lg:mr-0">
            <div className="film-frame rotate-[0.7deg]">
              <div className="relative overflow-hidden rounded-[3px] bg-[#eadfd0]">
                <img
                  src={rezeArt(art.key)}
                  alt={t("Reze reacting to a price alert — selected fan or official still")}
                  className={`block w-full object-cover object-center ${art.aspect}`}
                  loading="lazy"
                  decoding="async"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#17182c]/70 to-transparent" aria-hidden="true" />
                <span className="absolute bottom-2.5 left-3 font-mono text-[7px] uppercase tracking-[0.14em] text-white/90">
                  REZE / PRICE WATCH
                </span>
                <span className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-[#fffdf8]/90 text-ink">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3 px-1 font-mono text-[7px] uppercase tracking-[0.12em] text-secondary/75">
              <span>{art.credit}</span>
              <span>{kind === "target" ? "TARGET" : kind === "down" ? "DOWN" : kind === "up" ? "UP" : kind === "flat" ? "FLAT" : "WAIT"}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
