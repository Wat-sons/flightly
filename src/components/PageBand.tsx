import type { ReactNode } from "react";

interface PageBandProps {
  eyebrow: string;
  title: string;
  meta?: ReactNode;
  children?: ReactNode;
}

export function PageBand({ eyebrow, title, meta, children }: PageBandProps) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-terminal text-chalk">
      <div
        aria-hidden="true"
        className="terminal-grid pointer-events-none absolute inset-0 opacity-45"
      />
      <div className="relative mx-auto max-w-[1480px] px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label text-muted">{eyebrow}</p>
            <h1 className="mt-2 font-display text-[26px] font-medium uppercase leading-none tracking-terminal text-chalk sm:text-[30px]">
              {title}
            </h1>
          </div>
          {meta ? <div className="flex flex-wrap items-center gap-2">{meta}</div> : null}
        </div>
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </section>
  );
}

