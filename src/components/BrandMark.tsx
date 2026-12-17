interface BrandMarkProps {
  tone?: "ink" | "light";
  className?: string;
}

export function BrandMark({ tone = "ink", className = "h-9 w-9" }: BrandMarkProps) {
  const start = tone === "ink" ? "#183344" : "#F7FAF9";
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle
        cx="20"
        cy="20"
        r="18.25"
        stroke={start}
        strokeOpacity="0.18"
        strokeWidth="1"
      />
      <path
        d="M8.3 26.2C12.6 11.2 27.4 8.4 32 23.2"
        stroke="#EC674F"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="8.3" cy="26.2" r="3" fill={start} />
      <circle cx="32" cy="23.2" r="3" fill="#3D8985" />
      <circle cx="21.6" cy="14.7" r="1.35" fill="#D8B35E" />
    </svg>
  );
}
