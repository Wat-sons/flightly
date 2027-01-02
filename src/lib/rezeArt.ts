import { assetUrl } from "./assets";

/**
 * FLIGHTLY — REZE NIGHT FLIGHT (V2) asset registry.
 *
 * These are the six assets selected by the user in Round 02:
 *  - REZE-003  official post-release visual (hero / Boot)
 *  - REZE-103  fan illustration by @kvwj9j (close-up / fare reading)
 *  - REZE-205  fan illustration by @winterrlark (route archive)
 *  - REZE-302  official final poster (film scene / route dossier)
 *  - BG-009    Pexels photo by wal_ 172619 (pastel sunset clouds)
 *  - FX-002    FLIGHTLY self-drawn film grain
 *
 * Rights: Reze / Chainsaw Man © Tatsuki Fujimoto / Shueisha. Official visuals
 * © MAPPA / 劇場版『チェンソーマン レゼ篇』. Fan art © @kvwj9j and @winterrlark.
 * Used for a personal, non-commercial fan project on the user's instruction;
 * the rights holders have not separately licensed these images. See
 * docs/REZE_CHARACTER.md and assets/reze/README.md.
 */
export const REZE_ART = {
  hero: "reze/characters/reze-sea.webp",
  smile: "reze/characters/reze-smile.webp",
  route: "reze/characters/reze-route.webp",
  poster: "reze/characters/reze-poster.webp",
  boot: "reze/characters/reze-boot.webp",
  clouds: "reze/backgrounds/reze-clouds.webp",
  grain: "reze/effects/film-grain.webp",
} as const;

export type RezeArtKey = keyof typeof REZE_ART;

export function rezeArt(key: RezeArtKey): string {
  return assetUrl(REZE_ART[key]);
}

export const REZE_NAME = "Reze";
export const REZE_NAME_ZH = "蕾塞";
