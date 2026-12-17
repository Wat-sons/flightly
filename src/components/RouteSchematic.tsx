import { useI18n } from "../i18n";

interface RouteSchematicProps {
  animated?: boolean;
  className?: string;
}

export function RouteSchematic({
  animated = true,
  className = "",
}: RouteSchematicProps) {
  const { t } = useI18n();
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 360 90"
        className="h-full w-full overflow-visible"
        fill="none"
      >
        <path
          d="M 10 68 C 90 18, 270 18, 350 68"
          stroke="#34434B"
          strokeWidth="1"
        />
        <path
          d="M 10 68 C 90 18, 270 18, 350 68"
          stroke="#F0B94D"
          strokeOpacity="0.7"
          strokeWidth="1.25"
          className={animated ? "route-dash" : undefined}
        />
        <line x1="10" y1="68" x2="10" y2="82" stroke="#34434B" strokeWidth="1" />
        <line x1="350" y1="68" x2="350" y2="82" stroke="#34434B" strokeWidth="1" />
        <circle cx="10" cy="68" r="3" fill="#111D25" stroke="#F0B94D" strokeWidth="1.2" />
        <circle cx="350" cy="68" r="3" fill="#111D25" stroke="#F0B94D" strokeWidth="1.2" />
        <circle cx="180" cy="33" r="2" fill="#F0B94D" />
        <line x1="172" y1="33" x2="164" y2="33" stroke="#34434B" strokeWidth="1" />
        <line x1="188" y1="33" x2="196" y2="33" stroke="#34434B" strokeWidth="1" />
      </svg>
      <div className="mt-1 flex justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
        <span>{t("ORIGIN")}</span>
        <span className="text-amber">{t("SECTOR")}</span>
        <span>{t("DESTINATION")}</span>
      </div>
    </div>
  );
}
