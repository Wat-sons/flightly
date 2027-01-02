interface BrandMarkProps {
  tone?: "ink" | "light";
  className?: string;
}

/**
 * FLIGHTLY × REZE mark — a paper dart cutting across a crimson diagonal with
 * a violet ring (a nod to the choker's pull-ring and a boarding-pass stamp).
 * No copyrighted logo is copied; this is an original flight emblem.
 */
export function BrandMark({ tone = "ink", className = "h-9 w-9" }: BrandMarkProps) {
  const light = tone === "light";
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <rect
        x="1.25"
        y="1.25"
        width="37.5"
        height="37.5"
        rx="9"
        fill={light ? "#0C0D14" : "#0E0F17"}
        stroke={light ? "#F4F1EA" : "#E23A4E"}
        strokeOpacity={light ? "0.35" : "0.8"}
        strokeWidth="1.6"
      />
      <path d="M27.5 1.5 38.5 12.5V1.5Z" fill="#E23A4E" />
      <path d="M1.5 30.5 9.5 38.5H1.5Z" fill="#8B5CF6" opacity="0.85" />
      <path
        d="M8.4 24.6 31.6 10.2 26 30.1 20.4 23.1 14.9 26.8 16.8 20.2Z"
        fill="#F4F1EA"
      />
      <path d="M31.6 10.2 20.4 23.1" stroke="#0E0F17" strokeOpacity="0.65" strokeWidth="0.8" />
      <circle cx="30.5" cy="30.5" r="3" stroke="#8B5CF6" strokeWidth="1.5" />
      <path d="M30.5 27.5v-2.2" stroke="#F2C14E" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
