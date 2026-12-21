import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { assetUrl } from "../lib/assets";

export type AeroState =
  | "welcome"
  | "searching"
  | "analyzing"
  | "waiting"
  | "empty";

interface AeroAssistantProps {
  state: AeroState;
  title: string;
  eyebrow?: string;
  body?: ReactNode;
  children?: ReactNode;
  className?: string;
  imageClassName?: string;
}

/**
 * AERO appears only where she has a job: welcome, route scouting, fare
 * analysis, loading and empty pages. She never sits on top of a chart.
 */
export function AeroAssistant({
  state,
  title,
  eyebrow,
  body,
  children,
  className = "",
  imageClassName = "h-28 w-28 sm:h-36 sm:w-36",
}: AeroAssistantProps) {
  const { t } = useI18n();
  return (
    <aside
      className={`assistant-card relative flex items-center gap-4 overflow-hidden rounded-[28px] p-4 sm:gap-5 sm:p-5 ${className}`}
    >
      <div className="relative shrink-0">
        <img
          src={assetUrl(`anime/aero/${state}.svg`)}
          alt={t("AERO, the FLIGHTLY sky navigator")}
          className={`aero-float ${imageClassName} rounded-[24px] border border-ink/10 object-cover shadow-ticket`}
          loading="lazy"
          decoding="async"
        />
        {state === "analyzing" ? (
          <span
            className="pointer-events-none absolute -left-2 -top-2 flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-paper/80 shadow-ticket backdrop-blur-sm"
            aria-hidden="true"
          >
            <svg viewBox="0 0 48 48" className="h-9 w-9">
              <circle
                cx="24"
                cy="24"
                r="19"
                fill="none"
                stroke="#263B55"
                strokeOpacity="0.22"
                strokeWidth="1.2"
                strokeDasharray="2 4"
              />
              <circle cx="24" cy="24" r="12" fill="none" stroke="#263B55" strokeOpacity="0.14" />
              <g className="radar-sweep" style={{ transformOrigin: "24px 24px" }}>
                <path d="M 24 24 L 24 7 A 17 17 0 0 1 38 15 Z" fill="#F29B87" fillOpacity="0.65" />
              </g>
              <circle cx="24" cy="24" r="2.4" fill="#D66B59" />
              <circle cx="34" cy="14" r="1.8" fill="#F3D38A" />
            </svg>
          </span>
        ) : null}
        <span className="postmark absolute -bottom-2 -right-2 bg-paper px-2 py-1">
          AERO
        </span>
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-coral">
          {eyebrow ?? t("AERO'S NOTE")}
        </p>
        <p className="mt-1.5 font-journal text-[22px] leading-[1.12] text-ink sm:text-[25px]">
          {title}
        </p>
        {body ? (
          <p className="mt-1.5 max-w-sm text-[11px] leading-relaxed text-ink/65">
            {body}
          </p>
        ) : null}
        {children}
      </div>
    </aside>
  );
}
