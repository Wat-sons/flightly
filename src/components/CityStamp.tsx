import { assetUrl } from "../lib/assets";

const STAMP_FILES: Record<string, string> = {
  TYN: "tyn",
  FOC: "foc",
  WUH: "wuh",
  XMN: "xmn",
  SJW: "sjw",
};

interface CityStampProps {
  code: string;
  size?: number;
  className?: string;
}

/**
 * Small hand-drawn destination stamp used in the journal rows, hero pass and
 * route dossier. Unknown airports fall back to a neutral stamped code.
 */
export function CityStamp({ code, size = 40, className = "" }: CityStampProps) {
  const normalized = code.toUpperCase();
  const file = STAMP_FILES[normalized];
  if (!file) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-ink/35 bg-paper font-mono text-[8px] tracking-[0.08em] text-secondary ${className}`}
        style={{ width: size, height: size }}
      >
        {normalized.slice(0, 2)}
      </span>
    );
  }
  return (
    <img
      src={assetUrl(`anime/illustrations/airport/${file}.svg`)}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="lazy"
      className={`shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
