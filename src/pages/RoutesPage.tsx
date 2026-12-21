import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Plus,
  RotateCcw,
  Upload,
} from "lucide-react";
import { useI18n } from "../i18n";
import { assetUrl } from "../lib/assets";
import {
  appendRoute,
  downloadRoutes,
  parseRouteImport,
  removeRoute,
  toggleEnabled,
  updateTargetPrice,
} from "../lib/configDraft";
import type { RouteConfig, RouteView, SystemSummary } from "../types";
import { AeroAssistant } from "../components/AeroAssistant";
import { PageHeader } from "../components/PageHeader";
import { RouteForm } from "../components/RouteForm";
import { RouteRow } from "../components/RouteRow";

interface RoutesPageProps {
  routes: RouteConfig[];
  views: RouteView[];
  summary: SystemSummary;
  hasDraftChanges: boolean;
  pendingAddRoute?: boolean;
  onPendingAddHandled?: () => void;
  onRoutesChange: (routes: RouteConfig[]) => void;
  onResetDraft: () => void;
}

type Notice =
  | { kind: "imported"; count: number }
  | { kind: "exported"; count: number }
  | { kind: "added"; count: number }
  | { kind: "error"; error: string; index?: number };

const primaryButton =
  "focus-ring inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-coral";

const secondaryButton =
  "focus-ring inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-coral hover:text-coral";

function Step({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <li>
      <p className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-coral">
        {index}
      </p>
      <h3 className="mt-3 font-journal text-[20px] leading-tight text-white">
        {title}
      </h3>
      <p className="mt-2 text-[12px] leading-relaxed text-white/50">{children}</p>
    </li>
  );
}

export function RoutesPage({
  routes,
  views,
  summary,
  hasDraftChanges,
  pendingAddRoute = false,
  onPendingAddHandled,
  onRoutesChange,
  onResetDraft,
}: RoutesPageProps) {
  const { t, plural } = useI18n();
  const [addOpen, setAddOpen] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeCount = routes.filter((route) => route.enabled).length;
  const defaultCurrency = routes[0]?.currency ?? "CNY";

  useEffect(() => {
    if (pendingAddRoute) {
      setAddOpen(true);
      onPendingAddHandled?.();
    }
  }, [onPendingAddHandled, pendingAddRoute]);

  function handleExport() {
    downloadRoutes(routes);
    setNotice({ kind: "exported", count: routes.length });
  }

  function handleTarget(routeId: string, targetPrice: number | null) {
    setNotice(null);
    onRoutesChange(updateTargetPrice(routes, routeId, targetPrice));
  }

  function handleToggle(routeId: string) {
    setNotice(null);
    onRoutesChange(toggleEnabled(routes, routeId));
  }

  function handleDelete(routeId: string) {
    setNotice(null);
    onRoutesChange(removeRoute(routes, routeId));
  }

  function handleAdd(route: RouteConfig) {
    setNotice({ kind: "added", count: routes.length + 1 });
    onRoutesChange(appendRoute(routes, route));
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseRouteImport(text);
      if ("error" in parsed) {
        setNotice({
          kind: "error",
          error: parsed.error,
          index: parsed.index,
        });
        return;
      }
      onRoutesChange(parsed.routes);
      setNotice({ kind: "imported", count: parsed.routes.length });
    } catch {
      setNotice({
        kind: "error",
        error: "Import failed: the file could not be read.",
      });
    }
  }

  let noticeText = "";
  if (notice) {
    if (notice.kind === "imported") {
      noticeText = plural(
        notice.count,
        "Imported {count} route into the working copy. Nothing is live until exported and committed.",
        "Imported {count} routes into the working copy. Nothing is live until exported and committed.",
      );
    } else if (notice.kind === "exported") {
      noticeText = t(
        "routes.json downloaded. Commit it as config/routes.json to activate the next scan.",
      );
    } else if (notice.kind === "added") {
      noticeText = t(
        "Route added to the local working copy. Export and commit to make it live.",
      );
    } else {
      noticeText =
        notice.index !== undefined
          ? t("Entry {index}: {message}", {
              index: notice.index + 1,
              message: t(notice.error),
            })
          : t(notice.error);
    }
  }

  return (
    <>
      <div className="routes-page mx-auto max-w-[1480px] px-4 pb-14 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <PageHeader
          eyebrow={t("ROUTE STUDIO")}
          title={t("Tracked Routes")}
          description={t(
            "Build your atlas: add airport pairs, set targets, and keep a local working copy ready to export.",
          )}
          aside={
            <AeroAssistant
              state="searching"
              eyebrow={t("ROUTE WATCH")}
              title={t("AERO is sorting your route journal.")}
              body={
                <>
                  {plural(routes.length, "{count} ROUTE", "{count} ROUTES")}
                  <span className="mx-1.5 text-ink/20">/</span>
                  {t("{count} ACTIVE", { count: activeCount })}
                </>
              }
              className="w-full max-w-[430px]"
              imageClassName="h-24 w-24 sm:h-28 sm:w-28"
            />
          }
        />

        <div className="mt-7 flex flex-col gap-4 border-b border-ink/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                hasDraftChanges ? "bg-highlight" : "bg-teal"
              }`}
              aria-hidden="true"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-ink">
                  {t("LOCAL WORKING COPY")}
                </p>
              </div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink/70">
                {hasDraftChanges
                  ? t(
                      "Local draft saved on this device. Not live until exported and committed.",
                    )
                  : t(
                      "In sync with the repository. Changes here stay local until exported and committed.",
                    )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasDraftChanges ? (
              <button
                type="button"
                onClick={() => {
                  setNotice(null);
                  onResetDraft();
                }}
                className="focus-ring inline-flex items-center gap-1.5 px-2 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-secondary transition-colors hover:text-coral"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                {t("RESET")}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={secondaryButton}
              title={t("Importing replaces the local working copy.")}
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
              {t("Import routes.json")}
            </button>
            <button
              type="button"
              onClick={handleExport}
              className={secondaryButton}
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
              {t("Export routes.json")}
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className={primaryButton}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
              {t("Add route")}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(event) => void handleImportFile(event)}
            />
          </div>
        </div>

        {notice ? (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            className={`mt-4 flex items-start gap-2.5 border px-4 py-3 font-mono text-[9px] leading-relaxed tracking-[0.05em] ${
              notice.kind === "error"
                ? "border-coral/40 bg-coral/10 text-ink"
                : "border-teal/30 bg-teal/10 text-ink"
            }`}
          >
            {notice.kind === "error" ? (
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral"
                strokeWidth={1.6}
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal"
                strokeWidth={1.6}
              />
            )}
            <span>{noticeText}</span>
          </div>
        ) : null}

        <div className="mt-7">
          {routes.length === 0 ? (
            <div className="border-y border-ink/10 py-14">
              <div className="mx-auto max-w-md text-center">
                <img
                  src={assetUrl("anime/aero/empty.svg")}
                  alt={t("AERO, the FLIGHTLY sky navigator")}
                  className="mx-auto h-40 w-40 rounded-[32px] border border-ink/10 object-cover shadow-ticket"
                  loading="lazy"
                />
                <p className="eyebrow-coral mt-6">{t("EMPTY LEDGER")}</p>
                <h2 className="mt-3 font-journal text-[32px] font-medium leading-tight text-ink">
                  {t("No routes in this working copy.")}
                </h2>
              <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-ink/65">
                  {t(
                    "Add an airport pair, or import an existing routes.json to begin building your atlas.",
                  )}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className={primaryButton}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                    {t("Add your first route")}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={secondaryButton}
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                    {t("Import routes.json")}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-secondary">
                  {plural(routes.length, "{count} ROUTE", "{count} ROUTES")}
                  <span className="mx-2 text-ink/20">/</span>
                  {t("{count} ACTIVE", { count: activeCount })}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-secondary">
                  {t("Targets and monitoring can be edited in place.")}
                </p>
              </div>
              <div className="mt-4 border-y border-ink/10">
                {views.map((route, index) => (
                  <RouteRow
                    key={route.id}
                    route={route}
                    index={index + 1}
                    motionIndex={index}
                    lastRun={summary.lastRun}
                    onUpdateTarget={handleTarget}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <section className="mt-10">
          <div className="ink-surface relative overflow-hidden rounded-[30px] border border-white/10 px-5 py-6 text-white sm:px-7 sm:py-7">
            <img
              src={assetUrl("anime/illustrations/airport/route-stamp.svg")}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-10 w-52 rotate-[-10deg] opacity-30"
            />
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-highlight">
                  {t("FROM DRAFT TO LIVE")}
                </p>
                <h2 className="mt-2 font-journal text-[28px] leading-tight">
                  {t("Publishing takes three steps.")}
                </h2>
                <p className="mt-3 max-w-sm text-[12px] leading-relaxed text-white/50">
                  {t(
                    "This browser cannot write to GitHub. Local drafts stay on this device. Exporting and committing are what activate automatic monitoring.",
                  )}
                </p>
                <p className="mt-4 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-white/30">
                  {t("No GitHub token is ever stored in this browser.")}
                </p>
              </div>
              <ol className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
                <Step index="01" title={t("Export")}>
                  {t(
                    "Click Export routes.json to download the current working copy.",
                  )}
                </Step>
                <Step index="02" title={t("Replace")}>
                  {t(
                    "Commit the file as config/routes.json in the repository.",
                  )}
                </Step>
                <Step index="03" title={t("Scan")}>
                  {t(
                    "The next scheduled collector run reads the new configuration and fills the atlas.",
                  )}
                </Step>
              </ol>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={handleExport}
                className="focus-ring-dark inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-coral hover:text-white"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                {t("Export routes.json")}
              </button>
              {!hasDraftChanges && routes.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-white/35">
                  <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                  {t("Working copy matches the repository config.")}
                </span>
              ) : null}
            </div>
          </div>
        </section>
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
