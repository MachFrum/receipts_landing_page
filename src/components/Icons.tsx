import React from 'react';

export const WaxSealMark: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="18" cy="18" r="16.5" fill="var(--brand-seal)" stroke="var(--brand-seal-rim)" strokeWidth="1.5" />
    <circle cx="18" cy="18" r="12.5" stroke="var(--brand-seal-ivory)" strokeWidth="1" strokeDasharray="2 1.8" opacity="0.82" />
    <path
      d="M12.5 23.5V12.5h5.2c2.2 0 3.6 1.1 3.6 3.1 0 1.5-.8 2.5-2.1 2.9l2.6 5h-2.5l-2.3-4.6h-2.2v4.6h-2.3Zm2.3-6.5h2.7c1 0 1.6-.5 1.6-1.4s-.6-1.4-1.6-1.4h-2.7v2.8Z"
      fill="var(--brand-seal-ivory)"
    />
    <path d="M23 23.5h2.2v-2.2H23v2.2Z" fill="var(--brand-seal-ivory)" />
  </svg>
);

export const CopyIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className={className}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
    <path d="M3 10.5H2.5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1V3" />
  </svg>
);

export const CheckIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" aria-hidden="true" className={className}>
    <path d="M3 8.5 6.3 11.8 13 4.8" />
  </svg>
);

export const ChevronDownIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true" className={className}>
    <path d="m4 6 4 4 4-4" />
  </svg>
);

export const SlidersIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className={className}>
    <path d="M2 4h12M2 8h12M2 12h12" />
    <rect x="4" y="2.5" width="3" height="3" fill="var(--bg-canvas)" />
    <rect x="9.5" y="6.5" width="3" height="3" fill="var(--bg-canvas)" />
    <rect x="5.5" y="10.5" width="3" height="3" fill="var(--bg-canvas)" />
  </svg>
);

export const CubeIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className}>
    <path d="M8 1.8 13.5 5v6L8 14.2 2.5 11V5L8 1.8Z" />
    <path d="M2.5 5 8 8.2 13.5 5M8 8.2v6" />
  </svg>
);

export const SoundIcon: React.FC<{ muted: boolean; className?: string }> = ({
  muted,
  className = 'h-3.5 w-3.5',
}) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className={className}>
    <path d="M2.5 6H5l3.5-3v10L5 10H2.5V6Z" />
    {muted ? (
      <path d="m11 6 3 4m0-4-3 4" />
    ) : (
      <>
        <path d="M11.2 5.4a3.5 3.5 0 0 1 0 5.2" />
        <path d="M13 3.7a6 6 0 0 1 0 8.6" />
      </>
    )}
  </svg>
);

export const RedlineSpan: React.FC<{ text: string; animKey: number }> = ({ text, animKey }) => (
  <span className="relative inline-block px-0.5 font-semibold text-[var(--verdict-contradicted)]">
    <span>{text}</span>
    <svg
      key={animKey}
      viewBox="0 0 100 12"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 h-[12px] w-full -translate-y-1/2 overflow-visible"
    >
      <path
        d="M-2 7.5 C 24 4.2, 68 8.2, 102 4.6"
        fill="none"
        stroke="var(--verdict-contradicted)"
        strokeWidth="2.4"
        strokeLinecap="round"
        pathLength={100}
        className="redline-stroke-path"
      />
    </svg>
  </span>
);
