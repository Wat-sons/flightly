import { RefreshCw } from "lucide-react";
import { translateDataError, useI18n } from "../i18n";
import { BrandMark } from "./BrandMark";

export function BootScreen() {
  const { t } = useI18n();
  return (
    <div className="boot-screen flex min-h-screen items-center justify-center bg-canvas px-5 py-10 text-ink">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <div>
              <p className="font-display text-[16px] font-bold tracking-[0.16em]">
                FLIGHTLY
              </p>
              <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.22em] text-secondary">
                AERIAL / PERSONAL FLIGHT TRACKER
              </p>
            </div>
          </div>
          <span className="h-2 w-2 rounded-full bg-highlight" aria-hidden="true" />
        </div>
        <p className="mt-12 font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
          {t("DRAWING YOUR ATLAS")}
        </p>
        <h1 className="mt-3 font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[42px]">
          {t("Connecting to fare data.")}
        </h1>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink/70">
          {t(
            "The map will appear as soon as the latest route and observation files are loaded.",
          )}
        </p>
        <div className="mt-9">
          <svg viewBox="0 0 360 72" className="h-auto w-full" fill="none" aria-hidden="true">
            <path
              d="M 8 54 C 84 8, 270 8, 352 54"
              stroke="#EC674F"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength="1"
              className="boot-draw"
            />
            <circle className="boot-node boot-node-origin" cx="8" cy="54" r="4" fill="#183344" />
            <circle className="boot-node boot-node-dest" cx="352" cy="54" r="4" fill="#3D8985" />
            <circle className="boot-node boot-node-mid" cx="180" cy="22" r="2.5" fill="#D8B35E" />
          </svg>
        </div>
        <div className="mt-7 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[8px] uppercase tracking-[0.12em] text-secondary">
          <span>routes.json</span>
          <span>latest.json</span>
          <span>analytics.json</span>
          <span>history/*.jsonl</span>
        </div>
      </div>
    </div>
  );
}

interface ErrorScreenProps {
  message: string;
  onRetry: () => void;
}

export function ErrorScreen({ message, onRetry }: ErrorScreenProps) {
  const { language, t, toggleLanguage } = useI18n();
  return (
    <div className="error-screen flex min-h-screen items-center justify-center bg-canvas px-5 py-10 text-ink">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between gap-4">
          <a href="#/overview" className="focus-ring inline-flex items-center gap-3">
            <BrandMark className="h-9 w-9" />
            <span className="font-display text-[16px] font-bold tracking-[0.16em]">
              FLIGHTLY
            </span>
          </a>
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t(
              language === "zh" ? "Switch to English" : "Switch to Chinese",
            )}
            className="focus-ring flex h-8 min-w-[32px] items-center justify-center rounded-full border border-ink/15 px-2 font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:border-coral hover:text-coral"
          >
            {language === "zh" ? "EN" : "中"}
          </button>
        </div>

        <p className="mt-16 font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
          {t("ATLAS OFFLINE")}
        </p>
        <h1 className="mt-3 max-w-xl font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[52px]">
          {t("The atlas could not be drawn.")}
        </h1>
          <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-ink/70">
          {t(
            "FLIGHTLY reads static JSON and JSONL files from this site. One of the required files was missing, unavailable, or malformed.",
          )}
        </p>
        <div className="mt-7 border border-ink/10 bg-ink px-4 py-3 font-mono text-[10px] leading-relaxed text-white/80">
          {translateDataError(message, t)}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onRetry}
            className="focus-ring inline-flex items-center gap-2 rounded-full bg-coral px-4 py-2.5 font-display text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
            {t("RETRY CONNECTION")}
          </button>
          <a
            href="#/routes"
            className="focus-ring font-mono text-[9px] uppercase tracking-[0.14em] text-secondary underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink"
          >
          {t("Open Route Studio")}
          </a>
        </div>
        <div className="mt-12 border-t border-ink/10 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary">
          <span>FLIGHTLY / AERIAL</span>
          <span className="mx-3 text-ink/20">/</span>
          <span>routes.json</span>
          <span className="mx-3 text-ink/20">/</span>
          <span>latest.json</span>
          <span className="mx-3 text-ink/20">/</span>
          <span>analytics.json</span>
        </div>
      </div>
    </div>
  );
}
