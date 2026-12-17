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
    <footer className="mt-20 border-t border-ink/10 bg-paper/60">
      <div className="mx-auto max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div>
            <a
              href={navHref("overview")}
              className="focus-ring inline-flex items-center gap-2.5"
            >
              <BrandMark className="h-8 w-8" />
              <span>
                <span className="block font-display text-[16px] font-bold tracking-[0.16em] text-ink">
                  FLIGHTLY
                </span>
                <span className="mt-1 block font-mono text-[7px] uppercase tracking-[0.2em] text-secondary">
                  AERIAL / PERSONAL FLIGHT TRACKER
                </span>
              </span>
            </a>
            <p className="mt-4 max-w-md text-[12px] leading-relaxed text-ink/70">
              {t(
                "OBSERVED FARES, NOT BOOKABLE QUOTES. FARE AVAILABILITY CAN CHANGE. DATA IS WRITTEN BY SCHEDULED COLLECTORS.",
              )}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-x-10">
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
                AERIAL — DIGITAL TRAVEL ATLAS
              </p>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-ink/10 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary sm:flex-row">
          <span>FLIGHTLY / AERIAL · {new Date().getFullYear()}</span>
          <span>{t("TERMINAL-FREE. MAP-FIRST. OBSERVED-ONLY.")}</span>
        </div>
      </div>
    </footer>
  );
}
