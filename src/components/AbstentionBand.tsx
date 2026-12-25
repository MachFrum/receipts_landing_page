import { useEffect, useRef, useState } from 'react';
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

  // Ultra-snappy <=400ms sweep across all 5 official indexes (0 -> 75 -> 150 -> 225 -> 300 -> 360ms settled)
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
      className="bg-[#0E1013] py-14 text-[#FBF9F5] sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
        <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7CDD6]">
          {copy.band3Kicker}
        </p>
        <h2
          id="abstention-heading"
          className="font-display mt-2 text-[1.95rem] font-bold leading-[1.1] tracking-[0.005em] text-[#FBF9F5] sm:text-[2.6rem]"
        >
          {copy.band3Heading}
        </h2>
        <p className="mt-3 max-w-2xl text-[1.03rem] leading-[1.55] tracking-[0.005em] text-[#D7D2C8]">
          {copy.band3Subtitle}
        </p>

        {/* 3 real corpus-tested chips */}
        <div
          role="tablist"
          aria-label="Corpus-tested abstention queries"
          className="mt-6 flex flex-wrap gap-2"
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
                className={`font-mono-tech min-h-[44px] shrink-0 cursor-pointer px-4 text-[12px] tracking-[0.02em] transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border border-[#FBF9F5] bg-[#FBF9F5] font-semibold text-[#0E1013]'
                    : 'border border-[#4D5562] bg-transparent text-[#D7D2C8] hover:border-[#FBF9F5] hover:text-[#FBF9F5]'
                }`}
              >
                {item.chipLabel}
              </button>
            );
          })}
        </div>

        {/* Obsidian evidence dossier */}
        <div className="mt-7 border border-[#323741] bg-[#14171C] px-4 py-6 sm:px-7 sm:py-7">
          {/* 5 official indexes sweep strip (<=360ms total) */}
          <div
            aria-label={copy.band3CheckingLabel}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#2B303A] pb-4"
          >
            {OFFICIAL_INDEX_NAMES.map((name, idx) => {
              const checked = idx < scannedCount;
              return (
                <span
                  key={name}
                  className={`font-mono-tech text-[11px] tracking-[0.08em] uppercase transition-colors duration-100 whitespace-nowrap ${
                    checked ? 'text-[#FBF9F5]' : 'text-[#6B707B]'
                  }`}
                >
                  {checked ? `${name} · 0` : name}
                </span>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.09em] text-[#9EA6B3]">
                {isCustom ? copy.band3CustomLabel : `${activePreset.lang.toUpperCase()} query`}
              </p>
              <p className="font-display mt-1.5 text-[1.35rem] leading-[1.28] tracking-[0.005em] text-[#FBF9F5] sm:text-[1.6rem]">
                “{displayQuery}”
              </p>
              <p className="mt-4 text-[0.98rem] leading-[1.58] tracking-[0.005em] text-[#D7D2C8]">
                {displayWhy}
              </p>
              <p className="font-mono-tech mt-4 border-t border-[#2B303A] pt-3 text-[11.5px] leading-[1.5] text-[#9EA6B3]">
                <span className="text-[#D7D2C8]">{copy.band3ClosestLabel}:</span>{' '}
                {displayClosest}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end lg:text-right">
              <p className="font-mono-tech text-[1.15rem] font-semibold tracking-[0.08em] text-[#FBF9F5]">
                {settled ? copy.band3MatchesLabel : `${copy.band3CheckingLabel}…`}
              </p>
              <div
                className={`transition-opacity duration-150 ${
                  settled
                    ? staticMode
                      ? 'opacity-100'
                      : 'verdict-stamp-pop opacity-100'
                    : 'opacity-0'
                }`}
              >
                <VerdictStamp
                  verdict="Unverified"
                  label={copy.band3StampLabel}
                  angleDeg={1.2}
                  darkSurface
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
