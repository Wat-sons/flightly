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
const JOURNAL_PUBLIC = resolve(ROOT, "public");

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
 * site reads routes.json / latest.json from the root). The AERIAL JOURNAL art
 * lives in a conventional public/ folder, so serve it in dev and copy it into
 * dist after the build.
 */
function journalPublicDir(): Plugin {
  return {
    name: "flightly-journal-public",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url || !request.url.startsWith("/anime/")) {
          next();
          return;
        }
        const requestPath = decodeURIComponent(request.url.split("?")[0]);
        const filePath = resolve(JOURNAL_PUBLIC, `.${requestPath}`);
        if (
          !filePath.startsWith(JOURNAL_PUBLIC) ||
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
      if (existsSync(JOURNAL_PUBLIC)) {
        cpSync(JOURNAL_PUBLIC, resolve(ROOT, "dist"), { recursive: true });
      }
    },
  };
}

/**
 * Inline AERO's waiting illustration into the boot stage so the first paint
 * already contains her — no extra image request before the loader appears.
 */
function inlineAeroBootArt(): Plugin {
  return {
    name: "flightly-aero-boot-inline",
    transformIndexHtml(html) {
      if (!html.includes("<!--AERO_BOOT_INLINE-->")) {
        return html;
      }
      const asset = resolve(JOURNAL_PUBLIC, "anime/aero/waiting.svg");
      if (!existsSync(asset)) {
        return html;
      }
      const raw = readFileSync(asset, "utf8");
      const svg = raw
        .replace(
          /<svg\b/,
          '<svg class="boot-aero-img" aria-hidden="true" focusable="false"',
        )
        .replace(/role="img"\s*/g, "")
        .replace(/aria-label="[^"]*"\s*/g, "")
        .replace(/id="([^"]+)"/g, 'id="boot-aero-$1"')
        .replace(/url\(#([^)]+)\)/g, "url(#boot-aero-$1)");
      return html.replace("<!--AERO_BOOT_INLINE-->", svg);
    },
  };
}

export default defineConfig({
  plugins: [react(), journalPublicDir(), inlineAeroBootArt()],
  base: "./",
  // The repository's data/ directory is the static public data root. The site
  // reads routes.json, latest.json, analytics.json and history/*.jsonl from it.
  publicDir: "data",
});
