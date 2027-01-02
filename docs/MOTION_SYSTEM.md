# FLIGHTLY × REZE — REZE NIGHT FLIGHT (V2) motion system

V2 keeps the motion invariants proven in earlier editions (static first-byte Boot, honest loading, finite page motion, real-price-only animation, reduced-motion alternative, hidden-tab pause, map lifecycle, update notice) and replaces the dark film/scanline vocabulary with a **quiet summer-film** one: soft rises, gentle fades, no clip wipes and no looping scan bands over the artwork.

Real data contracts are unchanged; nothing below invents progress or values.

## 1. Principles

1. **One gentle entrance per section.** Copy rises in a short stagger (headline → lead → CTAs → meta); the film still fades/scales in once; the departure strip rises last. No looping character bob.
2. **Loops are ambience only.** The remaining loops are tiny breathing dots on the Boot file ledger and a very slow cloud/atmosphere drift where present. They never gate data and never imply progress.
3. **Only real changes animate.** `AnimatedPrice` still animates only when a real value differs from the previous real value; first render is static; route switches snap to the new route's fare (keyed by route id); a same-route real update rolls over 480 ms with a flash.
4. **Reduced motion is a complete alternative.** Under `prefers-reduced-motion: reduce` (without the user's explicit “play anyway” override) everything lands on its final state immediately; Boot is static. The Settings override `flightly.motionOverride = "play"` still works.
5. **No interaction depends on an animation finishing.** All buttons and links work immediately.
6. **Page transitions are soft fades.** The four `page-reveal-*` keyframes use a 10–16 px translate + opacity over 420 ms; the Round 01 clip-path wipes were removed.

## 2. Boot stage (`index.html`)

Static HTML/CSS, rendered before React and the JS bundle:

| Layer | V2 behaviour | Timing |
| --- | --- | --- |
| `#boot-splash` background | Warm paper with rose/lavender/sky radial washes + FX-002 grain at 6% (no scanline/halftone/neon) | static |
| `.boot-copy > *` | gentle rise + fade | 720 ms, stagger 60–390 ms |
| `.boot-reze-img` (inline REZE-003) | fade + 1.035→1 scale in | 900 ms |
| `.boot-rec-dot` / `.boot-dot` / `.boot-loader-dot` | small breathing pulse (honest “reading”, not % progress) | 1.1–1.8 s, paused when tab hidden |
| `.boot-file` ledger | four real file rows (`routes.json`, `latest.json`, `analytics.json`, `history/*.jsonl`) | static rows, dots breathe |
| `.boot-title` / `.boot-frame` / captions | static serif film-programme title + cream film frame | — |
| Boot-only language | head script resolves `flightly.language`; CSS hides `.boot-lang-en` or `.boot-lang-zh` | before first paint |

**No percentages, no fake steps.** Loading time depends on real data/catalogue readiness. `boot-hidden` fades opacity and visibility over 480 ms; `boot-hidden-instant` is used on first-load error. `bootSplash.ts` still sets `aria-hidden` and pauses any SVG SMIL; visibility-change scripts pause animations while hidden. Retry removes the hidden classes via `showBootSplash()`.

## 3. Components & cue timings

| Surface | Entrance / motion | Notes |
| --- | --- | --- |
| Hero (`RezeHero`) | `.hero-rise` 780 ms on kicker/title, lead, CTAs, meta, film still and departure strip (80–440 ms delays); cloud image static; optional `.hero-clouds` drift class exists but is not used on the hero | No scanline overlay; film still is static (no bob) |
| Page opener (`PageHeader`) | inherits `.page-motion` fade; no separate animation | clouds + grain are static |
| Section headings | page fade only | italic serif index, no motion gimmick |
| Route rows | existing `.route-row-reveal` (finite translate/fade); hover border/bg only | no rotating tickets |
| Charts | existing `.price-chart-plot` and comparison reveals preserved; Recharts animation off; real price flash only | dark indigo cinema islands; colors tuned for contrast |
| Atlas | all drag/zoom/replay lifecycle CSS untouched; palette is now a light aeronautical chart | `data-motion` lifecycle and replay control preserved |
| Price Alert | `.price-alert-in` 640 ms rise (matches hero-rise) | state still switches with real state; no `!!` bubble |
| Reze's note | static cream card; film-still crop | no radar sweep |
| Dossier drawer | existing drawer slide / stagger logic preserved; dossier stays dark indigo | Escape / scroll lock / focus return unchanged |
| Update notice | existing `.update-notice` notice-in 420 ms; light paper toast | logic unchanged |
| History rows | existing finite reveals | paper cards, no ticket clipping |

`price-delta-in` (320 ms) and `price-flash` (760 ms) keep their existing semantics and now use light-theme values on paper and dark-tone values on cinema islands.

## 4. Reduced motion & accessibility

- `html.boot-reduced` / `@media (prefers-reduced-motion: reduce)` disable all Boot animations/transitions.
- React `usePrefersReducedMotion()` skips page/row/hero reveals (hero still renders its final state; `.hero-rise` CSS is overridden in the global reduced-motion rule in `src/index.css`).
- `focus-ring` and `focus-ring-dark` remain; canvas backgrounds are light, ink text high-contrast; coral buttons use white text; dark islands use cream text.
- No new animation loops were added apart from the existing atlas ambience and Boot dot pulses; hidden-tab / visibility handling is unchanged.

## 5. What was removed from motion

- Boot scan band, scanline overlay, flight-trail dash/plane loop, halftone sheet, REC/reset decorations that were purely ornamental.
- Hero art clip-wipe, scanline crawl, moving scan band, rotating/“!!” alert badge and radar sweep.
- Page clip-path wipes.
- Bebas title + its eases; display type now uses Cormorant Garamond with system serif fallback.

See [`VISUAL_QA.md`](VISUAL_QA.md) for measured checks and [`ANIMATION_AUDIT.md`](ANIMATION_AUDIT.md) for the invariant audit.
