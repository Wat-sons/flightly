import { formatTerminalDate, formatTerminalTime } from "../lib/format";
import { navHref } from "../lib/router";
import type { SystemSummary } from "../types";
import { useI18n } from "../i18n";

interface FooterProps {
  summary: SystemSummary;
}

export function Footer({ summary }: FooterProps) {
  const { t } = useI18n();
  return (
    <footer className="mt-16 border-t border-line bg-terminal text-chalk">
      <div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <a
              href={navHref("overview")}
              className="focus-ring-dark inline-block font-display text-lg font-semibold tracking-[0.08em]"
            >
              FLIGHTLY
            </a>
            <p className="mt-1 max-w-2xl font-mono text-[8px] uppercase leading-relaxed tracking-[0.15em] text-muted">
              {t(
                "OBSERVED FARES, NOT BOOKABLE QUOTES. FARE AVAILABILITY CAN CHANGE. DATA IS WRITTEN BY SCHEDULED COLLECTORS.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
            <span>{t(summary.feedLabel)}</span>
            <span>
              {summary.lastSuccessfulAt
                ? `${t("LAST SYNC")} ${formatTerminalDate(summary.lastSuccessfulAt)} ${formatTerminalTime(summary.lastSuccessfulAt)}`
                : t("NO SYNC RECORDED")}
            </span>
          </div>
        </div>
        <div className="mt-5 border-t border-line pt-3 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
          {t("TERMINAL 02 · PERSONAL USE · NO ACCOUNT · NO TOKEN IN BROWSER")}
        </div>
      </div>
    </footer>
  );
}

