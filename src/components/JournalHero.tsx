import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
} from "lucide-react";
import { useI18n } from "../i18n";
import { assetUrl } from "../lib/assets";
import { airportByCode, airportCity } from "../lib/airports";
import {
  formatMoney,
  formatPercent,
  formatTerminalDate,
  formatTerminalDateTime,
  formatTerminalTime,
} from "../lib/format";
import { navHref, routeHref } from "../lib/router";
import { quoteFreshness } from "../lib/routeStatus";
import { useAirportCatalog } from "../lib/useAirportCatalog";
import type { RouteView, SystemSummary } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";

interface JournalHeroProps {
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
}

export function JournalHero({
  views,
  selectedRoute,
  summary,
}: JournalHeroProps) {
  const { language, t } = useI18n();
  const { catalog } = useAirportCatalog(true);
  const featured =
    selectedRoute ??
    views.find((route) => route.currentPrice !== null) ??
    views[0] ??
    null;

  const cityName = (code: string | undefined) => {
    if (!code) {
      return "";
    }
    const airport = airportByCode(catalog, code);
    return airport ? airportCity(airport, language) : code;
  };

  const priced = views.filter(
    (route): route is RouteView & { currentPrice: number } =>
      route.currentPrice !== null,
  );
  const lowest = priced.length
    ? priced.reduce((best, route) =>
        route.currentPrice < best.currentPrice ? route : best,
      )
    : null;

  const freshness = featured
    ? quoteFreshness(featured, summary.lastRun)
    : "awaiting";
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
          "AERO's read: {route} last printed {price}, {change} vs the previous observation.",
          { route: routeName, price, change: formatPercent(changePercent) },
        );
      } else if (historyCount === 1) {
        read = t(
          "AERO's read: {route} has one observation on file; latest {price}.",
          { route: routeName, price },
        );
      } else {
        read = t(
          "AERO's read: {route} has {count} observations on file; latest {price}.",
          { route: routeName, price, count: Math.max(historyCount, 1) },
        );
      }
    } else {
      read = t("AERO's read: {route} is waiting for its first successful scan.", {
        route: routeName,
      });
    }
  }

  const lowestLabel = lowest
    ? `${lowest.origin} → ${lowest.destination}`
    : t("NO SAMPLE");

  return (
    <section className="hero-sky relative overflow-hidden border-b border-ink/10">
      {/* Sky, sun, clouds, airport skyline and a single flight trail. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={assetUrl("anime/illustrations/sky/sun-halo.svg")}
          alt=""
          className="hero-clouds-slow absolute -right-28 -top-36 w-[430px] max-w-none opacity-55 sm:-right-48 sm:-top-56 sm:w-[760px] sm:opacity-75"
        />
        <img
          src={assetUrl("anime/illustrations/sky/clouds-soft.svg")}
          alt=""
          className="hero-clouds absolute -left-[14%] top-[6%] w-[74%] max-w-none opacity-80"
        />
        <img
          src={assetUrl("anime/illustrations/sky/clouds-soft.svg")}
          alt=""
          className="hero-clouds-slow absolute bottom-[-16%] left-[24%] hidden w-[52%] max-w-none opacity-45 sm:block"
        />
        <img
          src={assetUrl("anime/illustrations/sky/airport-skyline.svg")}
          alt=""
          className="absolute bottom-0 left-0 hidden w-[66%] max-w-none opacity-60 sm:block"
        />
        <svg
          viewBox="0 0 1440 760"
          className="absolute inset-0 hidden h-full w-full lg:block"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M 80 610 C 210 540 310 340 520 250 C 650 196 790 168 930 148"
            stroke="#FFFFFF"
            strokeOpacity="0.75"
            strokeWidth="1.6"
            strokeDasharray="3 10"
            strokeLinecap="round"
          />
          <g transform="translate(905 118) rotate(-18)">
            <path
              d="M 0 12 L 34 0 L 45 3 L 17 13 L 10 26 L 5 24 L 7 15 L 1 14 Z"
              fill="#FFFFFF"
              fillOpacity="0.92"
            />
          </g>
          <path
            d="M 884 154 C 858 188 842 220 834 258"
            stroke="#FFFFFF"
            strokeOpacity="0.42"
            strokeWidth="1.3"
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Desktop key visual: bleeds in from the right and dissolves into sky. */}
      <div
        className="hero-art pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[58%] lg:block xl:w-[57%]"
        aria-hidden="true"
      >
        <img
          src={assetUrl("anime/aero/welcome.webp")}
          alt=""
          className="h-full w-full object-cover object-[58%_center]"
          width={1344}
          height={768}
          loading="eager"
          decoding="async"
        />
        <div className="hero-art-wash absolute inset-0" />
        <span className="pointer-events-none absolute right-6 top-5 hidden items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3.5 py-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-ink shadow-ticket backdrop-blur-md xl:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-coral" />
          AERO · {t("SKY NAVIGATOR")}
        </span>
      </div>

      <div className="relative mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 grid gap-8 pb-7 pt-6 sm:gap-9 sm:pt-9 lg:min-h-[640px] lg:grid-cols-12 lg:items-center lg:gap-6 lg:pb-7 lg:pt-8 xl:min-h-[680px]">
          <div className="lg:col-span-7 xl:col-span-6">
            <div className="hero-rise hero-rise-1 relative inline-flex items-end">
              <p className="hero-wordmark text-[64px] text-ink sm:text-[86px] lg:text-[88px] xl:text-[106px]">
                FLIGHTLY
              </p>
              <svg
                viewBox="0 0 150 74"
                className="mb-1.5 ml-1 h-9 w-[68px] shrink-0 sm:mb-2.5 sm:ml-2 sm:h-12 sm:w-[92px] lg:h-12 lg:w-[88px] xl:h-14 xl:w-[104px]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 64 C40 50 66 36 104 20"
                  stroke="#E9783F"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeDasharray="0.5 9"
                />
                <g transform="translate(96 5) rotate(-17)">
                  <path
                    d="M0 13 L38 0 L50 3 L19 14 L11 28 L6 26 L8 16 L2 15 Z"
                    fill="#E9783F"
                  />
                  <path d="M38 0 L19 14" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
                </g>
              </svg>
            </div>

            <div className="hero-rise hero-rise-1 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="h-[3px] w-10 rounded-full bg-coral sm:w-12" aria-hidden="true" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.44em] text-ink/85 sm:text-[13px]">
                AERIAL JOURNAL
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">
                · {t("VOL. 01 · SKY NOTES")}
              </span>
            </div>

            <h1 className="hero-rise hero-rise-2 mt-5 max-w-[610px] font-hero text-[36px] font-bold leading-[1.16] tracking-[-0.015em] text-ink sm:text-[48px] lg:text-[52px] xl:text-[58px]">
              <span className="block">{t("Every departure,")}</span>
              <span className="block">{t("a better fare.")}</span>
            </h1>

            <p
              className={`hero-rise hero-rise-3 mt-4 font-display text-[16px] font-medium leading-snug text-ink/75 sm:text-[19px] ${
                language === "en" ? "tracking-[0.01em]" : ""
              }`}
            >
              {t("Track your routes. Find your moment.")}
            </p>

            <p className="hero-rise hero-rise-3 mt-3.5 max-w-[470px] text-[13px] leading-[1.85] text-ink/65">
              {t(
                "FLIGHTLY keeps a quiet, observed record of the fares you are watching. Real scheduled scans only — no forecasts, no invented prices, no booking.",
              )}
            </p>

            <div className="hero-rise hero-rise-4 mt-6 flex flex-wrap items-center gap-3">
              <a
                href={navHref("routes")}
                className="focus-ring group inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3.5 font-hero text-[13px] font-bold tracking-[0.03em] text-white shadow-[0_18px_36px_-20px_rgba(217,101,47,0.9)] transition-all hover:-translate-y-0.5 hover:bg-ink"
              >
                <Plane
                  className="h-4 w-4 -rotate-12 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.8}
                />
                {t("EXPLORE ROUTES")}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.9}
                />
              </a>
              <a
                href={navHref("analytics")}
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/75 px-5 py-3.5 font-display text-[12px] font-semibold tracking-[0.02em] text-ink shadow-ticket backdrop-blur-sm transition-colors hover:border-coral hover:text-coral"
              >
                {t("READ PRICE NOTES")}
              </a>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("atlas")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="focus-ring inline-flex items-center gap-1.5 px-1 py-2 font-display text-[11px] font-medium text-ink/55 transition-colors hover:text-coral"
              >
                <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.7} />
                {t("VIEW LIVE ATLAS")}
              </button>
            </div>

            <dl className="hero-rise hero-rise-5 mt-7 grid max-w-[540px] grid-cols-3 gap-2 rounded-[22px] border border-white/85 bg-white/65 p-3.5 shadow-[0_22px_54px_-40px_rgba(23,40,63,0.5)] backdrop-blur-md sm:gap-3 sm:p-4">
              <div className="min-w-0">
                <dt className="font-mono text-[7px] font-medium uppercase tracking-[0.14em] text-secondary sm:text-[8px]">
                  {t("LIVE ROUTES")}
                </dt>
                <dd className="mt-1.5 font-hero text-[25px] font-extrabold leading-none text-ink sm:text-[29px]">
                  {String(views.length).padStart(2, "0")}
                </dd>
                <dd className="mt-1.5 truncate font-mono text-[7px] uppercase tracking-[0.08em] text-ink/45">
                  {t("{count} ACTIVE", { count: summary.activeCount })}
                </dd>
              </div>
              <div className="min-w-0 border-l border-ink/10 pl-2.5 sm:pl-3.5">
                <dt className="font-mono text-[7px] font-medium uppercase tracking-[0.14em] text-secondary sm:text-[8px]">
                  {t("LATEST OBSERVATION")}
                </dt>
                <dd className="mt-2 font-mono text-[11px] font-medium leading-none text-ink sm:text-[13px]">
                  {summary.lastSuccessfulAt
                    ? formatTerminalDate(summary.lastSuccessfulAt)
                    : t("NO SYNC")}
                </dd>
                <dd className="mt-1.5 font-mono text-[9px] leading-none text-ink/50">
                  {summary.lastSuccessfulAt ? (
                    formatTerminalTime(summary.lastSuccessfulAt)
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div className="min-w-0 border-l border-ink/10 pl-2.5 sm:pl-3.5">
                <dt className="font-mono text-[7px] font-medium uppercase tracking-[0.14em] text-secondary sm:text-[8px]">
                  {t("LOWEST OBSERVED")}
                </dt>
                <dd className="mt-1.5 font-hero text-[19px] font-extrabold leading-none text-coral sm:text-[22px]">
                  {lowest ? formatMoney(lowest.currentPrice, lowest.currency) : "—"}
                </dd>
                <dd className="mt-1.5 truncate font-mono text-[7px] uppercase tracking-[0.06em] text-ink/45">
                  {lowestLabel}
                </dd>
              </div>
            </dl>
          </div>

          {/* Reserve the right side for the desktop key visual. */}
          <div className="hidden lg:col-span-5 lg:block xl:col-span-6" aria-hidden="true" />

          {/* Mobile / tablet key visual. */}
          <div className="relative -mt-1 lg:hidden">
            <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white/40 shadow-[0_28px_70px_-42px_rgba(23,40,63,0.55)]">
              <img
                src={assetUrl("anime/aero/welcome.webp")}
                alt={t("AERO, the FLIGHTLY sky navigator")}
                className="block aspect-[16/11] w-full object-cover object-[58%_center]"
                width={1344}
                height={768}
                loading="eager"
                decoding="async"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#10213a]/40 via-transparent to-transparent"
                aria-hidden="true"
              />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-white/88 px-3 py-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-ink backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                AERO · {t("SKY NAVIGATOR")}
              </span>
            </div>
          </div>
        </div>

        {/* Real-data flight strip — the reference's search bar, without a fake search. */}
        <div className="hero-rise hero-rise-5 relative z-20 pb-1">
          {featured ? (
            <div className="rounded-[26px] border border-white/90 bg-white/95 p-3 shadow-[0_26px_64px_-38px_rgba(23,40,63,0.55)] backdrop-blur-xl sm:p-4">
              <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-5">
                <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-4 lg:flex lg:flex-wrap lg:items-center lg:gap-x-5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky/70 text-ink">
                      <PlaneTakeoff className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[7px] font-medium uppercase tracking-[0.15em] text-secondary sm:text-[8px]">
                        {t("FROM")}
                      </p>
                      <p className="mt-0.5 truncate font-hero text-[15px] font-bold leading-tight text-ink sm:text-[17px]">
                        {cityName(featured.origin)}
                        <span className="ml-1.5 font-mono text-[10px] font-medium tracking-[0.06em] text-ink/50">
                          {featured.origin}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-center gap-2.5 lg:border-l lg:border-ink/10 lg:pl-5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coral/10 text-coral">
                      <PlaneLanding className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[7px] font-medium uppercase tracking-[0.15em] text-secondary sm:text-[8px]">
                        {t("TO")}
                      </p>
                      <p className="mt-0.5 truncate font-hero text-[15px] font-bold leading-tight text-ink sm:text-[17px]">
                        {cityName(featured.destination)}
                        <span className="ml-1.5 font-mono text-[10px] font-medium tracking-[0.06em] text-ink/50">
                          {featured.destination}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-center gap-2.5 lg:border-l lg:border-ink/10 lg:pl-5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky/60 text-ink">
                      <CalendarDays className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[7px] font-medium uppercase tracking-[0.15em] text-secondary sm:text-[8px]">
                        {t("DEPARTS")}
                      </p>
                      <p className="mt-0.5 truncate font-hero text-[15px] font-bold leading-tight text-ink sm:text-[17px]">
                        {formatTerminalDate(featured.departureDate)}
                        <span className="ml-1.5 font-mono text-[9px] font-medium tracking-[0.06em] text-ink/50">
                          {t("ONE WAY")}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2 flex min-w-0 items-center justify-between gap-3 border-t border-ink/10 pt-3 sm:col-span-1 sm:border-t-0 sm:pt-0 lg:border-l lg:border-t-0 lg:border-ink/10 lg:pl-5">
                    <div className="min-w-0">
                      <p className="font-mono text-[7px] font-medium uppercase tracking-[0.15em] text-secondary sm:text-[8px]">
                        {t("LATEST OBSERVATION")}
                      </p>
                      <AnimatedPrice
                        value={featured.currentPrice}
                        currency={featured.currency}
                        className="mt-0.5 block font-hero text-[21px] font-extrabold leading-tight text-coral sm:text-[23px]"
                      />
                      <p className="mt-0.5 truncate font-mono text-[7px] uppercase tracking-[0.06em] text-ink/45">
                        {observedAt
                          ? formatTerminalDateTime(observedAt)
                          : t("NO SUCCESSFUL OBSERVATION")}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-1 font-mono text-[8px] font-medium uppercase tracking-[0.06em] text-teal">
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} aria-hidden="true" />
                      {statusLabel}
                    </span>
                  </div>
                </div>

                <a
                  href={routeHref(featured.id)}
                  className="focus-ring group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-ink px-5 py-3 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-coral"
                >
                  {t("VIEW ROUTE")}
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.8}
                  />
                </a>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-ink/8 pt-3">
                <p className="min-w-0 flex-1 text-[11px] leading-relaxed text-ink/70">
                  <span className="mr-2 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-coral">
                    {t("AERO'S READ")}
                  </span>
                  {read}
                </p>
                <span className="shrink-0 font-mono text-[7px] uppercase tracking-[0.1em] text-ink/40 sm:text-[8px]">
                  {t("OBSERVED FARES · NOT BOOKABLE")}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-[26px] border border-white/90 bg-white/95 p-5 shadow-[0_26px_64px_-38px_rgba(23,40,63,0.55)] backdrop-blur-xl sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
              <div>
                <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-coral">
                  {t("THE FIRST BOARDING PASS")}
                </p>
                <p className="mt-1.5 font-hero text-[22px] font-bold leading-tight text-ink sm:text-[26px]">
                  {t("Your first boarding pass is waiting.")}
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink/60">
                  {t("Add a route or import routes.json to begin the journal.")}
                </p>
              </div>
              <a
                href={navHref("routes")}
                className="focus-ring mt-4 inline-flex shrink-0 items-center gap-2 rounded-full bg-coral px-5 py-3 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-ink sm:mt-0"
              >
                {t("EXPLORE ROUTES")}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-1 pb-5 pt-3 font-mono text-[7px] uppercase tracking-[0.14em] text-ink/40 sm:text-[8px]">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
            AERO / {t("SKY NAVIGATOR")} · {t("ORIGINAL CHARACTER")}
          </span>
          <span>REAL OBSERVATIONS · NO FORECASTS · NO BOOKING</span>
        </div>
      </div>
    </section>
  );
}
