import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  // The repository's data/ directory is the static public data root. The site
  // reads routes.json, latest.json, analytics.json and history/*.jsonl from it.
  publicDir: "data",
});

