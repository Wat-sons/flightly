import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useI18n } from "../i18n";

const CHECK_INTERVAL_MS = 5 * 60 * 1000;
const ENTRY_ASSET = /assets\/index-[A-Za-z0-9_-]+\.js/;

function loadedEntryAsset(): string | null {
  const script = document.querySelector<HTMLScriptElement>(
    'script[type="module"]',
  );
  return script?.getAttribute("src")?.match(ENTRY_ASSET)?.[0] ?? null;
}

function entryAssetFromHtml(html: string): string | null {
  return html.match(ENTRY_ASSET)?.[0] ?? null;
}

/**
 * GitHub Pages serves HTML with `Cache-Control: max-age=600`. A tab opened
 * before a deployment can therefore keep running an old JS bundle even after
 * a reload. Compare the entry asset referenced by the live index.html with the
 * one this tab loaded and offer a cache-busting reload when they differ.
 */
export function UpdateNotice() {
  const { t } = useI18n();
  const [available, setAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (import.meta.env.DEV) {
      return;
    }
    let cancelled = false;
    let timer: number | null = null;

    async function checkForUpdate() {
      try {
        const base = import.meta.env.BASE_URL || "./";
        const response = await fetch(`${base}index.html`, {
          cache: "no-store",
        });
        if (!response.ok) {
          return;
        }
        const html = await response.text();
        const next = entryAssetFromHtml(html);
        const current = loadedEntryAsset();
        if (!cancelled && next && current && next !== current) {
          setAvailable(true);
        }
      } catch {
        // Offline or blocked: an update check must never disrupt the atlas.
      }
    }

    void checkForUpdate();
    timer = window.setInterval(() => void checkForUpdate(), CHECK_INTERVAL_MS);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkForUpdate();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      cancelled = true;
      if (timer !== null) {
        window.clearInterval(timer);
      }
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  if (!available || dismissed) {
    return null;
  }

  function reloadIntoLatestBuild() {
    // A cache-busting query bypasses the 10-minute HTML cache so the reload
    // actually picks up the new entry asset instead of the old document.
    const url = new URL(window.location.href);
    url.searchParams.set("v", String(Date.now()));
    window.location.replace(url.toString());
  }

  return (
    <div
      role="status"
      className="update-notice fixed bottom-4 left-1/2 z-[80] flex w-[min(92vw,560px)] -translate-x-1/2 flex-wrap items-center justify-between gap-3 border border-ink/15 bg-paper px-4 py-3 text-ink shadow-[0_18px_50px_-24px_rgba(24,51,68,0.55)]"
    >
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-coral">
          {t("NEW VERSION AVAILABLE")}
        </p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-ink/75">
          {t(
            "A newer build is ready. Reload to load the latest animations and fixes.",
          )}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="focus-ring rounded-full border border-ink/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-secondary transition-colors hover:border-coral hover:text-coral"
        >
          {t("Dismiss")}
        </button>
        <button
          type="button"
          onClick={reloadIntoLatestBuild}
          className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-coral px-3.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-ink"
        >
          <RefreshCw className="h-3 w-3" strokeWidth={1.7} />
          {t("RELOAD")}
        </button>
      </div>
    </div>
  );
}
