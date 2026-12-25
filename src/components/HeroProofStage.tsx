import { type FormEvent, useEffect, useRef, useState } from 'react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import {
  REAL_HERO_SPECIMENS,
  type RealHeroSpecimen,
} from '../data/realLandingData';
import { buildCitationText, VERDICT_HEX } from '../utils/civicMath';
import { playStampThud } from '../utils/deskAudio';
import { canSharePngFile, renderReceiptBroadsidePng } from '../utils/receiptCanvas';
import {
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  SearchIcon,
  ShareIcon,
  VerdictStamp,
} from './BroadsideMarks';

interface HeroProofStageProps {
  copy: UiCopy;
  lang: UiLang;
  activeSpecimenId: string;
  onSelectSpecimen: (id: string) => void;
  animKey: number;
  soundEnabled: boolean;
  staticMode: boolean;
  checksUsed: number;
  routeNotice: string | null;
  onSubmitQuery: (query: string) => void;
  askInputRef: React.RefObject<HTMLInputElement | null>;
}

const preloadedUrls = new Set<string>();
function preloadSpecimenCrop(url: string) {
  if (typeof Image === 'undefined' || preloadedUrls.has(url)) return;
  preloadedUrls.add(url);
  const img = new Image();
  img.src = url;
}

function renderClaimWithRedline(
  claim: string,
  redlineSpan: string | undefined,
  showRedline: boolean,
  staticMode: boolean,
) {
  if (!redlineSpan || !showRedline) {
    return <span>{claim}</span>;
  }
  const idx = claim.indexOf(redlineSpan);
  if (idx === -1) {
    return <span>{claim}</span>;
  }
  const before = claim.slice(0, idx);
  const match = claim.slice(idx, idx + redlineSpan.length);
  const after = claim.slice(idx + redlineSpan.length);

  return (
    <>
      {before}
      <span className="relative inline-block">
        {match}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 12"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-[-1%] right-[-1%] top-[44%] h-[0.42em] w-[102%] overflow-visible"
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
      {after}
    </>
  );
}

export function HeroProofStage({
  copy,
  lang,
  activeSpecimenId,
  onSelectSpecimen,
  animKey,
  soundEnabled,
  staticMode,
  checksUsed,
  routeNotice,
  onSubmitQuery,
  askInputRef,
}: HeroProofStageProps) {
  const specimen: RealHeroSpecimen =
    REAL_HERO_SPECIMENS.find((s) => s.id === activeSpecimenId) ??
    REAL_HERO_SPECIMENS[0];

  const [queryInput, setQueryInput] = useState('');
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

  const stampSoundPlayedForKey = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // <1s 6-beat choreography (t=0 -> 180 -> 380 -> 480 -> 560 -> 680 -> 900 settled)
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

  // Close reader sheet on Escape
  useEffect(() => {
    if (!readerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReaderOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [readerOpen]);

  // Reset export preview when switching specimen
  useEffect(() => {
    setExportData((prev) => (prev && prev.specimenId === activeSpecimenId ? prev : null));
    setExportError(null);
    setCopiedCitation(false);
  }, [activeSpecimenId]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) return;
    onSubmitQuery(trimmed);
  };

  const handleTearOff = async () => {
    if (exportBusy) return;
    setExportError(null);
    setExportBusy(true);
    if (!staticMode) {
      setTearing(true);
      window.setTimeout(() => setTearing(false), 200);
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
    } catch {
      setExportError(
        lang === 'sw'
          ? 'Imeshindwa kutengeneza picha ya PNG. Tafadhali jaribu tena.'
          : 'Could not generate PNG image. Please try again.',
      );
    } finally {
      setExportBusy(false);
    }
  };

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
      // User dismissed native share sheet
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

  const verdictColor = VERDICT_HEX[specimen.verdict];
  const showRedline = specimen.verdict !== 'Supported' && beat >= 1;
  const showScan = beat >= 2;
  const showHighlight = beat >= 3;
  const showThread = beat >= 4;
  const showStamp = beat >= 5;
  const isRecoiling = !staticMode && beat === 5;

  return (
    <section
      id="proof-stage"
      aria-labelledby="hero-heading"
      className="mx-auto max-w-[1160px] px-4 pt-7 pb-12 sm:px-6 sm:pt-10 sm:pb-16"
    >
      {/* Hero lead copy — legible at t=0ms */}
      <div className="max-w-3xl">
        <h1
          id="hero-heading"
          className="font-display hero-headline-scaled font-bold text-[#0E1013]"
        >
          {copy.heroHeadline}
        </h1>
        <p className="mt-3 max-w-2xl text-[1.0625rem] leading-[1.52] text-[#3E424B] sm:text-[1.1875rem]">
          {copy.heroSubline}
        </p>
        <p className="font-mono-tech mt-2.5 text-[11px] tracking-[0.04em] text-[#6B707B]">
          {copy.heroTruthLine}
        </p>
      </div>

      {/* Compact Ask Bar (1-2 rows, soft daily badge, NEVER hard-locks local exploration) */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 border border-[#1E2128] bg-[#FDFBF7] p-2 sm:p-2.5"
        role="search"
      >
        <label htmlFor="ask-claim-input" className="sr-only">
          {copy.askLabel}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex min-h-[44px] flex-1 items-center gap-2.5 px-2.5">
            <span className="text-[#6B707B]">
              <SearchIcon />
            </span>
            <input
              ref={askInputRef}
              id="ask-claim-input"
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={copy.askPlaceholder}
              autoComplete="off"
              className="font-body min-h-[44px] w-full bg-transparent text-[1rem] text-[#0E1013] placeholder:text-[#6B707B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center bg-[#0E1013] px-5 text-[12px] font-semibold tracking-[0.08em] uppercase text-[#FBF9F5] transition-colors hover:bg-[#8C2D19] whitespace-nowrap"
          >
            {copy.askSubmit}
          </button>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#E7E1D6] px-2.5 pt-1.5">
          <p className="font-mono-tech text-[11px] text-[#3E424B]">
            {copy.askBadge}
            {checksUsed > 0
              ? lang === 'sw'
                ? ` · ${checksUsed} zimetumika kipindi hiki`
                : ` · ${checksUsed} used this session`
              : ''}
          </p>
          <p className="font-mono-tech text-[11px] text-[#6B707B]">
            {routeNotice ?? copy.askNoLockHint}
          </p>
        </div>
      </form>

      {/* Specimen switcher strip — single-line horizontally scrollable tabs */}
      <div
        role="tablist"
        aria-label={copy.proofSectionLabel}
        className="no-scrollbar mt-7 flex items-end gap-0 overflow-x-auto border-b border-[#1E2128]"
      >
        {REAL_HERO_SPECIMENS.map((item) => {
          const isActive = item.id === specimen.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`specimen-panel-${item.id}`}
              onClick={() => onSelectSpecimen(item.id)}
              onMouseEnter={() => preloadSpecimenCrop(item.proofCropUrl)}
              onFocus={() => preloadSpecimenCrop(item.proofCropUrl)}
              className={`font-mono-tech min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap px-4 text-[12px] tracking-[0.04em] transition-colors ${
                isActive
                  ? 'border border-b-0 border-[#1E2128] bg-[#FBF9F5] font-semibold text-[#0E1013] -mb-[1px] pb-[1px]'
                  : 'border-b border-transparent text-[#6B707B] hover:text-[#0E1013]'
              }`}
            >
              {copy.specimenTabLabels[item.id] ?? item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Main Proof Stage Sheet with perforated tear-off bottom edge */}
      <div
        id={`specimen-panel-${specimen.id}`}
        role="tabpanel"
        key={`${specimen.id}-${animKey}`}
        className={`relative border-x border-[#1E2128] bg-[#FDFBF7] px-4 pt-6 pb-7 sm:px-8 sm:pt-8 sm:pb-9 ${
          isRecoiling ? 'proof-card-recoil' : ''
        } ${tearing ? 'proof-tear-shake' : ''}`}
      >
        {/* Desktop SVG Red Thread bezier connector between claim & official scan */}
        {showThread && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-[18%] left-[44%] hidden h-[34%] w-[10%] overflow-visible lg:block"
          >
            <path
              d="M 0 18 C 36 18, 48 64, 100 72"
              fill="none"
              stroke="#8C2D19"
              strokeWidth="1.4"
              strokeDasharray="3 2"
              vectorEffect="non-scaling-stroke"
              pathLength={100}
              className={staticMode ? '' : 'red-thread-path'}
            />
            <circle cx="0" cy="18" r="2.2" fill="#8C2D19" />
            <circle cx="100" cy="72" r="2.2" fill="#8C2D19" />
          </svg>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Claim, redline, verdict stamp, verbatim quote */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="font-mono-tech flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[0.04em] text-[#6B707B] uppercase">
                <span>{specimen.dateStr}</span>
                <span aria-hidden="true">·</span>
                <span>{specimen.pageAnchor}</span>
              </div>

              <h2 className="font-display mt-3 text-[1.45rem] leading-[1.2] font-semibold text-[#0E1013] sm:text-[1.72rem]">
                “
                {renderClaimWithRedline(
                  specimen.claim,
                  specimen.redlineSpan,
                  showRedline,
                  staticMode,
                )}
                ”
              </h2>

              <p className="font-mono-tech mt-2.5 text-[11px] leading-[1.45] text-[#6B707B]">
                {specimen.speakerMeta}
              </p>

              {/* Mobile vertical hairline connector */}
              <div
                aria-hidden="true"
                className={`mt-4 h-5 w-px bg-[#8C2D19]/70 transition-opacity duration-200 lg:hidden ${
                  showThread ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Verdict Stamp (lands at beat 5 = 680ms) */}
              <div
                className={`mt-2 min-h-[42px] lg:mt-5 ${
                  showStamp
                    ? staticMode
                      ? 'opacity-100'
                      : 'verdict-stamp-pop opacity-100'
                    : 'opacity-0'
                }`}
              >
                <VerdictStamp
                  verdict={specimen.verdict}
                  label={copy.verdictLabels[specimen.verdict]}
                  angleDeg={specimen.stampAngleDeg}
                />
              </div>

              {/* Verdict explanation */}
              <p className="mt-4 text-[0.98rem] leading-[1.58] text-[#3E424B]">
                {specimen.verdictSummary}
              </p>

              {/* Optional secondary citation (e.g. Nairobi #page=229 clearly separate from #page=20 crop) */}
              {specimen.secondaryCitationNote && (
                <p className="font-mono-tech mt-3 border-t border-b border-[#E7E1D6] py-2 text-[11px] leading-[1.5] text-[#3E424B]">
                  {specimen.secondaryCitationNote}
                </p>
              )}
            </div>

            {/* Verbatim quote box (upright Newsreader, hairline border, NO border-l-4) */}
            <div className="mt-5 border-t border-b border-[#DDD6C8] bg-[#F4EFE6]/70 px-3.5 py-3">
              <p className="font-mono-tech text-[10px] font-semibold tracking-[0.09em] text-[#6B707B] uppercase">
                {copy.verbatimRecordLabel}
              </p>
              <blockquote className="mt-1.5 text-[0.97rem] leading-[1.5] text-[#0E1013]">
                “{specimen.verbatimQuote}”
              </blockquote>
              <p className="font-mono-tech mt-2 text-[10.5px] leading-[1.4] text-[#6B707B]">
                {specimen.sourceTitle} · {specimen.printedPageLabel}
              </p>
            </div>
          </div>

          {/* Right column: Real cropped PDF official page scan + highlight rects */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div
              className={`transition-all ${
                showScan
                  ? staticMode
                    ? 'translate-y-0 opacity-100'
                    : 'scan-proof-slide translate-y-0 opacity-100'
                  : 'translate-y-1.5 opacity-0'
              }`}
            >
              {/* Margin #page=N tab */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5">
                <span className="font-mono-tech text-[11px] font-semibold tracking-[0.06em] uppercase text-[#0E1013]">
                  {copy.proofSectionLabel}
                </span>
                <span
                  className="font-mono-tech px-2 py-0.5 text-[11px] font-semibold text-[#FDFBF7]"
                  style={{ backgroundColor: verdictColor }}
                >
                  {specimen.pageAnchor}
                </span>
              </div>

              {/* Tappable intrinsic-aspect wrapper (NEVER object-cover) */}
              <button
                type="button"
                onClick={() => setReaderOpen(true)}
                aria-label={`${copy.tapToInspectScan}: ${specimen.printedPageLabel}`}
                className="group relative block w-full cursor-pointer overflow-hidden border border-[#1E2128] bg-white text-left focus-visible:outline-2"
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
                  {/* Percentage-positioned warm archival highlight rects */}
                  {specimen.highlightRects.map((rect, idx) => (
                    <span
                      key={`${specimen.id}-hl-${idx}`}
                      aria-hidden="true"
                      className={`pointer-events-none absolute bg-[#D9A441]/30 ${
                        showHighlight
                          ? staticMode
                            ? 'opacity-100 scale-x-100'
                            : 'highlight-rect-sweep opacity-100'
                          : 'opacity-0 scale-x-0'
                      }`}
                      style={{
                        top: `${rect.top}%`,
                        left: `${rect.left}%`,
                        width: `${rect.width}%`,
                        height: `${rect.height}%`,
                        transformOrigin: 'left center',
                        mixBlendMode: 'multiply',
                        boxShadow: 'inset 0 -1.5px 0 rgba(154, 99, 20, 0.55)',
                      }}
                    />
                  ))}
                </div>
              </button>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] text-[#6B707B]">
                  {specimen.printedPageLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setReaderOpen(true)}
                  className="font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-[11px] font-semibold tracking-[0.04em] text-[#0E1013] underline decoration-[#8C2D19]/70 underline-offset-4 hover:text-[#8C2D19] whitespace-nowrap shrink-0"
                >
                  <ExpandIcon />
                  <span>{copy.tapToInspectScan}</span>
                </button>
              </div>
            </div>

            {/* Optional monospace verification tape readout */}
            {specimen.tapeLines && specimen.tapeLines.length > 0 && (
              <div className="mt-4 border-t border-[#DDD6C8] pt-3">
                <pre className="font-mono-tech overflow-x-auto text-[11.5px] leading-[1.6] text-[#3E424B]">
                  {specimen.tapeLines.join('\n')}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Perforated tear-off action footer */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#6B707B] pt-5">
          <p className="font-mono-tech text-[11px] text-[#6B707B]">
            kenyareceipts.com · {specimen.printedPageLabel}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCitation}
              className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#1E2128] bg-[#FBF9F5] px-3.5 text-[11.5px] font-semibold text-[#0E1013] transition-colors hover:bg-[#F4EFE6] whitespace-nowrap"
            >
              <CopyIcon />
              <span>{copiedCitation ? copy.copiedLabel : copy.copyCitation}</span>
            </button>
            <button
              type="button"
              onClick={handleTearOff}
              disabled={exportBusy}
              className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 bg-[#8C2D19] px-4 text-[11.5px] font-semibold tracking-[0.04em] text-[#FDFBF7] transition-colors hover:bg-[#641E10] disabled:opacity-60 whitespace-nowrap"
            >
              <DownloadIcon />
              <span>{exportBusy ? copy.tearOffBusy : copy.tearOffButton}</span>
            </button>
          </div>
        </div>

        {/* Inline export result drawer (Download PNG primary + progressive Share) */}
        {exportError && (
          <p className="font-mono-tech mt-3 text-[11.5px] text-[#8C2D19]" role="alert">
            {exportError}
          </p>
        )}

        {exportData && exportData.specimenId === specimen.id && (
          <div className="mt-4 flex flex-col gap-4 border border-[#1E2128] bg-[#F4EFE6] p-4 sm:flex-row sm:items-center">
            <img
              src={exportData.dataUrl}
              alt={`Exported broadside preview for ${specimen.tabLabel}`}
              className="h-auto w-28 shrink-0 border border-[#DDD6C8] bg-[#FBF9F5]"
            />
            <div className="flex-1">
              <p className="font-mono-tech text-[12px] font-semibold text-[#0E1013]">
                {copy.exportReadyTitle}
              </p>
              <p className="mt-1 text-[0.9rem] text-[#3E424B]">
                {copy.verdictLabels[specimen.verdict]} · {specimen.pageAnchor} ·{' '}
                {(exportData.blob.size / 1024).toFixed(0)} KB PNG
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={exportData.dataUrl}
                  download={`kenya-receipt-${specimen.id}.png`}
                  className="font-mono-tech inline-flex min-h-[44px] shrink-0 items-center gap-1.5 bg-[#0E1013] px-4 text-[11.5px] font-semibold text-[#FBF9F5] hover:bg-[#8C2D19] whitespace-nowrap"
                >
                  <DownloadIcon />
                  <span>{copy.downloadPng}</span>
                </a>
                {exportData.canShare && (
                  <button
                    type="button"
                    onClick={handleSharePng}
                    className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#1E2128] bg-[#FDFBF7] px-4 text-[11.5px] font-semibold text-[#0E1013] hover:bg-[#FBF9F5] whitespace-nowrap"
                  >
                    <ShareIcon />
                    <span>{copy.sharePng}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setExportData(null)}
                  className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center px-3 text-[11.5px] text-[#6B707B] hover:text-[#0E1013] whitespace-nowrap"
                >
                  {copy.closeExport}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Subtle sawtooth bottom perforation strip outside the bordered box */}
      <div aria-hidden="true" className="perforation-edge h-2.5 w-full" />

      {/* Clean full-width scrollable official scan reader sheet (no magnifying loupe) */}
      {readerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={specimen.printedPageLabel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1013]/80 p-3 sm:p-6"
          onClick={() => setReaderOpen(false)}
        >
          <div
            className="flex max-h-[92dvh] w-full max-w-5xl flex-col border border-[#1E2128] bg-[#FBF9F5]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#DDD6C8] px-4 py-2.5">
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
                className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#1E2128] px-3 text-[11.5px] font-semibold text-[#0E1013] hover:bg-[#F4EFE6] whitespace-nowrap"
              >
                <CloseIcon />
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
          </div>
        </div>
      )}
    </section>
  );
}
