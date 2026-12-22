interface BrandMarkProps {
  tone?: "ink" | "light";
  className?: string;
}

/**
 * FLIGHTLY / AERIAL JOURNAL mark — a paper plane lifting out of a blue tile
 * with a warm orange trail. Crisp, modern airline identity; no mascot face.
 */
export function BrandMark({ tone = "ink", className = "h-9 w-9" }: BrandMarkProps) {
  const id = tone === "ink" ? "bm-blue" : "bm-blue-light";
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id={id} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor={tone === "ink" ? "#62B6EA" : "#8FD0F7"} />
          <stop offset="1" stopColor={tone === "ink" ? "#1F6BA6" : "#4C9DD2"} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="11.5" fill={`url(#${id})`} />
      <circle cx="20" cy="20" r="16.8" stroke="#FFFFFF" strokeOpacity="0.18" />
      <path
        d="M9.2 22.6 32.6 10.6 25 30.6 20.8 22.9 15.5 26.4 17.1 20.2Z"
        fill="#FFFFFF"
      />
      <path d="M32.6 10.6 20.8 22.9" stroke="#BFE3FA" strokeWidth="0.9" />
      <path
        d="M6.4 31.4c6.7-.7 12.6-2.6 17.5-6.6"
        stroke="#FFB18F"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
