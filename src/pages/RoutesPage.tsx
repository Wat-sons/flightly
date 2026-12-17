import { useState } from "react";
import { Download, Plus, RotateCcw } from "lucide-react";
import {
  appendRoute,
  downloadRoutes,
  removeRoute,
  toggleEnabled,
  updateTargetPrice,
} from "../lib/configDraft";
import type { RouteConfig, RouteView, SystemSummary } from "../types";
import { EmptyPanel } from "../components/EmptyPanel";
import { PageBand } from "../components/PageBand";
import { RouteForm } from "../components/RouteForm";
import { RouteRegisterRow } from "../components/RouteRegisterRow";
import { SourceBadge } from "../components/SourceBadge";
import { useI18n } from "../i18n";

interface RoutesPageProps {
  routes: RouteConfig[];
  views: RouteView[];
  summary: SystemSummary;
  hasDraftChanges: boolean;
  onRoutesChange: (routes: RouteConfig[]) => void;
  onResetDraft: () => void;
}

export function RoutesPage({
  routes,
  views,
  summary,
  hasDraftChanges,
  onRoutesChange,
  onResetDraft,
}: RoutesPageProps) {
  const { t } = useI18n();
  const [addOpen, setAddOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState(false);
  const activeCount = routes.filter((route) => route.enabled).length;
  const pausedCount = routes.length - activeCount;
  const defaultCurrency = routes[0]?.currency ?? "USD";

  function handleExport() {
    downloadRoutes(routes);
    setExportNotice(true);
  }

  function handleTarget(routeId: string, targetPrice: number | null) {
    setExportNotice(false);
    onRoutesChange(updateTargetPrice(routes, routeId, targetPrice));
  }

  function handleToggle(routeId: string) {
    setExportNotice(false);
    onRoutesChange(toggleEnabled(routes, routeId));
  }

  function handleDelete(routeId: string) {
    setExportNotice(false);
    onRoutesChange(removeRoute(routes, routeId));
  }

  function handleAdd(route: RouteConfig) {
    setExportNotice(false);
    onRoutesChange(appendRoute(routes, route));
  }

  return (
    <>
      <PageBand
        eyebrow={t("ROUTE CONTROL / CONFIG REGISTER")}
        title={t("ROUTE REGISTER")}
        meta={
          <div className="flex flex-wrap items-center gap-3">
            <SourceBadge
              kind={summary.feedKind}
              label={summary.feedLabel}
              detail={summary.feedDetail}
              compact
            />
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
              <span>
                {String(routes.length).padStart(2, "0")} {t("CONFIGURED")}
              </span>
              <span className="text-amber">
                {String(activeCount).padStart(2, "0")} {t("ACTIVE")}
              </span>
              <span>
                {String(pausedCount).padStart(2, "0")} {t("PAUSED")}
              </span>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="border border-terminal/20 bg-chalk">
          <div className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <span
                className={`mt-1 h-2 w-2 shrink-0 ${
                  hasDraftChanges ? "bg-amber" : "bg-terminal/25"
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-terminal">
                  {t("LOCAL CONFIG WORKING COPY")}
                  {hasDraftChanges ? t(" · UNPUBLISHED") : t(" · CLEAN")}
                </p>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-terminal/65">
                  {t(
                    "This browser cannot write to the repository. Edit here, export",
                  )}{" "}
                  <code className="font-mono text-[10px] text-terminal">routes.json</code>{" "}
                  {t("and replace")}{" "}
                  <code className="font-mono text-[10px] text-terminal">config/routes.json</code>
                  {t(". The next collector run activates changes.")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {hasDraftChanges ? (
                <button
                  type="button"
                  onClick={() => {
                    onResetDraft();
                    setExportNotice(false);
                  }}
                  className="focus-ring inline-flex items-center gap-1.5 border border-terminal/20 px-2.5 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-terminal/65 transition-colors hover:border-terminal hover:text-terminal"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                  {t("RESET")}
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleExport}
                className="focus-ring inline-flex items-center gap-2 border border-terminal/30 px-2.5 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-terminal transition-colors hover:border-terminal hover:bg-terminal hover:text-chalk"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                {t("EXPORT ROUTES.JSON")}
              </button>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="focus-ring inline-flex items-center gap-2 bg-terminal px-2.5 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-chalk transition-colors hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                {t("ADD ROUTE")}
              </button>
            </div>
          </div>

          {exportNotice ? (
            <div className="border-t border-terminal/10 bg-amber px-4 py-2 font-mono text-[9px] uppercase tracking-[0.08em] text-terminal">
              {t(
                "routes.json exported · {count} route(s) · replace config/routes.json",
                { count: routes.length },
              )}
            </div>
          ) : hasDraftChanges ? (
            <div className="border-t border-terminal/10 bg-amber/30 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.08em] text-terminal/75">
              {t(
                "{count} configured at source · changes are local until exported and committed.",
                { count: summary.configuredCount },
              )}
            </div>
          ) : null}
        </div>

        <div className="mt-7">
          {routes.length === 0 ? (
            <EmptyPanel
              code={t("CONFIG EMPTY")}
              title={t("No routes configured")}
              description={t(
                "Add a route to the working copy, export routes.json and replace config/routes.json. The overview and analytics views stay empty until a collector has something real to display.",
              )}
              action={
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="focus-ring inline-flex items-center gap-2 bg-terminal px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-chalk"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {t("ADD THE FIRST ROUTE")}
                </button>
              }
            />
          ) : (
            <div className="border border-terminal/15 bg-chalk">
              <div className="hidden grid-cols-12 gap-2 bg-terminal px-4 py-2 font-mono text-[8px] uppercase tracking-[0.14em] text-muted xl:grid">
                <span className="col-span-2">{t("ROUTE")}</span>
                <span className="col-span-1">{t("DEPARTURE")}</span>
                <span className="col-span-2">{t("CURRENT OBSERVED")}</span>
                <span className="col-span-2">{t("TARGET")}</span>
                <span className="col-span-1">{t("HIST. LOW")}</span>
                <span className="col-span-1">{t("CHANGE")}</span>
                <span className="col-span-1">{t("LAST OBSERVED")}</span>
                <span className="col-span-2 text-right">{t("ACTIONS")}</span>
              </div>
              {views.map((view, index) => (
                <RouteRegisterRow
                  key={view.id}
                  route={view}
                  index={index + 1}
                  onUpdateTarget={handleTarget}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <RouteForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAdd}
        routes={routes}
        defaultCurrency={defaultCurrency}
      />
    </>
  );
}
