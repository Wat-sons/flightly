import { cn } from "../lib/cn";
import { useI18n } from "../i18n";
import type { FeedKind, SourceKind } from "../types";

const TONE: Record<FeedKind, string> = {
  production: "border-line text-chalk",
  sandbox: "border-amber/45 text-amber",
  mock: "border-up/60 text-up",
  mixed: "border-amber/45 text-amber",
  unknown: "border-line text-muted",
  empty: "border-line text-muted",
};

const DOT: Record<FeedKind, string> = {
  production: "bg-chalk/70",
  sandbox: "bg-amber",
  mock: "bg-up",
  mixed: "bg-amber",
  unknown: "bg-muted",
  empty: "bg-line",
};

const SHORT: Record<FeedKind, string> = {
  production: "PRODUCTION",
  sandbox: "SANDBOX",
  mock: "MOCK DATA",
  mixed: "MIXED FEED",
  unknown: "UNVERIFIED",
  empty: "NO FEED",
};

interface SourceBadgeProps {
  kind: FeedKind;
  label: string;
  detail: string;
  compact?: boolean;
  className?: string;
}

export function SourceBadge({
  kind,
  label,
  detail,
  compact = false,
  className,
}: SourceBadgeProps) {
  const { t } = useI18n();
  return (
    <span
      title={t(detail)}
      className={cn(
        "inline-flex h-7 items-center gap-2 border px-2 font-mono text-[9px] font-medium uppercase tracking-[0.12em]",
        TONE[kind],
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0", DOT[kind])} aria-hidden="true" />
      {compact ? t(SHORT[kind]) : t(label)}
    </span>
  );
}

const SOURCE_TONE: Record<SourceKind, string> = {
  production: "text-chalk",
  sandbox: "text-amber",
  mock: "text-up",
  unknown: "text-muted",
};

export function sourceTone(kind: SourceKind): string {
  return SOURCE_TONE[kind];
}
