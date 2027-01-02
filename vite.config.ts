import {
  createReadStream,
  cpSync,
  existsSync,
  readFileSync,
  statSync,
} from "node:fs";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const REZE_PUBLIC = resolve(ROOT, "public");

const MIME: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".woff2": "font/woff2",
};

/**
 * The data/ directory is Vite's publicDir (the collector writes there and the
 * site reads routes.json / latest.json from the root). The FLIGHTLY × REZE
 * art lives in a conventional public/reze folder, so serve it in dev and copy
 * it into dist after the build.
 */
function rezePublicDir(): Plugin {
  return {
    name: "flightly-reze-public",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url || !request.url.startsWith("/reze/")) {
          next();
          return;
        }
        const requestPath = decodeURIComponent(request.url.split("?")[0]);
        const filePath = resolve(REZE_PUBLIC, `.${requestPath}`);
        if (
          !filePath.startsWith(REZE_PUBLIC) ||
          !existsSync(filePath) ||
          statSync(filePath).isDirectory()
        ) {
          next();
          return;
        }
        response.setHeader(
          "Content-Type",
          MIME[extname(filePath).toLowerCase()] ?? "application/octet-stream",
        );
        response.setHeader("Cache-Control", "no-cache");
        createReadStream(filePath).pipe(response);
      });
    },
    closeBundle() {
      if (existsSync(REZE_PUBLIC)) {
        cpSync(REZE_PUBLIC, resolve(ROOT, "dist"), { recursive: true });
      }
    },
  };
}

/**
 * Inline Reze's loading illustration into the boot stage so the first paint
 * already contains her — no extra image request before the loader appears.
 * The key visual is a WebP; it is embedded as a data URI at build time.
 */
function inlineRezeBootArt(): Plugin {
  return {
    name: "flightly-reze-boot-inline",
    transformIndexHtml(html) {
      if (!html.includes("<!--REZE_BOOT_INLINE-->")) {
        return html;
      }
      const asset = resolve(REZE_PUBLIC, "reze/characters/reze-loading.webp");
      if (!existsSync(asset)) {
        return html;
      }
      const base64 = readFileSync(asset).toString("base64");
      const img = `<img class="boot-reze-img" src="data:image/webp;base64,${base64}" alt="" width="1024" height="576" decoding="sync" fetchpriority="high" />`;
      return html.replace("<!--REZE_BOOT_INLINE-->", img);
    },
  };
}

export default defineConfig({
  plugins: [react(), rezePublicDir(), inlineRezeBootArt()],
  base: "./",
  // The repository's data/ directory is the static public data root. The site
  // reads routes.json, latest.json, analytics.json and history/*.jsonl from it.
  publicDir: "data",
});
