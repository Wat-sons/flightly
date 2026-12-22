import { RefreshCw } from "lucide-react";
import { translateDataError, useI18n } from "../i18n";
import { assetUrl } from "../lib/assets";
import { BrandMark } from "./BrandMark";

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

        <img
          src={assetUrl("anime/aero/waiting.webp")}
          alt=""
          aria-hidden="true"
          className="mt-10 h-36 w-36 rounded-[30px] border border-ink/10 object-cover shadow-ticket"
          loading="lazy"
        />
        <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
          {t("ATLAS OFFLINE")}
        </p>
        <h1 className="mt-3 max-w-xl font-hero text-[42px] font-bold leading-[1.04] tracking-[-0.01em] text-ink sm:text-[56px]">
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
          <span>FLIGHTLY / AERIAL JOURNAL</span>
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
