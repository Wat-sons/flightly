interface BrandMarkProps {
  tone?: "ink" | "light";
  className?: string;
}

/**
 * FLIGHTLY × REZE V2 mark — a paper dart crossing a rose diagonal with a
 * small golden ring (a nod to Reze's choker pull-ring and a boarding pass
 * stamp). `tone="light"` is for the deep-indigo footer.
 */
export function BrandMark({ tone = "ink", className = "h-9 w-9" }: BrandMarkProps) {
  const onDark = tone === "light";
  const tile = onDark ? "#191B31" : "#FFFDF8";
  const plane = onDark ? "#F6F1E7" : "#1D1F33";
  const stroke = onDark ? "rgba(246,241,231,0.35)" : "rgba(29,31,51,0.18)";
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <rect x="1.25" y="1.25" width="37.5" height="37.5" rx="11" fill={tile} stroke={stroke} strokeWidth="1.4" />
      <path d="M27.5 1.5 38.5 12.5V1.5Z" fill="#CC4F5C" />
      <path d="M1.5 30.5 9.5 38.5H1.5Z" fill="#6C59A6" opacity="0.9" />
      <path d="M8.4 24.6 31.6 10.2 26 30.1 20.4 23.1 14.9 26.8 16.8 20.2Z" fill={plane} />
      <circle cx="30.5" cy="30.5" r="3" stroke="#B8863B" strokeWidth="1.5" />
      <path d="M30.5 27.5v-2.2" stroke="#CC4F5C" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
