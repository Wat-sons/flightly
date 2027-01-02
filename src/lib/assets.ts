/**
 * Resolve a FLIGHTLY × REZE asset from the public/reze directory. The site
 * uses a relative Vite base so the same path works on GitHub Pages.
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "./";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, "")}`;
}
