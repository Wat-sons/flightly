import { useEffect, useRef, useState } from "react";
import { formatMoney, formatMoneyCompact } from "../lib/format";
import { easeOutCubic, usePrefersReducedMotion } from "../lib/motion";

type PriceDirection = "down" | "up";

interface AnimatedPriceProps {
  value: number | null;
  currency: string;
  compact?: boolean;
  className?: string;
  tone?: "light" | "dark";
  flash?: boolean;
}

const DURATION = 480;

/**
 * A price readout that only animates when the value actually changes.
 * The first render is always static: the initial reveal belongs to the map,
 * not to a fake price transition.
 */
export function AnimatedPrice({
  value,
  currency,
  compact = false,
  className = "",
  tone = "light",
  flash = true,
}: AnimatedPriceProps) {
  const reduced = usePrefersReducedMotion();
  const format = compact ? formatMoneyCompact : formatMoney;
  const [display, setDisplay] = useState<number | null>(value);
  const [direction, setDirection] = useState<PriceDirection | null>(null);
  const [flashToken, setFlashToken] = useState(0);
  const previousRef = useRef<number | null>(value);
  const displayRef = useRef<number | null>(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = value;

    if (previous === null || value === null) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }
    if (previous === value) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }

    const from = displayRef.current ?? previous;
    const nextDirection: PriceDirection = value < previous ? "down" : "up";
    setDirection(nextDirection);
    setFlashToken((token) => token + 1);

    if (reduced) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }

    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / DURATION);
      const eased = easeOutCubic(progress);
      const current = from + (value - from) * eased;
      displayRef.current = current;
      setDisplay(current);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        frameRef.current = null;
        displayRef.current = value;
        setDisplay(value);
      }
    };

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [reduced, value]);

  const visibleValue = value === null ? null : display ?? value;
  const classes = [
    "price-value",
    flash && direction ? `price-value--${direction}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      key={flashToken}
      className={classes}
      data-tone={tone}
      data-direction={direction ?? undefined}
      aria-label={value === null ? undefined : formatMoney(value, currency)}
      title={
        value === null
          ? undefined
          : compact
            ? formatMoney(value, currency)
            : undefined
      }
    >
      {value === null || visibleValue === null
        ? "—"
        : format(visibleValue, currency)}
    </span>
  );
}
