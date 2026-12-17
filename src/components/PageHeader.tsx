import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-6 border-b border-ink/10 pb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className="eyebrow-coral">{eyebrow}</p>
        <h1 className="mt-3 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-[50px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-ink/70">
            {description}
          </p>
        ) : null}
      </div>
      {children ? (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      ) : null}
    </header>
  );
}
