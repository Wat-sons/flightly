import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  aside?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  aside,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-6 border-b border-ink/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <div className="flex items-center gap-3">
          <span className="h-px w-7 bg-coral" aria-hidden="true" />
          <p className="eyebrow-coral">{eyebrow}</p>
        </div>
        <h1 className="mt-3 font-hero text-[40px] font-bold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[52px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-ink/65">
            {description}
          </p>
        ) : null}
      </div>
      {aside || children ? (
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          {aside ?? children}
        </div>
      ) : null}
    </header>
  );
}
