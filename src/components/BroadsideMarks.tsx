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
  const color = darkSurface && verdict === 'Unverified' ? '#C7CDD6' : VERDICT_HEX[verdict];
  const bg = darkSurface ? 'rgba(14, 16, 19, 0.72)' : 'rgba(251, 249, 245, 0.88)';
  const filterId = `ink-rough-${verdict.replace(/\s+/g, '-').toLowerCase()}-${darkSurface ? 'd' : 'l'}`;

  return (
    <div
      className={`inline-flex items-center select-none ${className}`}
      style={{ transform: `rotate(${angleDeg}deg)` }}
    >
      <svg
        width="0"
        height="0"
        className="absolute pointer-events-none"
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
        className="font-mono-tech inline-flex items-center px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0"
        style={{
          color,
          backgroundColor: bg,
          border: `2.5px solid ${color}`,
          boxShadow: `inset 0 0 0 1px ${color}40`,
          filter: `url(#${filterId})`,
        }}
      >
        {label}
      </span>
    </div>
  );
}

/* Minimal affordance-only inline SVG icons (zero icon library dependencies) */

export function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.7 10.7L14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M8 2.5V10.5M8 10.5L4.7 7.2M8 10.5L11.3 7.2M2.5 13H13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="5.5" y="5.5" width="7.5" height="7.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3 10.5V3H10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function ShareIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M8 10.5V2.5M8 2.5L4.8 5.7M8 2.5L11.2 5.7M2.8 9.5V13.2H13.2V9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function ExpandIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M9.5 2.5H13.5V6.5M6.5 13.5H2.5V9.5M13.5 2.5L9.2 6.8M2.5 13.5L6.8 9.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M2.5 6H5.3L8.8 3V13L5.3 10H2.5V6Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="miter" />
      {muted ? (
        <path d="M11.2 6.2L14 9.8M14 6.2L11.2 9.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="square" />
      ) : (
        <path d="M11.2 5.6C12.2 6.9 12.2 9.1 11.2 10.4M13 3.9C14.8 6.1 14.8 9.9 13 12.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="square" />
      )}
    </svg>
  );
}

export function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M3.5 6L8 10.5L12.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M5.5 2.5H10.5L10 6.5L12 8.5V9.8H8.6V13.8L8 14.5L7.4 13.8V9.8H4V8.5L6 6.5L5.5 2.5Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
