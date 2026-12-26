import type { Verdict } from '../data/realLandingData';
import { VERDICT_HEX } from '../utils/civicMath';

/** Flat Gazette terracotta wax seal (<=28px) */
export function WaxSealMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="14" cy="14" r="13" fill="#8C2D19" stroke="#641E10" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="9.2" stroke="#FDFBF7" strokeWidth="0.9" strokeOpacity="0.9" />
      <text
        x="14"
        y="17.5"
        textAnchor="middle"
        fill="#FDFBF7"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        R
      </text>
    </svg>
  );
}

/** Organic SVG-roughness ink VerdictStamp with subtle angle jitter (-0.8deg to +1.2deg) */
export function VerdictStamp({
  verdict,
  label,
  angleDeg = -0.8,
  darkSurface = false,
  className = '',
}: {
  verdict: Verdict;
  label: string;
  angleDeg?: number;
  darkSurface?: boolean;
  className?: string;
}) {
  const color = darkSurface && verdict === 'Unverified' ? '#D6DBE3' : VERDICT_HEX[verdict];
  const bg = darkSurface ? 'rgba(11, 13, 16, 0.78)' : 'rgba(253, 251, 247, 0.92)';
  const filterId = `ink-rough-${verdict.replace(/\s+/g, '-').toLowerCase()}-${darkSurface ? 'd' : 'l'}`;

  return (
    <div
      className={`inline-flex items-center select-none ${className}`}
      style={{ transform: `rotate(${angleDeg}deg)` }}
    >
      <svg
        width="0"
        height="0"
        className="pointer-events-none absolute"
        aria-hidden="true"
      >
        <defs>
          <filter id={filterId} x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves="2"
              seed="4"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="0.85"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <span
        className="font-mono-tech inline-flex shrink-0 items-center px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap"
        style={{
          color,
          backgroundColor: bg,
          border: `2.5px solid ${color}`,
          boxShadow: `inset 0 0 0 1px ${color}42`,
          filter: `url(#${filterId})`,
        }}
      >
        {label}
      </span>
    </div>
  );
}
