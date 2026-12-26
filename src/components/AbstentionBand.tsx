import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import {
  OFFICIAL_INDEX_NAMES,
  REAL_ABSTENTION_SPECIMENS,
} from '../data/realLandingData';
import { playStampThud } from '../utils/deskAudio';
import { VerdictStamp } from './BroadsideMarks';

interface AbstentionBandProps {
  copy: UiCopy;
  lang: UiLang;
  activeAbstentionId: string;
  onSelectAbstention: (id: string) => void;
  customAbstentionQuery: string | null;
  animKey: number;
  soundEnabled: boolean;
  staticMode: boolean;
}

export function AbstentionBand({
  copy,
  lang,
  activeAbstentionId,
  onSelectAbstention,
  customAbstentionQuery,
  animKey,
  soundEnabled,
  staticMode,
}: AbstentionBandProps) {
  const activePreset =
    REAL_ABSTENTION_SPECIMENS.find((s) => s.id === activeAbstentionId) ??
    REAL_ABSTENTION_SPECIMENS[0];

  const isCustom = Boolean(customAbstentionQuery);
  const displayQuery = customAbstentionQuery ?? activePreset.query;
  const displayWhy = isCustom
    ? lang === 'sw'
      ? 'Hakuna kumbukumbu inayolingana na swali hili kwenye faharasa ya sampuli za ukurasa huu. Receipts hukataa kukisia au kubuni nambari isiyothibitishwa.'
      : 'No primary record matched this query inside the curated landing-page index. Receipts refuses to guess, extrapolate, or invent an unverified figure.'
    : activePreset.whyAbstained;
  const displayClosest = isCustom
    ? lang === 'sw'
      ? 'Jaribu mfano wa Affordable Housing, kaunti yoyote (001–047), EPRA Desemba 2025, au hesabu ya mshahara.'
      : 'Available on this preview: 3 verified PDF proof specimens, all 47 OAG FY 2022/23 counties, and the statutory payslip calculator.'
    : activePreset.closestRecordNote;

  // Razor-sharp <=400ms sweep across all 5 official indexes
  const [scannedCount, setScannedCount] = useState<number>(
    staticMode ? OFFICIAL_INDEX_NAMES.length : 0,
  );
  const [settled, setSettled] = useState<boolean>(staticMode);
  const soundPlayedKey = useRef<number | null>(null);

  useEffect(() => {
    if (staticMode) {
      setScannedCount(OFFICIAL_INDEX_NAMES.length);
      setSettled(true);
      return;
    }
    setScannedCount(0);
    setSettled(false);
    const timers: number[] = [];
    for (let i = 1; i <= OFFICIAL_INDEX_NAMES.length; i++) {
      timers.push(window.setTimeout(() => setScannedCount(i), i * 65));
    }
    timers.push(
      window.setTimeout(() => {
        setSettled(true);
        if (soundEnabled && animKey > 0 && soundPlayedKey.current !== animKey) {
          soundPlayedKey.current = animKey;
          playStampThud();
        }
      }, 360),
    );
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [activeAbstentionId, customAbstentionQuery, animKey, staticMode, soundEnabled]);

  return (
    <section
      id="not-in-the-record"
      aria-labelledby="abstention-heading"
      className="relative flex min-h-[85dvh] w-full items-center overflow-hidden bg-[#0B0D10] py-20 text-[#FBF9F5] sm:py-28"
    >
      {/* Atmospheric radial depth vignette + optional darkroom grain texture (skipped under Save-Data) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 55% at 84% 78%, rgba(140, 45, 25, 0.16) 0%, transparent 65%), radial-gradient(ellipse 55% 50% at 14% 18%, rgba(77, 85, 98, 0.16) 0%, transparent 62%)',
        }}
      />
      {!staticMode && (
        <img
          src="/media/textures/obsidian-darkroom.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-screen select-none"
        />
      )}

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="font-mono-tech text-[11px] font-medium tracking-[0.06em] text-[#C7CDD6]">
            03 · {copy.band3Kicker}
          </p>
          <h2
            id="abstention-heading"
            className="font-display mt-3 text-[2.25rem] leading-[1.04] font-bold tracking-[-0.025em] text-[#FBF9F5] sm:text-[3.4rem]"
          >
            {copy.band3Heading}
          </h2>
          <p className="mt-4 max-w-2xl text-[1.06rem] leading-[1.6] tracking-[0.008em] text-[#D7D2C8]">
            {copy.band3Subtitle}
          </p>
        </div>

        {/* Floating glass rumor chips */}
        <div
          role="tablist"
          aria-label="Corpus-tested abstention queries"
          className="mt-8 flex flex-wrap gap-2.5"
        >
          {REAL_ABSTENTION_SPECIMENS.map((item) => {
            const isActive = !isCustom && item.id === activePreset.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectAbstention(item.id)}
                className={`font-mono-tech relative min-h-[44px] shrink-0 cursor-pointer rounded-full px-5 text-[12px] whitespace-nowrap transition-colors ${
                  isActive
                    ? 'font-semibold text-[#0B0D10]'
                    : 'border border-white/16 bg-white/6 text-[#E2DFD7] backdrop-blur-md hover:border-white/35 hover:bg-white/12'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeAbstentionChip"
                    transition={
                      staticMode
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 340, damping: 28 }
                    }
                    className="absolute inset-0 rounded-full bg-[#FBF9F5]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.chipLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Elevated dark dossier */}
        <div className="mt-8 rounded-[8px] border border-white/12 bg-[#12151A]/85 p-6 shadow-[0_30px_70px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-9">
          {/* 5 official indexes sweep strip (<=360ms total) */}
          <div
            aria-label={copy.band3CheckingLabel}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/10 pb-5"
          >
            {OFFICIAL_INDEX_NAMES.map((name, idx) => {
              const checked = idx < scannedCount;
              return (
                <span
                  key={name}
                  className={`font-mono-tech text-[11px] tracking-[0.06em] whitespace-nowrap transition-colors ${
                    checked ? 'text-[#FBF9F5]' : 'text-[#6B707B]'
                  }`}
                >
                  {checked ? `${name} · 0` : name}
                </span>
              );
            })}
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-[11px] tracking-[0.05em] text-[#9EA6B3]">
                {isCustom ? copy.band3CustomLabel : `${activePreset.lang.toUpperCase()} query`}
              </p>
              <p className="font-display mt-2 text-[1.5rem] leading-[1.24] tracking-[0.005em] text-[#FBF9F5] sm:text-[1.95rem]">
                “{displayQuery}”
              </p>
              <p className="mt-4 max-w-2xl text-[1.02rem] leading-[1.62] tracking-[0.008em] text-[#D7D2C8]">
                {displayWhy}
              </p>
              <p className="font-mono-tech mt-5 border-t border-white/10 pt-3.5 text-[11.5px] leading-[1.5] text-[#9EA6B3]">
                <span className="text-[#E2DFD7]">{copy.band3ClosestLabel}:</span>{' '}
                {displayClosest}
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-right">
              <div>
                <p className="font-mono-tech text-[clamp(3.2rem,6vw,5rem)] leading-none font-bold text-[#FBF9F5]">
                  {settled ? '0' : '—'}
                </p>
                <p className="font-mono-tech mt-1 text-[12px] font-semibold tracking-[0.1em] text-[#C7CDD6]">
                  {settled ? copy.band3MatchesLabel : `${copy.band3CheckingLabel}…`}
                </p>
              </div>
              <motion.div
                initial={staticMode ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.2 }}
                animate={
                  settled
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 1.2 }
                }
                transition={
                  staticMode
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 320, damping: 22 }
                }
              >
                <VerdictStamp
                  verdict="Unverified"
                  label={copy.band3StampLabel}
                  angleDeg={1.2}
                  darkSurface
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
