import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { rezeArt, type RezeArtKey } from "../lib/rezeArt";

export type RezeState = "welcome" | "searching" | "analyzing" | "waiting" | "empty" | "alert";

const STATE_ART: Record<RezeState, RezeArtKey> = {
  welcome: "hero",
  searching: "route",
  analyzing: "smile",
  waiting: "smile",
  empty: "route",
  alert: "smile",
};

const STATE_LABEL: Record<RezeState, string> = {
  welcome: "WELCOME",
  searching: "ARCHIVE",
  analyzing: "READING",
  waiting: "WAITING",
  empty: "EMPTY",
  alert: "ALERT",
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
 * A small film-programme note from Reze. Light paper, a real still, no radar
 * or scanline gimmicks; used where she has a job (fare reading, archive).
 */
export function RezeAssistant({
  state,
  title,
  eyebrow,
  body,
  children,
  className = "",
  imageClassName = "h-28 w-24 sm:h-32 sm:w-26",
}: RezeAssistantProps) {
  const { t } = useI18n();
  return (
    <aside
      className={`assistant-card relative flex items-center gap-4 overflow-hidden rounded-[20px] p-4 sm:gap-5 sm:p-5 ${className}`}
    >
      <div className="relative shrink-0">
        <div className="film-frame !p-1.5">
          <div className="relative overflow-hidden rounded-[2px] bg-[#eadfd0]">
            <img
              src={rezeArt(STATE_ART[state])}
              alt={t("Reze, the FLIGHTLY sky navigator")}
              className={`${imageClassName} object-cover object-center`}
              loading="lazy"
              decoding="async"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#1d1f33]/65 to-transparent" aria-hidden="true" />
            <span className="absolute bottom-1.5 left-2 font-mono text-[6.5px] font-medium uppercase tracking-[0.16em] text-white/90">
              REZE / {STATE_LABEL[state]}
            </span>
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-coral">
          {eyebrow ?? t("REZE'S NOTE")}
        </p>
        <p className="mt-1.5 font-hero text-[22px] font-semibold leading-[1.25] tracking-[0.01em] text-ink [text-wrap:balance]">
          {title}
        </p>
        {body ? (
          <div className="mt-2 max-w-sm text-[11.5px] leading-[1.8] text-ink-soft/80">{body}</div>
        ) : null}
        {children}
      </div>
    </aside>
  );
}
