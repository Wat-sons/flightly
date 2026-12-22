import { formatTerminalDate, formatTerminalTime } from "../lib/format";
import { assetUrl } from "../lib/assets";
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
    <footer className="relative mt-20 overflow-hidden border-t border-ink/10 bg-gradient-to-b from-[#f8fcff] via-[#e6f4fe] to-[#f1f9ff]">
      <img
        src={assetUrl("anime/illustrations/airport/route-stamp.svg")}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-10 w-64 rotate-[-8deg] opacity-25 sm:right-6 sm:top-2"
      />
      <div className="relative mx-auto max-w-[1480px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div>
            <a
              href={navHref("overview")}
              className="focus-ring inline-flex items-center gap-2.5"
            >
              <BrandMark className="h-8 w-8" />
              <span>
                <span className="block font-hero text-[19px] font-extrabold tracking-[-0.01em] text-ink">
                  FLIGHTLY
                </span>
                <span className="mt-1 block font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-coral">
                  AERIAL JOURNAL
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
                AERIAL JOURNAL — {t("SKY NAVIGATOR")}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-ink/10 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary sm:flex-row">
          <span>FLIGHTLY / AERIAL JOURNAL · {new Date().getFullYear()}</span>
          <span>{t("TERMINAL-FREE. MAP-FIRST. OBSERVED-ONLY.")}</span>
        </div>
      </div>
    </footer>
  );
}
