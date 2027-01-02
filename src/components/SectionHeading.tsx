import type { ReactNode } from "react";

interface SectionHeadingProps {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: "light" | "dark";
  id?: string;
  className?: string;
}

/**
 * Editorial chapter heading for V2: italic serif index, small mono kicker,
 * a film-programme title and a quiet ink rule.
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  tone = "light",
  id,
  className = "",
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div
      id={id}
      className={`flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b pb-5 ${
        dark ? "border-white/15" : "border-ink/12"
      } ${className}`}
    >
      <div className="flex min-w-0 items-start gap-3 sm:gap-5">
        {index ? (
          <span
            className={`font-hero text-[52px] font-semibold italic leading-[0.8] tracking-[-0.01em] sm:text-[62px] ${
              dark ? "text-[#f09a86]" : "text-coral/80"
            }`}
            aria-hidden="true"
          >
            {index}
          </span>
        ) : null}
        <div className="min-w-0">
          <p
            className={`font-mono text-[8px] font-medium uppercase tracking-[0.24em] ${
              dark ? "text-[#f0c36b]" : "text-coral"
            }`}
          >
            {eyebrow}
          </p>
          <h2
            className={`mt-1.5 font-hero text-[36px] font-semibold leading-[1.04] tracking-[-0.01em] sm:text-[46px] ${
              dark ? "text-white" : "text-ink"
            }`}
          >
            {title}
          </h2>
          {description ? (
            <p
              className={`mt-1.5 max-w-xl text-[12px] leading-[1.85] ${
                dark ? "text-white/55" : "text-secondary"
              }`}
            >
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {action ? <div className="flex flex-wrap items-center gap-3">{action}</div> : null}
    </div>
  );
}
