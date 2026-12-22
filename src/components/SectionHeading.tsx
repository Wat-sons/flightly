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
        dark ? "border-white/10" : "border-ink/10"
      } ${className}`}
    >
      <div className="flex min-w-0 items-start gap-4">
        {index ? (
          <span
            className={`mt-1 font-hero text-[38px] font-extrabold leading-none tracking-[-0.04em] sm:text-[46px] ${
              dark ? "text-highlight/70" : "text-coral/70"
            }`}
            aria-hidden="true"
          >
            {index}
          </span>
        ) : null}
        <div className="min-w-0">
          <p
            className={`font-mono text-[9px] font-medium uppercase tracking-[0.2em] ${
              dark ? "text-highlight/80" : "text-coral"
            }`}
          >
            {eyebrow}
          </p>
          <h2
            className={`mt-1.5 font-hero text-[28px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[36px] ${
              dark ? "text-white" : "text-ink"
            }`}
          >
            {title}
          </h2>
          {description ? (
            <p
              className={`mt-2 max-w-xl text-[12px] leading-relaxed ${
                dark ? "text-white/55" : "text-ink/65"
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
