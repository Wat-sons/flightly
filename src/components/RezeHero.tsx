import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Plane } from "lucide-react";
import { useI18n } from "../i18n";
import { airportByCode, airportCity } from "../lib/airports";
import {
  formatMoney,
  formatPercent,
  formatTerminalDate,
  formatTerminalDateTime,
  formatTerminalTime,
} from "../lib/format";
import { rezeArt } from "../lib/rezeArt";
import { navHref, routeHref } from "../lib/router";
import { quoteFreshness } from "../lib/routeStatus";
import { useAirportCatalog } from "../lib/useAirportCatalog";
import type { RouteView, SystemSummary } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";
import { CityStamp } from "./CityStamp";

interface RezeHeroProps {
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
}

/**
 * FLIGHTLY × REZE — homepage key visual.
 * Left: cinema-poster masthead (Bebas FLIGHTLY, × REZE, tagline, CTAs).
 * Right: Reze at the night airport, bleeding into the page.
 * Below: a paper boarding pass carrying REAL route data + Reze's reading.
 */
export function RezeHero({ views, selectedRoute, summary }: RezeHeroProps) {
  const { language, t } = useI18n();
  const { catalog } = useAirportCatalog(true);
  const featured =
    selectedRoute ??
    views.find((route) => route.currentPrice !== null) ??
    views[0] ??
    null;

  const cityName = (code: string | undefined) => {
    if (!code) return "";
    const airport = airportByCode(catalog, code);
    return airport ? airportCity(airport, language) : code;
  };

  const priced = views.filter(
    (route): route is RouteView & { currentPrice: number } => route.currentPrice !== null,
  );
  const lowest = priced.length
    ? priced.reduce((best, route) => (route.currentPrice < best.currentPrice ? route : best))
    : null;

  const freshness = featured ? quoteFreshness(featured, summary.lastRun) : "awaiting";
  const statusLabel =
    freshness === "awaiting"
      ? t("AWAITING FIRST SCAN")
      : freshness === "paused"
        ? t("PAUSED")
        : freshness === "failed"
          ? t("LATEST SCAN FAILED")
          : t("MONITORING");
  const statusDot =
    freshness === "current"
      ? "bg-teal"
      : freshness === "failed"
        ? "bg-coral"
        : freshness === "awaiting"
          ? "bg-highlight"
          : "bg-secondary/60";

  const observedAt = featured?.latest?.observedAt ?? null;
  const change = featured?.analytics?.changeAmount ?? null;
  const changePercent = featured?.analytics?.changePercent ?? null;
  const historyCount = featured?.history.length ?? 0;

  let read = t("No routes are on the desk yet.");
  if (featured) {
    const routeName = `${featured.origin} → ${featured.destination}`;
    if (featured.currentPrice !== null) {
      const price = formatMoney(featured.currentPrice, featured.currency);
      if (change !== null) {
        read = t(
          "{route} last printed {price}, {change} vs the previous observation.",
          { route: routeName, price, change: formatPercent(changePercent) },
        );
      } else if (historyCount === 1) {
        read = t("{route} has one observation on file; latest {price}.", {
          route: routeName,
          price,
        });
      } else {
        read = t(
          "{route} has {count} observations on file; latest {price}.",
          { route: routeName, price, count: Math.max(historyCount, 1) },
        );
      }
    } else {
      read = t("{route} is waiting for its first successful scan.", {
        route: routeName,
      });
    }
  }

  const lowestLabel = lowest ? `${lowest.origin} → ${lowest.destination}` : t("NO SAMPLE");
  const activeCount = summary.activeCount;

  return (
    <section className="hero-sky relative overflow-hidden border-b border-white/10">
      {/* Night-grain, outline gigantic REZE, and the key visual. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="reze-dots absolute inset-0 opacity-[0.18]" />
        <div className="absolute -left-24 top-0 h-[520px] w-[520px] rounded-full bg-violet/15 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-[320px] w-[420px] rounded-full bg-coral/10 blur-[110px]" />
        <p className="hero-wordmark reze-stroke-text absolute -right-6 bottom-[26%] hidden select-none text-[300px] leading-none opacity-45 xl:block">
          REZE
        </p>
        <svg
          viewBox="0 0 1440 760"
          className="absolute inset-0 hidden h-full w-full lg:block"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M 70 660 C 230 560 330 360 540 286 C 700 230 870 200 1020 158"
            stroke="#E23A4E"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeDasharray="2 10"
            strokeLinecap="round"
          />
          <path
            d="M 0 615 L 460 615"
            stroke="#8B5CF6"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          {/* film registration brackets */}
          <g stroke="#F4F1EA" strokeOpacity="0.22" strokeWidth="1.2">
            <path d="M 26 74 V 42 H 58" />
            <path d="M 1382 74 V 42 H 1350" />
            <path d="M 26 726 V 758 H 58" />
            <path d="M 1382 726 V 758 H 1350" />
          </g>
        </svg>
      </div>

      {/* Desktop key visual: bleeds from the right and melts into the night. */}
      <div
        className="hero-art reze-art-in pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[60%] lg:block xl:w-[58%]"
        aria-hidden="true"
      >
        <img
          src={rezeArt("hero")}
          alt=""
          className="h-full w-full object-cover object-[62%_24%]"
          width={1024}
          height={576}
          loading="eager"
          decoding="async"
        />
        <div className="hero-art-wash absolute inset-0" />
        <div className="reze-scan absolute inset-0 opacity-25" />
        <div className="reze-scan-move absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-white/[0.06] to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 grid gap-7 pb-7 pt-8 sm:gap-8 sm:pt-11 lg:min-h-[610px] lg:grid-cols-12 lg:items-center lg:gap-5 lg:pb-10 lg:pt-10 xl:min-h-[650px]">
          <div className="lg:col-span-8 xl:col-span-7">
            <div className="hero-rise hero-rise-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
              <span className="reze-kicker">{t("REZE EDITION · REEL 01")}</span>
              <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-secondary/70">
                / {t("VOL. 01 · SKY NOTES")}
              </span>
            </div>

            <h1 className="hero-rise hero-rise-1 mt-4">
              <span className="hero-wordmark block text-[84px] text-ink sm:text-[124px] lg:text-[124px] xl:text-[138px]">
                FLIGHTLY
              </span>
              <span className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-1 sm:mt-2">
                <span className="hero-wordmark block text-[50px] leading-[0.85] text-coral sm:text-[70px] lg:text-[66px] xl:text-[80px]">
                  × REZE
                </span>
                <span className="mb-1 hidden h-10 w-px bg-white/15 sm:block lg:mb-2 lg:h-12" aria-hidden="true" />
                <span className="mb-1.5 hidden max-w-[260px] font-mono text-[8px] leading-[1.7] uppercase tracking-[0.2em] text-secondary sm:block">
                  BOMB GIRL / SKY NAVIGATOR
                  <br />
                  FLIGHTLY ARCHIVE — REZE EDITION
                </span>
              </span>
            </h1>

            <div className="hero-rise hero-rise-2 mt-5 flex flex-wrap items-start gap-x-4 gap-y-2">
              <span className="reze-tape mt-1.5 hidden h-7 w-1.5 shrink-0 sm:block" aria-hidden="true" />
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-ink/70 sm:text-[11px]">
                  A GIRL, A FLIGHT, A DESTINATION.
                </p>
                <p className="mt-1.5 font-hero text-[27px] leading-[1.15] text-ink sm:text-[34px]">
                  {t("A GIRL, A FLIGHT, A DESTINATION.")}
                </p>
              </div>
            </div>

            <p className="hero-rise hero-rise-3 mt-4 max-w-[480px] text-[13px] leading-[1.85] text-secondary">
              {t(
                "Fares kept like film frames. Reze watches your routes while real scheduled scans record every observed price in this night-flight atlas. No forecasts, no invented prices, no booking.",
              )}
            </p>

            <div className="hero-rise hero-rise-4 mt-6 flex flex-wrap items-center gap-3">
              <a
                href={navHref("routes")}
                className="focus-ring group inline-flex items-center gap-2.5 rounded-sm bg-coral px-6 py-3.5 font-hero text-[18px] leading-none tracking-[0.06em] text-white shadow-crimson transition-all hover:-translate-y-0.5 hover:bg-[#f04a5e]"
              >
                <Plane className="h-4 w-4 -rotate-12 transition-transform group-hover:translate-x-0.5" strokeWidth={1.9} />
                {t("EXPLORE ROUTES")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.9} />
              </a>
              <a
                href={navHref("analytics")}
                className="focus-ring inline-flex items-center gap-2 rounded-sm border border-white/25 bg-white/[0.04] px-5 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink backdrop-blur-sm transition-colors hover:border-violet-soft hover:text-violet-soft"
              >
                {t("READ PRICE NOTES")}
              </a>
              <button
                type="button"
                onClick={() =>
                  document.getElementById("atlas")?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="focus-ring inline-flex items-center gap-1.5 px-1 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-secondary transition-colors hover:text-coral"
              >
                <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.7} />
                {t("VIEW LIVE ATLAS")}
              </button>
            </div>

            <div className="hero-rise hero-rise-5 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary/80">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
                REZE / {t("SKY NAVIGATOR")}
              </span>
              <span className="text-white/15">/</span>
              <span>{t("Original AI-assisted fan illustration — not official artwork")}</span>
            </div>
          </div>

          {/* Right breathing space for the desktop cinema visual. */}
          <div className="hidden lg:col-span-4 lg:block xl:col-span-5" aria-hidden="true">
            <span className="absolute right-5 top-6 hidden items-center gap-2 font-mono text-[8px] uppercase tracking-[0.2em] text-ink/70 xl:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-coral" />
              REEL 01 · 24 FPS
            </span>
            <span className="reze-vertical absolute right-7 top-[30%] hidden font-mono text-[10px] uppercase tracking-[0.42em] text-ink/45 xl:block">
              REZE / レゼ — BOMB GIRL
            </span>
          </div>

          {/* Mobile / tablet key visual. */}
          <div className="hero-rise hero-rise-3 relative -mt-1 lg:hidden">
            <div className="reze-cut relative overflow-hidden rounded-sm border border-white/15 bg-[#0b0d15] shadow-lift">
              <img
                src={rezeArt("hero")}
                alt={t("Reze at the night airport, an original fan illustration")}
                className="block aspect-[16/11] w-full object-cover object-[62%_24%]"
                width={1024}
                height={576}
                loading="eager"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-coral/50 bg-[#07080d]/75 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-ink backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                REZE / {t("SKY NAVIGATOR")}
              </div>
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                <span className="font-hero text-[26px] leading-none text-ink">REZE</span>
                <span className="text-right font-mono text-[7px] uppercase tracking-[0.16em] text-ink/60">
                  A GIRL, A FLIGHT,
                  <br />
                  A DESTINATION.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Real-data boarding pass — the only data surface in the hero. */}
        <div className="hero-rise hero-rise-5 relative z-20 pb-7">
          {featured ? (
            <article className="reze-ticket relative overflow-hidden bg-[#F4F1EA] text-[#0B0C12] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)]">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-black/15 px-4 py-2.5 font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-black/60 sm:px-6">
                <span className="inline-flex items-center gap-2">
                  <Plane className="h-3.5 w-3.5 -rotate-12 text-crimson" strokeWidth={1.8} />
                  {t("BOARDING PASS")} · {t("REZE EDITION")}
                </span>
                <span className="flex items-center gap-3">
                  <span>{t("SELECTED ROUTE")}</span>
                  <span className="text-black/25">/</span>
                  <span>NO. 001</span>
                </span>
              </div>

              <div className="grid gap-4 px-4 py-4 sm:px-6 sm:py-5 lg:grid-cols-[1.25fr_0.8fr_0.9fr_auto] lg:items-center lg:gap-6">
                <div className="min-w-0">
                  <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-black/45">
                    {t("FROM")} / {t("TO")}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-hero text-[44px] leading-[0.85] tracking-[0.01em] text-[#0B0C12] sm:text-[54px]">
                      {featured.origin}
                    </span>
                    <span className="font-mono text-[16px] text-crimson">→</span>
                    <span className="font-hero text-[44px] leading-[0.85] tracking-[0.01em] text-[#0B0C12] sm:text-[54px]">
                      {featured.destination}
                    </span>
                    <CityStamp code={featured.destination} size={34} className="ml-1 hidden sm:inline-flex" />
                  </div>
                  <p className="mt-2 truncate text-[12px] font-medium text-black/65">
                    {cityName(featured.origin)} → {cityName(featured.destination)}
                    <span className="mx-2 text-black/20">/</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em]">
                      {t("ONE WAY")}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3 border-t border-dashed border-black/20 pt-3 lg:block lg:border-t-0 lg:border-l lg:border-l-black/15 lg:pl-6 lg:pt-0">
                  <CalendarDays className="h-4 w-4 shrink-0 text-black/45 lg:hidden" strokeWidth={1.7} />
                  <div>
                    <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-black/45">
                      {t("DEPARTS")}
                    </p>
                    <p className="mt-1.5 font-hero text-[30px] leading-none tracking-[0.01em] text-[#0B0C12]">
                      {formatTerminalDate(featured.departureDate)}
                    </p>
                    <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-black/45">
                      {featured.label || featured.id}
                    </p>
                  </div>
                </div>

                <div className="border-t border-dashed border-black/20 pt-3 lg:border-t-0 lg:border-l lg:border-l-black/15 lg:pl-6 lg:pt-0">
                  <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-black/45">
                    {t("LATEST OBSERVATION")}
                  </p>
                  <AnimatedPrice
                    key={featured.id}
                    value={featured.currentPrice}
                    currency={featured.currency}
                    className="mt-1 block font-hero text-[42px] leading-none tracking-[0.01em] text-crimson sm:text-[46px]"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[8px] uppercase tracking-[0.08em] text-black/50">
                    <span>
                      {observedAt ? formatTerminalDateTime(observedAt) : t("NO SUCCESSFUL OBSERVATION")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot === "bg-teal" ? "bg-[#12856a]" : statusDot === "bg-coral" ? "bg-crimson" : "bg-[#b1831e]"}`} />
                      {statusLabel}
                    </span>
                  </div>
                </div>

                <div className="flex border-t border-dashed border-black/20 pt-3 lg:border-t-0 lg:pt-0">
                  <a
                    href={routeHref(featured.id)}
                    className="focus-ring group inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B0C12] px-5 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-[#F4F1EA] transition-colors hover:bg-crimson sm:w-auto"
                  >
                    {t("VIEW ROUTE")}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 bg-[#0B0C12] px-4 py-3 text-[#F4F1EA] sm:px-6">
                <p className="min-w-0 flex-1 text-[11px] leading-relaxed text-white/75 sm:text-[12px]">
                  <span className="mr-2 inline-flex items-center gap-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-coral">
                    <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
                    {t("REZE'S READ")}
                  </span>
                  {read}
                </p>
                <span className="shrink-0 font-mono text-[7px] uppercase tracking-[0.14em] text-white/40 sm:text-[8px]">
                  {t("OBSERVED FARES · NOT BOOKABLE")}
                </span>
              </div>
            </article>
          ) : (
            <article className="reze-cut relative overflow-hidden bg-[#F4F1EA] p-5 text-[#0B0C12] shadow-lift sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
              <div>
                <p className="font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-crimson">
                  {t("REZE EDITION")} · {t("NO OBSERVED FARES YET")}
                </p>
                <p className="mt-1.5 font-hero text-[30px] leading-none text-[#0B0C12]">
                  {t("Your first boarding pass is waiting.")}
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-black/60">
                  {t("Add a route or import routes.json to begin the journal.")}
                </p>
              </div>
              <a
                href={navHref("routes")}
                className="focus-ring mt-4 inline-flex shrink-0 items-center gap-2 rounded-sm bg-[#0B0C12] px-5 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-[#F4F1EA] transition-colors hover:bg-crimson sm:mt-0"
              >
                {t("EXPLORE ROUTES")}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </a>
            </article>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 px-1 font-mono text-[8px] uppercase tracking-[0.12em] text-secondary/75">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                <span className="text-coral">{String(views.length).padStart(2, "0")}</span>{" "}
                {t("LIVE ROUTES")}
                <span className="mx-1.5 text-white/15">/</span>
                {t("{count} ACTIVE", { count: activeCount })}
              </span>
              <span className="hidden sm:inline">
                {t("LATEST OBSERVATION")} ·{" "}
                {summary.lastSuccessfulAt
                  ? `${formatTerminalDate(summary.lastSuccessfulAt)} ${formatTerminalTime(summary.lastSuccessfulAt)}`
                  : t("NO SYNC")}
              </span>
              <span className="hidden md:inline">
                {t("LOWEST OBSERVED")} ·{" "}
                <span className="text-highlight">
                  {lowest ? formatMoney(lowest.currentPrice, lowest.currency) : "—"}
                </span>{" "}
                {lowestLabel}
              </span>
            </div>
            <span>{t(summary.feedLabel)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
