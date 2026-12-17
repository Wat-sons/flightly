import {
  formatTerminalDate,
  formatTerminalDateTime,
  formatTerminalTime,
  todayTerminalDate,
} from "../lib/format";
import type { ReactNode } from "react";
import { navHref } from "../lib/router";
import type {
  ActivityEvent,
  RouteView,
  SystemSummary,
} from "../types";
import { ActivityLog } from "../components/ActivityLog";
import { EmptyPanel } from "../components/EmptyPanel";
import { PageBand } from "../components/PageBand";
import { PriceIndicator } from "../components/PriceIndicator";
import { RouteBoard } from "../components/RouteBoard";
import { SectionHeader } from "../components/SectionHeader";
import { SourceBadge } from "../components/SourceBadge";
import { useI18n } from "../i18n";

interface OverviewPageProps {
  views: RouteView[];
  selectedRoute: RouteView | null;
  summary: SystemSummary;
  activity: ActivityEvent[];
  onSelectRoute: (routeId: string) => void;
}

function dataStatus(summary: SystemSummary): {
  label: string;
  tone: string;
} {
  if (!summary.lastSuccessfulAt) {
    return { label: "EMPTY", tone: "text-muted" };
  }
  if (summary.lastRun && summary.lastRun.failureCount > 0) {
    return { label: "DEGRADED", tone: "text-up" };
  }
  return { label: "READY", tone: "text-chalk" };
}

function MetricCell({
  label,
  value,
  note,
  tone = "text-chalk",
  children,
}: {
  label: string;
  value: string;
  note?: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-terminal px-4 py-3 sm:px-5">
      <p className="label">{label}</p>
      <p className={`mt-2 font-mono text-[15px] leading-none ${tone}`}>{value}</p>
      {note ? (
        <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
          {note}
        </p>
      ) : null}
      {children}
    </div>
  );
}

export function OverviewPage({
  views,
  selectedRoute,
  summary,
  activity,
  onSelectRoute,
}: OverviewPageProps) {
  const { t, plural } = useI18n();
  const activeRoutes = views.filter((route) => route.enabled);
  const indicatorRoute =
    activeRoutes.find((route) => route.id === selectedRoute?.id) ??
    activeRoutes[0] ??
    null;
  const status = dataStatus(summary);

  return (
    <>
      <PageBand
        eyebrow={t("FLIGHT MONITORING SYSTEM")}
        title={t("OVERVIEW")}
        meta={
          <SourceBadge
            kind={summary.feedKind}
            label={summary.feedLabel}
            detail={summary.feedDetail}
          />
        }
      >
        <div className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
          <MetricCell label={t("CURRENT DATE")} value={todayTerminalDate()} />
          <MetricCell
            label={t("ACTIVE ROUTES")}
            value={String(summary.activeCount).padStart(2, "0")}
            note={t("{count} configured", { count: summary.configuredCount })}
          />
          <MetricCell
            label={t("LAST SUCCESSFUL")}
            value={
              summary.lastSuccessfulAt
                ? formatTerminalTime(summary.lastSuccessfulAt)
                : "—"
            }
            note={
              summary.lastSuccessfulAt
                ? formatTerminalDate(summary.lastSuccessfulAt)
                : t("NO SUCCESSFUL CAPTURE")
            }
          />
          <MetricCell
            label={t("DATA STATUS")}
            value={t(status.label)}
            tone={status.tone}
            note={
              summary.lastRun
                ? t("{success}/{active} ROUTES IN LAST RUN", {
                    success: summary.lastRun.successCount,
                    active: summary.lastRun.activeRouteCount,
                  })
                : t("NO RUN RECORDED")
            }
          />
        </div>
      </PageBand>

      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <section className="pt-8 sm:pt-10">
          <SectionHeader
            index="01"
            title={t("ACTIVE ROUTES")}
            aside={plural(
              activeRoutes.length,
              "{count} MONITOR",
              "{count} MONITORS",
            )}
          />

          {activeRoutes.length === 0 ? (
            <div className="mt-5">
              <EmptyPanel
                code={t("NO ACTIVE CHANNELS")}
                title={t("No routes are being monitored")}
                description={t(
                  "The terminal only shows active routes. Open the route register, enable a route in the local working copy, export routes.json and replace config/routes.json. The next collector run will begin filling its channel.",
                )}
                action={
                  <a
                    href={navHref("routes")}
                    className="focus-ring inline-flex items-center bg-terminal px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-chalk transition-colors hover:bg-surface"
                  >
                    {t("OPEN ROUTE REGISTER")}
                  </a>
                }
              />
            </div>
          ) : (
            <div className="mt-5 grid gap-4 xl:grid-cols-12">
              <div className="xl:col-span-8">
                <div
                  className={`grid gap-4 ${
                    activeRoutes.length === 1 ? "grid-cols-1" : "md:grid-cols-2"
                  }`}
                >
                  {activeRoutes.map((route, index) => (
                    <RouteBoard key={route.id} route={route} index={index + 1} />
                  ))}
                </div>
              </div>
              <div className="xl:col-span-4">
                {indicatorRoute ? (
                  <PriceIndicator
                    routes={activeRoutes}
                    selected={indicatorRoute}
                    onSelect={onSelectRoute}
                  />
                ) : null}
              </div>
            </div>
          )}
        </section>

        <section className="pb-16 pt-10 sm:pt-14">
          <SectionHeader
            index="02"
            title={t("FLIGHT ACTIVITY LOG")}
            aside={
              summary.lastSuccessfulAt
                ? t("LATEST CAPTURE {date}", {
                    date: formatTerminalDateTime(summary.lastSuccessfulAt),
                  })
                : t("NO CAPTURE RECORDED")
            }
          />
          <div className="mt-5">
            <ActivityLog events={activity} limit={6} />
          </div>
        </section>
      </div>
    </>
  );
}
