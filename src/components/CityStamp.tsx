interface CityStampProps {
  code: string;
  size?: number;
  className?: string;
}

/**
 * V2 airport seal: a soft paper roundel with a rose dashed ring and ink
 * airport code. Used in route rows and dossiers; unknown codes still work.
 */
export function CityStamp({ code, size = 36, className = "" }: CityStampProps) {
  const normalized = code.toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 select-none items-center justify-center rounded-full border border-dashed border-coral/55 bg-[#fffdf8] font-mono font-medium leading-none tracking-[0.06em] text-ink shadow-[inset_0_0_0_2px_rgba(255,253,248,0.95),inset_0_0_0_3px_rgba(204,79,92,0.12)] ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(7, Math.round(size * 0.27)),
      }}
    >
      <span
        className="pointer-events-none absolute inset-x-[20%] top-[18%] h-px bg-coral/70"
        aria-hidden="true"
      />
      {normalized}
    </span>
  );
}
