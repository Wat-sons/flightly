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
      className={`border-b border-terminal/15 px-4 py-1.5 font-mono text-[9px] font-medium uppercase leading-relaxed tracking-[0.13em] text-terminal sm:px-6 lg:px-8 ${
        mock ? "bg-up" : "bg-amber"
      }`}
    >
      <div className="mx-auto max-w-[1480px]">
        {t(summary.feedLabel)} — {t(summary.feedDetail)}
      </div>
    </div>
  );
}
