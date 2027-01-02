import { formatTerminalDate, formatTerminalTime } from "../lib/format";
import { navHref } from "../lib/router";
import type { SystemSummary } from "../types";
import { useI18n } from "../i18n";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  summary: SystemSummary;
}

export function Footer({ summary }: FooterProps) {
  const { t } = useI18n();
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/10 bg-[#05060b]">
      <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden="true">
        <div className="reze-dots absolute inset-0 opacity-[0.14]" />
        <div className="absolute -left-28 top-0 h-px w-[70%] bg-gradient-to-r from-coral via-violet to-transparent" />
        <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full bg-violet/15 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-coral/10 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-[1480px] px-4 pb-8 pt-11 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-9 md:flex-row md:items-start">
          <div className="max-w-xl">
            <a
              href={navHref("overview")}
              className="focus-ring inline-flex items-center gap-3"
            >
              <BrandMark className="h-10 w-10" />
              <span>
                <span className="flex items-baseline gap-2">
                  <span className="font-hero text-[30px] leading-none tracking-[0.03em] text-ink">
                    FLIGHTLY
                  </span>
                  <span className="font-hero text-[24px] leading-none tracking-[0.03em] text-coral">
                    × REZE
                  </span>
                </span>
                <span className="mt-1.5 block font-mono text-[7px] uppercase tracking-[0.22em] text-secondary">
                  A GIRL, A FLIGHT, A DESTINATION.
                </span>
              </span>
            </a>
            <p className="mt-5 max-w-md text-[12px] leading-relaxed text-secondary">
              {t(
                "OBSERVED FARES, NOT BOOKABLE QUOTES. FARE AVAILABILITY CAN CHANGE. DATA IS WRITTEN BY SCHEDULED COLLECTORS.",
              )}
            </p>
            <p className="mt-3 max-w-md font-mono text-[8px] leading-relaxed tracking-[0.03em] text-secondary/65">
              {t(
                "Fan-made, non-commercial. Reze (Chainsaw Man) © Tatsuki Fujimoto / Shueisha. AI-assisted fan illustrations; no official artwork or logo is bundled.",
              )}
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-12">
            <div>
              <p className="eyebrow">{t("LAST UPDATED")}</p>
              <p className="mt-2 font-mono text-[11px] text-ink">
                {summary.lastSuccessfulAt
                  ? `${formatTerminalDate(summary.lastSuccessfulAt)} · ${formatTerminalTime(summary.lastSuccessfulAt)}`
                  : t("NO SYNC RECORDED")}
              </p>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary">
                {t(summary.feedLabel)}
              </p>
            </div>
            <div>
              <p className="eyebrow">{t("ATLAS CREDITS")}</p>
              <p className="mt-2 font-mono text-[9px] leading-relaxed tracking-[0.05em] text-secondary">
                {t("Map: Natural Earth · Airports: OurAirports")}
              </p>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-secondary">
                REZE EDITION — {t("SKY NAVIGATOR")}
              </p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none relative mt-8 select-none overflow-hidden" aria-hidden="true">
          <p className="hero-wordmark whitespace-nowrap text-[86px] leading-[0.8] text-white/[0.045] sm:text-[130px] lg:text-[168px]">
            A GIRL, A FLIGHT, A DESTINATION.
          </p>
        </div>

        <div className="mt-7 flex flex-col justify-between gap-2 border-t border-white/10 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary/80 sm:flex-row">
          <span>FLIGHTLY × REZE — REZE EDITION · {new Date().getFullYear()}</span>
          <span>{t("TERMINAL-FREE. MAP-FIRST. OBSERVED-ONLY.")}</span>
        </div>
      </div>
    </footer>
  );
}
