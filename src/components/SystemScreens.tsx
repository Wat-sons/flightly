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
        <img
          src={rezeArt("clouds")}
          alt=""
          className="absolute right-0 top-0 h-[70%] w-[70%] object-cover object-[70%_28%] opacity-55"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,#f8f4ec_0%,rgba(248,244,236,0.92)_38%,rgba(248,244,236,0.5)_72%,rgba(248,244,236,0.25)_100%)]" />
        <div
          className="absolute inset-0 opacity-35 mix-blend-multiply"
          style={{ backgroundImage: `url(${rezeArt("grain")})`, backgroundSize: "620px auto" }}
        />
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#f0d9cf]/50 blur-[110px]" />
      </div>
      <div className="relative w-full max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <a href="#/overview" className="focus-ring inline-flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <span className="flex items-baseline gap-2">
              <span className="font-hero text-[29px] font-semibold leading-none tracking-[0.01em]">FLIGHTLY</span>
              <span className="font-hero text-[24px] font-semibold italic leading-none tracking-[0.01em] text-coral">× REZE</span>
            </span>
          </a>
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t(language === "zh" ? "Switch to English" : "Switch to Chinese")}
            className="focus-ring flex h-8 min-w-[32px] items-center justify-center rounded-full border border-ink/15 bg-white/55 px-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:border-coral hover:text-coral"
          >
            {language === "zh" ? "EN" : "中"}
          </button>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="reze-kicker">{t("ATLAS OFFLINE")}</p>
            <h1 className="mt-4 max-w-xl font-hero text-[48px] font-semibold leading-[1.02] tracking-[0.005em] text-ink sm:text-[64px]">
              {t("The atlas could not be drawn.")}
            </h1>
            <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-ink-soft/80">
              {t(
                "FLIGHTLY reads static JSON and JSONL files from this site. One of the required files was missing, unavailable, or malformed.",
              )}
            </p>
            <div className="mt-6 rounded-[14px] border border-coral/30 bg-coral/[0.07] px-4 py-3 font-mono text-[10px] leading-relaxed text-ink/80">
              {translateDataError(message, t)}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onRetry}
                className="focus-ring inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#b8424f]"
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
          </div>
          <div className="lg:col-span-5">
            <div className="relative ml-auto w-full max-w-[350px]">
              <div className="film-frame rotate-[0.6deg]">
                <div className="relative overflow-hidden rounded-[3px] bg-[#eadfd0]">
                  <img
                    src={rezeArt("route")}
                    alt={t("Reze in a daytime side pose, from a fan illustration by @winterrlark")}
                    className="block aspect-[5/7] w-full object-cover object-center"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-[#1d1f33]/45 px-2.5 py-1.5 font-mono text-[7px] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f09a86]" />
                    REZE / ATLAS OFFLINE
                  </span>
                </div>
              </div>
              <p className="mt-3 px-1 font-mono text-[7px] uppercase tracking-[0.12em] text-secondary/70">
                REZE-205 · @winterrlark
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary">
          <span>FLIGHTLY × REZE — REZE NIGHT FLIGHT</span>
          <span className="text-ink/15">/</span>
          <span>routes.json</span>
          <span className="text-ink/15">/</span>
          <span>latest.json</span>
          <span className="text-ink/15">/</span>
          <span>analytics.json</span>
        </div>
      </div>
    </div>
  );
}
