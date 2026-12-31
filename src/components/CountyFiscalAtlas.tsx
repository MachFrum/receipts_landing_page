import { useEffect, useMemo, useRef, useState } from 'react';
import { m } from 'motion/react';
import { ArrowLeftRight, Minus, Play, Plus, RotateCcw, X } from 'lucide-react';
import {
  COUNTY_FISCAL_RECORDS,
  COUNTY_OAG_SUMMARY,
  type CountyFiscalRecord,
} from '../data/countyOagData';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import {
  KENYA_COUNTY_PATHS,
  KENYA_MAP_ATTRIBUTION,
  KENYA_MAP_VIEWBOX,
} from '../data/kenyaMapPaths';
import { formatKesCompact } from '../utils/civicMath';
import { mark3DRuntimeFallback } from '../utils/fidelity';
import type {
  AuditSweepTick,
  CountiesSceneController,
  LegendFilter,
  ProjectedArcPeak,
  ProjectedPin,
} from './CountiesScene3D';

interface CountyFiscalAtlasProps {
  copy: UiCopy;
  lang: UiLang;
  selectedCountyCode: string;
  onSelectCounty: (code: string) => void;
  canUse3D: boolean;
  isLite: boolean;
  isDark?: boolean;
  onDialogStateChange: (open: boolean) => void;
}

function getCountyFill(record: CountyFiscalRecord | undefined): string {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 'url(#isiolo-hatch-v3)';
  }
  if (record.collectionPct >= 100) return '#2C6B49';
  if (record.collectionPct >= 80) return '#E3D2B6';
  if (record.collectionPct >= 60) return '#B87A3D';
  return '#8C2D19';
}

function getRateInk(record: CountyFiscalRecord, isDark = false): string {
  if (isDark) {
    if (record.oagStatus === 'not_submitted' || record.collectionPct === null) return '#9AA8C7';
    if (record.collectionPct >= 100) return '#6DB884';
    if (record.collectionPct >= 80) return '#D8B874';
    if (record.collectionPct >= 60) return '#D49456';
    return '#E07A68';
  }
  if (record.oagStatus === 'not_submitted' || record.collectionPct === null) return '#4D5562';
  if (record.collectionPct >= 100) return '#1F6B45';
  if (record.collectionPct >= 80) return '#6B5218';
  if (record.collectionPct >= 60) return '#8A560F';
  return '#8C2D19';
}

function getCountyBucket(record: CountyFiscalRecord | undefined): Exclude<LegendFilter, 'all'> {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 'not_submitted';
  }
  if (record.collectionPct >= 100) return 'exceeded';
  if (record.collectionPct >= 80) return 'mid_high';
  if (record.collectionPct >= 60) return 'mid_low';
  return 'deep';
}

function formatArcDelta(
  a: CountyFiscalRecord,
  b: CountyFiscalRecord,
  lang: UiLang,
): { pill: string; sentence: string } {
  if (a.oagStatus === 'not_submitted' || b.oagStatus === 'not_submitted') {
    const missing = a.oagStatus === 'not_submitted' ? a.name : b.name;
    return {
      pill: lang === 'sw' ? 'Hakuna taarifa' : 'No filing',
      sentence:
        lang === 'sw'
          ? `${missing} haijawasilisha taarifa za OAG.`
          : `${missing} did not submit OAG statements.`,
    };
  }

  const pctA = a.collectionPct ?? 0;
  const pctB = b.collectionPct ?? 0;
  const diff = pctA - pctB;
  const leader = diff >= 0 ? a : b;
  const trailer = diff >= 0 ? b : a;
  const absPts = Math.abs(diff).toFixed(1);
  return {
    pill: `Δ ${absPts} pts`,
    sentence:
      lang === 'sw'
        ? `${leader.name} inaongoza ${trailer.name} kwa alama ${absPts}%.`
        : `${leader.name} leads ${trailer.name} by ${absPts} pts.`,
  };
}

export function CountyFiscalAtlas({
  copy,
  lang,
  selectedCountyCode,
  onSelectCounty,
  canUse3D,
  isLite,
  isDark = false,
  onDialogStateChange,
}: CountyFiscalAtlasProps) {
  const [webglFailed, setWebglFailed] = useState(false);

  // Full-width map-native state machine:
  // IDLE (null) -> COUNTY POPOVER (countyACode) -> COMPARE ARMED (compareArmed) -> OPTION B OVERLAY (compareModalOpen)
  const [countyACode, setCountyACode] = useState<string | null>(null);
  const [compareArmed, setCompareArmed] = useState(false);
  const [countyBCode, setCountyBCode] = useState<string | null>(null);
  const [compareOverlayOpen, setCompareOverlayOpen] = useState(false);

  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const [arcPeak, setArcPeak] = useState<ProjectedArcPeak | null>(null);
  const [focusRequestSeq, setFocusRequestSeq] = useState(0);
  const [legendFilter, setLegendFilter] = useState<LegendFilter>('all');
  const [sweepTick, setSweepTick] = useState<AuditSweepTick | null>(null);

  const mapFrameRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneCtrlRef = useRef<CountiesSceneController | null>(null);
  const lastFocusSeqRef = useRef(0);
  const lastExternalCodeRef = useRef<string>(selectedCountyCode);
  const overlayTimerRef = useRef<number | null>(null);
  const handleTapRef = useRef<(code: string | null, shiftKey?: boolean) => void>(() => {});
  const [shouldMount3D, setShouldMount3D] = useState(false);
  const latestSceneStateRef = useRef({
    selectedCode: null as string | null,
    compareA: null as string | null,
    compareB: null as string | null,
    compareArmed: false,
    heightMetric: 'rate' as const,
    legendFilter: 'all' as LegendFilter,
    focusCamera: false,
    theme: (isDark ? 'dark' : 'light') as 'light' | 'dark',
  });

  const [frameSize, setFrameSize] = useState({ w: 900, h: 540 });

  const recordByCode = useMemo(() => {
    const m = new Map<string, CountyFiscalRecord>();
    for (const r of COUNTY_FISCAL_RECORDS) m.set(r.code, r);
    return m;
  }, []);

  const bucketCounts = useMemo(() => {
    const counts: Record<Exclude<LegendFilter, 'all'>, number> = {
      exceeded: 0,
      mid_high: 0,
      mid_low: 0,
      deep: 0,
      not_submitted: 0,
    };
    for (const r of COUNTY_FISCAL_RECORDS) {
      counts[getCountyBucket(r)] += 1;
    }
    return counts;
  }, []);

  const rankByCode = useMemo(() => {
    const audited = COUNTY_FISCAL_RECORDS.filter(
      (r) => r.oagStatus !== 'not_submitted' && r.collectionPct !== null,
    ).sort(
      (a, b) =>
        (b.collectionPct ?? 0) - (a.collectionPct ?? 0) ||
        (b.actualOsrKes ?? 0) - (a.actualOsrKes ?? 0),
    );
    const ranks = new Map<string, number>();
    audited.forEach((r, idx) => ranks.set(r.code, idx + 1));
    return ranks;
  }, []);

  // Track frame size for edge-clamped floating county popover
  useEffect(() => {
    const el = mapFrameRef.current;
    if (!el) return;
    const update = () => {
      setFrameSize({ w: el.clientWidth || 900, h: el.clientHeight || 540 });
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep mobile Ask pill clear when Option B overlay is open
  useEffect(() => {
    onDialogStateChange(compareOverlayOpen);
  }, [compareOverlayOpen, onDialogStateChange]);

  // Cleanup pending arc reveal timer
  useEffect(() => {
    return () => {
      if (overlayTimerRef.current !== null) {
        window.clearTimeout(overlayTimerRef.current);
      }
    };
  }, []);

  // Respond only to deliberate external changes (e.g. Claim Desk routing a county)
  useEffect(() => {
    if (!selectedCountyCode || selectedCountyCode === lastExternalCodeRef.current) return;
    lastExternalCodeRef.current = selectedCountyCode;
    setCountyACode(selectedCountyCode);
    setCountyBCode(null);
    setCompareArmed(false);
    setCompareOverlayOpen(false);
    setFocusRequestSeq((n) => n + 1);
  }, [selectedCountyCode]);

  const effectiveMode: '3d' | '2d' = canUse3D && !webglFailed && !isLite ? '3d' : '2d';

  const countyA = countyACode ? recordByCode.get(countyACode) ?? null : null;
  const countyB = countyBCode ? recordByCode.get(countyBCode) ?? null : null;
  const hoveredRecord = hoveredCode ? recordByCode.get(hoveredCode) ?? null : null;

  const pathA = countyA ? KENYA_COUNTY_PATHS.find((p) => p.code === countyA.code) : undefined;
  const pathB = countyB ? KENYA_COUNTY_PATHS.find((p) => p.code === countyB.code) : undefined;

  const isComparing = Boolean(countyA && countyB && countyA.code !== countyB.code);
  const arcDelta = isComparing && countyA && countyB
    ? formatArcDelta(countyA, countyB, lang)
    : null;

  const clearOverlayTimer = () => {
    if (overlayTimerRef.current !== null) {
      window.clearTimeout(overlayTimerRef.current);
      overlayTimerRef.current = null;
    }
  };

  const resetAll = () => {
    clearOverlayTimer();
    setCompareOverlayOpen(false);
    setCompareArmed(false);
    setCountyBCode(null);
    setCountyACode(null);
    setArcPeak(null);
    sceneCtrlRef.current?.resetView();
  };

  const openPairOverlay = (mode: '3d' | '2d' = effectiveMode) => {
    clearOverlayTimer();
    if (mode === '3d') {
      // Let the 3D camera frame the pair & sweep the brass arc before revealing the roomy parchment overlay
      overlayTimerRef.current = window.setTimeout(() => {
        overlayTimerRef.current = null;
        setCompareOverlayOpen(true);
      }, 520);
    } else {
      setCompareOverlayOpen(true);
    }
  };

  // Fresh tap handler ref so 3D pointer events always read current React state
  handleTapRef.current = (code: string | null, shiftKey = false) => {
    // Clicking empty background resets cleanly
    if (!code) {
      if (compareOverlayOpen) {
        setCompareOverlayOpen(false);
        return;
      }
      if (compareArmed) {
        setCompareArmed(false);
        return;
      }
      if (countyACode || countyBCode) {
        resetAll();
      }
      return;
    }

    // Compare mode armed: County A is locked & inactive; clicking any other county launches comparison
    if (compareArmed && countyACode) {
      if (code === countyACode) return; // locked/inactive
      setCountyBCode(code);
      setCompareArmed(false);
      setFocusRequestSeq((n) => n + 1);
      openPairOverlay();
      return;
    }

    // Desktop Shift+Click shortcut: instantly compare against active County A
    if (shiftKey && countyACode && code !== countyACode) {
      setCountyBCode(code);
      setCompareArmed(false);
      setFocusRequestSeq((n) => n + 1);
      openPairOverlay();
      return;
    }

    // Clicking the same selected county again resets the map cleanly
    if (!countyBCode && countyACode === code) {
      resetAll();
      return;
    }

    // Normal click selects County A and anchors the floating popover right beside its pin
    clearOverlayTimer();
    setCompareOverlayOpen(false);
    setCountyBCode(null);
    setCompareArmed(false);
    setCountyACode(code);
    setFocusRequestSeq((n) => n + 1);
    onSelectCounty(code);
  };

  // Keep latest scene state in a ref so deferred 3D mount receives fresh props
  latestSceneStateRef.current = {
    selectedCode: countyACode,
    compareA: compareArmed || Boolean(countyBCode) ? countyACode : null,
    compareB: countyBCode,
    compareArmed,
    heightMetric: 'rate',
    legendFilter,
    focusCamera: false,
    theme: isDark ? 'dark' : 'light',
  };

  // Defer downloading & mounting the Three.js 3D scene until the atlas nears the viewport
  useEffect(() => {
    if (effectiveMode !== '3d' || shouldMount3D) return;
    if (focusRequestSeq > 0) {
      setShouldMount3D(true);
      return;
    }
    const target = mapFrameRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldMount3D(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMount3D(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [effectiveMode, shouldMount3D, focusRequestSeq]);

  // Dynamically import & mount Three.js relief plinth strictly on capable tier when near viewport
  useEffect(() => {
    if (effectiveMode !== '3d') {
      sceneCtrlRef.current?.dispose();
      sceneCtrlRef.current = null;
      setProjectedPins([]);
      setArcPeak(null);
      return;
    }
    if (!shouldMount3D) return;
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    let cancelled = false;
    void import('./CountiesScene3D').then(({ mountCountiesScene3D }) => {
      if (cancelled || !canvasMountRef.current) return;
      sceneCtrlRef.current?.dispose();
      sceneCtrlRef.current = mountCountiesScene3D(
        canvasMountRef.current,
        COUNTY_FISCAL_RECORDS,
        {
          onSelectCounty: (code, shiftKey) => handleTapRef.current(code, shiftKey),
          onHoverCounty: (code) => setHoveredCode(code),
          onProjectedPins: (pins) => setProjectedPins(pins),
          onProjectedArcPeak: (peak) => setArcPeak(peak),
          onAuditSweepTick: (tick) => setSweepTick(tick.active ? tick : null),
          onContextLost: () => {
            setWebglFailed(true);
          },
          onPerformanceFallback: () => {
            mark3DRuntimeFallback();
            setWebglFailed(true);
          },
        },
      );
      sceneCtrlRef.current.updateState({
        ...latestSceneStateRef.current,
        focusCamera: Boolean(latestSceneStateRef.current.selectedCode),
      });
    });

    return () => {
      cancelled = true;
      sceneCtrlRef.current?.dispose();
      sceneCtrlRef.current = null;
    };
  }, [effectiveMode, shouldMount3D]);

  // Keep 3D highlights, locked County A, pair arc, legend spotlight & theme in sync
  useEffect(() => {
    const shouldFocus = focusRequestSeq !== lastFocusSeqRef.current;
    lastFocusSeqRef.current = focusRequestSeq;
    sceneCtrlRef.current?.updateState({
      selectedCode: countyACode,
      compareA: compareArmed || Boolean(countyBCode) ? countyACode : null,
      compareB: countyBCode,
      compareArmed,
      heightMetric: 'rate',
      legendFilter,
      focusCamera: shouldFocus,
      theme: isDark ? 'dark' : 'light',
    });
  }, [countyACode, countyBCode, compareArmed, legendFilter, focusRequestSeq, isDark]);

  // Esc dismisses overlay / cancels compare / resets selection
  useEffect(() => {
    if (!countyACode && !compareArmed && !compareOverlayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (compareOverlayOpen) {
        setCompareOverlayOpen(false);
      } else if (compareArmed) {
        setCompareArmed(false);
      } else {
        resetAll();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countyACode, compareArmed, compareOverlayOpen]);

  const handleArmCompare = () => {
    if (!countyACode) return;
    clearOverlayTimer();
    setCountyBCode(null);
    setCompareOverlayOpen(false);
    setCompareArmed(true);
  };

  // Compute screen coordinates for the anchored floating popover right next to County A
  const popoverAnchor = useMemo(() => {
    if (!countyA || compareArmed || isComparing) return null;

    let rawX: number | null = null;
    let rawY: number | null = null;

    if (effectiveMode === '3d') {
      const pin = projectedPins.find(
        (p) => p.visible && p.code === countyA.code && (p.role === 'selected' || p.role === 'compareA'),
      );
      if (pin) {
        rawX = pin.x;
        rawY = pin.y;
      }
    } else if (pathA) {
      // Compute exact rendered SVG coordinate inside centered preserveAspectRatio container
      const svgAspect = 420 / 526;
      const innerPad = 16;
      const availW = Math.max(100, frameSize.w - innerPad * 2);
      const availH = Math.max(100, frameSize.h - innerPad * 2);
      let renderW = availW;
      let renderH = availW / svgAspect;
      if (renderH > availH) {
        renderH = availH;
        renderW = availH * svgAspect;
      }
      const offsetX = (frameSize.w - renderW) / 2;
      const offsetY = (frameSize.h - renderH) / 2;
      rawX = offsetX + (pathA.cx / 420) * renderW;
      rawY = offsetY + (pathA.cy / 526) * renderH;
    }

    if (rawX === null || rawY === null) return null;

    const cardW = Math.min(256, frameSize.w - 24);
    const cardH = 148;
    // Place beside the county on wider screens; flip left when near right edge
    const preferRight = rawX + cardW + 28 < frameSize.w;
    let left = preferRight ? rawX + 18 : rawX - cardW - 18;
    let top = rawY - cardH / 2;

    if (frameSize.w < 540) {
      left = (frameSize.w - cardW) / 2;
      top = rawY > frameSize.h * 0.52 ? rawY - cardH - 22 : rawY + 22;
    }

    left = Math.max(12, Math.min(frameSize.w - cardW - 12, left));
    top = Math.max(48, Math.min(frameSize.h - cardH - 12, top));

    return { left, top, width: cardW };
  }, [countyA, compareArmed, isComparing, effectiveMode, projectedPins, pathA, frameSize]);

  const shortA = countyA ? countyA.name.replace(' City', '') : '';
  const shortB = countyB ? countyB.name.replace(' City', '') : '';

  return (
    <section
      id="county-atlas"
      aria-labelledby="atlas-heading"
      className="w-full scroll-mt-[72px] border-t border-b border-[var(--border-hairline)] bg-[var(--bg-vellum)] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Editorial header + folded OAG summary & inline color key */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--verdict-contradicted-ink)]">
              {copy.atlasEyebrow}
            </p>
            <h2
              id="atlas-heading"
              className="font-display mt-1.5 text-[1.85rem] leading-[1.08] font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[2.5rem]"
            >
              {copy.atlasHeading}
            </h2>
            <p className="mt-2 text-[0.98rem] leading-[1.52] text-[var(--ink-secondary)] sm:text-[1.02rem]">
              {copy.atlasSubtitle}{' '}
              <span className="font-mono-tech text-[0.78rem] text-[#5A4935] dark:text-[#C9BFA8]">
                {COUNTY_OAG_SUMMARY.fiscalYear} · {COUNTY_OAG_SUMMARY.auditedCounties}/47 audited ·{' '}
                {formatKesCompact(COUNTY_OAG_SUMMARY.aggregateActualOsrKes)}.
              </span>
            </p>

            {/* Compact inline color key folded directly into the intro */}
            <div
              role="group"
              aria-label={copy.atlasLegendTitle}
              className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5"
            >
              <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#6B5A45] dark:text-[#B4A994]">
                {copy.atlasLegendTitle}:
              </span>
              {(
                [
                  { key: 'exceeded', label: copy.atlasLegendExceeded, color: '#2C6B49', hatch: false },
                  { key: 'mid_high', label: copy.atlasLegendMidHigh, color: '#E3D2B6', hatch: false },
                  { key: 'mid_low', label: copy.atlasLegendMidLow, color: '#B87A3D', hatch: false },
                  { key: 'deep', label: copy.atlasLegendDeep, color: '#8C2D19', hatch: false },
                  {
                    key: 'not_submitted',
                    label: copy.atlasLegendNotSubmitted,
                    color: '#4D5562',
                    hatch: true,
                  },
                ] as const
              ).map((item) => {
                const isActive = legendFilter === item.key;
                const isDimmed = legendFilter !== 'all' && !isActive;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() =>
                      setLegendFilter((cur) => (cur === item.key ? 'all' : item.key))
                    }
                    className={`font-mono-tech inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] whitespace-nowrap transition-[color,opacity] duration-150 ${
                      isActive
                        ? 'font-semibold text-[#161310] dark:text-[#F4F0E8] underline decoration-[#8C2D19] decoration-2 underline-offset-4'
                        : isDimmed
                          ? 'text-[var(--ink-muted)] opacity-50 hover:opacity-100'
                          : 'text-[#4A3C2C] dark:text-[#D9CFB9] hover:text-[#161310] dark:hover:text-[#F4F0E8]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-[#4A3823]/45 dark:border-[#C4AA7A]/28"
                      style={{
                        background: item.hatch
                          ? 'repeating-linear-gradient(45deg,#C8C0B4,#C8C0B4 2px,#4D5562 2px,#4D5562 3.5px)'
                          : item.color,
                      }}
                    />
                    <span>{item.label}</span>
                    <span className="text-[10px] text-[#6B5A45] dark:text-[#B4A994]">({bucketCounts[item.key]})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── FULL-WIDTH INTERACTIVE MAP PLAYGROUND (100% map-native, zero scroll ping-pong!) ── */}
        <div
          ref={mapFrameRef}
          className={`relative mt-5 overflow-hidden rounded-3xl border transition-[border-color,box-shadow] duration-200 ${
            compareArmed
              ? 'border-[#C89D50] bg-[#EFE9DC]/85 dark:bg-[#1B1E23]/90 shadow-[0_0_0_1px_rgba(200,157,80,0.28),0_10px_28px_-14px_rgba(72,50,24,0.2)]'
              : 'border-[#C8B38C]/75 dark:border-[#C4AA7A]/30 bg-[#EFE9DB]/60 dark:bg-[#1B1E23]/75 shadow-[0_10px_28px_-16px_rgba(72,50,24,0.18)]'
          }`}
        >
          {/* In-frame whisper chip when County A is locked & inactive waiting for County B */}
          {compareArmed && countyA && (
            <div
              role="status"
              className="pointer-events-auto absolute top-3 left-3 z-20 flex max-w-[calc(100%-148px)] items-center gap-2 rounded-full border border-[#D8B874]/80 bg-[#1B1814]/94 py-1 pr-1.5 pl-3 text-[#F7F1E3] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.45)] backdrop-blur-[2px]"
            >
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#E5C170]" aria-hidden="true" />
              <span className="font-mono-tech truncate text-[11px] font-semibold">
                {lang === 'sw'
                  ? `${shortA} imefungwa · Gusa kaunti ya 2`
                  : `${shortA} locked · Tap a 2nd county`}
              </span>
              <button
                type="button"
                onClick={() => setCompareArmed(false)}
                className="font-mono-tech shrink-0 cursor-pointer rounded-full border border-[#F7F1E3]/30 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase text-[#F7F1E3] hover:bg-[#F7F1E3]/15"
              >
                {lang === 'sw' ? 'Ghairi' : 'Cancel'}
              </button>
            </div>
          )}

          {/* Re-open pill if user closed the comparison overlay while keeping the live arc on the map */}
          {isComparing && !compareOverlayOpen && countyA && countyB && (
            <div className="pointer-events-auto absolute top-3 left-3 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCompareOverlayOpen(true)}
                className="folio-tab-active font-mono-tech inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[10.5px] font-semibold"
              >
                <span>{shortA} vs {shortB}</span>
                <span className="text-[var(--verdict-contradicted-ink)]">·</span>
                <span>{lang === 'sw' ? 'Onyesha' : 'Show stats'}</span>
              </button>
              <button
                type="button"
                onClick={resetAll}
                aria-label={lang === 'sw' ? 'Futa' : 'Clear comparison'}
                className="folio-tab-inactive inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Floating Map Toolbar (North, Zoom, Replay, Reset) */}
          {effectiveMode === '3d' ? (
            <div className="pointer-events-auto absolute top-3 right-3 z-20 flex items-center gap-1">
              <span
                aria-hidden="true"
                className="font-mono-tech hidden h-8 w-8 items-center justify-center rounded-full border border-[#DFD3BC] dark:border-[#2C313A] bg-[#F6F2E9] dark:bg-[#171A20] text-[10px] font-bold text-[#161310] dark:text-[#F4F0E8] sm:inline-flex"
              >
                N↑
              </span>
              <button
                type="button"
                onClick={() => sceneCtrlRef.current?.zoomBy(0.8)}
                aria-label={lang === 'sw' ? 'Kuza' : 'Zoom in'}
                className="folio-tab-inactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => sceneCtrlRef.current?.zoomBy(1.25)}
                aria-label={lang === 'sw' ? 'Punguza' : 'Zoom out'}
                className="folio-tab-inactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => sceneCtrlRef.current?.replayAuditWave()}
                aria-label={lang === 'sw' ? 'Cheza tena' : 'Replay audit wave'}
                className="folio-tab-inactive font-mono-tech hidden h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold sm:inline-flex"
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>{lang === 'sw' ? 'Cheza' : 'Replay'}</span>
              </button>
              <button
                type="button"
                onClick={resetAll}
                aria-label={lang === 'sw' ? 'Rudisha' : 'Reset'}
                className="folio-tab-inactive font-mono-tech inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'sw' ? 'Rudisha' : 'Reset'}</span>
              </button>
            </div>
          ) : (
            (countyACode || countyBCode) && (
              <div className="pointer-events-auto absolute top-3 right-3 z-20">
                <button
                  type="button"
                  onClick={resetAll}
                  className="folio-tab-inactive font-mono-tech inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-[10px] font-semibold"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>{lang === 'sw' ? 'Rudisha' : 'Reset'}</span>
                </button>
              </div>
            )
          )}

          {/* Map Canvas Layer */}
          {effectiveMode === '3d' ? (
            <div className="relative h-[470px] w-full touch-pan-y sm:h-[550px] lg:h-[600px]">
              <div
                ref={canvasMountRef}
                aria-label="Interactive 3D extruded relief map of Kenya's 47 counties"
                className="h-full w-full touch-pan-y"
              />

              {/* Projected pin callouts + live Delta Pill at 3D brass arc peak */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {projectedPins.map((pin) => {
                  if (!pin.visible || pin.role === 'hovered') return null;
                  const rec = recordByCode.get(pin.code);
                  if (!rec) return null;
                  const isLockedA = compareArmed && pin.code === countyACode;
                  const isCompareA = pin.role === 'compareA' && isComparing;
                  const isCompareB = pin.role === 'compareB' && isComparing;
                  const shortName = rec.name.replace(' City', '');
                  // Hide redundant pin tag while anchored popover is open directly beside County A
                  if (!compareArmed && !isComparing && pin.code === countyACode && popoverAnchor) {
                    return (
                      <span
                        key={`${pin.code}-dot`}
                        aria-hidden="true"
                        className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FDFBF7] bg-[#0A6C74] shadow-[0_1px_4px_rgba(0,0,0,0.4)]"
                        style={{ left: pin.x, top: pin.y }}
                      />
                    );
                  }
                  return (
                    <div
                      key={`${pin.code}-${pin.role}`}
                      className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center"
                      style={{ left: pin.x, top: pin.y - 6 }}
                    >
                      <div
                        className={`font-mono-tech rounded-full border px-2 py-0.5 tracking-[0.02em] whitespace-nowrap shadow-[0_2px_6px_-2px_rgba(14,16,19,0.35)] ${
                          isLockedA
                            ? 'border-[#8C7556] bg-[#E8DEC8]/90 dark:bg-[#23211D]/92 text-[9.5px] font-semibold text-[#5A4935] dark:text-[#C9BFA8]'
                            : isCompareA
                              ? 'border-[#4A3823] dark:border-[#C4AA7A]/45 bg-[#8C2D19] text-[10px] font-semibold text-[#FDFBF7]'
                              : isCompareB
                                ? 'border-[#0E3F44] bg-[#0A6C74] text-[10px] font-semibold text-[#FDFBF7]'
                                : 'border-[#4A3823] dark:border-[#C4AA7A]/45 bg-[#0A6C74] text-[9.5px] font-semibold text-[#FDFBF7]'
                        }`}
                      >
                        <span>
                          {isLockedA ? 'Locked · ' : ''}
                          {shortName}
                          {!isLockedA && rec.collectionPct !== null ? ` ${rec.collectionPct.toFixed(0)}%` : ''}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-px ${
                          isLockedA
                            ? 'bg-[#8C7556]'
                            : isCompareA
                              ? 'bg-[#8C2D19]'
                              : 'bg-[#0A6C74]'
                        }`}
                      />
                    </div>
                  );
                })}

                {isComparing && arcPeak?.visible && arcDelta && !compareOverlayOpen && (
                  <div
                    className="font-mono-tech absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D8B874] bg-[#1B1814]/94 px-3 py-0.5 text-[10.5px] font-semibold tracking-[0.03em] text-[#FFF3D1] whitespace-nowrap shadow-[0_4px_12px_-3px_rgba(0,0,0,0.45)]"
                    style={{ left: arcPeak.x, top: arcPeak.y - 10 }}
                  >
                    {arcDelta.pill}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) handleTapRef.current(null);
              }}
              className="mx-auto flex h-[470px] w-full items-center justify-center p-4 sm:h-[550px] lg:h-[600px]"
            >
              <svg
                viewBox={KENYA_MAP_VIEWBOX}
                role="img"
                aria-label="Map of Kenya's 47 counties shaded by OAG FY 2022/23 own-source revenue collection rate"
                onClick={(e) => {
                  if (e.target === e.currentTarget) handleTapRef.current(null);
                }}
                className="block h-full w-auto max-w-full overflow-visible"
              >
                <defs>
                  <pattern
                    id="isiolo-hatch-v3"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <rect width="6" height="6" fill={isDark ? '#2B303A' : '#C8C0B4'} />
                    <line x1="0" y1="0" x2="0" y2="6" stroke={isDark ? '#9AA8C7' : '#4D5562'} strokeWidth="1.6" />
                  </pattern>
                </defs>

                {KENYA_COUNTY_PATHS.map((p) => {
                  const rec = recordByCode.get(p.code);
                  const isA = countyA?.code === p.code;
                  const isLockedA = compareArmed && isA;
                  const isB = countyB?.code === p.code;
                  const matchesFilter =
                    legendFilter === 'all' || getCountyBucket(rec) === legendFilter;
                  const fill = !matchesFilter
                    ? isDark
                      ? '#242830'
                      : '#E7E1D6'
                    : isLockedA
                      ? isDark
                        ? '#4A4133'
                        : '#CFC2AA'
                      : isA && isComparing
                        ? '#8C2D19'
                        : isB
                          ? '#0A6C74'
                          : getCountyFill(rec);
                  const label = rec
                    ? rec.oagStatus === 'not_submitted'
                      ? `${rec.name} (${rec.code}): No filing`
                      : `${rec.name} (${rec.code}): ${rec.collectionPct?.toFixed(1)}%`
                    : p.name;

                  return (
                    <path
                      key={p.code}
                      d={p.d}
                      fill={fill}
                      stroke={
                        isLockedA
                          ? isDark
                            ? '#D8B874'
                            : '#7C613D'
                          : isA || isB
                            ? isDark
                              ? '#F4F0E8'
                              : '#161310'
                            : isDark
                              ? '#121417'
                              : '#FFFFFF'
                      }
                      strokeWidth={isA || isB ? 2 : 0.9}
                      strokeDasharray={isLockedA ? '3 2' : undefined}
                      strokeLinejoin="round"
                      tabIndex={isLockedA ? -1 : 0}
                      role="button"
                      aria-label={label}
                      aria-disabled={isLockedA || undefined}
                      onMouseEnter={() => setHoveredCode(p.code)}
                      onMouseLeave={() => setHoveredCode(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTapRef.current(p.code, e.shiftKey);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleTapRef.current(p.code, e.shiftKey);
                        }
                      }}
                      style={{
                        pointerEvents: isLockedA ? 'none' : 'auto',
                        opacity: !matchesFilter
                          ? 0.4
                          : isLockedA
                            ? 0.55
                            : isComparing && !isA && !isB
                              ? 0.48
                              : hoveredCode && hoveredCode !== p.code && !isA && !isB
                                ? 0.85
                                : 1,
                      }}
                      className="cursor-pointer transition-opacity focus:outline-none"
                    >
                      <title>{label}</title>
                    </path>
                  );
                })}

                {pathA && pathB && arcDelta && !compareOverlayOpen && (() => {
                  const midX = (pathA.cx + pathB.cx) / 2;
                  const ctrlY = Math.min(pathA.cy, pathB.cy) - 52;
                  const peakY = 0.25 * pathA.cy + 0.5 * ctrlY + 0.25 * pathB.cy;
                  return (
                    <g className="pointer-events-none">
                      <path
                        d={`M ${pathA.cx} ${pathA.cy} Q ${midX} ${ctrlY} ${pathB.cx} ${pathB.cy}`}
                        fill="none"
                        stroke="#8C2D19"
                        strokeWidth="2.2"
                        strokeDasharray="5 4"
                      />
                      <circle cx={pathA.cx} cy={pathA.cy} r="4.5" fill="#8C2D19" stroke="#FDFBF7" strokeWidth="1.5" />
                      <circle cx={pathB.cx} cy={pathB.cy} r="4.5" fill="#0A6C74" stroke="#FDFBF7" strokeWidth="1.5" />
                      <g transform={`translate(${midX}, ${Math.max(18, peakY - 12)})`}>
                        <rect
                          x="-40"
                          y="-11"
                          width="80"
                          height="20"
                          rx="10"
                          fill="#1B1814"
                          stroke="#D8B874"
                          strokeWidth="1.1"
                        />
                        <text
                          textAnchor="middle"
                          y="2.5"
                          fill="#FFF3D1"
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight="600"
                        >
                          {arcDelta.pill}
                        </text>
                      </g>
                    </g>
                  );
                })()}
              </svg>
            </div>
          )}

          {/* ── ANCHORED SUBTLE POPOVER right beside the clicked county ── */}
          {countyA && !compareArmed && !isComparing && popoverAnchor && (
            <div
              role="dialog"
              aria-label={`${countyA.name} summary`}
              style={{
                left: popoverAnchor.left,
                top: popoverAnchor.top,
                width: popoverAnchor.width,
              }}
              className="pointer-events-auto absolute z-20 rounded-2xl border border-[#4A3823]/80 dark:border-[#C4AA7A]/42 bg-[#FBF4E4]/96 dark:bg-[#191815]/96 p-3.5 text-[#161310] dark:text-[#F4F0E8] shadow-[0_10px_28px_-8px_rgba(52,36,16,0.34),inset_0_0_0_1px_rgba(255,252,244,0.85)] backdrop-blur-[3px]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono-tech text-[10px] text-[#6B5A45] dark:text-[#B4A994]">
                    {lang === 'sw' ? 'Kaunti' : 'County'} {countyA.code} · {countyA.pageAnchor}
                  </p>
                  <h3 className="font-display truncate text-[1.18rem] leading-tight font-bold text-[var(--ink-primary)]">
                    {countyA.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={resetAll}
                  aria-label={copy.closeLabel}
                  className="folio-tab-inactive inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {countyA.oagStatus === 'not_submitted' ? (
                <p className="font-mono-tech mt-2 text-[10.5px] leading-snug text-[var(--verdict-silent-ink)]">
                  {copy.atlasNotSubmittedTitle}
                </p>
              ) : (
                <div className="mt-2 flex items-baseline justify-between gap-2 border-t border-[#DFD3BC] dark:border-[#2C313A] pt-2 font-mono-tech">
                  <span className="text-[12.5px] font-bold text-[var(--ink-primary)]">
                    {formatKesCompact(countyA.actualOsrKes ?? 0)}
                  </span>
                  <span
                    className="text-[12px] font-semibold"
                    style={{ color: getRateInk(countyA, isDark) }}
                  >
                    {countyA.collectionPct?.toFixed(1)}%
                  </span>
                </div>
              )}

              <div className="mt-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleArmCompare}
                  className="font-mono-tech inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#8C2D19] px-3 text-[11px] font-semibold text-[#FDFBF7] shadow-[0_2px_6px_-2px_rgba(84,54,28,0.34)] transition-colors hover:bg-[#641E10]"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.atlasCompareBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* ── OPTION B: ROOMY CENTERED WARM-PARCHMENT COMPARISON OVERLAY (right on the map!) ── */}
          {isComparing && compareOverlayOpen && countyA && countyB && (
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setCompareOverlayOpen(false);
              }}
              className="absolute inset-0 z-30 flex items-center justify-center bg-[#1B1814]/28 p-3 backdrop-blur-[2px] sm:p-6"
            >
              <div
                role="dialog"
                aria-modal="false"
                aria-label={copy.atlasCompareTitle}
                className="folio-card-orbit relative w-full max-w-[540px] overflow-hidden rounded-3xl p-5 text-[#161310] dark:text-[#F4F0E8] shadow-[0_18px_46px_-14px_rgba(32,22,10,0.45),0_2px_6px_rgba(52,36,16,0.14)] dark:shadow-[0_20px_52px_-12px_rgba(0,0,0,0.75),0_2px_8px_rgba(0,0,0,0.45)] sm:p-6"
              >
                {/* Concentric engraved inner hairline matching the hero archival folio */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[5px] rounded-[19px] border border-[#7C613D]/45 dark:border-[#C4AA7A]/28"
                />

                {/* Minimal top-right close circle only */}
                <button
                  type="button"
                  onClick={() => setCompareOverlayOpen(false)}
                  aria-label={copy.closeLabel}
                  className="folio-tab-inactive absolute top-3.5 right-3.5 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <div className="relative z-10">
                  {/* Color-keyed pair names matching the 3D/2D map */}
                  <div className="grid grid-cols-2 gap-4 pr-10">
                    {([countyA, countyB] as const).map((c, idx) => {
                      const rank = rankByCode.get(c.code);
                      return (
                        <div key={c.code} className="min-w-0">
                          <p className="font-mono-tech flex items-center gap-1.5 text-[10.5px] text-[#6B5A45] dark:text-[#B4A994]">
                            <span
                              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: idx === 0 ? '#8C2D19' : '#0A6C74' }}
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {lang === 'sw' ? 'Kaunti' : 'County'} {c.code}
                              {rank ? ` · #${rank}/${COUNTY_OAG_SUMMARY.auditedCounties}` : ' · —'}
                            </span>
                          </p>
                          <h3 className="font-display mt-0.5 truncate text-[1.35rem] leading-tight font-bold text-[var(--ink-primary)] sm:text-[1.55rem]">
                            {c.name}
                          </h3>
                        </div>
                      );
                    })}
                  </div>

                  {/* Highlighted delta banner */}
                  {arcDelta && (
                    <p className="folio-delta-shimmer font-mono-tech mt-3 rounded-full px-3.5 py-1.5 text-center text-[11px] font-semibold text-[#5A401E] dark:text-[#E6C87E] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_0_rgba(216,184,116,0.14)]">
                      {arcDelta.sentence}
                    </p>
                  )}

                  {/* Roomy 4-row side-by-side ledger */}
                  <div className="mt-3 divide-y divide-[#C8B38C]/65 dark:divide-[#C4AA7A]/22 font-mono-tech text-[12px]">
                    <div className="py-2.5">
                      <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#6B5A45] dark:text-[#B4A994]">
                        {copy.atlasBudgeted}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {[countyA, countyB].map((c) => (
                          <span key={c.code} className="font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                            {c.budgetedOsrKes !== null ? formatKesCompact(c.budgetedOsrKes) : '—'}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="py-2.5">
                      <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#6B5A45] dark:text-[#B4A994]">
                        {copy.atlasActual}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {[countyA, countyB].map((c, idx) => (
                          <div key={c.code}>
                            <span className="font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                              {c.actualOsrKes !== null ? formatKesCompact(c.actualOsrKes) : '—'}
                            </span>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full border border-[#7C613D]/35 dark:border-[#C4AA7A]/22 bg-[#E6D6B5] dark:bg-[#29251E]">
                              <m.div
                                key={`${countyA.code}-${countyB.code}-${c.code}`}
                                initial={isLite ? false : { scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{
                                  duration: isLite ? 0 : 0.48,
                                  delay: isLite ? 0 : idx * 0.08,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="h-full origin-left rounded-full"
                                style={{
                                  width: `${Math.min(100, c.collectionPct ?? 0)}%`,
                                  backgroundColor:
                                    c.oagStatus === 'not_submitted'
                                      ? '#4D5562'
                                      : idx === 0
                                        ? '#8C2D19'
                                        : '#0A6C74',
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="py-2.5">
                      <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#6B5A45] dark:text-[#B4A994]">
                        {lang === 'sw' ? 'Ziada / upungufu (KES)' : 'Surplus / shortfall'}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {[countyA, countyB].map((c) => {
                          if (c.varianceKes === null) {
                            return (
                              <span key={c.code} className="text-[#6B5A45] dark:text-[#B4A994]">
                                —
                              </span>
                            );
                          }
                          const isSurplus = c.varianceKes > 0;
                          const tone = isSurplus
                            ? isDark
                              ? '#6DB884'
                              : '#1F6B45'
                            : isDark
                              ? '#E07A68'
                              : '#8C2D19';
                          return (
                            <span
                              key={c.code}
                              className="text-[12.5px] font-bold whitespace-nowrap"
                              style={{ color: tone }}
                            >
                              {isSurplus ? `+${formatKesCompact(c.varianceKes)}` : formatKesCompact(c.varianceKes)}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="py-2.5">
                      <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#6B5A45] dark:text-[#B4A994]">
                        {copy.atlasShortfallPct}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {[countyA, countyB].map((c) => {
                          if (c.collectionPct === null) {
                            return (
                              <span key={c.code} className="text-[#6B5A45] dark:text-[#B4A994]">
                                —
                              </span>
                            );
                          }
                          const deltaPct = c.collectionPct - 100;
                          const deltaStr = `${deltaPct > 0 ? '+' : '−'}${Math.abs(deltaPct).toFixed(1)}%`;
                          return (
                            <span
                              key={c.code}
                              className="inline-flex flex-wrap items-baseline gap-x-1.5 whitespace-nowrap"
                            >
                              <span
                                className="text-[13px] font-bold"
                                style={{ color: getRateInk(c, isDark) }}
                              >
                                {c.collectionPct.toFixed(1)}%
                              </span>
                              <span className="text-[10.5px] font-medium text-[#6B5A45] dark:text-[#B4A994]">
                                ({deltaStr})
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="py-2.5">
                      <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#6B5A45] dark:text-[#B4A994]">
                        {copy.atlasSourceAnchor}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {[countyA, countyB].map((c) => (
                          <span key={c.code} className="text-[11px] text-[#4A3C2C] dark:text-[#D9CFB9]">
                            OAG FY 2022/23 {c.pageAnchor}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Conditional audit footnotes (only shown for Isiolo, Kirinyaga, or Vihiga) */}
                  {[countyA, countyB].some((c) => c.auditNote || c.oagPrintedNote) && (
                    <div className="mt-2.5 space-y-1 border-t border-[#C8B38C]/55 dark:border-[#C4AA7A]/20 pt-2.5">
                      {[countyA, countyB]
                        .filter((c) => c.auditNote || c.oagPrintedNote)
                        .map((c) => (
                          <p
                            key={c.code}
                            className="font-mono-tech text-[10px] leading-[1.45] text-[#5B4B37] dark:text-[#C4B79C]"
                          >
                            <span className="font-semibold text-[var(--ink-primary)]">{c.name}:</span>{' '}
                            {c.auditNote ?? c.oagPrintedNote}
                          </p>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Transient whisper chip only while hovering a county or running the audit wave */}
          {(sweepTick?.active || hoveredRecord) && (
            <div className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full border border-[#C8B38C]/80 dark:border-[#C4AA7A]/35 bg-[#FBF4E4]/94 dark:bg-[#191815]/95 px-3 py-1 font-mono-tech text-[10.5px] text-[#4A3C2C] dark:text-[#D9CFB9] shadow-[0_4px_12px_-4px_rgba(52,36,16,0.22)] backdrop-blur-[2px]">
              {sweepTick?.active
                ? `${lang === 'sw' ? 'Ukaguzi' : 'Audit wave'} · ${sweepTick.revealed}/47 · ${
                    sweepTick.phase === 'exceeded'
                      ? lang === 'sw'
                        ? `${bucketCounts.exceeded} zimevuka lengo`
                        : `${bucketCounts.exceeded} exceeded target`
                      : sweepTick.phase === 'shortfall'
                        ? lang === 'sw'
                          ? '42 pungufu ya lengo'
                          : '42 shortfall'
                        : lang === 'sw'
                          ? '1 haijawasilisha (Isiolo)'
                          : '1 no filing (Isiolo)'
                  }`
                : hoveredRecord
                  ? `${hoveredRecord.name} (${hoveredRecord.code}) · ${
                      hoveredRecord.collectionPct !== null
                        ? `${hoveredRecord.collectionPct.toFixed(1)}% · ${formatKesCompact(
                            hoveredRecord.actualOsrKes ?? 0,
                          )}`
                        : copy.atlasLegendNotSubmitted
                    }`
                  : null}
            </div>
          )}
        </div>

        {/* Quiet source attribution tucked below the map frame */}
        <p className="font-mono-tech mt-2.5 text-right text-[10px] text-[#6B5A45] dark:text-[#B4A994]">
          {KENYA_MAP_ATTRIBUTION} · OAG FY 2022/23
        </p>
      </div>
    </section>
  );
}
