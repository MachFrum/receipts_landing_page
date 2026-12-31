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
  VERDICT_COLORS_DARK,
  type RealHeroSpecimen,
} from '../data/realLandingData';
import { VERDICT_HEX } from '../utils/civicMath';
import { VerdictStamp } from './BroadsideMarks';
import { HeroEvidenceDoodle } from './HeroEvidenceDoodle';

interface HeroProofStageProps {
  copy: UiCopy;
  lang: UiLang;
  activeSpecimenId: string;
  onSelectSpecimen: (id: string) => void;
  onSubmitQuery: (query: string) => void;
  checksRemaining: number;
  routeNotice: string | null;
  isLite: boolean;
  isDark?: boolean;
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
  isDark: boolean,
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
            stroke={isDark ? '#E07A68' : '#8C2D19'}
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
  isDark = false,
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

  const handleFolioMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (isLite) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
    e.currentTarget.style.setProperty('--lamp-opacity', '1');
  };

  const handleFolioMouseLeave = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--lamp-opacity', '0');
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

  const verdictHex = isDark
    ? VERDICT_COLORS_DARK[activeSpecimen.verdict]
    : VERDICT_HEX[activeSpecimen.verdict];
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
      className="relative w-full scroll-mt-[72px] bg-[var(--bg-rag-paper)] pt-7 pb-14 sm:pt-10 sm:pb-16"
    >
      {/* Subtle sunlit cotton-rag texture on non-Lite tiers (0 KB on Save-Data) */}
      {!isLite && (
        <img
          src="/media/textures/sunlit-paper.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.22] mix-blend-multiply select-none"
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Single-Focus Vertical Broadside Stack (matches mobile flow on desktop) */}
        <div className="flex flex-col gap-10 sm:gap-12">
          {/* Band 1: Centered Masthead & Forensic Light-Table Claim Desk */}
          <div className="mx-auto w-full max-w-[940px] text-center">
            <div className="mx-auto max-w-3xl">
              <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--verdict-contradicted-ink)]">
                {copy.heroEyebrow}
              </p>
              <h1
                id="hero-heading"
                className="font-display hero-headline-v3 mx-auto mt-2.5 font-bold text-[var(--ink-primary)]"
              >
                {copy.heroH1}
              </h1>
              <p className="font-body mx-auto mt-3.5 max-w-[58ch] text-[1.05rem] leading-[1.52] text-[var(--ink-secondary)] sm:text-[1.1rem]">
                {copy.heroSubhead}
              </p>
            </div>

            <HeroEvidenceDoodle lang={lang} isLite={isLite} isDark={isDark} />

            <div className="mx-auto w-full max-w-3xl">

            {/* Forensic Light-Table Claim Desk */}
            <form
              ref={deskRef}
              onSubmit={handleComposerSubmit}
              onMouseMove={handleDeskMouseMove}
              onMouseLeave={handleDeskMouseLeave}
              className="paper-chamber paper-lamp-surface relative mt-6 overflow-hidden rounded-3xl p-5 text-left transition-colors focus-within:border-[#8C2D19]"
            >
              <div className="relative z-10 pb-2">
                <span className="font-mono-tech block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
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
                className="font-body relative z-10 w-full resize-none border-t border-b border-[var(--border-hairline)] bg-transparent py-2.5 text-[1rem] leading-[1.45] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/80 focus:outline-none"
              />

              <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono-tech text-[10.5px] leading-[1.35] text-[var(--ink-muted)]">
                  {copy.composerChecksLeft(checksRemaining)} · {copy.composerNoLogin}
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
                className="font-mono-tech mt-2.5 rounded-2xl border border-[var(--verdict-contradicted-ink)]/35 bg-[var(--verdict-contradicted-bg)] px-4 py-2 text-left text-[11px] font-medium text-[var(--verdict-contradicted-ink)]"
              >
                {routeNotice}
              </p>
            )}
            {checksRemaining === 0 && (
              <p className="font-mono-tech mt-2 text-[11px] text-[var(--ink-muted)]">
                {copy.composerLimitNote}
              </p>
            )}
            </div>
          </div>

          {/* Band 2: Full-Width Stretched 3-Card Scan-Backed Engraved Folio Stack */}
          <div
            className="w-full"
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
                      className={`font-mono-tech min-h-[44px] shrink-0 cursor-pointer rounded-full px-4 text-[11px] whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200 ${
                        isActive
                          ? 'folio-tab-active font-semibold'
                          : 'folio-tab-inactive font-medium'
                      }`}
                    >
                      <span className="mr-1.5 text-[var(--verdict-contradicted-ink)]">{item.deckIndex}</span>
                      <span>{lang === 'sw' ? item.tabLabelSw : item.tabLabel}</span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono-tech text-[11px] font-semibold text-[var(--ink-muted)]">
                {activeSpecimen.deckIndex} / 03
              </span>
            </div>

            {/* Physical Stacked Cardstock Wrapper (Front straight, back sheets fanned from bottom-left; extra clickable fan on desktop) */}
            <div
              id="hero-folio-stack"
              className="relative pt-7 pr-8 pb-2 sm:pt-16 sm:pr-14 sm:pb-3 lg:pt-[98px] lg:pr-16 lg:pb-3"
            >
              {/* Peeking sheet +2 (slightly more tilted, fans furthest out at top-right) */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Vuta mbele' : 'Bring forward'} ${
                  nextTwo.deckIndex
                } — ${lang === 'sw' ? nextTwo.tabLabelSw : nextTwo.tabLabel}`}
                onClick={() => handleSelectCard(nextTwo.id)}
                className="group absolute top-7 right-8 bottom-2 left-0 origin-bottom-left rotate-[3.2deg] cursor-pointer rounded-3xl border border-[#6E5536] dark:border-[#C4AA7A]/42 bg-[#E2D0AB] dark:bg-[#2C2820] text-left shadow-[0_2px_8px_-2px_rgba(84,62,34,0.14)] transition-[transform,background-color] duration-200 hover:rotate-[4deg] hover:bg-[#EADAB9] dark:hover:bg-[#322C23] sm:top-16 sm:right-14 sm:bottom-3 sm:rotate-[2.3deg] sm:hover:rotate-[2.8deg] lg:top-[98px] lg:right-16 lg:bottom-3 lg:rotate-[3.7deg] lg:hover:rotate-[4.2deg]"
              >
                <span className="font-mono-tech pointer-events-none absolute top-2.5 right-4 text-[10.5px] font-semibold tracking-[0.05em] text-[#5B4529] dark:text-[#D8C39E] transition-colors group-hover:text-[var(--verdict-contradicted-ink)] sm:top-3 sm:right-5 sm:text-[11px] lg:text-[12.5px]">
                  {nextTwo.deckIndex}
                </span>
              </button>

              {/* Peeking sheet +1 (tilted behind the straight front card) */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Vuta mbele' : 'Bring forward'} ${
                  nextOne.deckIndex
                } — ${lang === 'sw' ? nextOne.tabLabelSw : nextOne.tabLabel}`}
                onClick={() => handleSelectCard(nextOne.id)}
                className="group absolute top-7 right-8 bottom-2 left-0 origin-bottom-left rotate-[1.6deg] cursor-pointer rounded-3xl border border-[#5E482E] dark:border-[#C4AA7A]/38 bg-[#ECE0C3] dark:bg-[#26231D] text-left shadow-[0_2px_10px_-2px_rgba(84,62,34,0.16)] transition-[transform,background-color] duration-200 hover:rotate-[2.3deg] hover:bg-[#F3E8CE] dark:hover:bg-[#2B271F] sm:top-16 sm:right-14 sm:bottom-3 sm:rotate-[1.15deg] sm:hover:rotate-[1.65deg] lg:top-[98px] lg:right-16 lg:bottom-3 lg:rotate-[1.85deg] lg:hover:rotate-[2.35deg]"
              >
                <span className="font-mono-tech pointer-events-none absolute top-2.5 right-4 text-[10.5px] font-semibold tracking-[0.05em] text-[#5B4529] dark:text-[#D8C39E] transition-colors group-hover:text-[var(--verdict-contradicted-ink)] sm:top-3 sm:right-5 sm:text-[11px] lg:text-[12.5px]">
                  {nextOne.deckIndex}
                </span>
              </button>

              {/* Active Front Card — Flush Dark-Bordered Engraved Archival Folio */}
              <m.article
                key={activeSpecimen.id}
                initial={isLite ? false : { opacity: 0.9, y: 10, rotate: -0.35 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{
                  duration: isLite ? 0 : 0.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="proof-sheet-coat relative z-10 overflow-visible"
              >
                {/* Aged manila folio body — rounded dark Oxford border is the clean outer edge */}
                <div
                  onMouseMove={handleFolioMouseMove}
                  onMouseLeave={handleFolioMouseLeave}
                  className="folio-paper-body paper-lamp-surface relative overflow-hidden rounded-3xl px-5 pt-6 pb-5 pl-8 sm:px-8 sm:pt-8 sm:pb-7 sm:pl-12 lg:px-10 lg:pt-9 lg:pb-8 lg:pl-14"
                >
                  {/* Cotton-rag fiber texture (0 KB on Save-Data / lite mode) */}
                  {!isLite && (
                    <img
                      src="/media/textures/sunlit-paper.webp"
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.4] mix-blend-multiply select-none"
                    />
                  )}

                  {/* Recessed linen-weave mat framing the engraved print area */}
                  <span
                    aria-hidden="true"
                    className="engraving-linen-mat pointer-events-none absolute inset-0"
                  />

                  {/* Delicate copperplate crosshatch margin shading (softly masked inward from outer border) */}
                  <span
                    aria-hidden="true"
                    className="engraving-crosshatch-band pointer-events-none absolute inset-x-0 top-0 h-8 opacity-75 [mask-image:linear-gradient(to_bottom,black_0%,transparent_100%)]"
                  />
                  <span
                    aria-hidden="true"
                    className="engraving-crosshatch-band pointer-events-none absolute inset-x-0 bottom-0 h-8 opacity-75 [mask-image:linear-gradient(to_top,black_0%,transparent_100%)]"
                  />
                  <span
                    aria-hidden="true"
                    className="engraving-crosshatch-band pointer-events-none absolute inset-y-0 left-0 w-7 opacity-70 [mask-image:linear-gradient(to_right,black_0%,transparent_100%)]"
                  />
                  <span
                    aria-hidden="true"
                    className="engraving-crosshatch-band pointer-events-none absolute inset-y-0 right-0 w-5 opacity-70 [mask-image:linear-gradient(to_left,black_0%,transparent_100%)]"
                  />

                  {/* Recessed inner paper well behind content */}
                  <span
                    aria-hidden="true"
                    className="engraving-inner-well pointer-events-none absolute inset-[6px] rounded-[18px]"
                  />

                  {/* Inner hairline completing the Oxford double-rule against the outer dark border */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[5px] rounded-[19px] border border-[#7C613D]/70 dark:border-[#C4AA7A]/35"
                  />

                  {/* Subtle horizontal archival fold crease across upper-mid sheet */}
                  <span
                    aria-hidden="true"
                    className="folio-fold-crease pointer-events-none absolute inset-x-[5px] top-[46%] h-[3px]"
                  />

                  {/* Top-center & bottom-center diamond fleuron ornaments clipped neatly onto the outer border */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 44 10"
                    className="pointer-events-none absolute top-0 left-1/2 h-[10px] w-[42px] -translate-x-1/2"
                  >
                    <rect x="2" y="0" width="40" height="9" fill={isDark ? '#211F1B' : '#F6EBD4'} />
                    <path
                      d="M2 4 H15 M29 4 H42 M22 0.8 L26 4.8 L22 8.8 L18 4.8 Z"
                      fill="none"
                      stroke={isDark ? '#B38C46' : '#4A3823'}
                      strokeWidth="1"
                    />
                    <circle cx="22" cy="4.8" r="1.3" fill={isDark ? '#E07A68' : '#8C2D19'} />
                    <circle cx="13" cy="4.8" r="0.9" fill={isDark ? '#D8B874' : '#7C613D'} />
                    <circle cx="31" cy="4.8" r="0.9" fill={isDark ? '#D8B874' : '#7C613D'} />
                  </svg>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 44 10"
                    className="pointer-events-none absolute bottom-0 left-1/2 h-[10px] w-[42px] -translate-x-1/2"
                  >
                    <rect x="2" y="1" width="40" height="9" fill={isDark ? '#141310' : '#ECDBB8'} />
                    <path
                      d="M2 6 H15 M29 6 H42 M22 1.2 L26 5.2 L22 9.2 L18 5.2 Z"
                      fill="none"
                      stroke={isDark ? '#B38C46' : '#4A3823'}
                      strokeWidth="1"
                    />
                    <circle cx="22" cy="5.2" r="1.3" fill={isDark ? '#E07A68' : '#8C2D19'} />
                    <circle cx="13" cy="5.2" r="0.9" fill={isDark ? '#D8B874' : '#7C613D'} />
                    <circle cx="31" cy="5.2" r="0.9" fill={isDark ? '#D8B874' : '#7C613D'} />
                  </svg>

                  {/* Four curved broadsheet scroll medallions hugging the rounded-3xl corner arcs */}
                  {(
                    [
                      'top-0 left-0',
                      'top-0 right-0 rotate-90',
                      'bottom-0 right-0 rotate-180',
                      'bottom-0 left-0 -rotate-90',
                    ] as const
                  ).map((posClass, idx) => (
                    <svg
                      key={idx}
                      aria-hidden="true"
                      viewBox="0 0 40 40"
                      className={`pointer-events-none absolute h-[40px] w-[40px] ${posClass}`}
                    >
                      <path
                        d="M 5 34 V 24 A 19 19 0 0 1 24 5 H 34"
                        fill="none"
                        stroke={isDark ? '#B38C46' : '#4A3823'}
                        strokeWidth="1"
                        strokeOpacity="0.45"
                      />
                      <path
                        d="M 9 34 V 24 A 15 15 0 0 1 24 9 H 34"
                        fill="none"
                        stroke={isDark ? '#D8B874' : '#4A3823'}
                        strokeWidth="1"
                      />
                      <line x1="18.9" y1="9.9" x2="17.5" y2="6.1" stroke={isDark ? '#B38C46' : '#7C613D'} strokeWidth="0.9" />
                      <line x1="9.9" y1="18.9" x2="6.1" y2="17.5" stroke={isDark ? '#B38C46' : '#7C613D'} strokeWidth="0.9" />
                      <path
                        d="M 12 10.3 L 13.7 12 L 12 13.7 L 10.3 12 Z"
                        fill={isDark ? '#E07A68' : '#8C2D19'}
                      />
                      <circle cx="9" cy="35.8" r="0.95" fill={isDark ? '#D8B874' : '#7C613D'} />
                      <circle cx="35.8" cy="9" r="0.95" fill={isDark ? '#D8B874' : '#7C613D'} />
                    </svg>
                  ))}

                  {/* Left stitched linen binding spine (inset clear of the rounded corner curves) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-10 left-[17px] w-px bg-[#B2976B]/55"
                  />
                  <span
                    aria-hidden="true"
                    className="folio-spine-stitches pointer-events-none absolute inset-y-12 left-[12px] w-[2px]"
                  />

                  {/* Antique two-prong brass paper fastener clamped along left spine */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 18 46"
                    className="pointer-events-none absolute top-[32%] left-[4px] h-[44px] w-[16px] opacity-95 drop-shadow-[0_1px_1px_rgba(72,50,26,0.28)]"
                  >
                    <defs>
                      <linearGradient id="folioBrassBar" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#6D4F26" />
                        <stop offset="35%" stopColor="#E5C886" />
                        <stop offset="68%" stopColor="#B88E49" />
                        <stop offset="100%" stopColor="#6A4D24" />
                      </linearGradient>
                    </defs>
                    <rect x="4.5" y="2" width="9" height="42" rx="4.5" fill="url(#folioBrassBar)" stroke="#5A401E" strokeWidth="0.7" />
                    <circle cx="9" cy="9" r="3" fill="#634722" stroke="#F0DA9E" strokeWidth="0.8" />
                    <circle cx="9" cy="37" r="3" fill="#634722" stroke="#F0DA9E" strokeWidth="0.8" />
                    <line x1="9" y1="14" x2="9" y2="32" stroke="#7A5A2D" strokeWidth="0.8" strokeOpacity="0.6" />
                  </svg>

                  {/* Four antique spun-brass corner eyelet bosses seated cleanly inside curved corner arcs */}
                  <span
                    aria-hidden="true"
                    className="folio-brass-eyelet pointer-events-none absolute top-[14px] left-[14px] h-[9px] w-[9px] rounded-full"
                  />
                  <span
                    aria-hidden="true"
                    className="folio-brass-eyelet pointer-events-none absolute top-[14px] right-[14px] h-[9px] w-[9px] rounded-full"
                  />
                  <span
                    aria-hidden="true"
                    className="folio-brass-eyelet pointer-events-none absolute bottom-[14px] left-[14px] h-[9px] w-[9px] rounded-full"
                  />
                  <span
                    aria-hidden="true"
                    className="folio-brass-eyelet pointer-events-none absolute right-[14px] bottom-[14px] h-[9px] w-[9px] rounded-full"
                  />

                  <div className="relative z-10">
                  {/* Docket meta + verdict stamp (broadside double-rule divider) */}
                  <div className="proof-sheet-masthead-rule flex flex-wrap items-center justify-between gap-3 pb-3.5">
                    <div className="font-mono-tech flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--ink-muted)]">
                      <span className="font-semibold text-[var(--ink-primary)]">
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
                        darkSurface={isDark}
                      />
                    </m.div>
                  </div>

                  {/* Inner 2-pane split: Left claim & verbatim / Right real PDF scan + optical loupe */}
                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start lg:gap-10">
                    <div className="md:col-span-5">
                      <h2 className="font-display text-[1.26rem] leading-[1.2] font-semibold text-[var(--ink-primary)] sm:text-[1.45rem] lg:text-[1.75rem]">
                        {renderClaimWithRedline(
                          lang === 'sw' ? activeSpecimen.claimSw : activeSpecimen.claim,
                          lang === 'en' ? activeSpecimen.redlineSpan : undefined,
                          showRedline,
                          isLite,
                          isDark,
                        )}
                      </h2>

                      <p className="mt-3 max-w-[52ch] text-[0.95rem] leading-[1.56] text-[var(--ink-secondary)] lg:text-[1rem]">
                        {lang === 'sw'
                          ? activeSpecimen.swSummary
                          : activeSpecimen.verdictSummary}
                      </p>

                      {reality && (
                        <div className="mt-4 border-t border-[#CFC5B4] dark:border-[#2C313A] pt-2.5">
                          <div className="font-mono-tech flex items-center justify-between gap-2 text-[10.5px]">
                            <span className="text-[var(--ink-muted)]">
                              {lang === 'sw' ? 'Kipimo cha uwiano' : 'Scale check'}
                            </span>
                            <span
                              className="font-semibold"
                              style={{
                                color: isDark
                                  ? reality.color === '#8C2D19'
                                    ? '#E07A68'
                                    : '#D49456'
                                  : reality.color,
                              }}
                            >
                              {lang === 'sw' ? reality.ratioTextSw : reality.ratioText}
                            </span>
                          </div>
                          <div className="proof-sheet-scale-track mt-1.5 h-2.5 w-full overflow-hidden rounded-full">
                            <div
                              className="h-full origin-left rounded-none transition-transform duration-300"
                              style={{
                                width: `${Math.max(2, reality.sharePct)}%`,
                                backgroundColor: isDark
                                  ? reality.color === '#8C2D19'
                                    ? '#E07A68'
                                    : '#D49456'
                                  : reality.color,
                                transform: showHighlight ? 'scaleX(1)' : 'scaleX(0)',
                              }}
                            />
                          </div>
                          <div className="font-mono-tech mt-1 flex justify-between gap-2 text-[10px] text-[var(--ink-muted)]">
                            <span>{lang === 'sw' ? reality.actualLabelSw : reality.actualLabel}</span>
                            <span>{lang === 'sw' ? reality.claimLabelSw : reality.claimLabel}</span>
                          </div>
                        </div>
                      )}

                      {/* Verbatim English printed record (tipped-in aged cream linen index slip) */}
                      <div className="proof-slip-quote relative mt-4 p-3.5 pt-4">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-[6px] left-5 h-3 w-12 rotate-[-1.5deg] border border-[#BFA87E]/65 dark:border-[#C4AA7A]/28 bg-[#EFE2C0]/78 dark:bg-[#24211B]/88 shadow-[0_1px_1px_rgba(84,62,34,0.12)]"
                        />
                        <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                          {copy.verbatimRecordLabel}
                        </p>
                        <blockquote className="font-body mt-1 text-[0.92rem] leading-[1.48] text-[var(--ink-primary)]">
                          “{activeSpecimen.verbatimQuote}”
                        </blockquote>
                      </div>
                    </div>

                    <div className="md:col-span-7">
                      {renderScanImage ? (
                        <>
                          <div className="proof-plate-mount relative p-3 sm:p-3.5">
                            {/* Engraved antique-brass corner brackets framing the mounted scan */}
                            {(
                              [
                                'top-[3px] left-[3px]',
                                'top-[3px] right-[3px] rotate-90',
                                'right-[3px] bottom-[3px] rotate-180',
                                'bottom-[3px] left-[3px] -rotate-90',
                              ] as const
                            ).map((posClass, idx) => (
                              <svg
                                key={idx}
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                className={`pointer-events-none absolute z-10 h-[20px] w-[20px] ${posClass}`}
                              >
                                <path
                                  d="M 2 18 V 12 A 10 10 0 0 1 12 2 H 18"
                                  fill="none"
                                  stroke="#8E6C32"
                                  strokeWidth="1.15"
                                />
                                <circle cx="6.2" cy="6.2" r="1.45" fill="#C9A45A" stroke="#5A401E" strokeWidth="0.65" />
                                <circle cx="6.2" cy="6.2" r="0.45" fill="#FFF7DE" />
                                <circle cx="2" cy="19.5" r="0.8" fill={isDark ? '#E07A68' : '#8C2D19'} />
                                <circle cx="19.5" cy="2" r="0.8" fill={isDark ? '#E07A68' : '#8C2D19'} />
                              </svg>
                            ))}

                            <button
                              type="button"
                              onClick={() => onOpenScanLoupe(activeSpecimen)}
                              onMouseMove={handleScanMouseMove}
                              onMouseLeave={() =>
                                setLoupe((prev) => ({ ...prev, active: false }))
                              }
                              aria-label={`${copy.openScanBtn}: ${activeSpecimen.printedPageLabel}`}
                              className="group relative block w-full cursor-crosshair overflow-hidden rounded-[6px] border border-[#4A3823]/75 dark:border-[#C4AA7A]/38 bg-white text-left shadow-[0_1px_3px_rgba(72,50,24,0.18),0_4px_10px_-6px_rgba(72,50,24,0.2)]"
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
                          </div>
                          <div className="font-mono-tech mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[var(--ink-muted)]">
                            <span className="hidden md:inline">{copy.loupeHint}</span>
                            <span>{activeSpecimen.sourceTitle}</span>
                          </div>
                        </>
                      ) : (
                        <div className="proof-slip-quote p-4">
                          <p className="font-mono-tech text-[11px] font-semibold text-[var(--verdict-contradicted-ink)]">
                            {copy.htmlFallbackNotice}
                          </p>
                          <p className="font-mono-tech mt-1 text-[10.5px] text-[var(--ink-muted)]">
                            {activeSpecimen.printedPageLabel}
                          </p>
                          <p className="font-body mt-2.5 text-[1rem] leading-[1.55] text-[var(--ink-primary)]">
                            “{activeSpecimen.verbatimQuote}”
                          </p>
                          <details className="mt-3">
                            <summary className="civic-summary font-mono-tech cursor-pointer text-[11px] font-semibold text-[var(--ink-primary)] underline underline-offset-4">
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
                              className="folio-tab-inactive font-mono-tech mt-2 min-h-[40px] cursor-pointer rounded-full px-4 text-[11px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
                            >
                              {copy.openScanBtn}
                            </button>
                          </details>
                        </div>
                      )}

                      {/* Monospace audit tape */}
                      {activeSpecimen.tapeLines && (
                        <pre className="proof-tape-strip font-mono-tech mt-3.5 overflow-x-auto px-4 py-2.5 text-[11px] leading-[1.6] text-[var(--ink-secondary)]">
                          {activeSpecimen.tapeLines.join('\n')}
                        </pre>
                      )}
                    </div>
                  </div>

                  {/* Card footer actions (sepia perforation tear rule + warm stamped button) */}
                  <div className="proof-sheet-perforation mt-5 flex flex-wrap items-center justify-between gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(activeSpecimen)}
                      className="btn-gleam font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#6E2313] bg-[#8C2D19] px-5 text-[11.5px] font-semibold text-[#FDFBF7] shadow-[0_2px_6px_-2px_rgba(84,54,28,0.34)] whitespace-nowrap transition-[transform,box-shadow,background-color] hover:bg-[#641E10] active:translate-y-[1px] active:shadow-[0_1px_3px_-1px_rgba(84,54,28,0.3)]"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>{copy.previewShareBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenScanLoupe(activeSpecimen)}
                      className="font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 px-2 text-[11px] font-semibold text-[var(--ink-secondary)] underline decoration-[#8C2D19]/70 underline-offset-4 whitespace-nowrap hover:text-[var(--ink-primary)]"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>{copy.openScanBtn}</span>
                    </button>
                  </div>
                </div>
                </div>
              </m.article>
            </div>
          </div>
        </div>

        {/* Below-the-Fold 3-Column "The Rumor Tax vs. The Record" contrast strip */}
        <div className="mt-14 border-t border-[var(--border-hairline)] pt-8">
          <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {copy.bridgeHeading}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-0 overflow-hidden rounded-3xl border border-[var(--border-hairline)] md:grid-cols-3">
            {copy.bridgeCols.map((col, idx) => (
              <div
                key={col.tag}
                className={`p-5 ${
                  idx < 2 ? 'border-b border-[var(--border-hairline)] md:border-r md:border-b-0' : ''
                } ${idx === 2 ? 'bg-[var(--bg-chamber)]' : 'bg-[var(--bg-surface)]'}`}
              >
                <p
                  className={`font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.07em] ${
                    idx === 2 ? 'text-[var(--verdict-contradicted-ink)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {col.tag}
                </p>
                <h3 className="font-display mt-2 text-[1.18rem] font-semibold text-[var(--ink-primary)]">
                  {col.title}
                </h3>
                <p className="mt-1.5 text-[0.95rem] leading-[1.52] text-[var(--ink-secondary)]">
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
