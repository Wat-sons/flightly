import type { SystemSummary } from "../types";
import { useI18n } from "../i18n";

interface FeedNoticeProps {
  summary: SystemSummary;
}

export function FeedNotice({ summary }: FeedNoticeProps) {
  const { t } = useI18n();
  if (summary.feedKind === "production" || summary.feedKind === "empty") {
    return null;
  }
  const mock = summary.feedKind === "mock";
  return (
    <div
      role="status"
      className={`border-b border-ink/10 ${mock ? "bg-coral/10" : "bg-highlight/25"}`}
    >
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-ink sm:px-6 lg:px-8">
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${mock ? "bg-coral" : "bg-highlight"}`}
          aria-hidden="true"
        />
        <span className="font-semibold">{t(summary.feedLabel)}</span>
        <span className="text-secondary">— {t(summary.feedDetail)}</span>
      </div>
    </div>
  );
}
