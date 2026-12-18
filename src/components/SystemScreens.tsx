import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RefreshCw } from "lucide-react";
import { translateDataError, useI18n } from "../i18n";
import { usePrefersReducedMotion } from "../lib/motion";
import { BrandMark } from "./BrandMark";

const BOOT_FILES = [
  "routes.json",
  "latest.json",
  "analytics.json",
  "history/*.jsonl",
];

const BOOT_ROUTE = "M 86 222 C 205 68, 468 52, 594 210";
const BOOT_PLANE =
  "M 8 0 L -6 -4.5 L -3.2 0 L -6 4.5 Z";

export function BootScreen() {
  const { t } = useI18n();
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    function updateVisibility() {
      const hidden = document.visibilityState === "hidden";
      setPaused(hidden);
      const svg = svgRef.current;
      if (svg) {
        if (hidden) {
          svg.pauseAnimations();
        } else {
          svg.unpauseAnimations();
        }
      }
    }
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  return (
    <div
      className={`boot-screen relative flex min-h-screen flex-col overflow-hidden bg-canvas px-5 py-6 text-ink sm:px-8 sm:py-8 ${
        paused ? "boot-paused" : ""
      } ${reducedMotion ? "boot-reduced" : ""}`}
    >
      <div className="boot-atmosphere pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex w-full max-w-[1240px] flex-1 flex-col">
        <header className="flex items-center justify-between gap-4">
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
          <div className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.16em] text-secondary">
            <span className="boot-status-dot" aria-hidden="true" />
            {t("ATLAS BOOT")}
          </div>
        </header>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-12 lg:py-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
              {t("DRAWING YOUR ATLAS")}
            </p>
            <h1 className="mt-4 max-w-lg font-display text-[36px] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-[48px] lg:text-[50px]">
              {t("Connecting to fare data.")}
            </h1>
            <p className="mt-5 max-w-md text-[13px] leading-relaxed text-ink/70">
              {t(
                "The map will appear as soon as the latest route and observation files are loaded.",
              )}
            </p>

            <div className="mt-9">
              <div className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.16em] text-secondary">
                <span className="boot-status-dot" aria-hidden="true" />
                {t("READING STATIC FEED")}
              </div>
              <div className="mt-3 max-w-sm space-y-1.5">
                {BOOT_FILES.map((file, index) => (
                  <div
                    key={file}
                    className="boot-file flex items-center gap-3 border-b border-ink/10 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/75"
                    style={{ "--boot-index": index } as CSSProperties}
                  >
                    <span className="text-[8px] text-coral">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{file}</span>
                    <span className="boot-file-trace ml-auto h-px w-10 bg-ink/10" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="boot-plate map-ocean relative overflow-hidden rounded-[28px] border border-ink/10 p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.16em] text-secondary">
                <span>{t("BOOT ROUTE")}</span>
                <span>01 / STATIC</span>
              </div>
              <svg
                ref={svgRef}
                viewBox="0 0 680 300"
                className="mt-2 h-auto w-full"
                fill="none"
                aria-hidden="true"
              >
                <g stroke="#183344" strokeOpacity="0.09" strokeWidth="1">
                  <path d="M 0 60 H 680" />
                  <path d="M 0 120 H 680" />
                  <path d="M 0 180 H 680" />
                  <path d="M 0 240 H 680" />
                  <path d="M 120 0 V 300" />
                  <path d="M 240 0 V 300" />
                  <path d="M 360 0 V 300" />
                  <path d="M 480 0 V 300" />
                  <path d="M 600 0 V 300" />
                </g>
                <path
                  d={BOOT_ROUTE}
                  stroke="#F7FAF9"
                  strokeOpacity="0.7"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path
                  d={BOOT_ROUTE}
                  stroke="#EC674F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  pathLength={1}
                  className="boot-route-path"
                />
                <circle cx="86" cy="222" r="7" fill="#183344" />
                <circle cx="86" cy="222" r="2.4" fill="#EC674F" />
                <circle cx="594" cy="210" r="8" fill="#183344" />
                <circle cx="594" cy="210" r="2.8" fill="#3D8985" />
                <circle
                  className="boot-node-ring"
                  cx="594"
                  cy="210"
                  r="14"
                  stroke="#EC674F"
                  strokeWidth="1.2"
                />
                <text
                  x="86"
                  y="252"
                  textAnchor="middle"
                  fill="#183344"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="8"
                  letterSpacing="1.6"
                >
                  {t("ORIGIN")}
                </text>
                <text
                  x="594"
                  y="242"
                  textAnchor="middle"
                  fill="#183344"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="8"
                  letterSpacing="1.6"
                >
                  {t("DESTINATION")}
                </text>
                <circle cx="650" cy="54" r="16" stroke="#183344" strokeOpacity="0.14" />
                <path d="M 650 42 V 66 M 638 54 H 662" stroke="#183344" strokeOpacity="0.18" />
                {!reducedMotion ? (
                  <g className="boot-plane">
                    <animateMotion
                      path={BOOT_ROUTE}
                      begin="0.35s"
                      dur="3.25s"
                      repeatCount="indefinite"
                      keyPoints="0;1"
                      keyTimes="0;1"
                      calcMode="spline"
                      keySplines="0.35 0.05 0.2 1"
                      rotate="auto"
                    />
                    <path
                      d={BOOT_PLANE}
                      fill="#183344"
                      stroke="#F7FAF9"
                      strokeWidth="1.1"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : null}
              </svg>
              <div className="boot-scan mt-2" aria-hidden="true">
                <span className="boot-scan-line" />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/70">
                <span>{t("READING STATIC FEED")}</span>
                <span>{t("NO ESTIMATES")}</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink/10 pt-4 font-mono text-[8px] uppercase tracking-[0.12em] text-secondary">
          <span>FLIGHTLY / AERIAL</span>
          <span>routes.json · latest.json · analytics.json · history/*.jsonl</span>
        </footer>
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
