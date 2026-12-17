import { SlidersHorizontal } from "lucide-react";
import { formatTerminalDate, formatTerminalTime } from "../lib/format";
import { isNavActive, navHref } from "../lib/router";
import { useI18n } from "../i18n";
import type { AppLocation, SystemSummary } from "../types";
import { SourceBadge } from "./SourceBadge";

const NAV_ITEMS = [
  { page: "overview", label: "OVERVIEW", index: "00" },
  { page: "routes", label: "ROUTES", index: "01" },
  { page: "analytics", label: "ANALYTICS", index: "02" },
] as const;

interface TopNavProps {
  location: AppLocation;
  summary: SystemSummary;
  onOpenSettings: () => void;
}

function NavLinks({ location }: { location: AppLocation }) {
  const { t } = useI18n();
  return (
    <>
      {NAV_ITEMS.map((item) => {
        const active = isNavActive(location, item.page);
        return (
          <a
            key={item.page}
            href={navHref(item.page)}
            aria-current={active ? "page" : undefined}
            className={`focus-ring-dark relative flex h-9 items-center gap-1.5 border-b-2 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
              active
                ? "border-amber text-chalk"
                : "border-transparent text-muted hover:text-chalk"
            }`}
          >
            <span className="text-[8px] opacity-50">{item.index}</span>
            {t(item.label)}
          </a>
        );
      })}
    </>
  );
}

export function TopNav({ location, summary, onOpenSettings }: TopNavProps) {
  const { language, t, toggleLanguage } = useI18n();
  const lastSync = summary.lastSuccessfulAt;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-terminal text-chalk">
      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <a
            href={navHref("overview")}
            className="focus-ring-dark flex shrink-0 items-center gap-3"
            aria-label={t("FLIGHTLY Terminal 02 overview")}
          >
            <span className="relative flex h-9 w-9 items-center justify-center border border-line font-mono text-[10px] text-chalk">
              <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 bg-amber" />
              <span className="translate-y-1">02</span>
            </span>
            <span className="leading-none">
              <span className="block font-display text-[19px] font-semibold tracking-[0.06em]">
                FLIGHTLY
              </span>
              <span className="mt-1 block font-mono text-[8px] tracking-[0.24em] text-muted">
                TERMINAL 02
              </span>
            </span>
          </a>
          <span className="ml-2 hidden items-center border-l border-line pl-4 font-mono text-[8px] uppercase tracking-[0.2em] text-muted lg:flex">
            {t("PERSONAL FLIGHT MONITOR")}
          </span>

          <nav
            aria-label={t("Primary")}
            className="hidden h-full items-center gap-0.5 md:flex"
          >
            <NavLinks location={location} />
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <SourceBadge
              kind={summary.feedKind}
              label={summary.feedLabel}
              detail={summary.feedDetail}
              compact
              className="hidden sm:inline-flex"
            />
            <div
              className="text-right leading-none"
              title={lastSync ? formatTerminalDate(lastSync) : undefined}
            >
              <span className="block font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                <span className="hidden sm:inline">{t("LAST SYNC")}</span>
                <span className="sm:hidden">{t("SYNC")}</span>
              </span>
              <span className="mt-1 block font-mono text-[10px] text-chalk">
                {lastSync ? (
                  <>
                    <span className="hidden lg:inline">
                      {formatTerminalDate(lastSync)}{" "}
                    </span>
                    {formatTerminalTime(lastSync)}
                  </>
                ) : (
                  t("NO SYNC")
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t(
                language === "zh" ? "Switch to English" : "Switch to Chinese",
              )}
              title={t(
                language === "zh" ? "Switch to English" : "Switch to Chinese",
              )}
              className="focus-ring-dark flex h-9 min-w-[32px] items-center justify-center border border-line px-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-chalk transition-colors hover:border-amber hover:text-amber"
            >
              {language === "zh" ? "EN" : "中"}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t("Open system settings")}
              title={t("System settings")}
              className="focus-ring-dark flex h-9 items-center gap-2 border border-line px-2.5 font-mono text-[9px] uppercase tracking-[0.12em] text-chalk transition-colors hover:border-amber hover:text-amber"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden lg:inline">{t("SETTINGS")}</span>
            </button>
          </div>
        </div>

        <nav
          aria-label={t("Primary mobile")}
          className="flex items-center justify-center border-t border-line md:hidden"
        >
          <NavLinks location={location} />
        </nav>
      </div>
    </header>
  );
}
