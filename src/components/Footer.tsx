import { formatTerminalDate, formatTerminalTime } from "../lib/format";
import { navHref } from "../lib/router";
import { rezeArt } from "../lib/rezeArt";
import type { SystemSummary } from "../types";
import { useI18n } from "../i18n";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  summary: SystemSummary;
}

export function Footer({ summary }: FooterProps) {
  const { t } = useI18n();
  return (
    <footer className="relative mt-24 overflow-hidden bg-[#15172B] text-[#F6F1E7]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={rezeArt("clouds")}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#15172B] via-[#15172B]/90 to-[#15172B]/55" />
        <div
          className="absolute inset-0 opacity-20 mix-blend-soft-light"
          style={{ backgroundImage: `url(${rezeArt("grain")})`, backgroundSize: "620px auto" }}
        />
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-coral/20 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-violet/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1480px] px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <a href={navHref("overview")} className="focus-ring inline-flex items-center gap-3">
              <BrandMark tone="light" className="h-11 w-11" />
              <span>
                <span className="flex items-baseline gap-2">
                  <span className="font-hero text-[34px] font-semibold leading-none tracking-[-0.01em] text-[#F6F1E7]">
                    FLIGHTLY
                  </span>
                  <span className="font-hero text-[28px] font-semibold italic leading-none text-[#F09A86]">
                    × REZE
                  </span>
                </span>
                <span className="mt-2 block font-mono text-[8px] uppercase tracking-[0.26em] text-[#F6F1E7]/55">
                  REZE NIGHT FLIGHT · FILM JOURNAL
                </span>
              </span>
            </a>
            <p className="mt-5 max-w-md text-[12.5px] leading-[1.9] text-[#F6F1E7]/70">
              {t(
                "A personal night-flight fare journal and route atlas, kept like a summer film. Real scans only — no forecasts, no invented fares, no booking.",
              )}
            </p>
            <p className="mt-4 max-w-md text-[11px] leading-[1.85] text-[#F6F1E7]/50">
              {t(
                "Fan-made and non-commercial. Reze (Chainsaw Man) © Tatsuki Fujimoto / Shueisha. Not affiliated with or endorsed by the rights holders.",
              )}
            </p>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#F6F1E7]/45">
              {t("LAST UPDATED")}
            </p>
            <p className="mt-2 font-mono text-[11px] text-[#F6F1E7]">
              {summary.lastSuccessfulAt
                ? `${formatTerminalDate(summary.lastSuccessfulAt)} · ${formatTerminalTime(summary.lastSuccessfulAt)}`
                : t("NO SYNC RECORDED")}
            </p>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#F6F1E7]/45">
              {t(summary.feedLabel)}
            </p>
            <p className="mt-6 font-mono text-[8px] uppercase leading-relaxed tracking-[0.12em] text-[#F6F1E7]/45">
              {t("OBSERVED FARES, NOT BOOKABLE QUOTES.")}
              <br />
              {t("DATA IS WRITTEN BY SCHEDULED COLLECTORS.")}
            </p>
          </div>

          <div className="lg:col-span-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#F6F1E7]/45">
              Credits & image rights
            </p>
            <ul className="mt-3 space-y-2.5 text-[11px] leading-[1.8] text-[#F6F1E7]/65">
              <li>
                <span className="text-[#F6F1E7]/90">Hero still REZE-003 &amp; film REZE-302</span> — 劇場版『チェンソーマン レゼ篇』公式サイト / © MAPPA, Tatsuki Fujimoto / Shueisha ·{" "}
                <a
                  href="https://chainsawman.dog/movie_reze/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring underline decoration-[#F6F1E7]/25 underline-offset-2 hover:text-[#F09A86]"
                >
                  official site ↗
                </a>
              </li>
              <li>
                <span className="text-[#F6F1E7]/90">REZE-103</span> — fan illustration by{" "}
                <a
                  href="https://x.com/kvwj9j/status/2092819149642956854"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring underline decoration-[#F6F1E7]/25 underline-offset-2 hover:text-[#F09A86]"
                >
                  @kvwj9j ↗
                </a>
              </li>
              <li>
                <span className="text-[#F6F1E7]/90">REZE-205</span> — fan illustration by{" "}
                <a
                  href="https://x.com/winterrlark/status/2069185861518770201"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring underline decoration-[#F6F1E7]/25 underline-offset-2 hover:text-[#F09A86]"
                >
                  @winterrlark ↗
                </a>
              </li>
              <li>
                <span className="text-[#F6F1E7]/90">BG-009</span> — wal_ 172619 /{" "}
                <a
                  href="https://www.pexels.com/photo/vibrant-sunset-clouds-in-a-colorful-sky-37093638/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring underline decoration-[#F6F1E7]/25 underline-offset-2 hover:text-[#F09A86]"
                >
                  Pexels ↗
                </a>{" "}
                (Pexels License)
              </li>
              <li>
                <span className="text-[#F6F1E7]/90">FX-002</span> — FLIGHTLY original film-grain texture
              </li>
            </ul>
            <p className="mt-3 max-w-md text-[10px] leading-[1.8] text-[#F6F1E7]/42">
              Selected in Round 02 by the site owner for a personal, non-commercial fan project. Official and fan illustrations are credited but have not been separately licensed by their rights holders; no endorsement is implied. If this project becomes commercial or its public scope grows, the necessary permissions must be obtained first.
            </p>
          </div>
        </div>

        <div className="pointer-events-none relative mt-10 select-none overflow-hidden" aria-hidden="true">
          <p className="hero-wordmark whitespace-nowrap text-[82px] leading-[0.82] text-[#F6F1E7]/[0.055] sm:text-[122px] lg:text-[154px]">
            REZE NIGHT FLIGHT
          </p>
        </div>

        <div className="mt-7 flex flex-col justify-between gap-2 border-t border-[#F6F1E7]/12 pt-4 font-mono text-[8px] uppercase tracking-[0.16em] text-[#F6F1E7]/40 sm:flex-row">
          <span>FLIGHTLY × REZE — REZE NIGHT FLIGHT · VOL. 01 · {new Date().getFullYear()}</span>
          <span>{t("TERMINAL-FREE. MAP-FIRST. OBSERVED-ONLY.")}</span>
        </div>
      </div>
    </footer>
  );
}
