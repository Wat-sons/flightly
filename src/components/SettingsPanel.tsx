import { RefreshCw, RotateCcw } from "lucide-react";
import {
  formatTerminalDate,
  formatTerminalTime,
} from "../lib/format";
import { navHref } from "../lib/router";
import type { SystemSummary } from "../types";
import { SidePanel } from "./SidePanel";
import { SourceBadge } from "./SourceBadge";
import { translateDataError, useI18n } from "../i18n";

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
  const { language, setLanguage, t, plural } = useI18n();
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      eyebrow={t("TERMINAL 02 / CONTROL")}
      title={t("SYSTEM SETTINGS")}
    >
      <div className="space-y-5 p-4 sm:p-5">
        <section className="display-surface border border-line p-4 text-chalk">
          <div className="flex items-center justify-between gap-3">
            <span className="label">{t("MONITOR FEED")}</span>
            <SourceBadge
              kind={summary.feedKind}
              label={summary.feedLabel}
              detail={summary.feedDetail}
              compact
            />
          </div>
          <p className="mt-4 font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-muted">
            {t(summary.feedDetail)}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-3">
            <div>
              <p className="label">{t("ACTIVE ROUTES")}</p>
              <p className="mt-1.5 font-mono text-lg text-chalk">
                {String(summary.activeCount).padStart(2, "0")}
              </p>
            </div>
            <div>
              <p className="label">{t("OBSERVED ROUTES")}</p>
              <p className="mt-1.5 font-mono text-lg text-chalk">
                {String(summary.observedCount).padStart(2, "0")}
              </p>
            </div>
            <div>
              <p className="label">{t("LAST SUCCESSFUL")}</p>
              <p className="mt-1.5 font-mono text-[10px] text-chalk">
                {summary.lastSuccessfulAt
                  ? `${formatTerminalDate(summary.lastSuccessfulAt)} ${formatTerminalTime(summary.lastSuccessfulAt)}`
                  : t("NO SYNC")}
              </p>
            </div>
            <div>
              <p className="label">{t("LAST RUN")}</p>
              <p
                className={`mt-1.5 font-mono text-[10px] uppercase ${
                  summary.lastRun
                    ? summary.lastRun.failureCount > 0
                      ? "text-up"
                      : "text-chalk"
                    : "text-muted"
                }`}
              >
                {summary.lastRun
                  ? summary.lastRun.failureCount > 0
                    ? t("{success}/{active} COLLECTED", {
                        success: summary.lastRun.successCount,
                        active: summary.lastRun.activeRouteCount,
                      })
                    : t("COMPLETE")
                  : t("NO RUN RECORDED")}
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between border-b border-terminal/20 pb-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-terminal">
              {t("DISPLAY LANGUAGE")}
            </h3>
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-terminal/65">
              {language === "zh" ? "中文 / EN" : "EN / 中文"}
            </span>
          </div>
          <div
            className="mt-3 flex gap-1"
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
                className={`focus-ring border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
                  language === value
                    ? "border-terminal bg-terminal text-chalk"
                    : "border-terminal/25 text-terminal/65 hover:border-terminal"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between border-b border-terminal/20 pb-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-terminal">
              {t("DATA FILES")}
            </h3>
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-terminal/65">
              {t("STATIC READ-ONLY FEED")}
            </span>
          </div>
          <ul className="mt-2">
            {DATA_FILES.map((file) => (
              <li
                key={file}
                className="flex items-center justify-between border-b border-terminal/10 py-2 font-mono text-[10px] text-terminal/75"
              >
                <span>{file}</span>
                <span className="text-[8px] uppercase tracking-[0.1em] text-terminal/65">
                  JSON{file.endsWith(".jsonl") ? "L" : ""}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-terminal/65">
            {t(
              "The browser has no GitHub token and cannot write to the repository. Route changes stay in this tab until exported and committed.",
            )}
          </p>
        </section>

        <section>
          <div className="flex items-center justify-between border-b border-terminal/20 pb-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-terminal">
              {t("WORKING COPY")}
            </h3>
            <span
              className={`font-mono text-[8px] uppercase tracking-[0.1em] ${
                hasDraftChanges
                  ? "bg-amber px-1.5 py-0.5 text-terminal"
                  : "text-terminal/65"
              }`}
            >
              {hasDraftChanges ? t("UNPUBLISHED") : t("CLEAN")}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-terminal/65">
            {plural(
              routeCount,
              "{count} configured route in the current working copy. Export the configuration from the route register and replace",
              "{count} configured routes in the current working copy. Export the configuration from the route register and replace",
            )}{" "}
            <code className="font-mono text-[11px]">config/routes.json</code>
            {language === "zh" ? "。" : "."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={navHref("routes")}
              onClick={onClose}
              className="focus-ring inline-flex items-center border border-terminal/25 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-terminal transition-colors hover:border-terminal hover:bg-terminal hover:text-chalk"
            >
              {t("OPEN ROUTE REGISTER")}
            </a>
            {hasDraftChanges ? (
              <button
                type="button"
                onClick={onResetDraft}
                className="focus-ring inline-flex items-center gap-1.5 border border-amber px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-terminal transition-colors hover:bg-amber"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                {t("RESET WORKING COPY")}
              </button>
            ) : null}
          </div>
        </section>

        <section className="border-t border-terminal/20 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold uppercase tracking-terminal">
                {t("MANUAL SYNC")}
              </p>
              <p className="mt-1 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-terminal/65">
                {loadedAt
                  ? t("BROWSER READ AT {date} {time}", {
                      date: formatTerminalDate(loadedAt),
                      time: formatTerminalTime(loadedAt),
                    })
                  : t("FEED NOT READ")}
              </p>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="focus-ring inline-flex items-center gap-2 border border-terminal bg-terminal px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-chalk transition-colors hover:border-amber hover:text-amber disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                strokeWidth={1.5}
              />
              {refreshing ? t("READING") : t("REFRESH FEED")}
            </button>
          </div>
          {refreshError ? (
            <p className="mt-3 bg-up px-2.5 py-1.5 font-mono text-[9px] uppercase leading-relaxed tracking-[0.06em] text-terminal">
              {translateDataError(refreshError, t)}
            </p>
          ) : null}
        </section>

        <p className="border-t border-terminal/20 pt-4 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-terminal/65">
          {t(
            "OBSERVED FARES ARE NOT LIVE BOOKABLE QUOTES. THIS TERMINAL STORES OBSERVATIONS, NOT RESERVATIONS.",
          )}
        </p>
      </div>
    </SidePanel>
  );
}
