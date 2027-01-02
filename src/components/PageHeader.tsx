import type { ReactNode } from "react";
import { rezeArt } from "../lib/rezeArt";

export interface PageHeaderArt {
  src: string;
  alt: string;
  tag?: string;
  caption?: string;
  credit?: string;
  aspectClass?: string;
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
 * V2 chapter opener: warm paper, a serif editorial title and one bright film
 * still on the right. No dark bleed, no scanlines, no giant number.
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
    <header className="relative overflow-hidden border-b border-ink/10">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-0 h-[420px] w-[520px] rounded-full bg-[#f0d9cf]/45 blur-[110px]" />
        <div className="absolute right-0 top-0 h-[360px] w-[420px] rounded-full bg-[#d9d0ec]/40 blur-[110px]" />
        <div
          className="absolute inset-0 opacity-30 mix-blend-multiply"
          style={{ backgroundImage: `url(${rezeArt("grain")})`, backgroundSize: "620px auto" }}
        />
      </div>

      <div className="relative mx-auto max-w-[1480px] px-4 pb-9 pt-8 sm:px-6 sm:pb-11 sm:pt-10 lg:px-8">
        <div className={`grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-8 ${art ? "" : "max-w-4xl"}`}>
          <div className={`min-w-0 ${art ? "lg:col-span-7" : "lg:col-span-12"}`}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {chapter ? (
                <span className="font-hero text-[46px] font-semibold italic leading-none text-coral/85 sm:text-[54px]" aria-hidden="true">
                  {chapter}
                </span>
              ) : null}
              <span className="reze-kicker">{eyebrow}</span>
            </div>
            <h1 className="mt-2.5 font-hero text-[52px] font-semibold leading-[0.98] tracking-[-0.015em] text-ink sm:text-[72px] lg:text-[78px]">
              {title}
            </h1>
            {description ? (
              <p className="mt-4 max-w-xl text-[13px] leading-[1.9] text-ink-soft/80 sm:text-[14px]">
                {description}
              </p>
            ) : null}
            {children ? <div className="mt-5 flex flex-wrap items-center gap-2">{children}</div> : null}
            {aside ? <div className="mt-6">{aside}</div> : null}
          </div>

          {art ? (
            <div className="lg:col-span-5">
              <div className="relative mx-auto w-full max-w-[370px] lg:ml-auto lg:mr-0">
                {jp ? (
                  <span
                    className="reze-vertical pointer-events-none absolute -left-8 top-8 hidden font-mono text-[9px] uppercase text-ink/35 xl:block"
                    aria-hidden="true"
                  >
                    {jp}
                  </span>
                ) : null}
                <div className="film-frame rotate-[0.5deg]">
                  <div className="relative overflow-hidden rounded-[3px] bg-[#eadfd0]">
                    <img
                      src={art.src}
                      alt={art.alt}
                      className={`block w-full object-cover object-center ${art.aspectClass ?? "aspect-[5/7]"}`}
                      loading="eager"
                      decoding="async"
                    />
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-[#1d1f33]/45 px-2.5 py-1.5 font-mono text-[7px] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#f09a86]" />
                      REZE / {art.tag ?? "ARCHIVE"}
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-1">
                  <p className="max-w-[250px] text-[11px] leading-[1.7] text-secondary">
                    {art.caption}
                  </p>
                  {art.credit ? (
                    <span className="font-mono text-[7px] uppercase tracking-[0.12em] text-secondary/70">
                      {art.credit}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
