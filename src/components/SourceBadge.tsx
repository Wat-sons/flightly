import { cn } from "../lib/cn";
import type { FeedKind, SourceKind } from "../types";
import { useI18n } from "../i18n";

const DOT: Record<FeedKind, string> = {
  production: "bg-teal",
  sandbox: "bg-highlight",
  mock: "bg-coral",
  mixed: "bg-highlight",
  unknown: "bg-secondary",
  empty: "bg-secondary/60",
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
  tone?: "light" | "dark";
  className?: string;
}

export function SourceBadge({
  kind,
  label,
  detail,
  compact = false,
  tone = "light",
  className,
}: SourceBadgeProps) {
  const { t } = useI18n();
  return (
    <span
      title={t(detail)}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-sm border px-2.5 font-mono text-[8px] font-medium uppercase tracking-[0.12em]",
        tone === "dark"
          ? "border-white/15 bg-white/[0.04] text-white/80"
          : "border-white/15 bg-white/[0.04] text-ink",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT[kind])} aria-hidden="true" />
      {compact ? t(SHORT[kind]) : t(label)}
    </span>
  );
}

const SOURCE_TONE: Record<SourceKind, string> = {
  production: "text-teal",
  sandbox: "text-highlight",
  mock: "text-coral",
  unknown: "text-secondary",
};

export function sourceTone(kind: SourceKind): string {
  return SOURCE_TONE[kind];
}
