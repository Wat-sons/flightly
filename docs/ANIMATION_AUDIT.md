# Animation audit — FLIGHTLY × REZE / REZE NIGHT FLIGHT (V2)

This audit carries forward the invariants proven in earlier FLIGHTLY editions and records the V2 (2027-01-03) changes. **No animation or Boot change was allowed to weaken first-paint visibility, honesty, reduced motion, tab-hidden pause, map lifecycle, real-price semantics or update handling.**

## 1. Invariants

| # | Invariant | How V2 meets it | Evidence |
| --- | --- | --- | --- |
| A1 | First paint shows the loader/title before JS/CSS bundle | Static Boot HTML/CSS remains in `index.html`; the selected REZE-003 still is inlined at build time (`reze-boot.webp`, 760×1075); Boot title uses the small BootCormorant woff2 in `public/reze/fonts/` with serif fallback | `dist/index.html` 187 kB incl. base64; Boot screenshot with JS bundle blocked renders fully; inline img natural size 760×1075 |
| A2 | No fake progress | Boot ledger lists only the four real file families; no percentages or simulated steps; hide awaits real data + catalogue | DOM text lists `routes.json / latest.json / analytics.json / history/*.jsonl`; no progress bar/percent; visually checked in Boot screenshot |
| A3 | Boot must not get stuck | Data failure → `hideBootSplash(true)` → ErrorScreen; retry → `showBootSplash()`; boot-hidden-instant still hides with no transition | Code read + QA: blocking `latest.json` rendered `.error-screen`; normal load hides Boot |
| A4 | No flash of final map before activation | Atlas lifecycle unchanged: pending → activation → idle with IntersectionObserver/focus/replay; reduced motion short-circuits to idle | Source unchanged; map rendered 5 routes and SVG layers in QA; reduced-motion path preserved |
| A5 | Only real price changes animate | `AnimatedPrice` logic untouched; first render static; same-route real updates animate 480 ms; route switches key by route id; price-delta-in only when change exists | Source read; QA snapshot flat 0.0% / no targets; hero strip reads CN¥534.00 at snapshot |
| A6 | Page motion is finite | Reveals are ≤ 780 ms one-shots; page transitions 420 ms (opacity + short translate); no looping hero scanline / clip wipes | CSS audit (`page-reveal-*`, `hero-rise`, `price-alert-in`); no new infinite animation on page surfaces apart from existing atlas ambience |
| A7 | Hidden tab pauses | Boot visibility script toggles `boot-paused` + pauses SVG SMIL; `boot-hidden` CSS pauses loops; polling only while visible | Boot source in `index.html`; QA observed `boot-hidden`; logic unchanged |
| A8 | Reduced motion complete fallback + override | Global reduced-motion rule collapses animations/transitions; `html.boot-reduced` kills Boot; React hook skips reveals; Settings override writes `flightly.motionOverride = "play"` / `boot-force-motion` | Code read; reduced motion path explicitly kept in CSS + Boot script |
| A9 | Old tab doesn't stay stale | `UpdateNotice` compares live entry asset to loaded one; 5-min interval + visibility; `?v=` cache-bust; V2 toast is light paper | Logic unchanged; component in App; QA saw settings & notice logic unchanged |
| A10 | Background refresh doesn't invent data | 90 s poll while visible; replacement only from validated fetch; errors surface in settings | `App.tsx` polling logic unchanged |
| A11 | Layout doesn't jump/overflow | `overflow-x: clip` on html/body; hero still in grid (not absolute); film frames in flow; long titles wrap; mobile grid uses `minmax(0, 1fr)` | QA: scrollWidth == clientWidth at 1440 & 390 on Overview, Routes, Analytics, Detail; 0 broken core images; 0 console errors |
| A12 | No retired character/motion assets | Round 01 Flux art, Bebas display and scanline/halftone motif removed; only six selected assets + derived WebPs in `public/reze/`; no `reze-loading` etc. in source | `public/reze` listing = clouds, sea, boot, smile, route, poster, grain, font; source scan no old asset keys |

## 2. What changed in V2

- **Boot**: dark scan-band film stage → **light film programme**; serif FLIGHTLY × REZE, Chinese loading line, honest ledger, inline REZE-003 still in cream film frame. No scanlines, no trail, no REC/24 FPS gimmicks. Contracts preserved: `#boot-splash`, `.boot-hidden`, `.boot-hidden-instant`, `.boot-paused`, `.boot-reduced`, `.boot-force-motion`, `window.__flightlyBootEffectiveReduced`; transition 480 ms.
- **Hero**: removed clip wipe, scanline crawl, moving scan band, giant white ticket; added `.hero-rise` stagger for copy/CTA/film still/departure strip, static cloud plate, static film still, FX-002 grain overlay at low opacity. The departure strip is a compact dark band in flow.
- **Page motion**: removed clip-path wipes; `page-reveal-*` = 10–16 px translate + opacity 420 ms.
- **Alert / assistant**: removed `!!` bubble, radar sweep, cut corners; alert enters with rise, state still changes from real state; assistant is static cream note.
- **Charts / map**: timelines preserved; chart palettes retuned for dark-indigo islands (pastel lines, cream text, gold target); map retuned to light aeronautical chart (ink labels, rose routes, cream chips).
- **New font**: Cormorant Garamond 500/600/600-italic; Bebas dependency removed.
- **Loop policy**: only tiny Boot dot breathing and existing atlas ambience remain; no looping decorative overlay on content.

## 3. Root-cause notes carried forward

1. **Boot must be HTML, not React** — the bundle/React arrives later than first paint; the static stage guarantees text and the loading still at first byte. The still is inlined because a separate image request would be late too.
2. **Honesty beats animation theatre** — no synthetic percentages, no auto-advancing steps, no fake alerts/forecasts; the Boot ledger shows the files actually read and the UI reads only stored observations.
3. **Reduced motion must be designed, not degraded** — every reveal has a final static state; nothing is hidden waiting for motion to finish.
4. **Real value transitions must be keyed by route** — avoids rolling one route's price into another when switching; preserved in `AnimatedPrice`.
5. **Map scenes own their timing** — the atlas activation/replay lifecycle is independent from page fades and was left intact while the chart paper changed.

## 4. Verification snapshot

- Typecheck exit 0; production build exit 0; 51 Python tests OK.
- Playwright on built preview (`http://127.0.0.1:4174`): overview/routes/analytics/detail load with 0 console/page errors; 5 rows; hero 1000×1415; route 1240; poster 1400; alert flat with route still 1240; dialogs and export work; Boot hidden after real load; mobile widths 390 = 390.
- Boot-only capture (JS blocked): inline image loaded; screenshot reviewed; ledger/no-percentage copy present.
- Full details, limits and screenshots: [`VISUAL_QA.md`](VISUAL_QA.md).
