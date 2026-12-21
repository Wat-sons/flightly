/**
 * AERO — original sky navigator for FLIGHTLY / AERIAL JOURNAL.
 *
 * All character states and destination stamps are generated from one shared
 * vector definition so face, hair, uniform and palette stay consistent.
 * Run with: node scripts/generate-aero-assets.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "public/anime");

const C = {
  ink: "#243B57",
  inkDeep: "#1E324A",
  hairDark: "#7FA4C4",
  hairMid: "#B5D0E4",
  hairLight: "#E9F4FA",
  skin: "#FCE7DB",
  skinShade: "#F3C7B4",
  skinDeep: "#E5AD98",
  eyeTop: "#2D687F",
  eyeBottom: "#9AD9DC",
  white: "#FFFDF8",
  whiteShade: "#EEE6D8",
  navy: "#263B55",
  navyLight: "#3E5B7B",
  coral: "#F29B87",
  coralDeep: "#D97764",
  gold: "#F3D38A",
  goldDeep: "#D9B35F",
  blush: "#F4A995",
};

const MOODS = {
  welcome: { eye: "open", brow: "gentle", mouth: "smile", tilt: -2 },
  searching: { eye: "open", brow: "focus", mouth: "smile", tilt: 1 },
  analyzing: { eye: "open", brow: "focus", mouth: "smile", tilt: -1 },
  waiting: { eye: "closed", brow: "soft", mouth: "soft", tilt: -3 },
  empty: { eye: "open", brow: "raised", mouth: "small", tilt: 3 },
};

function write(rel, content) {
  const target = resolve(OUT, rel);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, "utf8");
}

function grad(id, stops, x1 = "0", y1 = "0", x2 = "1", y2 = "1") {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(
      ([offset, color, opacity]) =>
        `<stop offset="${offset}" stop-color="${color}"${
          opacity === undefined ? "" : ` stop-opacity="${opacity}"`
        }/>`,
    )
    .join("")}</linearGradient>`;
}

function radialGrad(id, stops, cx = "50%", cy = "50%", r = "60%") {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(
      ([offset, color, opacity]) =>
        `<stop offset="${offset}" stop-color="${color}"${
          opacity === undefined ? "" : ` stop-opacity="${opacity}"`
        }/>`,
    )
    .join("")}</radialGradient>`;
}

function characterDefs() {
  return `
    <defs>
      ${grad("hair", [
        ["0", "#EDF7FC"],
        ["0.36", "#C7DFEE"],
        ["0.72", "#A3C3DC"],
        ["1", "#7FA4C4"],
      ], "0.25", "0", "0.8", "1")}
      ${grad("hairBack", [
        ["0", "#C4DBEB"],
        ["0.55", "#93B6D3"],
        ["1", "#6F95B8"],
      ], "0", "0", "1", "1")}
      ${grad("face", [
        ["0", "#FFF4EC"],
        ["0.55", "#FCE5D8"],
        ["1", "#F5CBBA"],
      ], "0.2", "0", "0.9", "1")}
      ${grad("uniform", [
        ["0", "#FFFEFB"],
        ["0.55", "#FBF7EF"],
        ["1", "#EDE3D4"],
      ], "0", "0", "1", "1")}
      ${grad("uniformShade", [
        ["0", "#C6D9E8"],
        ["1", "#A7C3D9"],
      ], "0", "0", "1", "0")}
      ${grad("eye", [
        ["0", "#2B657C"],
        ["0.5", "#579FAF"],
        ["1", "#A6DEE0"],
      ], "0", "0", "0", "1")}
      ${grad("ticket", [
        ["0", "#FFFDF7"],
        ["1", "#F4ECDD"],
      ], "0", "0", "1", "1")}
      ${grad("goldGrad", [
        ["0", "#F8E3AE"],
        ["0.5", "#F3D38A"],
        ["1", "#DDB765"],
      ], "0", "0", "1", "1")}
      ${radialGrad("cheek", [
        ["0", "#F6AC9B", "0.52"],
        ["1", "#F6AC9B", "0"],
      ])}
      ${radialGrad("irisShine", [
        ["0", "#FFFFFF", "0.95"],
        ["1", "#FFFFFF", "0"],
      ])}
    </defs>`;
}

function cloud(x, y, s = 1, fill = "#FFFFFF", opacity = 0.72) {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${opacity}">
    <path d="M -104 26 C -124 26 -130 2 -108 -8 C -108 -34 -78 -48 -50 -36 C -42 -64 0 -74 24 -50 C 44 -68 82 -60 88 -30 C 112 -35 134 -18 130 4 C 150 8 148 30 122 32 Z" fill="${fill}"/>
    <path d="M -80 20 C -58 8 -32 10 -14 18 C 12 4 48 6 70 18 C 88 8 108 10 122 18" fill="none" stroke="#B9D6E8" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

function sun(x, y, r, warm = "#F8D9A2") {
  return `<g>
    <circle cx="${x}" cy="${y}" r="${r * 2.7}" fill="url(#sunGlow)"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${warm}" opacity="0.95"/>
    <circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#FFF1CE" opacity="0.75"/>
  </g>`;
}

/* ------------------------------------------------------------------ */
/* AERO character — 600 x 720 local canvas, three-quarter profile      */
/* facing right toward the window.                                     */
/* ------------------------------------------------------------------ */

function aeroBody() {
  return `
  <g id="aero-body">
    <!-- long back hair -->
    <path d="M 318 82 C 244 78 182 114 160 186 C 138 254 124 332 132 426 C 138 504 120 594 92 700 L 224 720 C 240 640 252 588 252 520 C 254 456 236 404 214 362 C 190 316 192 250 218 200 C 238 160 276 126 318 82 Z"
      fill="url(#hairBack)" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 206 330 C 176 410 164 500 166 596 C 186 540 214 470 244 414 Z" fill="url(#hairBack)" stroke="${C.ink}" stroke-width="3" opacity="0.96"/>
    <path d="M 224 420 C 204 486 194 552 196 632" fill="none" stroke="#6C93B5" stroke-width="2.4" opacity="0.6" stroke-linecap="round"/>
    <path d="M 252 250 C 236 300 232 356 244 410" fill="none" stroke="#EAF5FB" stroke-width="4" opacity="0.55" stroke-linecap="round"/>

    <!-- neck -->
    <path d="M 332 330 C 338 370 340 402 336 432 L 412 438 C 408 402 410 372 416 342 Z" fill="url(#face)" stroke="${C.ink}" stroke-width="3.4"/>
    <path d="M 346 352 C 362 378 392 382 414 360 L 414 384 C 388 398 362 390 344 372 Z" fill="${C.skinShade}" opacity="0.55"/>

    <!-- jacket / torso -->
    <path d="M 320 420 C 250 424 188 452 152 504 C 122 548 108 634 100 720 L 542 720 C 532 632 516 550 486 504 C 450 452 392 424 320 420 Z"
      fill="url(#uniform)" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 168 496 C 136 556 120 642 112 720 L 208 720 C 208 632 224 558 258 500 Z" fill="url(#uniformShade)" opacity="0.4"/>
    <path d="M 462 470 C 492 528 510 618 516 720 L 540 720 C 532 630 516 548 486 500 Z" fill="#F6D9C6" opacity="0.35"/>
    <path d="M 260 438 C 232 500 220 590 220 720" fill="none" stroke="#D8CBBA" stroke-width="2.4" opacity="0.7"/>
    <path d="M 430 442 C 458 500 474 592 478 720" fill="none" stroke="#D8CBBA" stroke-width="2.4" opacity="0.7"/>

    <!-- shirt + lapels -->
    <path d="M 318 416 L 404 420 L 398 566 L 356 640 L 324 566 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="2.6"/>
    <path d="M 318 416 L 258 436 L 292 540 L 346 634 L 360 560 L 326 490 Z" fill="${C.navy}" stroke="${C.inkDeep}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M 402 420 L 464 446 L 432 538 L 370 634 L 356 560 L 398 490 Z" fill="${C.navy}" stroke="${C.inkDeep}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M 326 492 L 356 560 L 344 614" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.75"/>
    <path d="M 398 492 L 358 560 L 370 614" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.75"/>

    <!-- shirt collar -->
    <path d="M 322 408 C 338 432 378 440 406 418 L 416 442 C 386 468 334 462 308 432 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 334 430 C 350 446 380 448 398 434" fill="none" stroke="#E1D6C5" stroke-width="2"/>

    <!-- coral neck ribbon -->
    <g stroke="#A95647" stroke-width="2.2" stroke-linejoin="round">
      <path d="M 360 452 C 324 430 306 448 324 460 C 306 476 330 492 360 468 Z" fill="${C.coral}"/>
      <path d="M 360 452 C 396 432 414 450 396 462 C 412 476 390 492 360 468 Z" fill="${C.coral}"/>
      <path d="M 356 466 C 344 500 334 524 322 548 L 342 544 L 354 566 L 366 480 Z" fill="${C.coral}"/>
      <path d="M 370 468 C 382 500 392 526 404 548 L 386 546 L 374 566 L 362 482 Z" fill="${C.coral}"/>
    </g>
    <circle cx="362" cy="460" r="11" fill="${C.coral}" stroke="#A95647" stroke-width="2.2"/>
    <circle cx="362" cy="460" r="3.4" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1"/>

    <!-- left epaulette -->
    <g transform="rotate(11 220 478)">
      <rect x="174" y="466" width="96" height="22" rx="9" fill="${C.navy}" stroke="${C.inkDeep}" stroke-width="2.4"/>
      <path d="M 238 470 V 484 M 251 470 V 484 M 264 470 V 484" stroke="${C.gold}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="192" cy="477" r="4" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1"/>
    </g>

    <!-- wing pin + buttons -->
    <g transform="translate(288 546)">
      <path d="M 0 0 C 10 -12 28 -14 40 -6 C 28 0 14 6 0 12 Z" fill="url(#goldGrad)" stroke="${C.goldDeep}" stroke-width="1.2"/>
      <path d="M 4 6 C 14 6 24 8 32 12 C 22 16 10 16 0 12 Z" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1.1"/>
      <circle cx="4" cy="7" r="4" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1"/>
    </g>
    <g fill="url(#goldGrad)" stroke="${C.goldDeep}" stroke-width="1.4">
      <circle cx="357" cy="578" r="6"/>
      <circle cx="361" cy="618" r="6"/>
      <circle cx="365" cy="658" r="6"/>
    </g>

    <!-- boarding pass tucked in the pocket -->
    <g transform="rotate(-4 460 572)">
      <path d="M 420 548 L 492 542 L 500 604 L 430 612 Z" fill="url(#ticket)" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M 423 562 L 494 556 L 496 570 L 425 576 Z" fill="${C.coral}" opacity="0.82"/>
      <path d="M 436 588 H 476 M 436 597 H 466" stroke="${C.navyLight}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <circle cx="482" cy="590" r="7" fill="none" stroke="${C.goldDeep}" stroke-width="1.4"/>
      <path d="M 478 590 L 481 593 L 487 586" fill="none" stroke="${C.goldDeep}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>`;
}

function aeroHead(state) {
  const mood = MOODS[state] ?? MOODS.welcome;
  const eye =
    mood.eye === "closed"
      ? `
        <path d="M 366 248 C 378 260 398 262 414 246" fill="none" stroke="${C.ink}" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M 376 258 L 372 264 M 388 262 L 387 269 M 400 262 L 402 268" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 368 232 C 384 224 402 224 416 232" fill="none" stroke="#8AA8C2" stroke-width="3" stroke-linecap="round"/>`
      : `
        <path d="M 366 248 C 374 233 399 229 414 241 C 411 253 397 261 381 259 C 374 258 369 254 366 248 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="2.2"/>
        <circle cx="393" cy="246" r="10.5" fill="url(#eye)"/>
        <circle cx="394" cy="246" r="4.6" fill="${C.inkDeep}"/>
        <circle cx="390" cy="242" r="3" fill="#FFFFFF" opacity="0.95"/>
        <circle cx="398" cy="250" r="1.4" fill="#FFFFFF" opacity="0.8"/>
        <path d="M 364 248 C 374 228 400 223 417 237" fill="none" stroke="${C.ink}" stroke-width="4.8" stroke-linecap="round"/>
        <path d="M 417 237 L 426 231" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M 380 260 C 392 264 404 262 412 254" fill="none" stroke="#C58A7C" stroke-width="1.8" opacity="0.6" stroke-linecap="round"/>`;

  const brow =
    mood.brow === "focus"
      ? `<path d="M 368 222 C 382 212 402 212 418 220" fill="none" stroke="#7E9DBA" stroke-width="3.4" stroke-linecap="round"/><path d="M 418 220 L 424 216" stroke="#7E9DBA" stroke-width="3" stroke-linecap="round"/>`
      : mood.brow === "raised"
        ? `<path d="M 366 220 C 380 206 402 204 420 214" fill="none" stroke="#7E9DBA" stroke-width="3.2" stroke-linecap="round"/>`
        : `<path d="M 368 222 C 382 212 402 212 416 220" fill="none" stroke="#7E9DBA" stroke-width="3.2" stroke-linecap="round"/>`;

  const mouth =
    mood.mouth === "small"
      ? `<path d="M 418 322 C 424 326 431 325 436 319" fill="none" stroke="#B96154" stroke-width="2.8" stroke-linecap="round"/>`
      : mood.mouth === "soft"
        ? `<path d="M 416 321 C 423 326 431 325 437 319" fill="none" stroke="#B96154" stroke-width="2.8" stroke-linecap="round"/>`
        : `<path d="M 414 319 C 422 328 434 327 440 317" fill="none" stroke="#B96154" stroke-width="3" stroke-linecap="round"/>
           <path d="M 419 330 C 425 334 432 333 437 329" fill="none" stroke="#E5A28F" stroke-width="1.8" opacity="0.7" stroke-linecap="round"/>`;

  return `
  <g transform="rotate(${mood.tilt} 330 360)">
    <!-- face silhouette -->
    <path d="M 315 145 C 372 142 422 174 438 220 C 446 240 443 252 449 266 C 454 276 464 284 462 290 C 458 296 447 296 440 294 C 442 302 442 310 436 316 C 440 322 440 330 432 335 C 422 348 400 358 372 358 C 330 360 285 345 260 315 C 232 282 225 230 245 190 C 262 158 286 146 315 145 Z"
      fill="url(#face)" stroke="${C.ink}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- cheek and jaw shading -->
    <ellipse cx="406" cy="296" rx="24" ry="12" fill="url(#cheek)"/>
    <path d="M 276 292 C 296 326 332 346 374 350 C 336 352 298 338 270 310 Z" fill="${C.skinShade}" opacity="0.5"/>
    <path d="M 446 292 C 450 298 448 302 442 303" fill="none" stroke="#D99A88" stroke-width="1.8" stroke-linecap="round"/>
    ${eye}
    ${brow}
    ${mouth}
    <!-- soft gold rim light on the profile -->
    <path d="M 434 196 C 450 224 452 252 458 276 C 460 284 462 288 460 292" fill="none" stroke="${C.gold}" stroke-width="2.6" opacity="0.65" stroke-linecap="round"/>

    <!-- front hair sweep / bangs -->
    <path d="M 232 210 C 224 140 264 84 326 76 C 388 68 438 102 452 160 C 458 188 450 210 434 224 C 428 196 410 176 384 166 C 366 198 332 216 292 220 C 268 222 246 218 232 210 Z"
      fill="url(#hair)" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 300 84 C 286 118 290 152 306 176 C 320 156 328 126 330 94 Z" fill="url(#hair)" opacity="0.9"/>
    <path d="M 430 198 C 448 218 452 242 446 268 C 440 248 432 224 416 204 Z" fill="url(#hair)" stroke="${C.ink}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M 380 172 C 392 192 398 214 398 236" fill="none" stroke="#7EA2C2" stroke-width="2.2" opacity="0.65" stroke-linecap="round"/>
    <path d="M 288 118 C 278 144 280 170 292 194" fill="none" stroke="#FFFFFF" stroke-width="4.5" opacity="0.55" stroke-linecap="round"/>
    <path d="M 342 92 C 372 92 396 104 414 124" fill="none" stroke="#FFFFFF" stroke-width="4.5" opacity="0.55" stroke-linecap="round"/>
    <path d="M 428 136 C 444 158 450 182 446 204" fill="none" stroke="${C.gold}" stroke-width="2.8" opacity="0.75" stroke-linecap="round"/>
    <!-- back-of-head side lock -->
    <path d="M 236 208 C 208 256 204 314 214 372 C 230 338 246 304 272 278 C 256 254 244 230 236 208 Z" fill="url(#hairBack)" stroke="${C.ink}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- ahoge -->
    <path d="M 326 82 C 312 42 342 22 370 34 C 346 46 342 64 352 90 Z" fill="url(#hair)" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- aviation headset -->
    <path d="M 304 252 C 256 202 250 122 302 92 C 342 68 398 80 424 118" fill="none" stroke="${C.ink}" stroke-width="17" stroke-linecap="round"/>
    <path d="M 304 252 C 256 202 250 122 302 92 C 342 68 398 80 424 118" fill="none" stroke="${C.white}" stroke-width="11.5" stroke-linecap="round"/>
    <path d="M 304 252 C 256 202 250 122 302 92 C 342 68 398 80 424 118" fill="none" stroke="${C.coral}" stroke-width="2.6" opacity="0.75" stroke-linecap="round"/>
    <g transform="translate(306 268) rotate(-10)">
      <ellipse cx="0" cy="0" rx="39" ry="47" fill="${C.white}" stroke="${C.ink}" stroke-width="4"/>
      <ellipse cx="2" cy="0" rx="27" ry="34" fill="${C.navy}" stroke="${C.inkDeep}" stroke-width="2.4"/>
      <ellipse cx="-4" cy="-8" rx="10" ry="18" fill="${C.navyLight}" opacity="0.55"/>
      <path d="M -16 4 C -6 -8 10 -10 22 -2 C 10 4 -4 10 -16 16 Z" fill="${C.gold}" opacity="0.9"/>
      <circle cx="22" cy="22" r="5" fill="${C.coral}" stroke="${C.white}" stroke-width="1.6"/>
    </g>
    <path d="M 322 300 C 358 350 414 362 446 342" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 322 300 C 358 350 414 362 446 342" fill="none" stroke="${C.white}" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
    <g transform="translate(450 338)">
      <circle r="9" fill="${C.inkDeep}" stroke="${C.white}" stroke-width="2"/>
      <circle r="3.4" fill="${C.coral}"/>
    </g>

    <!-- warm rim on hair -->
    <path d="M 436 148 C 450 172 456 196 452 220" fill="none" stroke="${C.gold}" stroke-width="3.4" opacity="0.8" stroke-linecap="round"/>
  </g>`;
}

function aeroBraid() {
  const nodes = [
    [326, 318, 24],
    [352, 356, 25],
    [376, 398, 25],
    [398, 442, 25],
    [414, 486, 25],
    [422, 530, 24],
  ];
  return `
  <g>
    ${nodes
      .map(
        ([x, y, rot], index) => `
      <g transform="translate(${x} ${y}) rotate(${rot})">
        <path d="M -17 0 C -19 -17 -1 -28 18 -20 C 28 -2 20 22 0 27 C -11 24 -17 13 -17 0 Z" fill="url(#hair)" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M -6 -12 C 2 -16 11 -14 15 -6" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.55" stroke-linecap="round"/>
        ${index % 2 === 0 ? `<path d="M 3 12 C 9 8 14 2 15 -5" fill="none" stroke="#7FA4C4" stroke-width="1.8" opacity="0.65" stroke-linecap="round"/>` : ""}
      </g>`,
      )
      .join("")}
    <g transform="translate(425 558) rotate(8)">
      <rect x="-22" y="-9" width="44" height="18" rx="9" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="2"/>
      <path d="M -11 -9 V 9 M 0 -9 V 9 M 11 -9 V 9" stroke="${C.white}" stroke-width="2" opacity="0.7"/>
    </g>
    <path d="M 438 566 C 430 612 442 652 462 680 C 464 640 464 604 456 568 Z" fill="url(#hairBack)" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M 446 592 C 446 624 450 650 458 668" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
  </g>`;
}

function aeroCharacter(state = "welcome") {
  return `<g>${aeroBody()}${aeroHead(state)}${aeroBraid()}</g>`;
}

/* ------------------------------------------------------------------ */
/* State scenes — 560 x 560 cards                                      */
/* ------------------------------------------------------------------ */

const STATE_SCENES = {
  searching: {
    sky: ["#5E9CC7", "#A7D4EA", "#F8E5C6", "#F7C4A4"],
    sun: [432, 336, 64, "#FBE2B2"],
    clouds: [
      [150, 300, 0.72, "#FFFFFF", 0.72],
      [410, 232, 0.86, "#FFF8EF", 0.75],
      [300, 392, 1.2, "#FFF4E9", 0.55],
    ],
    label: "searching",
  },
  analyzing: {
    sky: ["#5A98C2", "#9CCEE7", "#F4E6D5", "#F4C9AE"],
    sun: [440, 330, 62, "#FCE6BD"],
    clouds: [
      [170, 320, 0.7, "#FFFFFF", 0.68],
      [420, 250, 0.8, "#FFF9F0", 0.72],
      [286, 400, 1.15, "#FFF2E6", 0.5],
    ],
    label: "analyzing",
  },
  waiting: {
    sky: ["#6A9BC5", "#B7D6E9", "#F5DFD6", "#F8D3B9"],
    sun: [430, 350, 58, "#FCE4C2"],
    clouds: [
      [160, 286, 0.8, "#FFFFFF", 0.7],
      [430, 260, 0.72, "#FFF8EF", 0.72],
      [300, 388, 1.2, "#FFF0E6", 0.52],
    ],
    label: "waiting",
  },
  empty: {
    sky: ["#78ABD0", "#C2E0EF", "#F6ECDD", "#F8D8C0"],
    sun: [436, 350, 54, "#FCEBCB"],
    clouds: [
      [150, 300, 0.82, "#FFFFFF", 0.76],
      [420, 246, 0.8, "#FFFBF4", 0.76],
      [300, 400, 1.25, "#FFF6EE", 0.62],
    ],
    label: "empty",
  },
};

function stateDefs(scene) {
  return `
    ${characterDefs()}
    <defs>
      ${grad("sky", [
        ["0", scene.sky[0]],
        ["0.4", scene.sky[1]],
        ["0.76", scene.sky[2]],
        ["1", scene.sky[3]],
      ], "0.1", "0", "0.35", "1")}
      ${grad("cardBg", [
        ["0", "#FBF6EC"],
        ["0.55", "#F4ECE1"],
        ["1", "#EFE3D5"],
      ], "0", "0", "1", "1")}
      ${radialGrad("sunGlow", [
        ["0", "#FFF2CE", "0.92"],
        ["0.45", "#F8D7A6", "0.42"],
        ["1", "#F8D7A6", "0"],
      ], "50%", "50%", "50%")}
      ${radialGrad("vignette", [
        ["0", "#FFFFFF", "0"],
        ["0.68", "#263B55", "0"],
        ["1", "#263B55", "0.2"],
      ], "50%", "42%", "76%")}
      <clipPath id="cardClip"><rect width="560" height="560" rx="46"/></clipPath>
    </defs>`;
}

function aeroProps(state) {
  if (state === "searching") {
    return `
    <g>
      <!-- radar sweep -->
      <g transform="translate(430 158)" opacity="0.7">
        <circle r="44" fill="none" stroke="${C.white}" stroke-width="1.6" stroke-dasharray="3 6"/>
        <circle r="64" fill="none" stroke="${C.white}" stroke-width="1.3" stroke-dasharray="3 8" opacity="0.7"/>
        <path d="M 0 0 L 30 -34 A 46 46 0 0 1 44 8 Z" fill="${C.coral}" opacity="0.32"/>
        <circle cx="22" cy="-26" r="4" fill="${C.gold}" stroke="${C.white}" stroke-width="1.4"/>
        <circle cx="-30" cy="18" r="3" fill="${C.white}" opacity="0.9"/>
      </g>
      <!-- folded route map -->
      <g transform="translate(430 436) rotate(-7)">
        <path d="M -62 -52 L 18 -64 L 68 -48 L 58 48 L -18 60 L -68 44 Z" fill="#FFFDF6" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M -62 -52 L -18 60 M 18 -64 L 58 48" fill="none" stroke="#D9CDBB" stroke-width="1.8"/>
        <path d="M -48 10 C -18 -24 12 22 40 -14" fill="none" stroke="${C.coralDeep}" stroke-width="2.2" stroke-dasharray="4 5" stroke-linecap="round"/>
        <circle cx="-48" cy="10" r="5" fill="${C.navy}"/>
        <circle cx="40" cy="-14" r="5" fill="${C.coral}"/>
        <path d="M 34 -20 L 48 -17 L 42 -8 Z" fill="${C.navy}"/>
        <g transform="translate(-36 12) rotate(-8)" opacity="0.9">
          <circle r="25" fill="rgba(220,238,245,0.55)" stroke="${C.ink}" stroke-width="3"/>
          <path d="M 14 14 L 34 34" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
          <circle r="17" fill="none" stroke="${C.gold}" stroke-width="1.8" opacity="0.8"/>
        </g>
      </g>
    </g>`;
  }
  if (state === "analyzing") {
    return `
    <g>
      <g transform="translate(434 160)" opacity="0.72">
        <circle r="42" fill="none" stroke="${C.white}" stroke-width="1.5" stroke-dasharray="2 6"/>
        <circle r="60" fill="none" stroke="${C.white}" stroke-width="1.2" stroke-dasharray="2 8" opacity="0.7"/>
        <path d="M 0 -26 L 8 -8 L 26 0 L 8 8 L 0 26 L -8 8 L -26 0 L -8 -8 Z" fill="none" stroke="${C.gold}" stroke-width="2"/>
        <circle r="4" fill="${C.coral}"/>
      </g>
      <!-- fare notebook -->
      <g transform="translate(424 450) rotate(6)">
        <rect x="-60" y="-66" width="120" height="132" rx="8" fill="#FFFDF6" stroke="${C.ink}" stroke-width="3"/>
        <rect x="-60" y="-66" width="18" height="132" rx="8" fill="${C.coral}" opacity="0.85"/>
        <path d="M -34 -38 H 42 M -34 -20 H 42 M -34 -2 H 42 M -34 16 H 30 M -34 34 H 36" stroke="#CFC4B2" stroke-width="2" stroke-linecap="round"/>
        <path d="M -36 34 C -18 22 4 38 24 20 C 32 12 40 10 46 6" fill="none" stroke="${C.navy}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="-36" cy="34" r="4.4" fill="${C.coral}"/>
        <circle cx="46" cy="6" r="4.4" fill="${C.gold}"/>
        <g transform="translate(22 54) rotate(-32)">
          <rect x="-4" y="-34" width="10" height="58" rx="4" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1.6"/>
          <path d="M -4 24 L 1 36 L 6 24 Z" fill="${C.navy}"/>
          <rect x="-4" y="-40" width="10" height="10" rx="3" fill="${C.coral}"/>
        </g>
      </g>
    </g>`;
  }
  if (state === "waiting") {
    return `
    <g>
      <!-- paper cup + steam -->
      <g transform="translate(446 462)">
        <ellipse cx="0" cy="58" rx="56" ry="14" fill="rgba(38,59,85,0.14)"/>
        <ellipse cx="0" cy="52" rx="52" ry="11" fill="#FFFDF8" stroke="${C.ink}" stroke-width="2.6"/>
        <path d="M -40 -30 L 40 -30 L 31 46 C 29 55 -29 55 -31 46 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="3"/>
        <path d="M -37 -6 L 37 -6 L 34 20 L -34 20 Z" fill="${C.coral}" opacity="0.88"/>
        <path d="M -30 30 L 30 30" stroke="${C.gold}" stroke-width="3" opacity="0.9"/>
        <ellipse cx="0" cy="-30" rx="40" ry="11" fill="#F6E4D1" stroke="${C.ink}" stroke-width="2.8"/>
        <ellipse cx="0" cy="-30" rx="31" ry="7" fill="#C9865D"/>
        <path d="M -16 -52 C -24 -68 -6 -74 -12 -90 M 4 -52 C -4 -68 14 -74 8 -92 M 22 -52 C 16 -66 30 -72 26 -86" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" opacity="0.8"/>
      </g>
      <!-- small cloud sprig -->
      <g transform="translate(438 250)" opacity="0.9">
        <path d="M -32 8 C -42 -8 -24 -20 -10 -12 C -4 -28 20 -28 24 -10 C 38 -14 48 2 36 12 Z" fill="#FFFFFF" stroke="${C.ink}" stroke-width="2.2"/>
      </g>
    </g>`;
  }
  if (state === "empty") {
    return `
    <g>
      <!-- paper plane with a looping trail -->
      <path d="M 392 386 C 410 356 428 372 438 394 C 448 416 456 432 480 422 C 500 414 514 392 502 376" fill="none" stroke="${C.white}" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round" opacity="0.85"/>
      <g transform="translate(470 386) rotate(-14)">
        <path d="M -34 6 L 34 -22 L 8 26 L -2 6 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M -34 6 L 34 -22 L -2 6 Z" fill="${C.whiteShade}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M -2 6 L 8 26" stroke="${C.coralDeep}" stroke-width="2.6" stroke-linecap="round"/>
      </g>
      <!-- blank boarding pass -->
      <g transform="translate(424 492) rotate(-5)">
        <path d="M -58 -38 L 58 -38 L 58 38 L -58 38 Z" fill="#FFFDF6" stroke="${C.ink}" stroke-width="2.8" stroke-dasharray="6 5"/>
        <path d="M -58 -8 H 58" stroke="#D9CDBB" stroke-width="1.8" stroke-dasharray="3 5"/>
        <path d="M -36 -22 H 6 M -36 8 H 26 M -36 22 H 6" stroke="#CFC4B2" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="36" cy="14" r="13" fill="none" stroke="${C.gold}" stroke-width="2.2" stroke-dasharray="3 3"/>
        <path d="M 30 14 L 35 19 L 43 9" fill="none" stroke="${C.gold}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;
  }
  return "";
}

function stateCard(state) {
  const scene = STATE_SCENES[state];
  const isSearching = state === "searching";
  const isAnalyzing = state === "analyzing";
  const isWaiting = state === "waiting";
  const isClosed = state === "waiting" || state === "empty";
  const [sx, sy, sr, swarm] = scene.sun;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 560" width="560" height="560" role="img" aria-label="AERO — ${state}">
    ${stateDefs(scene)}
    <g clip-path="url(#cardClip)">
      <rect width="560" height="560" fill="url(#cardBg)"/>
      <rect x="0" y="0" width="560" height="560" fill="#FBF5EA"/>
      <path d="M 52 520 L 52 252 C 52 124 152 38 280 38 C 408 38 508 124 508 252 L 508 520 Z" fill="url(#sky)" stroke="${C.ink}" stroke-width="3"/>
      <path d="M 76 520 L 76 256 C 76 144 164 62 280 62 C 396 62 484 144 484 256 L 484 520 Z" fill="none" stroke="#FFFDF8" stroke-width="14" opacity="0.92"/>
      ${sun(sx, sy, sr, swarm)}
      ${scene.clouds.map(([x, y, s, f, o]) => cloud(x, y, s, f, o)).join("")}
      <!-- horizon cloud bank -->
      <path d="M 40 470 C 120 436 190 458 260 444 C 330 430 390 452 520 418 L 520 560 L 40 560 Z" fill="#FFF5EA" opacity="0.72"/>
      <path d="M 40 500 C 130 466 208 486 284 470 C 366 454 432 476 520 448 L 520 560 L 40 560 Z" fill="#FBE5D4" opacity="0.9"/>
      <!-- window inner shadow -->
      <path d="M 76 256 C 76 144 164 62 280 62 C 396 62 484 144 484 256 L 484 330 L 76 330 Z" fill="${C.navy}" opacity="0.07"/>
      <!-- decorative route arc -->
      <path d="M 96 196 C 190 118 344 104 468 150" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-dasharray="3 7" stroke-linecap="round" opacity="0.78"/>
      <g transform="translate(452 144) rotate(12)">
        <path d="M 0 0 L 17 -6 L 6 12 L 3 3 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>
      </g>
      <!-- AERO -->
      <g transform="translate(82 92) scale(0.66)">${aeroCharacter(state)}</g>
      ${aeroProps(state)}
      <!-- paper grain and vignette -->
      <rect width="560" height="560" fill="url(#vignette)"/>
      <rect x="1.5" y="1.5" width="557" height="557" rx="45" fill="none" stroke="rgba(38,59,85,0.16)" stroke-width="3"/>
    </g>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Hero — AERO by the sunset window, 760 x 860                         */
/* ------------------------------------------------------------------ */

function heroScene() {
  const sky = ["#4F7CAE", "#7FAED1", "#F0C6AE", "#F29B87"];
  const defs = `
    ${characterDefs()}
    <defs>
      ${grad("sky", [
        ["0", sky[0]],
        ["0.4", sky[1]],
        ["0.72", sky[2]],
        ["1", sky[3]],
      ], "0.15", "0", "0.4", "1")}
      ${grad("cabin", [
        ["0", "#FBF5EB"],
        ["0.55", "#F4E9DA"],
        ["1", "#EBDCC9"],
      ], "0", "0", "1", "1")}
      ${grad("sill", [
        ["0", "#FFFDF8"],
        ["1", "#E8D9C2"],
      ], "0", "0", "0", "1")}
      ${radialGrad("sunGlow", [
        ["0", "#FFF4D5", "0.95"],
        ["0.4", "#F9D5A0", "0.55"],
        ["1", "#F9D5A0", "0"],
      ], "50%", "50%", "50%")}
      ${radialGrad("vignette", [
        ["0", "#263B55", "0"],
        ["0.72", "#263B55", "0"],
        ["1", "#263B55", "0.28"],
      ], "48%", "42%", "78%")}
      <clipPath id="heroClip"><rect width="760" height="860" rx="40"/></clipPath>
    </defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 860" width="760" height="860" role="img" aria-label="AERO, the FLIGHTLY sky navigator, looking out of an airplane window at sunset">
    ${defs}
    <g clip-path="url(#heroClip)">
      <rect width="760" height="860" fill="url(#cabin)"/>
      <!-- cabin wall panels and warm light -->
      <path d="M 0 92 H 760 M 0 118 H 760" stroke="${C.ink}" stroke-width="1.4" opacity="0.1"/>
      <path d="M 40 0 C 22 240 32 600 84 860" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.55"/>
      <ellipse cx="132" cy="200" rx="130" ry="180" fill="#FFFFFF" opacity="0.28"/>
      <ellipse cx="690" cy="640" rx="170" ry="200" fill="${C.coral}" opacity="0.08"/>

      <!-- airplane window -->
      <path d="M 118 720 L 118 318 C 118 148 244 54 424 54 C 604 54 730 148 730 318 L 730 720 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="4"/>
      <path d="M 142 720 L 142 322 C 142 166 254 82 424 82 C 594 82 706 166 706 322 L 706 720 Z" fill="url(#sky)" stroke="${C.ink}" stroke-width="3.4"/>
      <path d="M 158 720 L 158 326 C 158 180 264 100 424 100 C 584 100 690 180 690 326 L 690 720 Z" fill="none" stroke="#FFFDF8" stroke-width="10" opacity="0.7"/>
      ${sun(588, 474, 70, "#FBE4B7")}
      ${cloud(250, 258, 0.9, "#FFFFFF", 0.58)}
      ${cloud(566, 292, 1.05, "#FFF6EA", 0.72)}
      ${cloud(400, 372, 1.35, "#FFF3E6", 0.5)}
      ${cloud(620, 604, 0.92, "#FDEBDD", 0.88)}
      ${cloud(238, 612, 1.0, "#FFF1E6", 0.82)}
      <!-- horizon cloud sea + distant wing -->
      <path d="M 140 548 C 250 500 350 536 448 510 C 544 486 622 512 708 478 L 708 720 L 140 720 Z" fill="#FDE8D8" opacity="0.82"/>
      <path d="M 140 596 C 260 552 360 586 474 558 C 574 534 654 558 708 538 L 708 720 L 140 720 Z" fill="#F8D6C1" opacity="0.9"/>
      <path d="M 592 648 L 706 602 L 706 632 L 622 660 L 706 694 L 706 720 L 592 676 Z" fill="${C.navy}" opacity="0.78"/>
      <path d="M 592 648 L 706 602" stroke="${C.gold}" stroke-width="2" opacity="0.55"/>

      <!-- dotted sky route + tiny plane -->
      <path d="M 192 232 C 308 146 484 116 626 172" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-dasharray="3 8" stroke-linecap="round" opacity="0.82"/>
      <g transform="translate(604 160) rotate(15)">
        <path d="M 0 0 L 24 -9 L 9 17 L 4 4 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
      </g>
      <!-- glass reflection -->
      <path d="M 178 318 C 178 190 272 116 424 112" fill="none" stroke="#FFFFFF" stroke-width="10" opacity="0.3" stroke-linecap="round"/>
      <path d="M 204 380 C 206 290 250 218 320 176" fill="none" stroke="#FFFFFF" stroke-width="4" opacity="0.35" stroke-linecap="round"/>

      <!-- window sill -->
      <rect x="96" y="700" width="592" height="64" rx="18" fill="url(#sill)" stroke="${C.ink}" stroke-width="3.4"/>
      <rect x="96" y="700" width="592" height="16" rx="8" fill="#FFFFFF" opacity="0.65"/>
      <path d="M 124 748 H 660" stroke="${C.ink}" stroke-width="1.4" opacity="0.12"/>
      <!-- small model plane on the sill -->
      <g transform="translate(640 700) rotate(-8)">
        <path d="M -28 8 L 28 -8 L 6 14 L -2 6 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 28 -8 L 38 -4 L 20 0 Z" fill="${C.coral}" stroke="${C.ink}" stroke-width="1.4" stroke-linejoin="round"/>
      </g>

      <!-- AERO -->
      <g transform="translate(22 148) scale(1.02)">${aeroCharacter("welcome")}</g>

      <!-- foreground corner motif: paper plane and spark -->
      <g transform="translate(646 240) rotate(10)" opacity="0.95">
        <path d="M 0 0 L 30 -12 L 12 22 L 5 6 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M 0 0 L 30 -12 L 5 6 Z" fill="${C.whiteShade}" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      </g>
      <g fill="${C.gold}" opacity="0.9">
        <path d="M 92 112 L 96 122 L 106 126 L 96 130 L 92 140 L 88 130 L 78 126 L 88 122 Z"/>
        <circle cx="658" cy="494" r="4"/>
        <circle cx="692" cy="534" r="2.6"/>
      </g>

      <rect width="760" height="860" fill="url(#vignette)"/>
      <rect x="1.5" y="1.5" width="757" height="857" rx="39" fill="none" stroke="rgba(38,59,85,0.18)" stroke-width="3"/>
    </g>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Destination stamps                                                   */
/* ------------------------------------------------------------------ */

const CITY_STAMPS = {
  tyn: {
    code: "TYN",
    label: "太原 / TAIYUAN",
    art: `
      <path d="M 14 43 C 24 34 34 35 44 43" fill="none" stroke="${C.navy}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 30 15 L 44 26 H 16 Z" fill="${C.coral}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M 22 26 V 41 M 38 26 V 41 M 30 26 V 41" stroke="${C.ink}" stroke-width="2.4"/>
      <path d="M 16 41 H 44" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="47" cy="17" r="5" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1.4"/>`,
  },
  foc: {
    code: "FOC",
    label: "福州 / FUZHOU",
    art: `
      <path d="M 12 42 C 22 31 32 33 44 42" fill="none" stroke="${C.navy}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 20 30 C 26 20 36 18 44 26 L 48 22 L 42 32 Z" fill="${C.coral}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M 24 30 V 40 M 38 30 V 40 M 31 30 V 40" stroke="${C.ink}" stroke-width="2.2"/>
      <path d="M 15 42 C 24 36 36 36 45 42" fill="none" stroke="${C.goldDeep}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="16" cy="20" r="4.2" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1.4"/>`,
  },
  wuh: {
    code: "WUH",
    label: "武汉 / WUHAN",
    art: `
      <path d="M 12 43 C 22 34 40 34 48 43" fill="none" stroke="${C.navy}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 30 12 L 42 22 H 18 Z" fill="${C.coral}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M 20 22 L 44 22 L 38 32 H 22 Z" fill="${C.gold}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M 24 32 V 41 M 36 32 V 41 M 30 32 V 41" stroke="${C.ink}" stroke-width="2.3"/>
      <path d="M 14 41 H 46" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="47" cy="14" r="4" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1.3"/>`,
  },
  xmn: {
    code: "XMN",
    label: "厦门 / XIAMEN",
    art: `
      <path d="M 12 43 C 22 36 38 36 48 43" fill="none" stroke="${C.navy}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 14 43 C 20 38 26 38 30 43 C 34 38 40 38 46 43" fill="none" stroke="${C.coral}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 24 39 V 24 M 36 39 V 20" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M 24 26 L 20 22 M 36 22 L 40 18" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="44" cy="15" r="6" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1.4"/>
      <path d="M 15 20 C 19 16 24 16 28 20" fill="none" stroke="${C.goldDeep}" stroke-width="2" stroke-linecap="round"/>`,
  },
  sjw: {
    code: "SJW",
    label: "石家庄 / SHIJIAZHUANG",
    art: `
      <path d="M 11 40 C 20 19 40 19 49 40" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 15 40 C 22 24 38 24 45 40" fill="none" stroke="${C.coral}" stroke-width="2" stroke-linecap="round"/>
      <path d="M 12 40 H 48" stroke="${C.navy}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 14 44 C 22 40 38 40 46 44" fill="none" stroke="${C.goldDeep}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="47" cy="16" r="5" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="1.4"/>
      <path d="M 20 30 L 24 34 L 28 30" fill="none" stroke="${C.white}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
};

function cityStamp(key) {
  const city = CITY_STAMPS[key];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${city.label}">
    <circle cx="32" cy="32" r="30" fill="#FFFDF7" stroke="${C.ink}" stroke-width="2.4"/>
    <circle cx="32" cy="32" r="26" fill="none" stroke="${C.coral}" stroke-width="1.3" stroke-dasharray="2 4"/>
    ${city.art}
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Decorative sky, plane, compass and route stamps                      */
/* ------------------------------------------------------------------ */

function cloudsAsset() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 420" width="1600" height="420" role="img" aria-label="Soft cloud band">
    <defs>
      ${grad("cloudFade", [
        ["0", "#FFFFFF", "0"],
        ["0.18", "#FFFFFF", "0.85"],
        ["0.72", "#FFFFFF", "0.8"],
        ["1", "#FFFFFF", "0"],
      ], "0", "0", "1", "0")}
    </defs>
    <g fill="url(#cloudFade)">
      <path d="M 40 270 C 110 220 190 232 246 262 C 300 196 414 196 460 262 C 530 222 620 236 668 284 C 760 254 848 280 900 326 L 900 420 L 40 420 Z"/>
      <path d="M 760 300 C 840 246 950 250 1010 292 C 1080 230 1196 236 1244 300 C 1320 272 1410 292 1470 340 L 1470 420 L 760 420 Z" opacity="0.7"/>
      <ellipse cx="1180" cy="190" rx="180" ry="58" opacity="0.65"/>
      <ellipse cx="420" cy="160" rx="150" ry="46" opacity="0.55"/>
    </g>
  </svg>`;
}

function sunHaloAsset() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320" aria-hidden="true">
    <defs>
      ${radialGrad("halo", [
        ["0", "#FFF2C9", "0.95"],
        ["0.42", "#F8D9A2", "0.45"],
        ["1", "#F8D9A2", "0"],
      ])}
    </defs>
    <circle cx="160" cy="160" r="160" fill="url(#halo)"/>
    <circle cx="160" cy="160" r="64" fill="#FFF4D6" opacity="0.85"/>
  </svg>`;
}

function routeStampAsset() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
    <defs>
      ${grad("stampInk", [
        ["0", "#263B55"],
        ["1", "#3E5B7B"],
      ])}
    </defs>
    <g fill="none" stroke="${C.coralDeep}" opacity="0.85">
      <circle cx="100" cy="100" r="88" stroke-width="3"/>
      <circle cx="100" cy="100" r="78" stroke-width="1.5" stroke-dasharray="3 5"/>
      <path d="M 44 116 C 70 72 130 68 158 108" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 158 108 L 168 92 L 146 94 Z" fill="${C.coralDeep}" stroke="none"/>
      <circle cx="44" cy="116" r="5" fill="${C.coralDeep}" stroke="none"/>
    </g>
    <g fill="${C.coralDeep}" opacity="0.88" font-family="Georgia, 'Times New Roman', serif" font-size="13" letter-spacing="3" text-anchor="middle">
      <text x="100" y="46">AERIAL JOURNAL</text>
      <text x="100" y="170">AERO · SKY NOTES</text>
    </g>
    <g stroke="${C.coralDeep}" stroke-width="2" opacity="0.8">
      <path d="M 100 20 V 32 M 100 168 V 180 M 20 100 H 32 M 168 100 H 180"/>
    </g>
  </svg>`;
}

function planeIcon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <path d="M 8 36 L 56 14 L 38 46 L 30 33 Z" fill="#FFFDF8" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 8 36 L 56 14 L 30 33 Z" fill="#F6ECDD" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M 30 33 L 38 46" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

function compassIcon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <circle cx="32" cy="32" r="25" fill="#FFFDF8" stroke="${C.ink}" stroke-width="3"/>
    <circle cx="32" cy="32" r="19" fill="none" stroke="${C.coral}" stroke-width="1.4" stroke-dasharray="2 4"/>
    <path d="M 32 13 L 38 32 L 32 51 L 26 32 Z" fill="${C.coral}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M 32 13 L 37 32 L 32 32 Z" fill="${C.gold}"/>
    <circle cx="32" cy="32" r="3" fill="${C.ink}"/>
  </svg>`;
}

function wingIcon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <path d="M 6 40 C 18 22 38 12 58 14 C 44 24 34 34 28 50 C 22 42 14 38 6 40 Z" fill="${C.gold}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M 18 36 C 28 28 40 22 50 20" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="18" cy="40" r="5" fill="${C.coral}" stroke="${C.ink}" stroke-width="2"/>
  </svg>`;
}

function characterSheet() {
  const states = ["welcome", "searching", "analyzing", "waiting", "empty"];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1620 1120" width="1620" height="1120" role="img" aria-label="AERO character sheet">
    <defs>
      ${grad("sheetBg", [["0", "#FBF5EA"], ["1", "#F1E5D3"]], "0", "0", "1", "1")}
    </defs>
    <rect width="1620" height="1120" fill="url(#sheetBg)"/>
    <rect x="26" y="26" width="1568" height="1068" rx="34" fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.24"/>
    <text x="72" y="98" font-family="Georgia, 'Times New Roman', serif" font-size="46" fill="${C.ink}" letter-spacing="4">AERO</text>
    <text x="72" y="134" font-family="'Trebuchet MS', sans-serif" font-size="16" fill="${C.navyLight}" letter-spacing="6">SKY NAVIGATOR / 空之领航员 · FLIGHTLY AERIAL JOURNAL</text>
    <text x="1548" y="98" text-anchor="end" font-family="monospace" font-size="13" fill="${C.navyLight}" letter-spacing="3">CHARACTER SHEET · VOL. 01</text>
    <g>
      ${states
        .map((state, index) => {
          const x = 72 + index * 300;
          return `<g transform="translate(${x} 188)">
            <rect width="280" height="360" rx="26" fill="#FFFDF8" stroke="${C.ink}" stroke-width="2" opacity="0.85"/>
            <g transform="translate(0 0) scale(0.5)">${aeroCharacter(state)}</g>
            <rect x="1" y="316" width="278" height="43" rx="18" fill="#FFFDF8" opacity="0.94"/>
            <text x="140" y="340" text-anchor="middle" font-family="monospace" font-size="12" fill="${C.ink}" letter-spacing="4">${state.toUpperCase()}</text>
          </g>`;
        })
        .join("")}
    </g>
    <g transform="translate(72 610)">
      <text font-family="monospace" font-size="13" fill="${C.navyLight}" letter-spacing="4">PALETTE</text>
      ${[
        ["Sky", "#DCEEF5"],
        ["Cloud", "#F8FAFC"],
        ["Midnight", "#263B55"],
        ["Coral", "#F29B87"],
        ["Gold", "#F3D38A"],
        ["Hair", "#B5D0E4"],
      ]
        .map(
          ([name, color], i) => `<g transform="translate(${i * 156} 26)">
            <rect width="128" height="72" rx="14" fill="${color}" stroke="${C.ink}" stroke-width="1.6"/>
            <text y="98" font-family="monospace" font-size="11" fill="${C.ink}" letter-spacing="2">${name.toUpperCase()}</text>
            <text y="116" font-family="monospace" font-size="10" fill="${C.navyLight}">${color}</text>
          </g>`,
        )
        .join("")}
    </g>
    <g transform="translate(1050 650)" font-family="'Trebuchet MS', sans-serif" font-size="17" fill="${C.navy}" opacity="0.88">
      <text font-family="monospace" font-size="13" fill="${C.navyLight}" letter-spacing="4">DESIGN NOTES</text>
      <text y="42">· Silver-blue hair, low side braid, gold tie</text>
      <text y="74">· White / midnight aviation jacket, coral ribbon</text>
      <text y="106">· White headset, gold wing pin, coral mic tip</text>
      <text y="138">· Clear teal eyes, gentle clever expression</text>
      <text y="170">· No chibi proportions · no sexualisation</text>
      <text y="202">· One face, one uniform, one palette across states</text>
    </g>
    <text x="72" y="1050" font-family="monospace" font-size="11" fill="${C.navyLight}" letter-spacing="3">FLIGHTLY / AERIAL JOURNAL · ORIGINAL CHARACTER · GENERATED FROM SHARED VECTOR DEFINITION</text>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Write all assets                                                     */
/* ------------------------------------------------------------------ */

write("aero/welcome.svg", heroScene());
for (const state of ["searching", "analyzing", "waiting", "empty"]) {
  write(`aero/${state}.svg`, stateCard(state));
}
write("aero/aero-character-sheet.svg", characterSheet());
for (const key of Object.keys(CITY_STAMPS)) {
  write(`illustrations/airport/${key}.svg`, cityStamp(key));
}
write("illustrations/sky/clouds-soft.svg", cloudsAsset());
write("illustrations/sky/sun-halo.svg", sunHaloAsset());
write("illustrations/airport/route-stamp.svg", routeStampAsset());
write("icons/plane.svg", planeIcon());
write("icons/compass.svg", compassIcon());
write("icons/wing.svg", wingIcon());

if (process.env.AERO_PREVIEW === "1") {
  const debugDir = resolve(ROOT, ".tmp/aero-preview");
  mkdirSync(debugDir, { recursive: true });
  for (const state of ["welcome", "searching", "analyzing", "waiting", "empty"]) {
    writeFileSync(
      resolve(debugDir, `character-${state}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720" width="600" height="720">
        ${characterDefs()}
        <rect width="600" height="720" fill="#F7EFE4"/>
        ${aeroCharacter(state)}
      </svg>`,
      "utf8",
    );
  }
}

console.log("AERO assets written to", OUT);
