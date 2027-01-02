import type { ReactNode } from "react";

export interface PageHeaderArt {
  src: string;
  alt: string;
  tag?: string;
  caption?: string;
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  chapter?: string;
  jp?: string;
  art?: PageHeaderArt;
  children?: ReactNode;
  aside?: ReactNode;
}

/**
 * Cinematic chapter header shared by Route Studio and Price Intelligence.
 * Reze bleeds in from the right over a halftone night field; on small screens
 * the art drops below the title instead of competing with it.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  chapter,
  jp,
  art,
  children,
  aside,
}: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-white/10">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="reze-dots absolute inset-0 opacity-[0.12]" />
        <div className="absolute -left-24 top-0 h-full w-[52%] bg-[radial-gradient(ellipse_at_0%_20%,rgba(139,92,246,0.18),transparent_62%)]" />
        <div className="reze-rule absolute inset-x-0 top-0" />
        {art ? (
          <div className="hero-art absolute inset-y-0 right-0 hidden w-[58%] lg:block">
            <img
              src={art.src}
              alt=""
              className="h-full w-full object-cover object-[58%_28%] opacity-90"
              loading="eager"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#07080d] via-[#07080d]/35 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-[#07080d]/25" />
            <div className="reze-scan absolute inset-0 opacity-30" />
          </div>
        ) : null}
      </div>

      <div className="relative mx-auto max-w-[1480px] px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-9 lg:flex lg:min-h-[400px] lg:flex-col lg:justify-center lg:px-8">
        <div className="grid w-full gap-7 lg:grid-cols-12 lg:items-center lg:gap-6">
          <div className={`min-w-0 ${art ? "lg:col-span-7 xl:col-span-6" : "lg:col-span-10"}`}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {chapter ? (
                <span className="font-hero text-[42px] leading-none text-coral sm:text-[52px]" aria-hidden="true">
                  {chapter}
                </span>
              ) : null}
              <span className="reze-kicker">{eyebrow}</span>
            </div>
            <h1 className="mt-2.5 font-hero text-[48px] font-normal leading-[1.02] tracking-[0.01em] text-ink sm:text-[68px] lg:text-[76px]">
              {title}
            </h1>
            {description ? (
              <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-secondary sm:text-[14px]">
                {description}
              </p>
            ) : null}
            {children ? <div className="mt-4 flex flex-wrap items-center gap-2">{children}</div> : null}
            {aside ? <div className="mt-6">{aside}</div> : null}
          </div>

          {art ? (
            <div className="lg:col-span-5 xl:col-span-6">
              <div className="relative ml-auto max-w-[500px]">
                <div className="reze-cut relative overflow-hidden rounded-sm border border-white/15 bg-[#0b0d15] lg:hidden">
                  <img
                    src={art.src}
                    alt={art.alt}
                    className="block aspect-[16/9] w-full object-cover object-[58%_28%]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 font-mono text-[8px] uppercase tracking-[0.16em] text-ink/85">
                    REZE / {art.tag ?? "ARCHIVE"}
                  </span>
                </div>
                <div className="pointer-events-none hidden justify-end gap-3 pb-1 lg:flex">
                  {jp ? (
                    <span className="reze-vertical font-mono text-[10px] uppercase tracking-[0.4em] text-ink/35" aria-hidden="true">
                      {jp}
                    </span>
                  ) : null}
                  <div className="text-right">
                    <span className="inline-flex items-center gap-2 border border-white/20 bg-[#07080d]/70 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-ink backdrop-blur">
                      <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                      REZE / {art.tag ?? "ARCHIVE"}
                    </span>
                    {art.caption ? (
                      <p className="mt-2 max-w-[280px] text-[11px] leading-relaxed text-secondary">
                        {art.caption}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
