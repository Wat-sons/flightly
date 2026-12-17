import { AlertTriangle, RefreshCw } from "lucide-react";
import { translateDataError, useI18n } from "../i18n";

export function BootScreen() {
  const { t } = useI18n();
  return (
    <div className="display-surface flex min-h-screen items-center justify-center px-4 text-chalk">
      <div className="w-full max-w-md border border-line p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
            FLIGHTLY / TERMINAL 02
          </span>
          <span className="h-1.5 w-1.5 bg-amber status-pulse" aria-hidden="true" />
        </div>
        <p className="mt-6 font-display text-[26px] font-medium uppercase leading-none tracking-terminal">
          {t("CONNECTING TO DATA FEED")}
        </p>
        <div className="mt-6 h-px w-full bg-line">
          <div className="boot-scan h-px w-1/3 bg-amber" />
        </div>
        <div className="mt-5 space-y-1.5 font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-muted">
          <p>routes.json</p>
          <p>latest.json</p>
          <p>analytics.json</p>
          <p>history/*.jsonl</p>
        </div>
      </div>
    </div>
  );
}

interface ErrorScreenProps {
  message: string;
  onRetry: () => void;
}

export function ErrorScreen({ message, onRetry }: ErrorScreenProps) {
  const { language, t, toggleLanguage } = useI18n();
  return (
    <div className="display-surface flex min-h-screen items-center justify-center px-4 text-chalk">
      <div className="w-full max-w-xl border border-line p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-up" strokeWidth={1.5} />
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-up">
              {t("DATA LINK ERROR")}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t(
              language === "zh" ? "Switch to English" : "Switch to Chinese",
            )}
            title={t(
              language === "zh" ? "Switch to English" : "Switch to Chinese",
            )}
            className="focus-ring-dark flex h-8 min-w-[32px] items-center justify-center border border-line px-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-chalk transition-colors hover:border-amber hover:text-amber"
          >
            {language === "zh" ? "EN" : "中"}
          </button>
        </div>
        <h1 className="mt-5 font-display text-2xl font-medium uppercase leading-tight tracking-terminal">
          {t("THE FEED COULD NOT BE READ")}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
          {t(
            "FLIGHTLY reads static JSON and JSONL files from this terminal. One of the required files was missing, unavailable, or malformed.",
          )}
        </p>
        <div className="mt-5 border border-up/50 bg-terminal px-3 py-2 font-mono text-[10px] leading-relaxed text-up">
          {translateDataError(message, t)}
        </div>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
          <span>routes.json</span>
          <span>latest.json</span>
          <span>analytics.json</span>
          <span>history/*.jsonl</span>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="focus-ring-dark mt-7 inline-flex items-center gap-2 border border-amber bg-amber px-3 py-2 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-terminal transition-colors hover:bg-chalk"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
          {t("RETRY CONNECTION")}
        </button>
      </div>
    </div>
  );
}
