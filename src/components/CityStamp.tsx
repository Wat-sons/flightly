interface CityStampProps {
  code: string;
  size?: number;
  className?: string;
}

/**
 * Night-docket airport stamp. Replaces the old pastel city postcards with a
 * typographic, passport-style seal so the data stays crisp on dark panels.
 */
export function CityStamp({ code, size = 40, className = "" }: CityStampProps) {
  const normalized = code.toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 select-none items-center justify-center rounded-full border border-dashed border-white/35 bg-[#0d0f18] font-mono font-medium leading-none tracking-[0.06em] text-ink shadow-[inset_0_0_0_2px_rgba(7,8,13,0.9),inset_0_0_0_3px_rgba(244,241,234,0.1)] ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(7, Math.round(size * 0.27)),
      }}
    >
      <span
        className="pointer-events-none absolute inset-x-[18%] top-[18%] h-px bg-coral/70"
        aria-hidden="true"
      />
      {normalized}
    </span>
  );
}
