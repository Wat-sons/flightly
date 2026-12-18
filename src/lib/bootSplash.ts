/**
 * The boot stage lives in index.html so it paints before the JS bundle runs.
 * React only flips its visibility once real data (and the airport catalog)
 * are ready. Keeping it mounted lets a failed first load retry without a
 * blank screen and preserves the animation state across the hand-off.
 */
const SPLASH_ID = "boot-splash";

function splashElement(): HTMLElement | null {
  return typeof document === "undefined"
    ? null
    : document.getElementById(SPLASH_ID);
}

function setSplashPaused(element: HTMLElement, paused: boolean): void {
  const svg = element.querySelector("svg");
  if (svg && typeof svg.pauseAnimations === "function") {
    try {
      if (paused) {
        svg.pauseAnimations();
      } else {
        svg.unpauseAnimations();
      }
    } catch {
      // SMIL is optional; CSS animations still carry the stage.
    }
  }
}

export function hideBootSplash(instant = false): void {
  const element = splashElement();
  if (!element) {
    return;
  }
  element.classList.toggle("boot-hidden-instant", instant);
  element.classList.add("boot-hidden");
  element.setAttribute("aria-hidden", "true");
  setSplashPaused(element, true);
}

export function showBootSplash(): void {
  const element = splashElement();
  if (!element) {
    return;
  }
  element.classList.remove("boot-hidden", "boot-hidden-instant");
  element.removeAttribute("aria-hidden");
  setSplashPaused(element, false);
}
