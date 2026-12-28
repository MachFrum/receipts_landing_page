import { VERDICT_COLORS_DARK, VERDICT_COLORS_LIGHT, type Verdict } from '../data/realLandingData';

/** Flat #8C2D19 KR wax seal (24x24 default, zero blur/glow) */
export function WaxSealMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="14" cy="14" r="13.5" fill="#8C2D19" />
      <circle cx="14" cy="14" r="10.2" stroke="#FDFBF7" strokeWidth="1" strokeOpacity="0.92" />
      <text
        x="14"
        y="17.3"
        textAnchor="middle"
        fill="#FDFBF7"
        fontSize="8.8"
        fontWeight="700"
        letterSpacing="0.03em"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        KR
      </text>
    </svg>
  );
}

/** Crisp rectangular forensic stamp (0-2px corners, double hairline, zero neon/glow) */
export function VerdictStamp({
  verdict,
  label,
  angleDeg = 0,
  darkSurface = false,
  className = '',
}: {
  verdict: Verdict;
  label: string;
  angleDeg?: number;
  darkSurface?: boolean;
  className?: string;
}) {
  const color = darkSurface
    ? VERDICT_COLORS_DARK[verdict]
    : VERDICT_COLORS_LIGHT[verdict].ink;
  const bg = darkSurface
    ? 'rgba(18, 20, 23, 0.92)'
    : VERDICT_COLORS_LIGHT[verdict].bg;

  return (
    <span
      className={`font-mono-tech inline-flex shrink-0 items-center rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] select-none ${className}`}
      style={{
        color,
        backgroundColor: bg,
        border: `2px solid ${color}`,
        boxShadow: `inset 0 0 0 1px ${color}40`,
        transform: `rotate(${angleDeg}deg)`,
      }}
    >
      {label}
    </span>
  );
}
