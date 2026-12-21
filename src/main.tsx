import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/zcool-xiaowei/chinese-simplified-400.css";
import "@fontsource/zcool-xiaowei/latin-400.css";
import App from "./App";
import "./index.css";
import { loadAirportCatalog } from "./lib/airports";
import { I18nProvider } from "./i18n";

// The map is the first surface on the overview. Warm the airport catalog in
// parallel with the monitor data so the atlas can plot routes immediately.
void loadAirportCatalog().catch(() => {
  // The map has an explicit fallback if airport coordinates cannot be loaded.
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </React.StrictMode>,
);
