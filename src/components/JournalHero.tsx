import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useI18n } from "../i18n";
import { assetUrl } from "../lib/assets";
import {
  airportByCode,
  airportCity,
} from "../lib/airports";
import {
  formatMoney,
  formatPercent,
  formatTerminalDate,
  formatTerminalDateTime,
  formatTerminalTime,
} from "../lib/format";
import { quoteFreshness } from "../lib/routeStatus";
import { navHref, routeHref } from "../lib/router";
import { useAirportCatalog } from "../lib/useAirportCatalog";
import type { RouteView, SystemSummary } from "../types";
import { AnimatedPrice } from "./AnimatedPrice";
import { CityStamp } from "./CityStamp";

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
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={assetUrl("anime/illustrations/sky/sun-halo.svg")}
          alt=""
          className="hero-clouds-slow absolute -right-36 -top-28 w-[600px] max-w-none opacity-75"
        />
        <img
          src={assetUrl("anime/illustrations/sky/clouds-soft.svg")}
          alt=""
          className="hero-clouds absolute -bottom-28 left-[-6%] w-[112%] max-w-none opacity-80"
        />
        <img
          src={assetUrl("anime/illustrations/sky/clouds-soft.svg")}
          alt=""
          className="hero-clouds-slow absolute -bottom-40 right-[-16%] w-[90%] max-w-none opacity-45"
        />
        <svg
          viewBox="0 0 1440 760"
          className="absolute inset-0 h-full w-full"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M 70 610 C 360 470 610 520 860 360 C 1060 234 1210 180 1390 120"
            stroke="#263B55"
            strokeOpacity="0.14"
            strokeWidth="1.4"
            strokeDasharray="5 9"
            strokeLinecap="round"
          />
          <g transform="translate(1344 118) rotate(-18)">
            <path
              d="M 0 0 L 18 -7 L 7 13 L 3 3 Z"
              fill="#FFFDF8"
              stroke="#263B55"
              strokeOpacity="0.5"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
          <g fill="#F3D38A" fillOpacity="0.85">
            <path d="M 786 88 L 789 98 L 799 101 L 789 104 L 786 114 L 783 104 L 773 101 L 783 98 Z" />
            <circle cx="980" cy="138" r="3" />
            <circle cx="654" cy="176" r="2.2" />
          </g>
        </svg>
      </div>

      <div className="relative mx-auto grid max-w-[1480px] gap-9 px-4 pb-12 pt-8 sm:gap-12 sm:px-6 sm:pb-20 sm:pt-12 lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-8 lg:pb-24 lg:pt-14">
        <div className="lg:col-span-6">
          <div className="hero-rise flex items-center gap-3">
            <span className="h-px w-8 bg-coral" aria-hidden="true" />
            <p className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-ink/60">
              AERIAL JOURNAL
              <span className="mx-1.5 text-coral">/</span>
              {t("VOL. 01 · SKY NOTES")}
            </p>
          </div>

          <h1 className="hero-rise hero-rise-1 mt-5 max-w-[700px] font-journal text-[38px] font-medium leading-[1.12] tracking-[0.01em] text-ink sm:text-[58px] lg:text-[62px] xl:text-[68px]">
            <span className="block">{t("Every departure,")}</span>
            <span className="block text-coral">{t("a better fare.")}</span>
          </h1>

          <p
            className={`hero-rise hero-rise-2 mt-5 font-journal text-[22px] leading-snug text-ink/80 sm:text-[26px] ${
              language === "en" ? "italic" : ""
            }`}
          >
            {t("Track your routes. Find your moment.")}
          </p>

          <p className="hero-rise hero-rise-3 mt-4 max-w-[480px] text-[13px] leading-[1.85] text-ink/70">
            {t(
              "FLIGHTLY keeps a quiet, observed record of the fares you are watching. Real scheduled scans only — no forecasts, no invented prices, no booking.",
            )}
          </p>

          <div className="hero-rise hero-rise-4 mt-7 flex flex-wrap items-center gap-3">
            <a
              href={navHref("routes")}
              className="focus-ring group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-display text-[11px] font-semibold uppercase tracking-[0.15em] text-white shadow-ticket transition-colors hover:bg-coral"
            >
              <img
                src={assetUrl("anime/icons/plane.svg")}
                alt=""
                aria-hidden="true"
                className="h-4 w-4 brightness-0 invert"
              />
              {t("EXPLORE ROUTES")}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.7}
              />
            </a>
            <a
              href={navHref("analytics")}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/20 bg-paper/60 px-5 py-3 font-display text-[11px] font-semibold uppercase tracking-[0.15em] text-ink backdrop-blur-sm transition-colors hover:border-coral hover:text-coral"
            >
              {t("READ PRICE NOTES")}
            </a>
          </div>

          <button
            type="button"
            onClick={() =>
              document
                .getElementById("atlas")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="focus-ring hero-rise hero-rise-4 mt-5 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/55 transition-colors hover:text-coral"
          >
            <ArrowDown className="h-3 w-3" strokeWidth={1.7} />
            {t("VIEW LIVE ATLAS")}
          </button>

          <dl className="hero-rise hero-rise-5 mt-8 grid max-w-[520px] grid-cols-3 border-y border-ink/10 py-4">
            <div className="pr-3">
              <dt className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/50">
                {t("LIVE ROUTES")}
              </dt>
              <dd className="mt-1.5 font-mono text-[17px] leading-none text-ink">
                {String(views.length).padStart(2, "0")}
              </dd>
              <dd className="mt-1.5 font-mono text-[7px] uppercase tracking-[0.1em] text-ink/45">
                {t("{count} ACTIVE", { count: summary.activeCount })}
              </dd>
            </div>
            <div className="border-l border-ink/10 px-3">
              <dt className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/50">
                {t("LATEST OBSERVATION")}
              </dt>
              <dd className="mt-1.5 font-mono text-[13px] leading-none text-ink">
                {summary.lastSuccessfulAt
                  ? formatTerminalDate(summary.lastSuccessfulAt)
                  : t("NO SYNC")}
                {summary.lastSuccessfulAt ? (
                  <span className="ml-1.5 text-[8px] text-ink/45">
                    {formatTerminalTime(summary.lastSuccessfulAt)}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="border-l border-ink/10 pl-3">
              <dt className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/50">
                {t("LOWEST OBSERVED")}
              </dt>
              <dd className="mt-1.5 font-mono text-[15px] leading-none text-coral">
                {lowest
                  ? formatMoney(lowest.currentPrice, lowest.currency)
                  : "—"}
                <span className="mt-1 block font-mono text-[7px] uppercase tracking-[0.08em] text-ink/40">
                  {lowestLabel}
                </span>
              </dd>
            </div>
          </dl>

          <div className="hero-rise hero-rise-5 mt-5 hidden max-w-[520px] items-start gap-3 sm:flex">
            <span
              className="mt-1 h-8 w-0.5 shrink-0 rounded-full bg-coral/70"
              aria-hidden="true"
            />
            <div>
              <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-coral">
                {t("AERO'S NOTE")}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink/75">
                {read}
              </p>
              <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.09em] text-ink/40">
                {t("The journal only records what was actually observed.")}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative mx-auto w-full max-w-[590px]">
            <div className="relative rounded-[40px] border border-ink/15 bg-paper/75 p-2.5 shadow-lift backdrop-blur-sm">
              <div className="relative overflow-hidden rounded-[32px] bg-ocean">
                <img
                  src={assetUrl("anime/aero/welcome.svg")}
                  alt={t("AERO, the FLIGHTLY sky navigator")}
                  className="aero-float block h-auto w-full"
                  width={760}
                  height={860}
                  loading="eager"
                  decoding="async"
                />
                <div
                  className="pointer-events-none absolute inset-0 rounded-[32px] ring-1 ring-inset ring-white/35"
                  aria-hidden="true"
                />
              </div>
              <span className="postmark absolute right-5 top-6 bg-paper px-2.5 py-1.5 sm:right-7 sm:top-7">
                AERO · VOL. 01
              </span>
              <div className="pointer-events-none absolute left-5 top-5 hidden items-center gap-2 sm:flex">
                <img
                  src={assetUrl("anime/icons/wing.svg")}
                  alt=""
                  aria-hidden="true"
                  className="h-7 w-7"
                />
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/60">
                  {t("SKY NAVIGATOR")}
                </span>
              </div>
            </div>

            <div
              className="sticker-in relative z-10 mx-auto -mt-12 w-[min(100%-1.25rem,340px)] sm:-mt-16 sm:ml-2"
              style={{ "--ticket-rot": "-2.2deg" } as CSSProperties}
            >
              {featured ? (
                <a
                  href={routeHref(featured.id)}
                  className="ticket focus-ring block rounded-[22px] p-4 transition-transform hover:-translate-y-0.5 sm:p-4"
                  aria-label={t("Open route {origin} to {destination}", {
                    origin: featured.origin,
                    destination: featured.destination,
                  })}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-coral">
                        {t("BOARDING PASS")}
                      </p>
                      <p className="mt-1.5 font-journal text-[24px] leading-none text-ink">
                        {featured.origin}
                        <span className="mx-1.5 text-coral">→</span>
                        {featured.destination}
                      </p>
                      <p className="mt-1.5 truncate text-[10px] text-ink/60">
                        {cityName(featured.origin)} → {cityName(featured.destination)}
                      </p>
                    </div>
                    <CityStamp code={featured.destination} size={42} />
                  </div>
                  <div className="ticket-perforation my-3" aria-hidden="true" />
                  <div className="flex items-center gap-2">
                    <CityStamp code={featured.origin} size={32} />
                    <span className="flex min-w-0 flex-1 items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                      <span className="h-px flex-1 border-t border-dashed border-ink/25" />
                    <img
                      src={assetUrl("anime/icons/plane.svg")}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4"
                    />
                  </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                    <div>
                      <p className="label">{t("DEPARTS")}</p>
                      <p className="mt-1 font-mono text-[10px] text-ink">
                        {formatTerminalDate(featured.departureDate)}
                      </p>
                    </div>
                    <div>
                      <p className="label">{t("FARE")}</p>
                      <AnimatedPrice
                        value={featured.currentPrice}
                        currency={featured.currency}
                        className="mt-0.5 block font-mono text-[19px] font-medium leading-tight text-ink"
                      />
                    </div>
                    <div>
                      <p className="label">{t("OBSERVED")}</p>
                      <p className="mt-1 font-mono text-[9px] leading-relaxed text-ink/70">
                        {observedAt
                          ? formatTerminalDateTime(observedAt)
                          : t("NO SUCCESSFUL OBSERVATION")}
                      </p>
                    </div>
                    <div>
                      <p className="label">{t("STATUS")}</p>
                      <p className="mt-1 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink/75">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusDot}`}
                          aria-hidden="true"
                        />
                        {statusLabel}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-ink/15 pt-2.5">
                    <span className="font-mono text-[7px] uppercase tracking-[0.09em] text-ink/45">
                      {t("OBSERVED FARES · NOT BOOKABLE")}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink">
                      {t("VIEW ROUTE")}
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.7} />
                    </span>
                  </div>
                </a>
              ) : (
                <div className="ticket rounded-[22px] p-4">
                  <p className="font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-coral">
                    {t("THE FIRST BOARDING PASS")}
                  </p>
                  <p className="mt-2 font-journal text-[23px] leading-tight text-ink">
                    {t("Your first boarding pass is waiting.")}
                  </p>
                  <p className="mt-2 text-[11px] leading-relaxed text-ink/65">
                    {t("Add a route or import routes.json to begin the journal.")}
                  </p>
                  <a
                    href={navHref("routes")}
                    className="focus-ring mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-coral"
                  >
                    {t("EXPLORE ROUTES")}
                    <ArrowRight className="h-3 w-3" strokeWidth={1.7} />
                  </a>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-2">
              <p className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/55">
                <img
                  src={assetUrl("anime/icons/wing.svg")}
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4"
                />
                AERO / {t("SKY NAVIGATOR")}
              </p>
              <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">
                ORIGINAL CHARACTER · FLIGHTLY
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
