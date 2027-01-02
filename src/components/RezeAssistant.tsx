import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { rezeArt, type RezeArtKey } from "../lib/rezeArt";

export type RezeState = "welcome" | "searching" | "analyzing" | "waiting" | "empty" | "alert";

const STATE_ART: Record<RezeState, RezeArtKey> = {
  welcome: "hero",
  searching: "routes",
  analyzing: "analytics",
  waiting: "loading",
  empty: "empty",
  alert: "alert",
};

interface RezeAssistantProps {
  state: RezeState;
  title: string;
  eyebrow?: string;
  body?: ReactNode;
  children?: ReactNode;
  className?: string;
  imageClassName?: string;
}

/**
 * Reze appears only where she has a job: hero, route archive, fare reading,
 * price alerts, loading and empty pages. Never on top of a chart.
 */
export function RezeAssistant({
  state,
  title,
  eyebrow,
  body,
  children,
  className = "",
  imageClassName = "h-28 w-28 sm:h-32 sm:w-32",
}: RezeAssistantProps) {
  const { t } = useI18n();
  return (
    <aside
      className={`assistant-card reze-cut relative flex items-center gap-4 overflow-hidden p-4 pl-4 sm:gap-5 sm:p-5 ${className}`}
    >
      <div className="relative shrink-0">
        <div className="relative overflow-hidden rounded-sm border border-white/20 bg-[#0a0c14] shadow-ticket">
          <img
            src={rezeArt(STATE_ART[state])}
            alt={t("Reze, the FLIGHTLY sky navigator")}
            className={`${imageClassName} object-cover object-[58%_26%]`}
            loading="lazy"
            decoding="async"
          />
          <div className="reze-scan pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#07080d] to-transparent" aria-hidden="true" />
          <span className="absolute bottom-1 left-1.5 font-mono text-[7px] font-medium uppercase tracking-[0.18em] text-ink/85">
            REZE / {state === "analyzing" ? "READING" : state === "searching" ? "ARCHIVE" : state === "alert" ? "ALERT" : state}
          </span>
        </div>
        <span
          className="reze-tape absolute -right-1.5 -top-1.5 h-5 w-9 rotate-[28deg]"
          aria-hidden="true"
        />
        {state === "analyzing" ? (
          <span
            className="pointer-events-none absolute -left-2 -top-2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0b0d15]/90 shadow-ticket backdrop-blur-sm"
            aria-hidden="true"
          >
            <svg viewBox="0 0 48 48" className="h-9 w-9">
              <circle cx="24" cy="24" r="19" fill="none" stroke="#F4F1EA" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="2 4" />
              <circle cx="24" cy="24" r="12" fill="none" stroke="#F4F1EA" strokeOpacity="0.14" />
              <g className="radar-sweep" style={{ transformOrigin: "24px 24px" }}>
                <path d="M 24 24 L 24 7 A 17 17 0 0 1 38 15 Z" fill="#E23A4E" fillOpacity="0.72" />
              </g>
              <circle cx="24" cy="24" r="2.4" fill="#F2C14E" />
              <circle cx="34" cy="14" r="1.8" fill="#8B5CF6" />
            </svg>
          </span>
        ) : null}
        {state === "alert" ? (
          <span
            className="pointer-events-none absolute -left-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full border border-highlight/70 bg-highlight font-hero text-[20px] leading-none text-[#0b0c12] shadow-ticket"
            aria-hidden="true"
          >
            !
          </span>
        ) : null}
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-coral">
          {eyebrow ?? t("REZE'S NOTE")}
        </p>
        <p className="mt-1.5 font-hero text-[20px] leading-[1.25] tracking-[0.01em] text-ink [text-wrap:balance]">
          {title}
        </p>
        {body ? (
          <div className="mt-1.5 max-w-sm text-[11px] leading-relaxed text-ink/70">
            {body}
          </div>
        ) : null}
        {children}
      </div>
    </aside>
  );
}
