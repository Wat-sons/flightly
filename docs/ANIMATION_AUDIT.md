# Animation audit — FLIGHTLY × REZE (Reze Edition)

This audit carries forward the fixes proven in the previous AERO edition and records what changed under the Reze rebuild. **No animation or Boot change was allowed to weaken first-paint visibility, honesty, reduced motion, tab-hidden pause, map lifecycle or update handling.**

## 1. Invariants checked

| # | Invariant | How it is met in this edition | Evidence |
| --- | --- | --- | --- |
| A1 | First paint shows the loader/title before JS/CSS | Boot is static HTML/CSS in `index.html`; Reze loading WebP is inlined at build time; Bebas for the Boot title is served from `public/reze/fonts` with a system fallback | `dist/index.html` contains `data:image/webp;base64,…` at `.boot-reze-img`; built HTML ~63 KB; Boot renders with the JS bundle blocked (`BOOT_ONLY=1`) |
| A2 | No fake progress | Boot ledger = the four real file families; no percentages, no simulated step timing | DOM text lists `ROUTES.JSON / LATEST.JSON / ANALYTICS.JSON / HISTORY/*.JSONL`; no progress bar/percent node; hide only happens after real `loadMonitorData()` + catalogue resolve |
| A3 | Boot must not get stuck | Data error → `hideBootSplash(true)` → ErrorScreen visible; retry → `showBootSplash()` | Tested by removing `dist/routes.json`: Boot = `boot-hidden-instant boot-hidden`, error text + `reze-loading` frame visible, retry present; file restored after |
| A4 | No flash of final map before activation | `data-motion="pending"` keeps layers at zero until map data is ready; IntersectionObserver gates the full timeline; `return` on back navigation; `focus` on route switch; final `idle` | Source unchanged from audited version; DOM check with reduced motion shows `idle`; normal page loaded; map renders (`AtlasMap` 1376×660 at 1440) |
| A5 | Only real price changes animate | `AnimatedPrice` compares real previous/current values; first render static; 480 ms roll + `--price-flash`; snapshot data changes are 0.0% so no fake roll | Inspected `AnimatedPrice` (logic untouched); analytics values all `changeAmount 0.0` |
| A6 | Page motion is finite | Reveals are 420–900 ms one-shots; loops are ambience only | `document.getAnimations()` in reduced mode = 0; normal desktop ~15 running (Boot 15, page much fewer); CSS keyframes audited in `index.css` |
| A7 | Hidden tab pauses | Boot: `visibilitychange` → `boot-paused` + `svg.pauseAnimations()`; `boot-hidden` also pauses loops; App poll only while visible; reduced check on visibility | Boot source in `index.html`; prior audit behaviour preserved; code read this round |
| A8 | `prefers-reduced-motion` complete fallback + explicit override | Global 0.01 ms animation/transition collapse; `boot-reduced` static Boot; React `usePrefersReducedMotion` skips reveals/clip/map; Settings "Play animations anyway" writes `flightly.motionOverride = "play"` and `boot-force-motion` | `REDUCED=1` desktop run: `reduced=true`, `htmlClass="boot-reduced"`, `anims=0`, `mapMotion="idle"`, 5 rows, ticket opacity 1, Boot hidden after load. Boot-only reduced run: `anims=0`, `htmlClass="boot-reduced"` |
| A9 | Old update tab doesn't stay stale | `UpdateNotice` compares live `index.html` entry asset to loaded one; 5-min interval + visibility check; cache-busting `?v=` reload | Logic unchanged; component is rendered in App; styled for dark cut-corner notice |
| A10 | Background refresh doesn't invent data | 90 s poll while visible; replacement only with validated fetched data; errors reported in settings/refresh | `App.tsx` polling logic unchanged; source read |
| A11 | Layout doesn't jump/overflow | Motion uses transform/opacity/clip; hero art absolute; ticket in flow; section `overflow-hidden`; `overflow-x: clip` on html/body | `scrollWidth === clientWidth` at 1440/390/320 on Overview, Routes, Analytics, Detail, Boot, Error |
| A12 | No retired character/motion assets | AERO components/assets/CSS loops removed | `git grep -i -E 'aero|lila'` over `src/`, `index.html`, `public/` and `dist/index.html` → 0; README/docs mention AERO only in the retirement/changelog notes |

## 2. What changed with the Reze rebuild

- **Boot visual** replaced sky/clouds/AERO with a dark film title card (`FLIGHTLY × REZE`, tagline, Reze loading frame, scan band, flight trail, file ledger, REC/24 FPS, bilingual copy). Timing/contracts (`#boot-splash`, `.boot-hidden`, `.boot-paused`, `.boot-reduced`, `.boot-force-motion`, `__flightlyBootEffectiveReduced`) preserved and extended.
- **Reze hero** adds a one-shot art clip-wipe (900 ms, 120 ms delay), staggered rise for copy/CTA/ticket, a slow scanline overlay, and an optional moving scan band. The key visual itself is static (no bob loop).
- **Reze art appears on page headers / detail / alert / empty / error** with the same finite `reze-art-in` or static treatment.
- **PriceAlertBanner** enters with a 640 ms/220 ms rise; no loop; `aria-live=polite`; icon+label+colour state.
- **Map and charts** keep their audited timelines; only colours, tick/typography and frame styling changed. Chart colors were chosen for contrast on the dark island: series `#FF6B7A`, `#A78BFA`, `#5BC8F5`, `#F2C14E`, `#6EE7B7`, `#FF9A8B`; grid `rgba(255,255,255,0.08)`; hint text ≤ 45 % white only for non-essential labels.
- **Page transitions** now include a clip wipe (420 ms) on the existing `.page-motion`; detail/rows/drawers remain finite.
- **New `reze-scan-move` (8 s), `reze-flicker` (9 s, available, not globally applied), `reze-line-in`, `reze-art-in`, `price-alert-in`** keyframes. No long-running page reveal loops.
- **Bebas Neue** added (13 KB woff2); Boot uses a separate `@font-face` so it doesn't wait on the JS CSS bundle.

## 3. Root-cause notes carried forward (why this shape exists)

1. **Boot had to be HTML, not React** — bundle/React hydration is later than first paint; the static stage guarantees text and the loading portrait at first byte. The build inlines the portrait because an image request would also be late.
2. **Boot must wait for both data and catalogue, then hide after commit** — otherwise the map showed a blank or data-ready page flashed behind a still-visible loader. `hideBootSplash()` runs two rAFs after commit; the error path hides instantly.
3. **Map activation must be `pending` at first paint** — otherwise the fully drawn map appeared, then snapped back to the start of its animation. The CSS holds layers at zero while `data-motion="pending"`, then the IntersectionObserver decides between full/compact/short/return/focus.
4. **Reduced motion cannot rely on a single CSS rule for React-driven states** — `usePrefersReducedMotion()` is read by the map/page/price code; the explicit "Play animations anyway" override is stored and broadcast; Boot independently honours `boot-reduced` / `boot-force-motion`.
5. **Charts should not be covered by character art** — Reze is kept to header/aside/alert regions; chart islands stay clean for axes, tooltips and target lines.
6. **Fake loading is a design bug** — file ledger lines are real names; hide is event-driven; no synthetic timers.

## 4. Not re-run this round (unchanged logic, own tests)

- Collector scheduling, collector unit tests, notify path — Python tests were run: **51 tests, OK** (the expected simulated-outage warnings are printed by the tests).
- A live price-change tick and visibility-pause interaction were not triggered in the browser this round (data shows 0.0 % changes; no scheduler). The relevant code (`AnimatedPrice`, `App` poll, `bootSplash`, Boot visibility listener) was inspected and kept intact; the previous edition's audit covered these paths.
- Human/VLM aesthetic review of every screenshot — attempted; free VLM quota ran out. See `VISUAL_QA.md` for what was verified by browser automation and what remains for a human pass.
