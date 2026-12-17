import type { ReactNode } from "react";

interface SectionHeaderProps {
  index: string;
  title: string;
  aside?: ReactNode;
  tone?: "light" | "dark";
}

export function SectionHeader({
  index,
  title,
  aside,
  tone = "light",
}: SectionHeaderProps) {
  const dark = tone === "dark";
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-2 border-b pb-2 ${
        dark ? "border-line" : "border-terminal/20"
      }`}
    >
      <div className="flex items-baseline gap-3">
        <span
          className={`font-mono text-[9px] ${
            dark ? "text-muted" : "text-terminal/65"
          }`}
        >
          {index}
        </span>
        <h2
          className={`font-display text-base font-semibold uppercase tracking-[0.12em] ${
            dark ? "text-chalk" : "text-terminal"
          }`}
        >
          {title}
        </h2>
      </div>
      {aside ? (
        <div className={dark ? "label" : "label-light"}>{aside}</div>
      ) : null}
    </div>
  );
}


