interface BrandMarkProps {
  tone?: "ink" | "light";
  className?: string;
}

/**
 * FLIGHTLY / AERIAL JOURNAL mark — an airplane window at sunset with a small
 * route arc, kept in the same midnight / coral / gold palette as AERO.
 */
export function BrandMark({ tone = "ink", className = "h-9 w-9" }: BrandMarkProps) {
  const start = tone === "ink" ? "#263B55" : "#F8FAFC";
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
        fill={tone === "ink" ? "#FFFDF8" : "#263B55"}
        stroke={start}
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <path
        d="M11 28.8V18.4C11 11.8 14.9 8 20 8s9 3.8 9 10.4v10.4Z"
        fill="#DCEEF5"
        stroke={start}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle cx="23.7" cy="17.1" r="3.6" fill="#F3D38A" />
      <path
        d="M12.8 24.6c3.8-3.5 8.8-3.9 12.8-2.2"
        stroke="#D66B59"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeDasharray="2 2.4"
      />
      <path d="M25.6 21.2 29.4 22.7 26.1 25Z" fill="#263B55" />
      <path
        d="M11 29h18"
        stroke={start}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="12.2" cy="31.5" r="1.15" fill="#F29B87" />
      <circle cx="28.6" cy="31.5" r="1.15" fill="#F29B87" opacity="0.65" />
    </svg>
  );
}
