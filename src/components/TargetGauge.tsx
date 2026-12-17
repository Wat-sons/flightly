import { formatMoney } from "../lib/format";
import { useI18n } from "../i18n";

interface TargetGaugeProps {
  currentPrice: number | null;
  targetPrice: number | null;
  currency: string;
}

const CX = 160;
const CY = 150;
const RADIUS = 120;
const SCALE = 0.25;

function pointOnArc(angleDegrees: number, radius: number): [number, number] {
  const radians = (angleDegrees * Math.PI) / 180;
  return [CX + radius * Math.cos(radians), CY - radius * Math.sin(radians)];
}

export function TargetGauge({
  currentPrice,
  targetPrice,
  currency,
}: TargetGaugeProps) {
  const { t } = useI18n();
  if (currentPrice === null || targetPrice === null || targetPrice <= 0) {
    return (
      <div className="flex h-[166px] items-center justify-center border-y border-line/70">
        <span className="font-mono text-[9px] uppercase tracking-label text-muted">
          {t("Gauge inactive · target or observation missing")}
        </span>
      </div>
    );
  }

  const ratio = (currentPrice - targetPrice) / targetPrice;
  const clampedRatio = Math.max(-SCALE, Math.min(SCALE, ratio));
  const ratioPosition = clampedRatio / SCALE;
  const angle = 90 - ratioPosition * 90;
  const [markerX, markerY] = pointOnArc(angle, RADIUS);
  const [needleX, needleY] = pointOnArc(angle, RADIUS - 14);
  const ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const outOfRange = Math.abs(ratio) > SCALE;
  const direction = ratio < 0 ? "below" : ratio > 0 ? "above" : "at";
  const absPercent = Math.abs(ratio * 100).toFixed(1);
  const ariaLabel =
    direction === "at"
      ? t("{price} is at the target of {target}", {
          price: formatMoney(currentPrice, currency),
          target: formatMoney(targetPrice, currency),
        })
      : t(
          direction === "below"
            ? "{price} is {percent}% below the target of {target}"
            : "{price} is {percent}% above the target of {target}",
          {
            price: formatMoney(currentPrice, currency),
            percent: absPercent,
            target: formatMoney(targetPrice, currency),
          },
        );

  return (
    <div>
      <svg
        viewBox="0 0 320 166"
        className="h-[152px] w-full sm:h-[166px]"
        role="img"
        aria-label={ariaLabel}
      >
        <path
          d="M 40 150 A 120 120 0 0 1 280 150"
          fill="none"
          stroke="#34434B"
          strokeWidth="2"
        />
        {ticks.map((tick) => {
          const tickT = tick / 4;
          const tickAngle = 90 - tickT * 90;
          const major = tick === 0 || Math.abs(tick) === 4;
          const [x1, y1] = pointOnArc(
            tickAngle,
            major ? RADIUS - 12 : RADIUS - 7,
          );
          const [x2, y2] = pointOnArc(tickAngle, RADIUS + (major ? 2 : 0));
          return (
            <line
              key={tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={tick === 0 ? "#F0B94D" : "#34434B"}
              strokeWidth={tick === 0 ? 1.6 : 1}
            />
          );
        })}

        <line
          x1={CX}
          y1={CY}
          x2={needleX}
          y2={needleY}
          stroke="#F0B94D"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <circle cx={markerX} cy={markerY} r="4.5" fill="#F0B94D" />
        <circle cx={CX} cy={CY} r="3" fill="#F0B94D" />

        {outOfRange ? (
          <text
            x={CX}
            y={CY - 28}
            textAnchor="middle"
            fill="#879398"
            fontSize="8"
            fontFamily="IBM Plex Mono, monospace"
            letterSpacing="1"
          >
            {t("OUT OF RANGE")}
          </text>
        ) : null}
      </svg>
      <div className="-mt-2 flex justify-between px-1 font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
        <span>−25%</span>
        <span className="text-chalk">{t("TARGET")}</span>
        <span>+25%</span>
      </div>
    </div>
  );
}
