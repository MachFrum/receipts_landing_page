import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  Check,
  Copy,
  Download,
  Maximize2,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import {
  REAL_HERO_SPECIMENS,
  type RealHeroSpecimen,
} from '../data/realLandingData';
import { buildCitationText, VERDICT_HEX } from '../utils/civicMath';
import { playStampThud } from '../utils/deskAudio';
import {
  canSharePngFile,
  renderReceiptBroadsidePng,
} from '../utils/receiptCanvas';
import { VerdictStamp } from './BroadsideMarks';

interface HeroProofStageProps {
  copy: UiCopy;
  lang: UiLang;
  activeSpecimenId: string;
  animKey: number;
  soundEnabled: boolean;
  staticMode: boolean;
  onReplayStamp: () => void;
  exportSignal: number;
  onExportBusyChange: (busy: boolean) => void;
}

const REALITY_BAR_DATA: Record<
  string,
  { claimLabel: string; actualLabel: string; sharePct: number; ratioText: string; color: string }
> = {
  'q24-affordable-housing': {
    claimLabel: 'Annual target: 200,000 units',
    actualLabel: 'Completed: 3,611 units',
    sharePct: (3611 / 200000) * 100,
    ratioText: '1.81% delivered',
    color: '#8C2D19',
  },
  'q23-nairobi-osr': {
    claimLabel: 'Budgeted OSR: KES 18.28B',
    actualLabel: 'Collected: KES 10.56B',
    sharePct: (10561592493 / 18277834347) * 100,
    ratioText: '57.8% of budget',
    color: '#9A6314',
  },
};

/** Bind trailing punctuation to the final word with Word Joiner so `.”` never orphans */
function renderNoOrphanQuote(
  claim: string,
  redlineSpan: string | undefined,
  showRedline: boolean,
  staticMode: boolean,
) {
  const WJ = '\u2060';
  const wrapClosingToken = (text: string) => {
    const match = text.match(/^(.*?)(\S+)$/);
    if (!match) return <span className="whitespace-nowrap">{text}{WJ}”</span>;
    return (
      <>
        {match[1]}
        <span className="whitespace-nowrap">
          {match[2]}
          {WJ}”
        </span>
      </>
    );
  };

  if (!redlineSpan || !showRedline) {
    return (
      <>
        “{wrapClosingToken(claim)}
      </>
    );
  }

  const idx = claim.indexOf(redlineSpan);
  if (idx === -1) {
    return <>“{wrapClosingToken(claim)}</>;
  }

  const before = claim.slice(0, idx);
  const redMatch = claim.slice(idx, idx + redlineSpan.length);
  const after = claim.slice(idx + redlineSpan.length);

  // If redline runs right to the end (or only trailing punctuation like "."), glue closing quote tightly
  const redEndsClaim = after.length <= 2;

  return (
    <>
      “{before}
      <span className="relative inline">
        {redMatch}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 12"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-[46%] left-[-1%] h-[0.4em] w-[102%] overflow-visible"
        >
          <path
            d="M0 7.5 C 24 4.2, 52 8.2, 76 5.2 S 94 4.6, 100 5.8"
            fill="none"
            stroke="#8C2D19"
            strokeWidth="2.8"
            strokeLinecap="round"
            pathLength={100}
            className={staticMode ? '' : 'redline-stroke-path'}
          />
        </svg>
      </span>
      {redEndsClaim ? (
        <span className="whitespace-nowrap">
          {after}
          {WJ}”
        </span>
      ) : (
        wrapClosingToken(after)
      )}
    </>
  );
}

/** Split locked headline to contrast upright roman with expressive italic "receipt." */
function renderSculpturalHeadline(headline: string) {
  const token = 'receipt.';
  const idx = headline.toLowerCase().lastIndexOf(token);
  if (idx === -1) return headline;
  return (
    <>
      {headline.slice(0, idx)}
      <span className="font-display-italic font-normal text-[#8C2D19]">
        {headline.slice(idx)}
      </span>
    </>
  );
}

export function HeroProofStage({
  copy,
  lang,
  activeSpecimenId,
  animKey,
  soundEnabled,
  staticMode,
  onReplayStamp,
  exportSignal,
  onExportBusyChange,
}: HeroProofStageProps) {
  const specimen: RealHeroSpecimen =
    REAL_HERO_SPECIMENS.find((s) => s.id === activeSpecimenId) ??
    REAL_HERO_SPECIMENS[0];

  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const plateParallaxY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const plateScale = useTransform(scrollYProgress, [0, 1], [1, 0.985]);

  const [beat, setBeat] = useState<number>(staticMode ? 6 : 0);
  const [readerOpen, setReaderOpen] = useState(false);
  const [tearing, setTearing] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportData, setExportData] = useState<{
    specimenId: string;
    dataUrl: string;
    blob: Blob;
    canShare: boolean;
  } | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [copiedCitation, setCopiedCitation] = useState(false);

  // Tactile press-and-hold Re-Stamp seal state
  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const holdCompletedRef = useRef(false);

  const stampSoundPlayedForKey = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const exportDrawerRef = useRef<HTMLDivElement | null>(null);
  const lastExportSignalRef = useRef(exportSignal);

  // <1s forensic choreography (t=0 -> 180 -> 380 -> 480 -> 560 -> 680 -> 900 settled)
  useEffect(() => {
    if (staticMode) {
      setBeat(6);
      return;
    }
    setBeat(0);
    const timers = [
      window.setTimeout(() => setBeat(1), 180),
      window.setTimeout(() => setBeat(2), 380),
      window.setTimeout(() => setBeat(3), 480),
      window.setTimeout(() => setBeat(4), 560),
      window.setTimeout(() => {
        setBeat(5);
        if (soundEnabled && animKey > 0 && stampSoundPlayedForKey.current !== animKey) {
          stampSoundPlayedForKey.current = animKey;
          playStampThud();
        }
      }, 680),
      window.setTimeout(() => setBeat(6), 900),
    ];
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [activeSpecimenId, animKey, staticMode, soundEnabled]);

  useEffect(() => {
    if (!readerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReaderOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [readerOpen]);

  useEffect(() => {
    setExportData((prev) => (prev && prev.specimenId === activeSpecimenId ? prev : null));
    setExportError(null);
    setCopiedCitation(false);
  }, [activeSpecimenId]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
    };
  }, []);

  const handleTearOff = useCallback(async () => {
    if (exportBusy) return;
    setExportError(null);
    setExportBusy(true);
    onExportBusyChange(true);
    if (!staticMode) {
      setTearing(true);
      window.setTimeout(() => setTearing(false), 220);
    }
    try {
      const verdictLabel = copy.verdictLabels[specimen.verdict];
      const { blob, dataUrl } = await renderReceiptBroadsidePng(specimen, verdictLabel);
      setExportData({
        specimenId: specimen.id,
        blob,
        dataUrl,
        canShare: canSharePngFile(blob),
      });
      window.setTimeout(() => {
        exportDrawerRef.current?.scrollIntoView({
          behavior: staticMode ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }, 60);
    } catch {
      setExportError(
        lang === 'sw'
          ? 'Imeshindwa kutengeneza picha ya PNG. Tafadhali jaribu tena.'
          : 'Could not generate PNG image. Please try again.',
      );
    } finally {
      setExportBusy(false);
      onExportBusyChange(false);
    }
  }, [copy.verdictLabels, exportBusy, lang, onExportBusyChange, specimen, staticMode]);

  // Allow floating bottom HUD capsule to trigger Tear Receipt directly
  useEffect(() => {
    if (exportSignal > lastExportSignalRef.current) {
      lastExportSignalRef.current = exportSignal;
      void handleTearOff();
    }
  }, [exportSignal, handleTearOff]);

  const handleSharePng = async () => {
    if (!exportData || typeof navigator === 'undefined' || !navigator.share) return;
    try {
      const file = new File([exportData.blob], `kenya-receipt-${specimen.id}.png`, {
        type: 'image/png',
      });
      await navigator.share({
        title: `Kenya Receipts — ${specimen.tabLabel}`,
        text: `${copy.verdictLabels[specimen.verdict]}: ${specimen.claim}`,
        files: [file],
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleCopyCitation = async () => {
    const text = buildCitationText({
      verdict: specimen.verdict,
      claim: specimen.claim,
      quote: specimen.verbatimQuote,
      sourceTitle: specimen.sourceTitle,
      pageAnchor: specimen.pageAnchor,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCitation(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCitation(false), 2400);
    } catch {
      setCopiedCitation(false);
    }
  };

  // Press-and-hold Re-Stamp seal handlers (instant under staticMode)
  const triggerReStamp = useCallback(() => {
    setRippleKey((k) => k + 1);
    onReplayStamp();
    if (soundEnabled) playStampThud();
  }, [onReplayStamp, soundEnabled]);

  const startHold = () => {
    if (staticMode) {
      triggerReStamp();
      return;
    }
    holdCompletedRef.current = false;
    setHolding(true);
    setHoldProgress(0);
    holdStartRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / 350);
      setHoldProgress(pct);
      if (pct >= 1) {
        holdCompletedRef.current = true;
        setHolding(false);
        setHoldProgress(0);
        triggerReStamp();
        return;
      }
      holdRafRef.current = requestAnimationFrame(step);
    };
    holdRafRef.current = requestAnimationFrame(step);
  };

  const cancelHold = () => {
    if (holdRafRef.current) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    const wasHolding = holding && !holdCompletedRef.current;
    setHolding(false);
    setHoldProgress(0);
    // Short tap still triggers instant replay for effortless accessibility
    if (wasHolding) {
      triggerReStamp();
    }
  };

  const verdictColor = VERDICT_HEX[specimen.verdict];
  const showRedline = specimen.verdict !== 'Supported' && beat >= 1;
  const showScan = beat >= 2;
  const showHighlight = beat >= 3;
  const showThread = beat >= 4;
  const showStamp = beat >= 5;
  const isRecoiling = !staticMode && beat === 5;
  const realityData = REALITY_BAR_DATA[specimen.id];

  const circumference = 2 * Math.PI * 16;

  return (
    <section
      ref={sectionRef}
      id="proof-stage"
      aria-labelledby="hero-heading"
      className="surface-architectural-light relative min-h-dvh w-full overflow-x-clip pb-16 pt-24 sm:pb-24 sm:pt-28 lg:pt-32"
    >
      {/* Optional sunlit cotton-rag macro texture (skipped completely under Save-Data / staticMode) */}
      {!staticMode && (
        <>
          <img
            src="/media/textures/sunlit-paper.webp"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.34] mix-blend-multiply select-none"
          />
          <div
            aria-hidden="true"
            className="paper-grain-overlay pointer-events-none absolute inset-0"
          />
        </>
      )}

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Monumental Hero Display Lead — zero search-form clutter */}
        <div className="max-w-5xl">
          <p className="font-mono-tech text-[11px] font-medium tracking-[0.06em] text-[#6B707B]">
            01 · {copy.proofSectionLabel}
          </p>
          <h1
            id="hero-heading"
            className="font-display hero-headline-v2 mt-3 font-bold text-[#0E1013]"
          >
            {renderSculpturalHeadline(copy.heroHeadline)}
          </h1>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <p className="font-body max-w-2xl text-[1.12rem] leading-[1.52] text-[#3E424B] sm:text-[1.24rem]">
              {copy.heroSubline}
            </p>
            <p className="font-mono-tech max-w-xs shrink-0 text-[11px] leading-[1.45] text-[#6B707B] sm:text-right">
              {copy.heroTruthLine}
            </p>
          </div>
        </div>

        {/* Elevated Physical Light-Table Proof Stage */}
        <motion.div
          style={staticMode ? undefined : { y: plateParallaxY, scale: plateScale }}
          className="mt-10 sm:mt-12"
        >
          <motion.div
            key={`${specimen.id}-${animKey}`}
            animate={
              isRecoiling
                ? { y: [0, 3, 0] }
                : tearing
                  ? { y: [0, -3, 2, 0], rotate: [0, -0.25, 0.2, 0] }
                  : { y: 0, rotate: 0 }
            }
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="archival-plate relative rounded-[6px] p-5 sm:p-8 lg:p-10"
          >
            {/* Subtle desktop SVG Red Thread connecting redline phrase to highlighted PDF line */}
            {showThread && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute top-[20%] left-[41%] z-20 hidden h-[28%] w-[8%] overflow-visible lg:block"
              >
                <path
                  d="M 0 20 C 38 20, 48 64, 100 72"
                  fill="none"
                  stroke="#8C2D19"
                  strokeWidth="1.5"
                  strokeDasharray="3.5 2.5"
                  vectorEffect="non-scaling-stroke"
                  pathLength={100}
                  className={staticMode ? '' : 'red-thread-path'}
                />
                <circle cx="0" cy="20" r="2.6" fill="#8C2D19" />
                <circle cx="100" cy="72" r="2.6" fill="#8C2D19" />
              </svg>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
              {/* Left Column (~42%): Claim, redline, stamp, reality bar, Hold-to-Verify seal */}
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  {/* Unboxed quiet docket metadata */}
                  <div className="font-mono-tech flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[0.04em] text-[#6B707B]">
                    <span>{specimen.dateStr}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0E1013]">{specimen.pageAnchor}</span>
                  </div>

                  {/* Editorial Claim Quote with zero orphan closing punctuation */}
                  <h2 className="font-display mt-3.5 text-[1.52rem] leading-[1.18] font-semibold tracking-[-0.015em] text-[#0E1013] sm:text-[1.82rem]">
                    {renderNoOrphanQuote(
                      specimen.claim,
                      specimen.redlineSpan,
                      showRedline,
                      staticMode,
                    )}
                  </h2>

                  <p className="font-mono-tech mt-3 text-[11px] leading-[1.45] text-[#6B707B]">
                    {specimen.speakerMeta}
                  </p>

                  {/* Stamp + Hold-to-Re-Stamp tactile seal row */}
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <motion.div
                      initial={
                        staticMode
                          ? { opacity: 1, scale: 1 }
                          : { opacity: 0, scale: 1.18 }
                      }
                      animate={
                        showStamp
                          ? { opacity: 1, scale: 1 }
                          : { opacity: 0, scale: 1.18 }
                      }
                      transition={
                        staticMode
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 320, damping: 22 }
                      }
                      className="min-h-[42px]"
                    >
                      <VerdictStamp
                        verdict={specimen.verdict}
                        label={copy.verdictLabels[specimen.verdict]}
                        angleDeg={specimen.stampAngleDeg}
                      />
                    </motion.div>

                    {/* Tactile Press-and-Hold Re-Stamp Seal */}
                    <button
                      type="button"
                      onPointerDown={startHold}
                      onPointerUp={cancelHold}
                      onPointerLeave={() => {
                        if (holding) {
                          if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
                          setHolding(false);
                          setHoldProgress(0);
                        }
                      }}
                      onKeyDown={(e) => {
                        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                          e.preventDefault();
                          startHold();
                        }
                      }}
                      onKeyUp={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          cancelHold();
                        }
                      }}
                      aria-label={copy.reStampLabel}
                      className="font-mono-tech group relative inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#DDD6C8] bg-[#FBF9F5] pr-3.5 pl-1.5 text-[11px] font-medium text-[#3E424B] whitespace-nowrap transition-colors hover:border-[#8C2D19]/60 hover:text-[#0E1013] select-none"
                    >
                      <span className="relative flex h-8 w-8 items-center justify-center">
                        <svg
                          viewBox="0 0 40 40"
                          className="h-8 w-8 -rotate-90"
                          aria-hidden="true"
                        >
                          <circle
                            cx="20"
                            cy="20"
                            r="16"
                            fill="none"
                            stroke="rgba(14,16,19,0.12)"
                            strokeWidth="2.5"
                          />
                          <circle
                            cx="20"
                            cy="20"
                            r="16"
                            fill="none"
                            stroke="#8C2D19"
                            strokeWidth="2.5"
                            strokeDasharray={circumference}
                            strokeDashoffset={circumference * (1 - holdProgress)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <RotateCcw className="absolute h-3.5 w-3.5 text-[#8C2D19]" />
                        {!staticMode && rippleKey > 0 && (
                          <span
                            key={rippleKey}
                            aria-hidden="true"
                            className="ink-ripple-ring pointer-events-none absolute inset-0 rounded-full border border-[#8C2D19]"
                          />
                        )}
                      </span>
                      <span>{holding ? copy.reStampHolding : copy.reStampLabel}</span>
                    </button>
                  </div>

                  {/* Concise verdict summary */}
                  <p className="mt-5 text-[1rem] leading-[1.6] text-[#3E424B]">
                    {specimen.verdictSummary}
                  </p>

                  {/* Exact-Scale Proportional Claim vs Reality Bar */}
                  {realityData && (
                    <div className="mt-5 border-t border-[#E7E1D6] pt-4">
                      <div className="font-mono-tech flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
                        <span className="text-[#6B707B]">{copy.realityBarLabel}</span>
                        <span
                          className="font-semibold"
                          style={{ color: realityData.color }}
                        >
                          {realityData.ratioText}
                        </span>
                      </div>
                      <div
                        role="img"
                        aria-label={`${realityData.actualLabel} vs ${realityData.claimLabel} (${realityData.ratioText})`}
                        className="relative mt-2 h-3.5 w-full overflow-hidden rounded-full bg-[#ECE6DA]"
                      >
                        <motion.div
                          initial={staticMode ? { scaleX: 1 } : { scaleX: 0 }}
                          animate={showHighlight ? { scaleX: 1 } : { scaleX: 0 }}
                          transition={
                            staticMode
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 180, damping: 24 }
                          }
                          className="h-full origin-left rounded-full"
                          style={{
                            width: `${Math.max(1.8, realityData.sharePct)}%`,
                            backgroundColor: realityData.color,
                          }}
                        />
                      </div>
                      <div className="font-mono-tech mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#3E424B]">
                        <span>{realityData.actualLabel}</span>
                        <span className="text-[#6B707B]">{realityData.claimLabel}</span>
                      </div>
                    </div>
                  )}

                  {specimen.secondaryCitationNote && (
                    <p className="font-mono-tech mt-4 border-t border-b border-[#E7E1D6] py-2.5 text-[11px] leading-[1.5] text-[#3E424B]">
                      {specimen.secondaryCitationNote}
                    </p>
                  )}
                </div>

                {/* Verbatim Primary Record Quote (upright Newsreader, zero border-l-4) */}
                <div className="mt-6 border-t border-b border-[#DDD6C8] bg-[#F4EFE6]/65 px-4 py-3.5">
                  <p className="font-mono-tech text-[10.5px] font-semibold tracking-[0.06em] text-[#6B707B]">
                    {copy.verbatimRecordLabel}
                  </p>
                  <blockquote className="font-body mt-1.5 text-[1rem] leading-[1.54] text-[#0E1013]">
                    “{specimen.verbatimQuote}”
                  </blockquote>
                  <p className="font-mono-tech mt-2 text-[10.5px] leading-[1.4] text-[#6B707B]">
                    {specimen.sourceTitle} · {specimen.printedPageLabel}
                  </p>
                </div>
              </div>

              {/* Right Column (~58%): Real cropped official PDF page scan on the light table */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <motion.div
                  initial={staticMode ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  animate={
                    showScan ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
                  }
                  transition={
                    staticMode
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 280, damping: 28 }
                  }
                >
                  {/* Margin #page=N index tab */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                    <span className="font-mono-tech text-[11px] font-medium text-[#3E424B]">
                      {specimen.printedPageLabel}
                    </span>
                    <span
                      className="font-mono-tech rounded-t-[4px] px-2.5 py-1 text-[11px] font-semibold text-[#FDFBF7]"
                      style={{ backgroundColor: verdictColor }}
                    >
                      {specimen.pageAnchor}
                    </span>
                  </div>

                  {/* Elevated real .webp scan plate (intrinsic aspect, NEVER object-cover) */}
                  <button
                    type="button"
                    onClick={() => setReaderOpen(true)}
                    aria-label={`${copy.tapToInspectScan}: ${specimen.printedPageLabel}`}
                    className="group relative block w-full cursor-pointer overflow-hidden rounded-[4px] border border-[#1E2128]/18 bg-white text-left shadow-[0_16px_40px_-18px_rgba(14,16,19,0.22)] transition-shadow hover:shadow-[0_22px_50px_-18px_rgba(14,16,19,0.3)] focus-visible:outline-2"
                  >
                    <div className="relative w-full">
                      <img
                        src={specimen.proofCropUrl}
                        alt={specimen.proofCropAlt}
                        width={specimen.proofCropWidth}
                        height={specimen.proofCropHeight}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        loading="eager"
                        className="block h-auto w-full"
                      />
                      {/* Warm translucent highlighter sweeping across exact line rects */}
                      {specimen.highlightRects.map((rect, idx) => (
                        <motion.span
                          key={`${specimen.id}-hl-${idx}`}
                          aria-hidden="true"
                          initial={staticMode ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.25 }}
                          animate={
                            showHighlight
                              ? { scaleX: 1, opacity: 1 }
                              : { scaleX: 0, opacity: 0 }
                          }
                          transition={
                            staticMode
                              ? { duration: 0 }
                              : {
                                  duration: 0.28,
                                  delay: idx * 0.06,
                                  ease: [0.22, 1, 0.36, 1],
                                }
                          }
                          className="pointer-events-none absolute origin-left bg-[#D9A441]/30"
                          style={{
                            top: `${rect.top}%`,
                            left: `${rect.left}%`,
                            width: `${rect.width}%`,
                            height: `${rect.height}%`,
                            mixBlendMode: 'multiply',
                            boxShadow: 'inset 0 -1.5px 0 rgba(154, 99, 20, 0.55)',
                          }}
                        />
                      ))}
                    </div>
                  </button>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10.5px] text-[#6B707B]">
                      {specimen.sourceTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReaderOpen(true)}
                      className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#0E1013] underline decoration-[#8C2D19]/70 underline-offset-4 whitespace-nowrap hover:text-[#8C2D19]"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>{copy.tapToInspectScan}</span>
                    </button>
                  </div>
                </motion.div>

                {/* Optional monospace audit calculation tape */}
                {specimen.tapeLines && specimen.tapeLines.length > 0 && (
                  <div className="mt-5 rounded-[4px] border border-[#E7E1D6] bg-[#FBF9F5] px-4 py-3">
                    <pre className="font-mono-tech overflow-x-auto text-[11.5px] leading-[1.68] text-[#3E424B]">
                      {specimen.tapeLines.join('\n')}
                    </pre>
                  </div>
                )}
              </div>
            </div>

            {/* Perforated Tear-Off Footer */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#6B707B]/60 pt-5">
              <p className="font-mono-tech text-[11px] text-[#6B707B]">
                kenyareceipts.com · {specimen.printedPageLabel}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCitation}
                  className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#1E2128]/25 bg-[#FBF9F5] px-4 text-[11.5px] font-semibold text-[#0E1013] whitespace-nowrap transition-colors hover:border-[#1E2128] hover:bg-[#F4EFE6]"
                >
                  {copiedCitation ? (
                    <Check className="h-3.5 w-3.5 text-[#1F6B45]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedCitation ? copy.copiedLabel : copy.copyCitation}</span>
                </button>
                <button
                  type="button"
                  onClick={handleTearOff}
                  disabled={exportBusy}
                  className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#8C2D19] px-5 text-[11.5px] font-semibold text-[#FDFBF7] whitespace-nowrap transition-colors hover:bg-[#641E10] disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{exportBusy ? copy.tearOffBusy : copy.tearOffButton}</span>
                </button>
              </div>
            </div>

            {/* Export Error */}
            {exportError && (
              <p className="font-mono-tech mt-3 text-[11.5px] text-[#8C2D19]" role="alert">
                {exportError}
              </p>
            )}

            {/* Inline Export Preview Drawer */}
            <AnimatePresence>
              {exportData && exportData.specimenId === specimen.id && (
                <motion.div
                  ref={exportDrawerRef}
                  id="receipt-export-drawer"
                  initial={staticMode ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={staticMode ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                  className="mt-5 flex flex-col gap-4 rounded-[6px] border border-[#1E2128]/15 bg-[#F4EFE6]/90 p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={exportData.dataUrl}
                    alt={`Exported broadside preview for ${specimen.tabLabel}`}
                    className="h-auto w-28 shrink-0 rounded-[2px] border border-[#DDD6C8] bg-[#FBF9F5] shadow-md"
                  />
                  <div className="flex-1">
                    <p className="font-mono-tech text-[12px] font-semibold text-[#0E1013]">
                      {copy.exportReadyTitle}
                    </p>
                    <p className="mt-1 text-[0.95rem] text-[#3E424B]">
                      {copy.verdictLabels[specimen.verdict]} · {specimen.pageAnchor} ·{' '}
                      {(exportData.blob.size / 1024).toFixed(0)} KB PNG
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <a
                        href={exportData.dataUrl}
                        download={`kenya-receipt-${specimen.id}.png`}
                        className="font-mono-tech inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[#0E1013] px-5 text-[11.5px] font-semibold text-[#FBF9F5] whitespace-nowrap transition-colors hover:bg-[#8C2D19]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{copy.downloadPng}</span>
                      </a>
                      {exportData.canShare && (
                        <button
                          type="button"
                          onClick={handleSharePng}
                          className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#1E2128]/30 bg-[#FDFBF7] px-4 text-[11.5px] font-semibold text-[#0E1013] whitespace-nowrap hover:bg-[#FBF9F5]"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>{copy.sharePng}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExportData(null)}
                        className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center px-3 text-[11.5px] text-[#6B707B] whitespace-nowrap hover:text-[#0E1013]"
                      >
                        {copy.closeExport}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <div aria-hidden="true" className="perforation-edge mx-2 h-2.5 opacity-80" />
        </motion.div>
      </div>

      {/* Full-width scrollable official scan reader modal */}
      <AnimatePresence>
        {readerOpen && (
          <motion.div
            key="scan-reader-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={specimen.printedPageLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: staticMode ? 0 : 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/82 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setReaderOpen(false)}
          >
            <motion.div
              initial={staticMode ? { scale: 1 } : { scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={staticMode ? { scale: 1 } : { scale: 0.97, y: 8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[8px] border border-white/15 bg-[#FBF9F5] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#DDD6C8] px-4 py-3">
                <div className="min-w-0">
                  <p className="font-mono-tech truncate text-[12px] font-semibold text-[#0E1013]">
                    {specimen.printedPageLabel}
                  </p>
                  <p className="font-mono-tech truncate text-[11px] text-[#6B707B]">
                    {copy.readerSheetHint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReaderOpen(false)}
                  className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#1E2128]/25 px-4 text-[11.5px] font-semibold text-[#0E1013] whitespace-nowrap hover:bg-[#F4EFE6]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{copy.closeReader}</span>
                </button>
              </div>
              <div className="overflow-auto bg-white p-3 sm:p-5">
                <div
                  className="relative"
                  style={{ width: `max(100%, ${Math.min(1023, specimen.proofCropWidth)}px)` }}
                >
                  <img
                    src={specimen.proofCropUrl}
                    alt={specimen.proofCropAlt}
                    width={specimen.proofCropWidth}
                    height={specimen.proofCropHeight}
                    referrerPolicy="no-referrer"
                    className="block h-auto w-full"
                  />
                  {specimen.highlightRects.map((rect, idx) => (
                    <span
                      key={`modal-hl-${idx}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute bg-[#D9A441]/28"
                      style={{
                        top: `${rect.top}%`,
                        left: `${rect.left}%`,
                        width: `${rect.width}%`,
                        height: `${rect.height}%`,
                        mixBlendMode: 'multiply',
                        boxShadow: 'inset 0 -2px 0 rgba(154, 99, 20, 0.55)',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="border-t border-[#DDD6C8] bg-[#F4EFE6] px-4 py-2.5">
                <p className="font-mono-tech text-[11px] text-[#3E424B]">
                  {specimen.sourceTitle} · {specimen.pageAnchor}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
