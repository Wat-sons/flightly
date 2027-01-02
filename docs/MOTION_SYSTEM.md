# FLIGHTLY × REZE — motion system

This edition keeps the previous motion audit's invariants (static Boot, honest loading, finite page motion, reduced-motion override, hidden-tab pause, map lifecycle, real price animation, update notice) and gives them a film/manga vocabulary. The **real data contracts are unchanged**; nothing below invents progress or values.

## 1. Motion principles

1. **One idea per entrance.** Headline → tagline → lead → CTAs → meta rise in sequence; the key visual wipes in once; the ticket rises last. No looping "floating mascot".
2. **Loops are ambience only.** Scan band, scanline crawl, REC blink, loader dots, trail dash, radar sweep (in the Reze Assistant badge), slow drift on map atmosphere. They never gate data and never imply progress percentages.
3. **Real changes only.** `AnimatedPrice` animates only when a real value differs from the previous real value; the first render is static. Price readouts in the hero ticket, PriceChart, RouteDossier and RouteDetail are keyed by route id, so **switching routes snaps to the new route's real fare** instead of rolling one route's price into another; a same-route real value update still rolls over 480 ms. Page transitions never hide data for long.
4. **Reduced motion is a complete alternative**, not a dimmer. Under `prefers-reduced-motion: reduce` (and no explicit user override) everything lands on its final state immediately; Boot shows a static title card with a "reduced motion" chip.
5. **No interaction depends on an animation finishing.** Delays are cosmetic; all buttons work immediately.

## 2. Static Boot stage (`index.html`)

The stage is in the HTML (not React) so it paints from the first byte while JS/CSS bundles and data load.

| Layer | Behaviour | Timing |
| --- | --- | --- |
| `#boot-splash` background | night gradient + violet/crimson/blue radial air + halftone ::before + scanline ::after + giant outlined `REZE` | static |
| `.boot-trail-dash` / `.boot-plane-dot` | SVG dashed flight path offset loop | 2.8 s linear infinite (CSS; SMIL paused API is optional) |
| `.boot-rec-dot` | REC blink | 1.4 s steps(1) |
| `.boot-dot` / `.boot-loader-dot` | presence / ledger pulse | 1.6 s / 1.2 s |
| `.boot-file` | 4 real file rows fade up | 460 ms, stagger 160 ms + 90 ms × index |
| `.boot-file-trace::after` | thin read trace sweeps across each row | 2.2 s ease-in-out loop |
| `.boot-title` etc. | static Bebas title (no fake typewriter) | — |
| `.boot-reze-img` | Reze loading WebP (inline data URI) wipes in + very slow 6 px float | `boot-art-in` 900 ms at 80 ms; float 9 s infinite |
| `.boot-scan-band` | soft scan band crosses the film frame | 4.6 s linear infinite |
| `.boot-art-tag`, frame bars, reel/caption | static cinema furniture | — |

**No percentages.** The ledger lists `routes.json → latest.json → analytics.json → history/*.jsonl` (the real files the app reads), not simulated steps. Loading time depends on real network/data readiness.

**Hand-off.** `App` waits for `loadMonitorData()` (+ the warmed airport catalogue). After React commits, `hideBootSplash()` runs in two `requestAnimationFrame`s; CSS transitions `#boot-splash.boot-hidden` to opacity 0 / visibility hidden over **320 ms** (`boot-hidden-instant` disables it on first-load error). `bootSplash.ts` also pauses SVG SMIL (if any) and sets `aria-hidden`. On retry after an error, `showBootSplash()` removes the hidden classes and resumes.

**Hidden tab / reduced motion.**
- Head script resolves `flightly.language` and `flightly.motionOverride === "play"`; adds `boot-force-motion` or `boot-reduced`; sets `window.__flightlyBootEffectiveReduced`.
- `visibilitychange` adds `boot-paused`, which pauses all named loops and calls `svg.pauseAnimations()`.
- Under reduced motion (without override), named animations are `none`, the scan band is hidden, files/image/dots are at final opacity/transform, and transitions are disabled. A `REDUCED MOTION / 减少动态效果` chip is shown.
- `boot-hidden` also sets `animation-play-state: paused` on all loops so a hidden stage does not burn cycles.

**Bilingual.** EN/ZH spans inside the same stage toggle from `data-boot-lang` on `<html>`. Title/「炸弹女孩 / 空之领航员」, tagline, lead, ledger heading, film tags and footer are all present in both languages; no second paint needed.

## 3. Homepage (`OverviewPage`)

| Element | Motion | Timing / notes |
| --- | --- | --- |
| Page shell `.page-motion` | `page-reveal-atlas`: fade + translateY(12px) + bottom clip wipe | 420 ms |
| Kicker, H1 | `.hero-rise-1` | 760 ms from 90 ms |
| Tagline block | `.hero-rise-2` | from 170 ms |
| Lead paragraph | `.hero-rise-3` | from 250 ms |
| CTA row | `.hero-rise-4` | from 340 ms |
| Meta + boarding pass + stats | `.hero-rise-5` | from 440 ms |
| Mobile Reze card | `.hero-rise-3` | appears with the lead group, not as a floating loop |
| Desktop key visual | `.hero-art.reze-art-in`: clip wipe from right + scale 1.035→1 + fade | 900 ms, 120 ms delay; slow scanline overlay; optional `.reze-scan-move` band on desktop (8 s loop) |
| Tag strip / hazard tape | static |
| Map | **not** revealed by page load; IntersectionObserver drives the existing `pending → activation → idle` lifecycle, with `return` on coming back from another page and `focus` on route switch. Full activation is roughly 1.7–2.2 s (ocean → grid → land → origin → node → route draw → aircraft flight → destination ripple → fare chips). Ships as dark navy/violet with the same timing. |
| Route rows | `.route-row-reveal` staggered per row (`row-reveal` 420–480 ms, 32–38 ms step, from 150 ms) |
| Price comparison plot | clip-path reveal 820 ms + 180 ms delay |
| Hover / selection | colour/border transitions 180–260 ms; selected row notch; no layout-shifting motion |

The hero art is a static image (only its mask/entrance + slow scanline overlay move); Reze does not bob around while reading.

## 4. Other pages

- **Page transitions:** `.page-motion[data-page]` — routes slides/clip from 20 px right (420 ms); analytics fades + scales 0.994 + top clip (420 ms); detail rises 22 px (420 ms). All are finite and only transform/clip/opacity.
- **PageHeader:** `reze-art-in` wipe for the desktop bleed; mobile art card is static; no loop except none. Chapter number/kicker are static.
- **Route rows:** same reveal, selected state uses crimson notch + tint; target edit input appears without animation; delete confirm swaps buttons.
- **Drawers (`AtlasDrawer`, Settings, RouteForm):** `drawer-backdrop-enter` fade + backdrop blur; panel slides from 34 px with left clip wipe (`drawer-panel-in`); close reverses; `drawer-stagger` slides children in (existing behavior). Focus is moved/returned by the existing component logic.
- **Charts:** `.price-chart-plot` / `.comparison-chart-plot` clip wipe 800–820 ms; metric cells are static; `AnimatedPrice` rolls 480 ms only on real value change, with down/up flash via `--price-flash` (real directions).
- **PriceAlertBanner:** `.price-alert-in` rises 640 ms at 220 ms; no looping animation inside except the static "!!" badge; a crimson/violet top bar encodes state; `aria-live="polite"` announces real text. State is also carried by icon + label, not colour alone.
- **Reze Assistant:** radar sweep (9 s) only in `state="analyzing"`; `alert` shows a static `!`; others are static.
- **History archive:** `section-reveal` on detail logs; no row-level looping; observation/activity rows are static lists.
- **Detail page:** hero grid/route dashed line draw (920 ms + 760 ms), price card rise (560 ms + 190 ms), chart clip (430 ms delay), logs reveal (340 ms delay).
- **Empty / error:** Reze stills are static or one-shot; error screen has no continuous animations except the ambient blurred glows.
- **UpdateNotice:** `notice-in` rises from below; 5-min interval + visibility + cache-bust reload logic unchanged.
- **Background poll:** 90 s while visible; updates are in-place with `AnimatedPrice`; failures are shown in Settings/refresh state, never via fake data.

## 5. Motion tokens & CSS map

- Easing: `--ease-atlas: cubic-bezier(0.22, 0.72, 0.2, 1)`; `--ease-route: cubic-bezier(0.32, 0.06, 0.16, 1)`.
- Keyframes: existing page/row/route/atlas/drawer/chart/price/hero/notice + new `reze-scan-move`, `reze-flicker` (available; used sparingly), `reze-line-in`, `reze-art-in`; Boot has its own `boot-*` keyframes inside `index.html`.
- Utility classes: `.hero-rise*`, `.reze-art-in`, `.reze-scan-move`, `.reze-line-in`, `.price-alert-in`, `.sticker-in`, `.radar-sweep`, `.soft-pulse`; `.reze-flicker` is available as an optional subtle title flicker and is not applied globally to data.
- Infinite loops are limited to ambience (Boot scan/trail/REC/dots; hero scanline; radar in analyzing; map activation's own finite timeline). No looping page reveal or infinite spinner-after-load.

## 6. Reduced motion & override

- CSS media query collapses all animations/transitions (`0.01ms`, one iteration) unless the root has `.boot-force-motion` for the Boot stage; JS `usePrefersReducedMotion()` returns true unless the user explicitly chose "Play animations anyway" (stored in `flightly.motionOverride = "play"`).
- In reduced mode the React reveal animations finish immediately, map goes straight to `idle`, the hero/ticket/alert are visible at final state, and charts render (no clip reveal).
- Settings shows the system state and, when system reduced motion is on, lets the user override. The Boot stage shows its reduced-motion chip. Verified: with `REDUCED=1`, `document.getAnimations()` running = **0**, `html.boot-reduced`, map `data-motion="idle"`, 5 rows, ticket opacity 1, Boot hidden after data load.
- Boot-only audit: reduced mode `anims = 0`; normal desktop `anims = 15`; mobile `anims = 13` (all ambience/reveal loops). No missing images.

## 7. Known boundaries

- CSS page-reveal clip paths and the art masks rely on modern browsers (Chrome/Edge/Safari/Firefox current). `overflow-x: clip` + section `overflow-hidden` keep decorative bleed from producing scroll.
- SMIL pausing is best-effort; the visual trail is CSS-animated, so pausing works through `animation-play-state` regardless.
- Boot time is real I/O + font/catalog readiness; there is intentionally no minimum artificial hold and no progress percentage.
- Vision-model UI screenshot critique was unavailable late in the session (quota); DOM/geometry/timing and screenshots were verified by script — see `VISUAL_QA.md`.
