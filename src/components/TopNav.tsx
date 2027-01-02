import { SlidersHorizontal } from "lucide-react";
import { formatTerminalDate, formatTerminalTime } from "../lib/format";
import { isNavActive, navHref } from "../lib/router";
import { useI18n } from "../i18n";
import type { AppLocation, SystemSummary } from "../types";
import { BrandMark } from "./BrandMark";

const NAV_ITEMS = [
  { page: "overview", label: "OVERVIEW", index: "01" },
  { page: "routes", label: "ROUTES", index: "02" },
  { page: "analytics", label: "ANALYTICS", index: "03" },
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
            className={`focus-ring group relative flex h-11 items-center gap-1.5 px-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] transition-colors lg:h-16 ${
              active ? "text-ink" : "text-secondary hover:text-ink"
            }`}
          >
            <span
              className={`text-[8px] transition-colors ${
                active ? "text-coral" : "text-secondary/55 group-hover:text-coral"
              }`}
              aria-hidden="true"
            >
              {item.index}
            </span>
            <span className="nav-underline">{t(item.label)}</span>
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
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-[#f8f3ea]/90 text-ink backdrop-blur-xl">
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-coral via-violet to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between gap-3">
          <a
            href={navHref("overview")}
            className="focus-ring flex shrink-0 items-center gap-2.5 sm:gap-3"
            aria-label={t("FLIGHTLY REZE home")}
          >
            <BrandMark className="h-9 w-9 shrink-0" />
            <span className="min-w-0 leading-none">
              <span className="flex items-baseline gap-1.5">
                <span className="font-hero text-[29px] font-semibold leading-none tracking-[-0.01em] text-ink sm:text-[32px]">
                  FLIGHTLY
                </span>
                <span className="font-hero text-[23px] font-semibold italic leading-none tracking-[-0.01em] text-coral sm:text-[25px]">
                  × REZE
                </span>
              </span>
              <span className="mt-1.5 hidden font-mono text-[7px] font-medium uppercase tracking-[0.22em] text-secondary/85 md:block">
                REZE NIGHT FLIGHT · FILM JOURNAL
              </span>
            </span>
          </a>

          <nav
            aria-label={t("Primary")}
            className="absolute left-1/2 hidden h-full -translate-x-1/2 items-center gap-8 lg:flex"
          >
            <NavLinks location={location} />
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div
              className="hidden text-right leading-none sm:block"
              title={lastSync ? formatTerminalDate(lastSync) : undefined}
            >
              <span className="block font-mono text-[7px] uppercase tracking-[0.18em] text-secondary/80">
                {t("LAST UPDATED")}
              </span>
              <span className="mt-1 block font-mono text-[10px] text-ink">
                {lastSync ? (
                  formatTerminalTime(lastSync)
                ) : (
                  <span className="text-secondary">{t("NO SYNC")}</span>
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
              className="focus-ring flex h-8 min-w-[32px] items-center justify-center rounded-full border border-ink/15 bg-white/40 px-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:border-coral hover:text-coral"
            >
              {language === "zh" ? "EN" : "中"}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t("Open system settings")}
              title={t("System settings")}
              className="focus-ring flex h-8 items-center gap-1.5 rounded-full border border-ink/15 bg-white/40 px-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-coral hover:text-coral sm:px-3"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden md:inline">{t("SETTINGS")}</span>
            </button>
          </div>
        </div>

        <nav
          aria-label={t("Primary mobile")}
          className="flex items-center justify-center gap-6 border-t border-ink/10 lg:hidden"
        >
          <NavLinks location={location} />
        </nav>
      </div>
    </header>
  );
}
