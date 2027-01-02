import { RefreshCw } from "lucide-react";
import { translateDataError, useI18n } from "../i18n";
import { rezeArt } from "../lib/rezeArt";
import { BrandMark } from "./BrandMark";

interface ErrorScreenProps {
  message: string;
  onRetry: () => void;
}

export function ErrorScreen({ message, onRetry }: ErrorScreenProps) {
  const { language, t, toggleLanguage } = useI18n();
  return (
    <div className="error-screen relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-5 py-10 text-ink">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="reze-dots absolute inset-0 opacity-[0.14]" />
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-coral/10 blur-[110px]" />
        <div className="absolute bottom-0 right-0 h-[480px] w-[480px] rounded-full bg-violet/15 blur-[130px]" />
      </div>
      <div className="relative w-full max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <a href="#/overview" className="focus-ring inline-flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <span className="flex items-baseline gap-2">
              <span className="font-hero text-[26px] leading-none tracking-[0.03em]">FLIGHTLY</span>
              <span className="font-hero text-[22px] leading-none tracking-[0.03em] text-coral">× REZE</span>
            </span>
          </a>
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t(language === "zh" ? "Switch to English" : "Switch to Chinese")}
            className="focus-ring flex h-8 min-w-[32px] items-center justify-center rounded-sm border border-white/20 bg-white/[0.03] px-2 font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:border-coral hover:text-coral"
          >
            {language === "zh" ? "EN" : "中"}
          </button>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="reze-kicker">{t("ATLAS OFFLINE")}</p>
            <h1 className="mt-4 max-w-xl font-hero text-[46px] font-normal leading-[1.03] tracking-[0.01em] text-ink sm:text-[62px]">
              {t("The atlas could not be drawn.")}
            </h1>
            <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-secondary">
              {t(
                "FLIGHTLY reads static JSON and JSONL files from this site. One of the required files was missing, unavailable, or malformed.",
              )}
            </p>
            <div className="mt-6 border border-white/12 bg-[#0b0d15] px-4 py-3 font-mono text-[10px] leading-relaxed text-white/75">
              {translateDataError(message, t)}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onRetry}
                className="focus-ring inline-flex items-center gap-2 rounded-sm bg-coral px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#f04a5e]"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
                {t("RETRY CONNECTION")}
              </button>
              <a
                href="#/routes"
                className="focus-ring font-mono text-[9px] uppercase tracking-[0.14em] text-secondary underline decoration-white/20 underline-offset-4 transition-colors hover:text-ink"
              >
                {t("Open Route Studio")}
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="reze-cut relative ml-auto max-w-[360px] overflow-hidden border border-white/15 bg-[#0b0d15] shadow-lift">
              <img
                src={rezeArt("loading")}
                alt={t("Reze waiting at the night airport, an original fan illustration")}
                className="block aspect-[4/5] w-full object-cover object-[58%_24%]"
                loading="lazy"
                decoding="async"
              />
              <div className="reze-scan pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 font-mono text-[8px] uppercase tracking-[0.18em] text-ink/85">
                REZE / ATLAS OFFLINE
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary">
          <span>FLIGHTLY × REZE — REZE EDITION</span>
          <span className="text-white/15">/</span>
          <span>routes.json</span>
          <span className="text-white/15">/</span>
          <span>latest.json</span>
          <span className="text-white/15">/</span>
          <span>analytics.json</span>
        </div>
      </div>
    </div>
  );
}
