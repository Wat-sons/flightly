import { assetUrl } from "./assets";

/**
 * Single source of truth for every FLIGHTLY × REZE image.
 * Keep paths here; components must not hard-code /reze/... strings.
 *
 * All character images are original AI-assisted fan illustrations of Reze
 * (Chainsaw Man), prepared for this personal project — no official artwork is
 * bundled. See docs/REZE_CHARACTER.md and assets/reze/README.md.
 */
export const REZE_ART = {
  hero: "reze/characters/reze-main.webp",
  routes: "reze/characters/reze-routes.webp",
  analytics: "reze/characters/reze-analytics.webp",
  alert: "reze/characters/reze-alert.webp",
  loading: "reze/characters/reze-loading.webp",
  empty: "reze/characters/reze-empty.webp",
  airportNight: "reze/backgrounds/airport-night.webp",
} as const;

export type RezeArtKey = keyof typeof REZE_ART;

export function rezeArt(key: RezeArtKey): string {
  return assetUrl(REZE_ART[key]);
}

/** Character names used in alt text and metadata. */
export const REZE_NAME = "Reze";
export const REZE_NAME_ZH = "蕾塞";
