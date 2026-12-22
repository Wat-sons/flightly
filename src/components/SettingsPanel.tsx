import {
  ArrowRight,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useI18n, translateDataError } from "../i18n";
import {
  formatTerminalDate,
  formatTerminalTime,
} from "../lib/format";
import { useMotionPreference } from "../lib/motion";
import { navHref } from "../lib/router";
import type { SystemSummary } from "../types";
import { AtlasDrawer } from "./AtlasDrawer";
import { SourceBadge } from "./SourceBadge";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  summary: SystemSummary;
  loadedAt: string | null;
  refreshing: boolean;
  refreshError: string | null;
  hasDraftChanges: boolean;
  routeCount: number;
  onRefresh: () => void;
  onResetDraft: () => void;
}

const DATA_FILES = [
  "routes.json",
  "latest.json",
  "analytics.json",
  "history/*.jsonl",
];

export function SettingsPanel({
  open,
  onClose,
  summary,
  loadedAt,
  refreshing,
  refreshError,
  hasDraftChanges,
  routeCount,
  onRefresh,
  onResetDraft,
}: SettingsPanelProps) {
  const { language, setLanguage, t } = useI18n();
  const lastRun = summary.lastRun;
  const { systemReduced, override, setOverride } = useMotionPreference();
  const bundleAsset =
    typeof document !== "undefined"
      ? document
          .querySelector<HTMLScriptElement>('script[type="module"]')
          ?.getAttribute("src")
          ?.split("/")
          .pop() ?? null
      : null;

  return (
    <AtlasDrawer
      open={open}
      onClose={onClose}
      eyebrow={t("AERIAL / CONTROL ROOM")}
      title={t("System settings")}
      tone="light"
    >
      <div className="space-y-7 p-5 sm:p-6">
        <section>
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-2.5">
            <h3 className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-ink">
              {t("DISPLAY LANGUAGE")}
            </h3>
            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
              {language === "zh" ? "中文 / EN" : "EN / 中文"}
            </span>
          </div>
          <div
            className="mt-3 inline-flex rounded-full border border-ink/15 bg-white p-1"
            role="group"
            aria-label={t("DISPLAY LANGUAGE")}
          >
            {(
              [
                ["en", "English"],
                ["zh", "中文"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={language === value}
                onClick={() => setLanguage(value)}
                className={`focus-ring rounded-full px-3.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] transition-colors ${
                  language === value
                    ? "bg-ink text-white"
                    : "text-secondary hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-2.5">
            <h3 className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-ink">
              {t("MOTION")}
            </h3>
            <span
              className={`font-mono text-[8px] uppercase tracking-[0.1em] ${
                systemReduced ? "text-coral" : "text-secondary"
              }`}
            >
              {systemReduced
                ? t("SYSTEM REDUCED MOTION IS ON")
                : t("SYSTEM REDUCED MOTION IS OFF")}
            </span>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink/70">
            {systemReduced
              ? override
                ? t(
                    "Playing animations anyway because you chose to override the system setting.",
                  )
                : t(
                    "Animations are paused because your system asks for reduced motion.",
                  )
              : t("Animations follow your system setting.")}
          </p>
          {systemReduced ? (
            <div
              className="mt-3 inline-flex rounded-full border border-ink/15 bg-white p-1"
              role="group"
              aria-label={t("MOTION")}
            >
              <button
                type="button"
                aria-pressed={!override}
                onClick={() => setOverride(false)}
                className={`focus-ring rounded-full px-3.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] transition-colors ${
                  !override
                    ? "bg-ink text-white"
                    : "text-secondary hover:text-ink"
                }`}
              >
                {t("Follow system")}
              </button>
              <button
                type="button"
                aria-pressed={override}
                onClick={() => setOverride(true)}
                className={`focus-ring rounded-full px-3.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] transition-colors ${
                  override
                    ? "bg-ink text-white"
                    : "text-secondary hover:text-ink"
                }`}
              >
                {t("Play animations anyway")}
              </button>
            </div>
          ) : null}
        </section>

        <section>
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-2.5">
            <h3 className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-ink">
              {t("DATA FEED")}
            </h3>
            <SourceBadge
              kind={summary.feedKind}
              label={summary.feedLabel}
              detail={summary.feedDetail}
              compact
            />
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink/70">
            {t(summary.feedDetail)}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <dt className="label">{t("ACTIVE ROUTES")}</dt>
              <dd className="mt-1.5 font-mono text-[18px] leading-none text-ink">
                {String(summary.activeCount).padStart(2, "0")}
              </dd>
            </div>
            <div>
              <dt className="label">{t("OBSERVED ROUTES")}</dt>
              <dd className="mt-1.5 font-mono text-[18px] leading-none text-ink">
                {String(summary.observedCount).padStart(2, "0")}
              </dd>
            </div>
            <div>
              <dt className="label">{t("LAST SUCCESSFUL")}</dt>
              <dd className="mt-1.5 font-mono text-[10px] leading-relaxed text-ink">
                {summary.lastSuccessfulAt
                  ? `${formatTerminalDate(summary.lastSuccessfulAt)} · ${formatTerminalTime(summary.lastSuccessfulAt)}`
                  : t("NO SYNC")}
              </dd>
            </div>
            <div>
              <dt className="label">{t("LAST RUN")}</dt>
              <dd
                className={`mt-1.5 font-mono text-[10px] uppercase leading-relaxed ${
                  lastRun
                    ? lastRun.failureCount > 0
                      ? "text-coral"
                      : "text-teal"
                    : "text-secondary"
                }`}
              >
                {lastRun
                  ? lastRun.failureCount > 0
                    ? t("{success}/{active} COLLECTED", {
                        success: lastRun.successCount,
                        active: lastRun.activeRouteCount,
                      })
                    : t("COMPLETE")
                  : t("NO RUN RECORDED")}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="label">{t("FRONTEND BUILD")}</dt>
              <dd className="mt-1.5 break-all font-mono text-[10px] leading-relaxed text-ink/70">
                {bundleAsset ?? "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section>
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-2.5">
            <h3 className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-ink">
              {t("WORKING COPY")}
            </h3>
            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
              {t("{count} ROUTES", { count: routeCount })}
            </span>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink/70">
            {hasDraftChanges
              ? t(
                  "A local draft is saved on this device. It is not live until exported and committed.",
                )
              : t(
                  "The working copy matches the repository. Local edits stay on this device until exported and committed.",
                )}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href={navHref("routes")}
              onClick={onClose}
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-coral"
            >
              {t("Open Route Studio")}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </a>
            {hasDraftChanges ? (
              <button
                type="button"
                onClick={onResetDraft}
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-secondary transition-colors hover:border-coral hover:text-coral"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                {t("RESET WORKING COPY")}
              </button>
            ) : null}
          </div>
          <p className="mt-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-ink/70">
            {t(
              "To go live: export routes.json, commit it as config/routes.json, then wait for the next scheduled scan.",
            )}
          </p>
        </section>

        <section>
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-2.5">
            <h3 className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-ink">
              {t("DATA FILES")}
            </h3>
            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
              {t("STATIC READ-ONLY FEED")}
            </span>
          </div>
          <ul className="mt-3 space-y-2 font-mono text-[9px] uppercase tracking-[0.06em] text-secondary">
            {DATA_FILES.map((file) => (
              <li key={file} className="flex items-center justify-between gap-4 border-b border-ink/5 pb-2 last:border-b-0 last:pb-0">
                <span className="text-ink">{file}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-secondary">
              {loadedAt
                ? t("BROWSER READ AT {date} {time}", {
                    date: formatTerminalDate(loadedAt),
                    time: formatTerminalTime(loadedAt),
                  })
                : t("FEED NOT READ")}
            </p>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-coral hover:text-coral disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                strokeWidth={1.6}
              />
              {refreshing ? t("READING") : t("Refresh feed")}
            </button>
          </div>
          <p className="mt-2 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-ink/70">
            {t(
              "Refreshing re-reads the static data files. It does not start a collector run.",
            )}
          </p>
          {refreshError ? (
            <p
              role="alert"
              className="mt-3 border border-coral/40 bg-coral/10 px-3 py-2 font-mono text-[9px] leading-relaxed tracking-[0.04em] text-ink"
            >
              {translateDataError(refreshError, t)}
            </p>
          ) : null}
        </section>

        <section className="border-t border-ink/10 pt-5">
          <p className="text-[12px] leading-relaxed text-ink/70">
            {t(
              "Observed fares are not live bookable quotes. This atlas stores observations, not reservations.",
            )}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
            <span>{t("Map: Natural Earth · Airports: OurAirports")}</span>
            <span>FLIGHTLY / AERIAL JOURNAL</span>
          </div>
        </section>
      </div>
    </AtlasDrawer>
  );
}
