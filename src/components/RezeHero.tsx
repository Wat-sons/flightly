import { ArrowDown, ArrowRight, ArrowUpRight, Plane } from "lucide-react";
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

interface RezeHeroProps {
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
}

/**
 * FLIGHTLY — REZE NIGHT FLIGHT (V2) homepage key visual.
 *
 * A summer film programme on warm paper: pastel clouds (BG-009) behind a
 * bright, uncropped portrait of Reze by the sea (REZE-003), a restrained
 * serif masthead, and the real data as a single twilight departure strip —
 * not a giant white ticket, and not a dark ghosted cut-out.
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
  const statusTone =
    freshness === "current"
      ? "bg-[#8fe0bd]"
      : freshness === "failed"
        ? "bg-[#f09a86]"
        : freshness === "awaiting"
          ? "bg-[#f0c36b]"
          : "bg-white/40";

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
    <section className="hero-sky relative overflow-hidden border-b border-ink/10">
      {/* Sky plate: selected BG-009 pastel clouds, warm paper wash, FX-002 grain. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={rezeArt("clouds")}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[68%_32%] opacity-95"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#f8f4ec_0%,rgba(248,244,236,0.95)_28%,rgba(248,244,236,0.62)_52%,rgba(248,244,236,0.08)_82%,rgba(248,244,236,0.02)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#f8f4ec]/85 via-[#f8f4ec]/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#f4efe5] via-[#f4efe5]/75 to-transparent" />
        <div
          className="absolute inset-0 opacity-45 mix-blend-multiply"
          style={{ backgroundImage: `url(${rezeArt("grain")})`, backgroundSize: "620px auto" }}
        />
      </div>

      <div className="relative mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 pb-4 pt-7 sm:pt-9 lg:grid-cols-12 lg:items-end lg:gap-6 lg:pb-4 lg:pt-8">
          {/* Copy column */}
          <div className="min-w-0 lg:col-span-7 lg:pb-8">
            <div className="hero-rise hero-rise-1 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="reze-kicker">{t("REZE NIGHT FLIGHT")}</span>
              <span className="h-3 w-px bg-ink/15" aria-hidden="true" />
              <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-secondary">
                REEL 01 · {t("A SUMMER FILM IN FARES")}
              </span>
            </div>

            <h1 className="hero-rise hero-rise-1 mt-3">
              <span className="hero-wordmark block text-[74px] font-semibold leading-[0.82] text-ink sm:text-[98px] lg:text-[100px] xl:text-[114px]">
                FLIGHTLY
              </span>
              <span className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-2 sm:mt-3">
                <span className="hero-wordmark block text-[46px] font-semibold italic leading-[0.88] text-coral sm:text-[56px] lg:text-[52px] xl:text-[60px]">
                  × REZE
                </span>
                <span className="font-mono text-[8px] uppercase leading-[1.8] tracking-[0.22em] text-secondary">
                  NIGHT FLIGHT JOURNAL
                  <br />
                  THE SUMMER EDIT — 2027
                </span>
              </span>
            </h1>

            <div className="hero-rise hero-rise-2 mt-5 max-w-[540px]">
              <p className="font-hero text-[27px] font-semibold leading-[1.35] text-ink sm:text-[33px]">
                {t("The clouds are still warm. The next flight is already waiting for her.")}
              </p>
              <p className="mt-2.5 max-w-[490px] text-[13px] leading-[1.85] text-ink-soft/80">
                {t(
                  "Sea air, passing clouds and a fare worth waiting for. Reze keeps watch over your routes while real scheduled scans record every observed price in this night-flight journal — no forecasts, no booking.",
                )}
              </p>
            </div>

            <div className="hero-rise hero-rise-3 mt-5 flex flex-wrap items-center gap-3">
              <a
                href={navHref("routes")}
                className="focus-ring group inline-flex items-center gap-2.5 rounded-full bg-coral px-6 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-crimson transition-all hover:-translate-y-0.5 hover:bg-[#b8424f]"
              >
                <Plane className="h-4 w-4 -rotate-12 transition-transform group-hover:translate-x-0.5" strokeWidth={1.9} />
                {t("EXPLORE ROUTES")}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.9} />
              </a>
              <a
                href={navHref("analytics")}
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/20 bg-[#fffdf8]/70 px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink backdrop-blur-sm transition-colors hover:border-coral hover:text-coral"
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

            <div className="hero-rise hero-rise-4 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary/85">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
                REZE / {t("SKY NAVIGATOR")}
              </span>
              <span className="text-ink/15">/</span>
              <span>{t("A personal, non-commercial fan film journal — unofficial")}</span>
            </div>
          </div>

          {/* Film still column: REZE-003, bright & complete (5:7 = original aspect). */}
          <div className="lg:col-span-5">
            <div className="hero-rise hero-rise-3 relative mx-auto w-full max-w-[410px] lg:mr-0 lg:ml-auto">
              <span
                className="reze-vertical pointer-events-none absolute -left-7 top-8 hidden font-mono text-[9px] uppercase text-ink/40 xl:block"
                aria-hidden="true"
              >
                夏の終わり、夜航。
              </span>
              <div className="film-frame relative rotate-[0.5deg]">
                <div className="relative overflow-hidden rounded-[3px] bg-[#eadfd0]">
                  <img
                    src={rezeArt("hero")}
                    alt={t("Reze by the sea with a red flower — official post-release visual")}
                    className="block aspect-[5/7] w-full object-cover object-center"
                    width={1000}
                    height={1415}
                    loading="eager"
                    decoding="async"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#16172a]/65 via-[#16172a]/15 to-transparent" />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#1d1f33]/45 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f09a86]" />
                    REZE / レゼ
                  </span>
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                    <div>
                      <p className="font-hero text-[34px] font-semibold italic leading-[0.9]">
                        after the rain.
                      </p>
                      <p className="mt-1.5 font-mono text-[7px] uppercase tracking-[0.18em] text-white/75">
                        {t("Official post-release visual · REZE-003")}
                      </p>
                    </div>
                    <span className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-[7px] uppercase tracking-[0.12em] text-white/80">
                      © MAPPA
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 px-1 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary/80">
                <span>{t("REZE / レゼ — on the record.")}</span>
                <span className="text-ink/40">REEL 01 / 04</span>
              </div>
            </div>
          </div>
        </div>

        {/* Twilight departure strip: real route data, one compact horizontal band. */}
        <div className="hero-rise hero-rise-5 relative z-10 pb-7">
          {featured ? (
            <article className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[#15172B] text-[#F6F1E7] shadow-lift">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-soft-light"
                style={{ backgroundImage: `url(${rezeArt("grain")})`, backgroundSize: "520px auto" }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-coral/25 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 px-4 py-2.5 font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-[#F6F1E7]/60 sm:px-6">
                <span className="inline-flex items-center gap-2 text-[#F6F1E7]/85">
                  <span className={`h-1.5 w-1.5 rounded-full ${statusTone}`} aria-hidden="true" />
                  {t("NOW BOARDING")} · {t("OBSERVED FARES")}
                </span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>{t("SELECTED ROUTE")}</span>
                  <span className="text-white/20">/</span>
                  <span>REEL 01 · {t("LIVE FROM THE LEDGER")}</span>
                </span>
              </div>

              <div className="relative grid gap-4 px-4 py-3.5 sm:px-6 sm:py-4 lg:grid-cols-[1.2fr_0.78fr_0.95fr_auto] lg:items-center lg:gap-6">
                <div className="min-w-0">
                  <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-[#F6F1E7]/45">
                    {t("FROM")} / {t("TO")}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-hero text-[42px] font-semibold leading-[0.85] tracking-[0.01em] text-[#F6F1E7] sm:text-[48px]">
                      {featured.origin}
                    </span>
                    <span className="font-hero text-[28px] italic leading-none text-[#F09A86]" aria-hidden="true">
                      to
                    </span>
                    <span className="font-hero text-[42px] font-semibold leading-[0.85] tracking-[0.01em] text-[#F6F1E7] sm:text-[48px]">
                      {featured.destination}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-[12px] text-[#F6F1E7]/65">
                    {cityName(featured.origin)} → {cityName(featured.destination)}
                    <span className="mx-2 text-white/20">/</span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em]">
                      {t("ONE WAY")} · {featured.label || featured.id}
                    </span>
                  </p>
                </div>

                <div className="border-t border-dashed border-white/15 pt-3 lg:border-l lg:border-t-0 lg:border-l-white/12 lg:pl-6 lg:pt-0">
                  <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-[#F6F1E7]/45">
                    {t("DEPARTS")}
                  </p>
                  <p className="mt-1.5 font-hero text-[32px] font-semibold leading-none tracking-[0.01em] text-[#F6F1E7]">
                    {formatTerminalDate(featured.departureDate)}
                  </p>
                  <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-[#F6F1E7]/45">
                    {featured.latest?.observedAt
                      ? `${t("LAST OBSERVED")} ${formatTerminalTime(featured.latest.observedAt)}`
                      : t("NO SUCCESSFUL OBSERVATION")}
                  </p>
                </div>

                <div className="border-t border-dashed border-white/15 pt-3 lg:border-l lg:border-t-0 lg:border-l-white/12 lg:pl-6 lg:pt-0">
                  <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-[#F6F1E7]/45">
                    {t("LATEST OBSERVATION")}
                  </p>
                  <AnimatedPrice
                    key={featured.id}
                    value={featured.currentPrice}
                    currency={featured.currency}
                    className="mt-1 block font-hero text-[46px] font-semibold leading-none tracking-[0.01em] text-[#F6C07C] sm:text-[50px]"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[8px] uppercase tracking-[0.08em] text-[#F6F1E7]/50">
                    <span>
                      {observedAt ? formatTerminalDateTime(observedAt) : t("NO SUCCESSFUL OBSERVATION")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${statusTone}`} />
                      {statusLabel}
                    </span>
                  </div>
                </div>

                <div className="flex border-t border-dashed border-white/15 pt-3 lg:border-t-0 lg:pt-0">
                  <a
                    href={routeHref(featured.id)}
                    className="focus-ring group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F6F1E7] px-5 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#15172B] transition-colors hover:bg-[#F09A86] sm:w-auto"
                  >
                    {t("VIEW ROUTE")}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
                  </a>
                </div>
              </div>

              <div className="relative flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-white/10 px-4 py-2.5 sm:px-6">
                <p className="min-w-0 flex-1 text-[11.5px] leading-relaxed text-[#F6F1E7]/75 sm:text-[12px]">
                  <span className="mr-2 inline-flex items-center gap-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-[#F09A86]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F09A86]" aria-hidden="true" />
                    {t("REZE'S READ")}
                  </span>
                  {read}
                </p>
                <span className="shrink-0 font-mono text-[7px] uppercase tracking-[0.14em] text-[#F6F1E7]/35 sm:text-[8px]">
                  {t("OBSERVED FARES · NOT BOOKABLE")}
                </span>
              </div>
            </article>
          ) : (
            <article className="relative overflow-hidden rounded-[22px] bg-[#15172B] p-5 text-[#F6F1E7] shadow-lift sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
              <div>
                <p className="font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-[#F09A86]">
                  {t("REZE NIGHT FLIGHT")} · {t("NO OBSERVED FARES YET")}
                </p>
                <p className="mt-1.5 font-hero text-[32px] font-semibold leading-none">
                  {t("Your first boarding pass is waiting.")}
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-[#F6F1E7]/65">
                  {t("Add a route or import routes.json to begin the journal.")}
                </p>
              </div>
              <a
                href={navHref("routes")}
                className="focus-ring mt-4 inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F6F1E7] px-5 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#15172B] transition-colors hover:bg-[#F09A86] sm:mt-0"
              >
                {t("EXPLORE ROUTES")}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </a>
            </article>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 px-1 font-mono text-[8px] uppercase tracking-[0.12em] text-secondary/85">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                <span className="text-coral">{String(views.length).padStart(2, "0")}</span>{" "}
                {t("LIVE ROUTES")}
                <span className="mx-1.5 text-ink/20">/</span>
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
                <span className="text-gold-deep">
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
