import {
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { m } from 'motion/react';
import { Maximize2, Share2 } from 'lucide-react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import {
  COMPOSER_PLACEHOLDERS,
  REAL_HERO_SPECIMENS,
  type RealHeroSpecimen,
} from '../data/realLandingData';
import { VERDICT_HEX } from '../utils/civicMath';
import { VerdictStamp } from './BroadsideMarks';

interface HeroProofStageProps {
  copy: UiCopy;
  lang: UiLang;
  activeSpecimenId: string;
  onSelectSpecimen: (id: string) => void;
  onSubmitQuery: (query: string) => void;
  checksRemaining: number;
  routeNotice: string | null;
  isLite: boolean;
  onOpenLightbox: (specimen: RealHeroSpecimen) => void;
  onOpenScanLoupe: (specimen: RealHeroSpecimen) => void;
  inlineInputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const REALITY_BAR_DATA: Record<
  string,
  {
    claimLabel: string;
    claimLabelSw: string;
    actualLabel: string;
    actualLabelSw: string;
    sharePct: number;
    ratioText: string;
    ratioTextSw: string;
    color: string;
  }
> = {
  'q24-affordable-housing': {
    claimLabel: 'Annual target: 200,000 units',
    claimLabelSw: 'Lengo la mwaka: nyumba 200,000',
    actualLabel: 'Completed: 3,611 units',
    actualLabelSw: 'Zilizokamilika: nyumba 3,611',
    sharePct: (3611 / 200000) * 100,
    ratioText: '1.81% delivered',
    ratioTextSw: '1.81% imekamilika',
    color: '#8C2D19',
  },
  'q23-nairobi-osr': {
    claimLabel: 'Budgeted OSR: KES 18.28B',
    claimLabelSw: 'Lengo la OSR: KES 18.28B',
    actualLabel: 'Collected: KES 10.56B',
    actualLabelSw: 'Zilizokusanywa: KES 10.56B',
    sharePct: (10561592493 / 18277834347) * 100,
    ratioText: '57.8% of budget',
    ratioTextSw: '57.8% ya bajeti',
    color: '#8A560F',
  },
};

function renderClaimWithRedline(
  claim: string,
  redlineSpan: string | undefined,
  showRedline: boolean,
  isLite: boolean,
) {
  const WJ = '\u2060';
  const wrapEnd = (text: string) => {
    const match = text.match(/^(.*?)(\S+)$/);
    if (!match) return <span className="whitespace-nowrap">{text}{WJ}”</span>;
    return (
      <>
        {match[1]}
        <span className="whitespace-nowrap">{match[2]}{WJ}”</span>
      </>
    );
  };

  if (!redlineSpan || !showRedline) {
    return <>“{wrapEnd(claim)}</>;
  }
  const idx = claim.indexOf(redlineSpan);
  if (idx === -1) return <>“{wrapEnd(claim)}</>;

  const before = claim.slice(0, idx);
  const hit = claim.slice(idx, idx + redlineSpan.length);
  const after = claim.slice(idx + redlineSpan.length);
  return (
    <>
      “{before}
      <span className="relative inline">
        {hit}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 12"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-[48%] left-[-1%] h-[0.38em] w-[102%] overflow-visible"
        >
          <path
            d="M0 7 C 28 4.2, 58 8.4, 100 5.5"
            fill="none"
            stroke="#8C2D19"
            strokeWidth="2.8"
            strokeLinecap="round"
            pathLength={100}
            className={isLite ? '' : 'redline-stroke-path'}
          />
        </svg>
      </span>
      {after.length <= 2 ? (
        <span className="whitespace-nowrap">{after}{WJ}”</span>
      ) : (
        wrapEnd(after)
      )}
    </>
  );
}

export function HeroProofStage({
  copy,
  lang,
  activeSpecimenId,
  onSelectSpecimen,
  onSubmitQuery,
  checksRemaining,
  routeNotice,
  isLite,
  onOpenLightbox,
  onOpenScanLoupe,
  inlineInputRef,
}: HeroProofStageProps) {
  const [queryText, setQueryText] = useState('');
  const [composerFocused, setComposerFocused] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  // Choreography beat: 0 -> 160ms highlight -> 360ms redline -> 620ms stamp
  const [beat, setBeat] = useState<number>(isLite ? 3 : 0);
  const [showLiteScan, setShowLiteScan] = useState<Record<string, boolean>>({});

  // 1.75x circular optical loupe state (desktop pointer hover only)
  const [loupe, setLoupe] = useState<{
    active: boolean;
    xPct: number;
    yPct: number;
    px: number;
    py: number;
    w: number;
    h: number;
  }>({ active: false, xPct: 50, yPct: 50, px: 0, py: 0, w: 1, h: 1 });

  const deskRef = useRef<HTMLFormElement | null>(null);
  const swipeStartRef = useRef<number | null>(null);

  const activeIdx = Math.max(
    0,
    REAL_HERO_SPECIMENS.findIndex((s) => s.id === activeSpecimenId),
  );
  const activeSpecimen = REAL_HERO_SPECIMENS[activeIdx];
  const nextOne = REAL_HERO_SPECIMENS[(activeIdx + 1) % REAL_HERO_SPECIMENS.length];
  const nextTwo = REAL_HERO_SPECIMENS[(activeIdx + 2) % REAL_HERO_SPECIMENS.length];

  const placeholders = COMPOSER_PLACEHOLDERS[lang];

  // Cycle placeholders every 4.5s, pausing on focus or when typing
  useEffect(() => {
    if (composerFocused || queryText.trim().length > 0 || isLite) return;
    const id = window.setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % placeholders.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [composerFocused, queryText, isLite, placeholders.length]);

  // Snappy ~800ms forensic choreography per active card
  useEffect(() => {
    if (isLite) {
      setBeat(3);
      return;
    }
    setBeat(0);
    const t1 = window.setTimeout(() => setBeat(1), 160);
    const t2 = window.setTimeout(() => setBeat(2), 360);
    const t3 = window.setTimeout(() => setBeat(3), 620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [activeSpecimenId, isLite]);

  const handleSelectCard = (id: string) => {
    if (id === activeSpecimenId) return;
    setLoupe((prev) => ({ ...prev, active: false }));
    onSelectSpecimen(id);
  };

  const handleDeskMouseMove = (e: ReactMouseEvent<HTMLFormElement>) => {
    if (!deskRef.current || isLite) return;
    const r = deskRef.current.getBoundingClientRect();
    deskRef.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    deskRef.current.style.setProperty('--my', `${e.clientY - r.top}px`);
    deskRef.current.style.setProperty('--lamp-opacity', '1');
  };

  const handleDeskMouseLeave = () => {
    deskRef.current?.style.setProperty('--lamp-opacity', '0');
  };

  const handleComposerSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = queryText.trim();
    if (!trimmed) {
      inlineInputRef.current?.focus();
      return;
    }
    onSubmitQuery(trimmed);
  };

  const handleScanMouseMove = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (isLite) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    setLoupe({
      active: true,
      px,
      py,
      w: rect.width,
      h: rect.height,
      xPct: (px / Math.max(1, rect.width)) * 100,
      yPct: (py / Math.max(1, rect.height)) * 100,
    });
  };

  const handleStackKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelectCard(nextOne.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelectCard(nextTwo.id);
    }
  };

  const handleSwipeStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      swipeStartRef.current = e.clientX;
    }
  };

  const handleSwipeEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (swipeStartRef.current === null) return;
    const dx = e.clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 48) {
      handleSelectCard(dx < 0 ? nextOne.id : nextTwo.id);
    }
  };

  const verdictHex = VERDICT_HEX[activeSpecimen.verdict];
  const reality = REALITY_BAR_DATA[activeSpecimen.id];
  const showHighlight = beat >= 1;
  const showRedline = activeSpecimen.verdict !== 'Supported' && beat >= 2;
  const showStamp = beat >= 3;
  const renderScanImage = !isLite || showLiteScan[activeSpecimen.id];
  const loupeSize = 148;
  const zoom = 1.75;

  return (
    <section
      id="the-record"
      aria-labelledby="hero-heading"
      className="relative w-full scroll-mt-[72px] bg-[#FBF9F5] pt-7 pb-14 sm:pt-10 sm:pb-16"
    >
      {/* Subtle sunlit cotton-rag texture on non-Lite tiers (0 KB on Save-Data) */}
      {!isLite && (
        <img
          src="/media/textures/sunlit-paper.webp"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.22] mix-blend-multiply select-none"
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* 5 / 7 Asymmetric Broadside Grid inside first 100dvh — zero scroll pinning */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left 5 Columns: Problem -> Solution + Forensic Light-Table Claim Desk */}
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[#8C2D19]">
              {copy.heroEyebrow}
            </p>
            <h1
              id="hero-heading"
              className="font-display hero-headline-v3 mt-2.5 font-bold text-[#0E1013]"
            >
              {copy.heroH1}
            </h1>
            <p className="font-body mt-3.5 max-w-[54ch] text-[1.05rem] leading-[1.52] text-[#3E434C] sm:text-[1.1rem]">
              {copy.heroSubhead}
            </p>

            {/* Forensic Light-Table Claim Desk */}
            <form
              ref={deskRef}
              onSubmit={handleComposerSubmit}
              onMouseMove={handleDeskMouseMove}
              onMouseLeave={handleDeskMouseLeave}
              className="paper-chamber paper-lamp-surface relative mt-5 overflow-hidden rounded-3xl p-5 transition-colors focus-within:border-[#8C2D19]"
            >
              <div className="relative z-10 pb-2">
                <span className="font-mono-tech block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C626E]">
                  {lang === 'sw' ? 'Meza ya madai' : 'Claim desk'}
                </span>
              </div>

              <label htmlFor="hero-claim-input" className="sr-only">
                {copy.heroSubhead}
              </label>
              <textarea
                ref={inlineInputRef}
                id="hero-claim-input"
                rows={3}
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                onFocus={() => setComposerFocused(true)}
                onBlur={() => setComposerFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleComposerSubmit(e);
                  }
                }}
                placeholder={placeholders[placeholderIdx]}
                className="font-body relative z-10 w-full resize-none border-t border-b border-[#DCD5C9] bg-transparent py-2.5 text-[1rem] leading-[1.45] text-[#0E1013] placeholder:text-[#5C626E]/80 focus:outline-none"
              />

              <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono-tech text-[10.5px] leading-[1.35] text-[#5C626E]">
                  {copy.composerFooterLeft} · {copy.composerChecksLeft(checksRemaining)} ·{' '}
                  {copy.composerNoLogin}
                </p>
                <button
                  type="submit"
                  className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-full bg-[#8C2D19] px-5 text-[12px] font-semibold text-[#FDFBF7] whitespace-nowrap transition-colors hover:bg-[#641E10]"
                >
                  {copy.composerCta}
                </button>
              </div>
            </form>

            {/* Inline routing confirmation banner */}
            {routeNotice && (
              <p
                role="status"
                className="font-mono-tech mt-2.5 rounded-2xl border border-[#8C2D19]/35 bg-[#F8EFEC] px-4 py-2 text-[11px] font-medium text-[#8C2D19]"
              >
                {routeNotice}
              </p>
            )}
            {checksRemaining === 0 && (
              <p className="font-mono-tech mt-2 text-[11px] text-[#5C626E]">
                {copy.composerLimitNote}
              </p>
            )}
          </div>

          {/* Right 7 Columns: 3-Card Scan-Backed Physical Stacked Receipts */}
          <div
            className="lg:col-span-7"
            onKeyDown={handleStackKeyDown}
            onPointerDown={handleSwipeStart}
            onPointerUp={handleSwipeEnd}
          >
            {/* 44px Top Pill Tabs + 01 / 03 Tabular Counter */}
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Verified primary receipt stack"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
              >
                {REAL_HERO_SPECIMENS.map((item) => {
                  const isActive = item.id === activeSpecimen.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectCard(item.id)}
                      className={`font-mono-tech min-h-[44px] shrink-0 cursor-pointer rounded-full border px-4 text-[11px] whitespace-nowrap transition-colors ${
                        isActive
                          ? 'border-[#0E1013] bg-[#FFFFFF] font-semibold text-[#0E1013]'
                          : 'border-[#DCD5C9] bg-[#F4F0E8] text-[#5C626E] hover:bg-[#FAF6EE] hover:text-[#0E1013]'
                      }`}
                    >
                      <span className="mr-1.5 text-[#8C2D19]">{item.deckIndex}</span>
                      <span>{lang === 'sw' ? item.tabLabelSw : item.tabLabel}</span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono-tech text-[11px] font-semibold text-[#5C626E]">
                {activeSpecimen.deckIndex} / 03
              </span>
            </div>

            {/* Physical Stacked Cardstock Wrapper (crisp hairline edge offsets, numbered peeking sheets) */}
            <div className="relative pr-4 pb-3 sm:pr-7 sm:pb-5">
              {/* Peeking sheet +2 */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Vuta mbele' : 'Bring forward'} ${
                  lang === 'sw' ? nextTwo.tabLabelSw : nextTwo.tabLabel
                }`}
                onClick={() => handleSelectCard(nextTwo.id)}
                className="paper-sheet group absolute inset-y-3 right-0 left-3 flex cursor-pointer items-start justify-end rounded-3xl bg-[#EAE3D5] p-2.5 transition-transform duration-200 hover:translate-x-[3px] sm:inset-y-4 sm:left-5"
              >
                <span className="font-mono-tech text-[9.5px] font-semibold tracking-[0.06em] text-[#5C626E] transition-colors [writing-mode:vertical-rl] group-hover:text-[#8C2D19]">
                  {nextTwo.deckIndex}
                </span>
              </button>
              {/* Peeking sheet +1 */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Vuta mbele' : 'Bring forward'} ${
                  lang === 'sw' ? nextOne.tabLabelSw : nextOne.tabLabel
                }`}
                onClick={() => handleSelectCard(nextOne.id)}
                className="paper-sheet group absolute inset-y-1.5 right-2 left-1.5 flex cursor-pointer items-start justify-end rounded-3xl bg-[#F4EFE5] p-2.5 transition-transform duration-200 hover:translate-x-[3px] sm:inset-y-2 sm:right-3.5 sm:left-2.5"
              >
                <span className="font-mono-tech text-[9.5px] font-semibold tracking-[0.06em] text-[#5C626E] transition-colors [writing-mode:vertical-rl] group-hover:text-[#8C2D19]">
                  {nextOne.deckIndex}
                </span>
              </button>

              {/* Active Front Card */}
              <m.article
                key={activeSpecimen.id}
                initial={isLite ? false : { opacity: 0.9, y: 10, rotate: -0.35 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{
                  duration: isLite ? 0 : 0.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-10 rounded-3xl border border-[#0E1013] bg-[#FFFFFF] p-4 sm:p-6"
                style={{
                  boxShadow:
                    '1px 1px 0 #0E1013, 4px 4px 0 #F4F0E8, 5px 5px 0 #DCD5C9',
                }}
              >
                {/* Docket meta + verdict stamp */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD5C9] pb-3">
                  <div className="font-mono-tech flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5C626E]">
                    <span className="font-semibold text-[#0E1013]">
                      {activeSpecimen.dateStr}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: verdictHex }} className="font-semibold">
                      {activeSpecimen.pageAnchor}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline">·</span>
                    <span className="hidden sm:inline">{activeSpecimen.printedPageLabel}</span>
                  </div>

                  <m.div
                    initial={isLite ? false : { opacity: 0, scale: 1.14 }}
                    animate={showStamp ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.14 }}
                    transition={
                      isLite
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 28, mass: 0.8 }
                    }
                  >
                    <VerdictStamp
                      verdict={activeSpecimen.verdict}
                      label={copy.verdictLabels[activeSpecimen.verdict]}
                      angleDeg={activeSpecimen.stampAngleDeg}
                    />
                  </m.div>
                </div>

                {/* Inner 2-pane split: Left claim & verbatim / Right real PDF scan + optical loupe */}
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start">
                  <div className="md:col-span-5">
                    <h2 className="font-display text-[1.26rem] leading-[1.22] font-semibold text-[#0E1013] sm:text-[1.4rem]">
                      {renderClaimWithRedline(
                        lang === 'sw' ? activeSpecimen.claimSw : activeSpecimen.claim,
                        lang === 'en' ? activeSpecimen.redlineSpan : undefined,
                        showRedline,
                        isLite,
                      )}
                    </h2>

                    <p className="mt-2.5 text-[0.93rem] leading-[1.52] text-[#3E434C]">
                      {lang === 'sw'
                        ? activeSpecimen.swSummary
                        : activeSpecimen.verdictSummary}
                    </p>

                    {reality && (
                      <div className="mt-3.5 border-t border-[#DCD5C9] pt-2.5">
                        <div className="font-mono-tech flex items-center justify-between gap-2 text-[10.5px]">
                          <span className="text-[#5C626E]">
                            {lang === 'sw' ? 'Kipimo cha uwiano' : 'Scale check'}
                          </span>
                          <span className="font-semibold" style={{ color: reality.color }}>
                            {lang === 'sw' ? reality.ratioTextSw : reality.ratioText}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#ECE6DA]">
                          <div
                            className="h-full origin-left rounded-full transition-transform duration-300"
                            style={{
                              width: `${Math.max(2, reality.sharePct)}%`,
                              backgroundColor: reality.color,
                              transform: showHighlight ? 'scaleX(1)' : 'scaleX(0)',
                            }}
                          />
                        </div>
                        <div className="font-mono-tech mt-1 flex justify-between gap-2 text-[10px] text-[#5C626E]">
                          <span>{lang === 'sw' ? reality.actualLabelSw : reality.actualLabel}</span>
                          <span>{lang === 'sw' ? reality.claimLabelSw : reality.claimLabel}</span>
                        </div>
                      </div>
                    )}

                    {/* Verbatim English printed record (always preserved verbatim) */}
                    <div className="mt-3.5 rounded-2xl border border-[#DCD5C9] bg-[#FAF6EE] p-3.5">
                      <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.06em] text-[#5C626E]">
                        {copy.verbatimRecordLabel}
                      </p>
                      <blockquote className="font-body mt-1 text-[0.92rem] leading-[1.48] text-[#0E1013]">
                        “{activeSpecimen.verbatimQuote}”
                      </blockquote>
                    </div>
                  </div>

                  <div className="md:col-span-7">
                    {renderScanImage ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenScanLoupe(activeSpecimen)}
                          onMouseMove={handleScanMouseMove}
                          onMouseLeave={() =>
                            setLoupe((prev) => ({ ...prev, active: false }))
                          }
                          aria-label={`${copy.openScanBtn}: ${activeSpecimen.printedPageLabel}`}
                          className="group relative block w-full cursor-crosshair overflow-hidden rounded-2xl border border-[#0E1013] bg-white text-left"
                        >
                          <img
                            src={activeSpecimen.proofCropUrl}
                            alt={activeSpecimen.proofCropAlt}
                            width={activeSpecimen.proofCropWidth}
                            height={activeSpecimen.proofCropHeight}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            loading="eager"
                            className="block h-auto w-full"
                          />
                          {/* #F3E1B6 amber highlight sweep */}
                          {activeSpecimen.highlightRects.map((rect, idx) => (
                            <span
                              key={`${activeSpecimen.id}-hl-${idx}`}
                              aria-hidden="true"
                              className="pointer-events-none absolute origin-left transition-transform duration-300"
                              style={{
                                top: `${rect.top}%`,
                                left: `${rect.left}%`,
                                width: `${rect.width}%`,
                                height: `${rect.height}%`,
                                backgroundColor: 'rgba(243, 225, 182, 0.55)',
                                mixBlendMode: 'multiply',
                                boxShadow: 'inset 0 -1.5px 0 rgba(140, 45, 25, 0.48)',
                                transform: showHighlight ? 'scaleX(1)' : 'scaleX(0)',
                              }}
                            />
                          ))}

                          {/* 1.75x Circular Glass Optical Loupe with reticle & bezel (desktop hover only) */}
                          {!isLite && loupe.active && (
                            <span
                              aria-hidden="true"
                              className="optical-loupe-ring pointer-events-none absolute hidden overflow-hidden rounded-full bg-white md:block"
                              style={{
                                width: loupeSize,
                                height: loupeSize,
                                left: Math.max(
                                  6,
                                  Math.min(loupe.w - loupeSize - 6, loupe.px - loupeSize / 2),
                                ),
                                top: Math.max(
                                  6,
                                  Math.min(loupe.h - loupeSize - 6, loupe.py - loupeSize / 2),
                                ),
                                backgroundImage: `url(${activeSpecimen.proofCropUrl})`,
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: `${loupe.w * zoom}px ${loupe.h * zoom}px`,
                                backgroundPosition: `${-(loupe.px * zoom - loupeSize / 2)}px ${-(
                                  loupe.py * zoom - loupeSize / 2
                                )}px`,
                              }}
                            >
                              {/* Optical glass hairline crosshair reticle */}
                              <span
                                className="absolute top-1/2 left-1/2 h-px w-6 -translate-x-1/2 -translate-y-1/2 bg-[#8C2D19]/45"
                              />
                              <span
                                className="absolute top-1/2 left-1/2 h-6 w-px -translate-x-1/2 -translate-y-1/2 bg-[#8C2D19]/45"
                              />
                              {/* Specular top glass sheen */}
                              <span
                                className="absolute inset-0 rounded-full"
                                style={{
                                  background:
                                    'linear-gradient(145deg, rgba(255,255,255,0.28) 0%, transparent 42%, rgba(14,16,19,0.06) 100%)',
                                }}
                              />
                              <span className="font-mono-tech absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#0E1013]/85 px-2 py-[1px] text-[8.5px] font-semibold tracking-[0.06em] text-[#FDFBF7]">
                                1.75×
                              </span>
                            </span>
                          )}
                        </button>
                        <div className="font-mono-tech mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#5C626E]">
                          <span className="hidden md:inline">{copy.loupeHint}</span>
                          <span>{activeSpecimen.sourceTitle}</span>
                        </div>
                      </>
                    ) : (
                      <div className="rounded-2xl border border-[#DCD5C9] bg-[#FAF6EE] p-4">
                        <p className="font-mono-tech text-[11px] font-semibold text-[#8C2D19]">
                          {copy.htmlFallbackNotice}
                        </p>
                        <p className="font-mono-tech mt-1 text-[10.5px] text-[#5C626E]">
                          {activeSpecimen.printedPageLabel}
                        </p>
                        <p className="font-body mt-2.5 text-[1rem] leading-[1.55] text-[#0E1013]">
                          “{activeSpecimen.verbatimQuote}”
                        </p>
                        <details className="mt-3">
                          <summary className="civic-summary font-mono-tech cursor-pointer text-[11px] font-semibold text-[#0E1013] underline underline-offset-4">
                            {copy.showScanFallback}
                          </summary>
                          <button
                            type="button"
                            onClick={() =>
                              setShowLiteScan((prev) => ({
                                ...prev,
                                [activeSpecimen.id]: true,
                              }))
                            }
                            className="font-mono-tech mt-2 min-h-[40px] cursor-pointer rounded-full border border-[#0E1013] bg-white px-4 text-[11px] font-semibold text-[#0E1013]"
                          >
                            {copy.openScanBtn}
                          </button>
                        </details>
                      </div>
                    )}

                    {/* Monospace audit tape */}
                    {activeSpecimen.tapeLines && (
                      <pre className="font-mono-tech mt-3 overflow-x-auto rounded-2xl border border-[#DCD5C9] bg-[#FAF6EE] px-4 py-2.5 text-[11px] leading-[1.6] text-[#3E434C]">
                        {activeSpecimen.tapeLines.join('\n')}
                      </pre>
                    )}
                  </div>
                </div>

                {/* Card footer actions */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#DCD5C9] pt-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(activeSpecimen)}
                    className="font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-[#8C2D19] px-5 text-[11.5px] font-semibold text-[#FDFBF7] whitespace-nowrap transition-colors hover:bg-[#641E10]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>{copy.previewShareBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenScanLoupe(activeSpecimen)}
                    className="font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 px-2 text-[11px] font-semibold text-[#3E434C] underline decoration-[#8C2D19]/70 underline-offset-4 whitespace-nowrap hover:text-[#0E1013]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>{copy.openScanBtn}</span>
                  </button>
                </div>
              </m.article>
            </div>
          </div>
        </div>

        {/* Below-the-Fold 3-Column "The Rumor Tax vs. The Record" contrast strip */}
        <div className="mt-14 border-t border-[#DCD5C9] pt-8">
          <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C626E]">
            {copy.bridgeHeading}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-0 overflow-hidden rounded-3xl border border-[#DCD5C9] md:grid-cols-3">
            {copy.bridgeCols.map((col, idx) => (
              <div
                key={col.tag}
                className={`p-5 ${
                  idx < 2 ? 'border-b border-[#DCD5C9] md:border-r md:border-b-0' : ''
                } ${idx === 2 ? 'bg-[#FAF6EE]' : 'bg-[#FFFFFF]'}`}
              >
                <p
                  className={`font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.07em] ${
                    idx === 2 ? 'text-[#8C2D19]' : 'text-[#5C626E]'
                  }`}
                >
                  {col.tag}
                </p>
                <h3 className="font-display mt-2 text-[1.18rem] font-semibold text-[#0E1013]">
                  {col.title}
                </h3>
                <p className="mt-1.5 text-[0.95rem] leading-[1.52] text-[#3E434C]">
                  {col.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
