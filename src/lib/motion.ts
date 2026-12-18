import { useCallback, useEffect, useState, type CSSProperties } from "react";

export type AtlasMotionMode =
  | "pending"
  | "idle"
  | "activation"
  | "return"
  | "focus";

export interface AtlasTiming {
  oceanDur: number;
  gridDelay: number;
  gridDur: number;
  landDelay: number;
  landDur: number;
  originDelay: number;
  originDur: number;
  nodeDelay: number;
  nodeStagger: number;
  routeDelay: number;
  routeDur: number;
  secondaryDelay: number;
  secondaryDur: number;
  secondaryStagger: number;
  planeBegin: number;
  planeDur: number;
  destDelay: number;
  destDur: number;
  rippleDur: number;
  chipDelay: number;
  chipDur: number;
  arrowDelay: number;
}

const ACTIVATION: AtlasTiming = {
  oceanDur: 320,
  gridDelay: 100,
  gridDur: 480,
  landDelay: 160,
  landDur: 620,
  originDelay: 350,
  originDur: 340,
  nodeDelay: 500,
  nodeStagger: 36,
  routeDelay: 520,
  routeDur: 820,
  secondaryDelay: 780,
  secondaryDur: 560,
  secondaryStagger: 46,
  planeBegin: 610,
  planeDur: 830,
  destDelay: 1430,
  destDur: 400,
  rippleDur: 420,
  chipDelay: 1470,
  chipDur: 420,
  arrowDelay: 1490,
};

const FOCUS: AtlasTiming = {
  oceanDur: 0,
  gridDelay: 0,
  gridDur: 0,
  landDelay: 0,
  landDur: 0,
  originDelay: 0,
  originDur: 0,
  nodeDelay: 0,
  nodeStagger: 0,
  routeDelay: 40,
  routeDur: 520,
  secondaryDelay: 0,
  secondaryDur: 0,
  secondaryStagger: 0,
  planeBegin: 110,
  planeDur: 520,
  destDelay: 640,
  destDur: 360,
  rippleDur: 380,
  chipDelay: 700,
  chipDur: 300,
  arrowDelay: 700,
};

const RETURN: AtlasTiming = {
  oceanDur: 240,
  gridDelay: 40,
  gridDur: 280,
  landDelay: 70,
  landDur: 360,
  originDelay: 40,
  originDur: 240,
  nodeDelay: 90,
  nodeStagger: 22,
  routeDelay: 200,
  routeDur: 500,
  secondaryDelay: 0,
  secondaryDur: 0,
  secondaryStagger: 0,
  planeBegin: 280,
  planeDur: 500,
  destDelay: 790,
  destDur: 360,
  rippleDur: 380,
  chipDelay: 840,
  chipDur: 300,
  arrowDelay: 840,
};

const COMPACT_ACTIVATION: AtlasTiming = {
  ...ACTIVATION,
  oceanDur: 200,
  gridDelay: 30,
  gridDur: 280,
  landDelay: 50,
  landDur: 360,
  originDelay: 160,
  originDur: 260,
  nodeDelay: 290,
  nodeStagger: 24,
  routeDelay: 330,
  routeDur: 560,
  secondaryDelay: 480,
  secondaryDur: 360,
  secondaryStagger: 30,
  planeBegin: 0,
  planeDur: 0,
  destDelay: 890,
  destDur: 320,
  rippleDur: 320,
  chipDelay: 930,
  chipDur: 280,
  arrowDelay: 930,
};

const COMPACT_FOCUS: AtlasTiming = {
  ...FOCUS,
  routeDelay: 30,
  routeDur: 400,
  planeBegin: 0,
  planeDur: 0,
  destDelay: 430,
  destDur: 300,
  rippleDur: 300,
  chipDelay: 470,
  chipDur: 260,
  arrowDelay: 470,
};

const COMPACT_RETURN: AtlasTiming = {
  ...RETURN,
  oceanDur: 180,
  gridDur: 220,
  landDelay: 40,
  landDur: 280,
  originDelay: 20,
  originDur: 200,
  nodeDelay: 60,
  nodeStagger: 18,
  routeDelay: 150,
  routeDur: 420,
  planeBegin: 0,
  planeDur: 0,
  destDelay: 570,
  destDur: 300,
  rippleDur: 300,
  chipDelay: 610,
  chipDur: 260,
  arrowDelay: 610,
};

const REDUCED: AtlasTiming = {
  oceanDur: 0,
  gridDelay: 0,
  gridDur: 0,
  landDelay: 0,
  landDur: 0,
  originDelay: 0,
  originDur: 0,
  nodeDelay: 0,
  nodeStagger: 0,
  routeDelay: 0,
  routeDur: 0,
  secondaryDelay: 0,
  secondaryDur: 0,
  secondaryStagger: 0,
  planeBegin: 0,
  planeDur: 0,
  destDelay: 0,
  destDur: 0,
  rippleDur: 0,
  chipDelay: 0,
  chipDur: 0,
  arrowDelay: 0,
};

export function getAtlasTiming(
  mode: AtlasMotionMode,
  options: { compact: boolean; reduced: boolean },
): AtlasTiming {
  if (mode === "pending" || mode === "idle" || options.reduced) {
    return REDUCED;
  }
  if (options.compact) {
    if (mode === "activation") {
      return COMPACT_ACTIVATION;
    }
    if (mode === "focus") {
      return COMPACT_FOCUS;
    }
    return COMPACT_RETURN;
  }
  if (mode === "activation") {
    return ACTIVATION;
  }
  if (mode === "focus") {
    return FOCUS;
  }
  return RETURN;
}

/**
 * The last moment any atlas element can still be animating, measured from the
 * start of the current motion run. Used to return the map to a truly stable
 * `idle` state once the choreography is over (no lingering plane/ripple DOM
 * or animation classes that could replay unexpectedly on the next render).
 */
export function atlasRunDuration(
  timing: AtlasTiming,
  counts: { nodes: number; secondaryRoutes: number },
): number {
  const otherNodeDur = Math.min(
    320,
    Math.max(240, timing.originDur || 300),
  );
  const lastNodeOrder = Math.max(0, counts.nodes - 1);
  const lastSecondaryOrder = Math.max(0, counts.secondaryRoutes - 1);
  return Math.max(
    timing.oceanDur,
    timing.gridDelay + timing.gridDur,
    timing.landDelay + timing.landDur,
    timing.originDelay + timing.originDur,
    timing.destDelay + timing.destDur,
    timing.nodeDelay + lastNodeOrder * timing.nodeStagger + otherNodeDur,
    timing.routeDelay + timing.routeDur,
    timing.secondaryDelay +
      lastSecondaryOrder * timing.secondaryStagger +
      timing.secondaryDur,
    timing.planeBegin + timing.planeDur,
    timing.destDelay + timing.rippleDur,
    timing.chipDelay + timing.chipDur,
    timing.arrowDelay + 260,
    timing.originDelay + 80 + 320,
    timing.destDelay + 40 + 320,
    timing.nodeDelay +
      lastNodeOrder * timing.nodeStagger +
      70 +
      320,
  );
}

export function atlasMotionVars(timing: AtlasTiming): CSSProperties {
  return {
    "--atlas-ocean-dur": `${timing.oceanDur}ms`,
    "--atlas-grid-delay": `${timing.gridDelay}ms`,
    "--atlas-grid-dur": `${timing.gridDur}ms`,
    "--atlas-land-delay": `${timing.landDelay}ms`,
    "--atlas-land-dur": `${timing.landDur}ms`,
    "--atlas-origin-delay": `${timing.originDelay}ms`,
    "--atlas-origin-dur": `${timing.originDur}ms`,
    "--atlas-node-delay": `${timing.nodeDelay}ms`,
    "--atlas-node-step": `${timing.nodeStagger}ms`,
    "--atlas-route-delay": `${timing.routeDelay}ms`,
    "--atlas-route-dur": `${timing.routeDur}ms`,
    "--atlas-secondary-delay": `${timing.secondaryDelay}ms`,
    "--atlas-secondary-dur": `${timing.secondaryDur}ms`,
    "--atlas-dest-delay": `${timing.destDelay}ms`,
    "--atlas-dest-dur": `${timing.destDur}ms`,
    "--atlas-ripple-dur": `${timing.rippleDur}ms`,
    "--atlas-chip-delay": `${timing.chipDelay}ms`,
    "--atlas-chip-dur": `${timing.chipDur}ms`,
    "--atlas-arrow-delay": `${timing.arrowDelay}ms`,
  } as CSSProperties;
}

export type PageRevealMode = "full" | "compact" | "short";

export interface PageRevealTiming {
  routesDelay: number;
  rowStep: number;
  chartDelay: number;
  sectionDelay: number;
}

const PAGE_REVEAL: Record<PageRevealMode, PageRevealTiming> = {
  full: { routesDelay: 900, rowStep: 55, chartDelay: 1080, sectionDelay: 80 },
  compact: { routesDelay: 480, rowStep: 36, chartDelay: 640, sectionDelay: 50 },
  short: { routesDelay: 90, rowStep: 32, chartDelay: 170, sectionDelay: 20 },
};

export function getPageReveal(mode: PageRevealMode): PageRevealTiming {
  return PAGE_REVEAL[mode];
}

export function pageRevealVars(mode: PageRevealMode): CSSProperties {
  const timing = getPageReveal(mode);
  return {
    "--overview-routes-delay": `${timing.routesDelay}ms`,
    "--overview-row-step": `${timing.rowStep}ms`,
    "--overview-chart-delay": `${timing.chartDelay}ms`,
    "--page-section-delay": `${timing.sectionDelay}ms`,
  } as CSSProperties;
}

export const MOTION_OVERRIDE_KEY = "flightly.motionOverride";
const MOTION_OVERRIDE_EVENT = "flightly:motion-override";

/** A user can explicitly opt back into motion even when the OS asks for less. */
export function readMotionOverride(): boolean {
  try {
    return window.localStorage.getItem(MOTION_OVERRIDE_KEY) === "play";
  } catch {
    return false;
  }
}

export function writeMotionOverride(enabled: boolean): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (enabled) {
      window.localStorage.setItem(MOTION_OVERRIDE_KEY, "play");
    } else {
      window.localStorage.removeItem(MOTION_OVERRIDE_KEY);
    }
  } catch {
    // Local storage can be unavailable; the in-memory event still applies.
  }
  window.dispatchEvent(new Event(MOTION_OVERRIDE_EVENT));
}

function systemPrefersReducedMotionNow(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Effective preference: system reduced-motion, minus an explicit user override. */
export function prefersReducedMotionNow(): boolean {
  return systemPrefersReducedMotionNow() && !readMotionOverride();
}

export interface MotionPreference {
  /** What the operating system / browser asks for. */
  systemReduced: boolean;
  /** Whether a user explicitly chose to play animations anyway. */
  override: boolean;
  /** Effective value used by every animation trigger. */
  reduced: boolean;
  setOverride: (enabled: boolean) => void;
}

export function useMotionPreference(): MotionPreference {
  const [systemReduced, setSystemReduced] = useState<boolean>(
    systemPrefersReducedMotionNow,
  );
  const [override, setOverrideState] = useState<boolean>(readMotionOverride);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const query =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const updateSystem = () => setSystemReduced(query ? query.matches : false);
    const updateOverride = () => setOverrideState(readMotionOverride());
    updateSystem();
    updateOverride();
    query?.addEventListener("change", updateSystem);
    window.addEventListener(MOTION_OVERRIDE_EVENT, updateOverride);
    window.addEventListener("storage", updateOverride);
    return () => {
      query?.removeEventListener("change", updateSystem);
      window.removeEventListener(MOTION_OVERRIDE_EVENT, updateOverride);
      window.removeEventListener("storage", updateOverride);
    };
  }, []);

  const setOverride = useCallback((enabled: boolean) => {
    setOverrideState(enabled);
    writeMotionOverride(enabled);
  }, []);

  return {
    systemReduced,
    override,
    reduced: systemReduced && !override,
    setOverride,
  };
}

export function usePrefersReducedMotion(): boolean {
  return useMotionPreference().reduced;
}

/** Tracks tab visibility so entry animations never play unseen in a background tab. */
export function useDocumentVisibility(): boolean {
  const [visible, setVisible] = useState<boolean>(
    () =>
      typeof document === "undefined" ||
      document.visibilityState !== "hidden",
  );

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const update = () => setVisible(document.visibilityState !== "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return visible;
}

export function useCompactViewport(): boolean {
  const [compact, setCompact] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 639px)").matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return compact;
}

// One full Route Activation per browser session. React StrictMode may mount
// twice in development, so a second claim in the same instant is allowed.
let initialAtlasClaimed = false;
let initialAtlasClaimedAt = 0;

export function claimInitialAtlasActivation(): boolean {
  const now =
    typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!initialAtlasClaimed) {
    initialAtlasClaimed = true;
    initialAtlasClaimedAt = now;
    return true;
  }
  if (now - initialAtlasClaimedAt < 120) {
    return true;
  }
  return false;
}

/** Ease used by JS-driven counters. Matches the CSS motion curve. */
export function easeOutCubic(value: number): number {
  return 1 - Math.pow(1 - value, 3);
}
