import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Minus, Play, Plus, RotateCcw, X } from 'lucide-react';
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
import { formatKes, formatKesCompact } from '../utils/civicMath';
import type {
  AuditSweepTick,
  CountiesSceneController,
  HeightMetric,
  LegendFilter,
  ProjectedPin,
} from './CountiesScene3D';

interface CountyFiscalAtlasProps {
  copy: UiCopy;
  lang: UiLang;
  selectedCountyCode: string;
  onSelectCounty: (code: string) => void;
  canUse3D: boolean;
  isLite: boolean;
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

function getRateInk(record: CountyFiscalRecord): string {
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

export function CountyFiscalAtlas({
  copy,
  lang,
  selectedCountyCode,
  onSelectCounty,
  canUse3D,
  isLite,
  onDialogStateChange,
}: CountyFiscalAtlasProps) {
  const [mapMode, setMapMode] = useState<'3d' | '2d'>(canUse3D && !isLite ? '3d' : '2d');
  const [webglFailed, setWebglFailed] = useState(false);

  // 2-Tap Zero-Scroll Compare State Machine: IDLE -> COUNTY_A_OPEN -> COMPARE_ARMED -> COMPARE_MODAL_OPEN
  const [comparePhase, setComparePhase] = useState<
    'IDLE' | 'COUNTY_A_OPEN' | 'COMPARE_ARMED' | 'COMPARE_MODAL_OPEN'
  >('IDLE');
  const [countyACode, setCountyACode] = useState<string>(selectedCountyCode || '047');
  const [countyBCode, setCountyBCode] = useState<string | null>(null);
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const [copiedCmp, setCopiedCmp] = useState(false);
  const [focusRequestSeq, setFocusRequestSeq] = useState(0);
  const [heightMetric, setHeightMetric] = useState<HeightMetric>('rate');
  const [legendFilter, setLegendFilter] = useState<LegendFilter>('all');
  const [sweepTick, setSweepTick] = useState<AuditSweepTick | null>(null);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneCtrlRef = useRef<CountiesSceneController | null>(null);
  const compareDialogRef = useRef<HTMLDialogElement | null>(null);
  const compareOpenTimerRef = useRef<number | null>(null);
  const lastFocusSeqRef = useRef(0);

  const recordByCode = useMemo(() => {
    const m = new Map<string, CountyFiscalRecord>();
    for (const r of COUNTY_FISCAL_RECORDS) m.set(r.code, r);
    return m;
  }, []);

  const sortedCounties = useMemo(
    () => [...COUNTY_FISCAL_RECORDS].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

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

  // Sync external county selection (e.g., from Claim Desk routing)
  useEffect(() => {
    if (!selectedCountyCode) return;
    setCountyACode(selectedCountyCode);
    if (comparePhase === 'IDLE') {
      setComparePhase('COUNTY_A_OPEN');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountyCode]);

  const effectiveMode: '3d' | '2d' =
    mapMode === '3d' && canUse3D && !webglFailed && !isLite ? '3d' : '2d';

  const countyA = recordByCode.get(countyACode) ?? COUNTY_FISCAL_RECORDS[0];
  const countyB = countyBCode ? recordByCode.get(countyBCode) ?? null : null;
  const hoveredRecord = hoveredCode ? recordByCode.get(hoveredCode) ?? null : null;

  const pathA = KENYA_COUNTY_PATHS.find((p) => p.code === countyA.code);
  const pathB = countyB ? KENYA_COUNTY_PATHS.find((p) => p.code === countyB.code) : undefined;

  // Report overlay state to parent so mobile Ask pill auto-hides only when dialog is open
  useEffect(() => {
    onDialogStateChange(comparePhase === 'COMPARE_MODAL_OPEN');
  }, [comparePhase, onDialogStateChange]);

  // Clean up pending compare reveal timer on unmount
  useEffect(() => {
    return () => {
      if (compareOpenTimerRef.current !== null) {
        window.clearTimeout(compareOpenTimerRef.current);
      }
    };
  }, []);

  // Open / close native compare <dialog>
  useEffect(() => {
    const dlg = compareDialogRef.current;
    if (!dlg) return;
    if (comparePhase === 'COMPARE_MODAL_OPEN' && countyB) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [comparePhase, countyB]);

  // Dynamically import & mount Three.js relief plinth strictly on capable tier
  useEffect(() => {
    if (effectiveMode !== '3d') {
      sceneCtrlRef.current?.dispose();
      sceneCtrlRef.current = null;
      setProjectedPins([]);
      return;
    }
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
          onSelectCounty: (code) => handleCountyTap(code),
          onHoverCounty: (code) => setHoveredCode(code),
          onProjectedPins: (pins) => setProjectedPins(pins),
          onAuditSweepTick: (tick) => setSweepTick(tick.active ? tick : null),
          onContextLost: () => {
            setWebglFailed(true);
            setMapMode('2d');
          },
        },
      );
      sceneCtrlRef.current.updateState({
        selectedCode: countyACode,
        compareA:
          comparePhase === 'COMPARE_ARMED' ||
          comparePhase === 'COMPARE_MODAL_OPEN' ||
          Boolean(countyBCode)
            ? countyACode
            : null,
        compareB: countyBCode,
        compareArmed: comparePhase === 'COMPARE_ARMED',
        heightMetric,
        legendFilter,
        focusCamera: false,
      });
    });

    return () => {
      cancelled = true;
      sceneCtrlRef.current?.dispose();
      sceneCtrlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveMode]);

  // Keep 3D highlights, spotlight dimming, height metric, legend filter & caliper bridge in sync
  useEffect(() => {
    const shouldFocus = focusRequestSeq !== lastFocusSeqRef.current;
    lastFocusSeqRef.current = focusRequestSeq;
    sceneCtrlRef.current?.updateState({
      selectedCode: countyACode,
      compareA:
        comparePhase === 'COMPARE_ARMED' ||
        comparePhase === 'COMPARE_MODAL_OPEN' ||
        Boolean(countyBCode)
          ? countyACode
          : null,
      compareB: countyBCode,
      compareArmed: comparePhase === 'COMPARE_ARMED',
      heightMetric,
      legendFilter,
      focusCamera: shouldFocus,
    });
  }, [countyACode, countyBCode, comparePhase, heightMetric, legendFilter, focusRequestSeq]);

  // Allow Esc to cancel COMPARE_ARMED
  useEffect(() => {
    if (comparePhase !== 'COMPARE_ARMED') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setComparePhase('COUNTY_A_OPEN');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [comparePhase]);

  function openCompareWithCinematicDelay() {
    if (compareOpenTimerRef.current !== null) {
      window.clearTimeout(compareOpenTimerRef.current);
      compareOpenTimerRef.current = null;
    }
    if (effectiveMode === '3d') {
      // Let camera framing + caliper arc sweep play before revealing the compact table
      compareOpenTimerRef.current = window.setTimeout(() => {
        compareOpenTimerRef.current = null;
        setComparePhase('COMPARE_MODAL_OPEN');
      }, 680);
    } else {
      setComparePhase('COMPARE_MODAL_OPEN');
    }
  }

  function handleCountyTap(code: string) {
    if (comparePhase === 'COMPARE_ARMED') {
      if (code === countyACode) return;
      setCountyBCode(code);
      setFocusRequestSeq((n) => n + 1);
      openCompareWithCinematicDelay();
      return;
    }
    if (compareOpenTimerRef.current !== null) {
      window.clearTimeout(compareOpenTimerRef.current);
      compareOpenTimerRef.current = null;
    }
    setCountyBCode(null);
    setCountyACode(code);
    setFocusRequestSeq((n) => n + 1);
    onSelectCounty(code);
    setComparePhase('COUNTY_A_OPEN');
  }

  const handleQuickCompare = () => {
    setCountyACode('047'); // Nairobi City
    setCountyBCode('001'); // Mombasa
    setFocusRequestSeq((n) => n + 1);
    openCompareWithCinematicDelay();
  };

  const handleCopyComparison = async () => {
    if (!countyB) return;
    const fmt = (c: CountyFiscalRecord) =>
      c.oagStatus === 'not_submitted'
        ? `${c.name} (${c.code}): Did not submit FY 2022/23 statements (${c.pageAnchor})`
        : `${c.name} (${c.code}): Actual ${formatKesCompact(c.actualOsrKes ?? 0)} / Budgeted ${formatKesCompact(c.budgetedOsrKes ?? 0)} (${c.collectionPct?.toFixed(1)}%, ${c.pageAnchor})`;
    const text = `Kenya Receipts — OAG FY 2022/23 County OSR Comparison\n${fmt(countyA)}\n${fmt(countyB)}\nSource: Combined Summary Report on County Governments Revenue Funds`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmp(true);
      window.setTimeout(() => setCopiedCmp(false), 2200);
    } catch {
      setCopiedCmp(false);
    }
  };

  return (
    <section
      id="county-atlas"
      aria-labelledby="atlas-heading"
      className="w-full scroll-mt-[72px] border-t border-b border-[#DCD5C9] bg-[#F4F0E8] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Header + A-Z select + Quick Compare + 2D|3D toggle (zero legacy province chips/search list) */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[#8C2D19]">
              {copy.atlasEyebrow}
            </p>
            <h2
              id="atlas-heading"
              className="font-display mt-2 text-[2rem] leading-[1.08] font-bold tracking-[-0.025em] text-[#0E1013] sm:text-[2.6rem]"
            >
              {copy.atlasHeading}
            </h2>
            <p className="mt-2.5 text-[1.02rem] leading-[1.55] text-[#3E434C]">
              {copy.atlasSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleQuickCompare}
              className="folio-tab-inactive font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-4 text-[11.5px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200"
            >
              {copy.atlasQuickCompare}
            </button>

            <label htmlFor="county-az-select" className="sr-only">
              {copy.atlasSelectPlaceholder}
            </label>
            <select
              id="county-az-select"
              value={countyACode}
              onChange={(e) => handleCountyTap(e.target.value)}
              className="folio-tab-inactive font-mono-tech min-h-[44px] cursor-pointer rounded-full px-4 text-[11.5px] font-medium transition-[color,background-color,border-color,box-shadow] duration-200"
            >
              <option value="" disabled>
                {copy.atlasSelectPlaceholder}
              </option>
              {sortedCounties.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code}) —{' '}
                  {c.collectionPct !== null ? `${c.collectionPct.toFixed(1)}%` : copy.atlasLegendNotSubmitted}
                </option>
              ))}
            </select>

            {canUse3D && !isLite && !webglFailed && (
              <div
                role="group"
                aria-label="Map display mode"
                className="inline-flex rounded-full border border-[#DFD3BC] bg-[#F6F2E9] p-0.5"
              >
                {(['2d', '3d'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={effectiveMode === m}
                    onClick={() => setMapMode(m)}
                    className={`font-mono-tech min-h-[40px] cursor-pointer rounded-full px-3.5 text-[11px] font-semibold uppercase whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200 ${
                      effectiveMode === m
                        ? 'folio-tab-active'
                        : 'text-[#6B5A45] hover:text-[#161310]'
                    }`}
                  >
                    {m === '2d' ? copy.atlasToggle2D : copy.atlasToggle3D}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Slim COMPARE_ARMED top banner */}
        {comparePhase === 'COMPARE_ARMED' && (
          <div
            role="status"
            className="font-mono-tech mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#8C2D19] bg-[#8C2D19] px-5 py-2.5 text-[12px] font-semibold text-[#FDFBF7] sm:rounded-full"
          >
            <span>{copy.atlasLockedBanner(countyA.name)}</span>
            <button
              type="button"
              onClick={() => setComparePhase('COUNTY_A_OPEN')}
              className="min-h-[36px] cursor-pointer rounded-full border border-[#FDFBF7]/60 px-4 text-[11px] uppercase hover:bg-[#641E10]"
            >
              {copy.atlasCancelCompare}
            </button>
          </div>
        )}

        {/* Interactive Legend Spotlight Filters + Rate % / KES Height Toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#DCD5C9] pb-3.5">
          <div
            role="group"
            aria-label={copy.atlasLegendTitle}
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="font-mono-tech mr-0.5 text-[11px] font-semibold text-[#0E1013]">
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
                  className={`font-mono-tech inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] whitespace-nowrap transition-[color,background-color,border-color,opacity,box-shadow] duration-150 ${
                    isActive
                      ? 'border-[#0E1013] bg-[#FBF9F5] font-semibold text-[#0E1013] shadow-[0_1px_0_rgba(14,16,19,0.22)]'
                      : isDimmed
                        ? 'border-transparent bg-transparent text-[#5C626E] opacity-55 hover:border-[#DCD5C9] hover:bg-[#FBF9F5]/70 hover:opacity-100'
                        : 'border-[#DCD5C9]/80 bg-[#FBF9F5]/65 text-[#3E434C] hover:border-[#8F8573] hover:text-[#0E1013]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-[#0E1013]/40"
                    style={{
                      background: item.hatch
                        ? 'repeating-linear-gradient(45deg,#C8C0B4,#C8C0B4 2px,#4D5562 2px,#4D5562 3.5px)'
                        : item.color,
                    }}
                  />
                  <span>{item.label}</span>
                  <span className="text-[10px] text-[#6B5A45]">({bucketCounts[item.key]})</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {effectiveMode === '3d' && (
              <div
                role="group"
                aria-label={lang === 'sw' ? 'Kipimo cha urefu' : 'Column height metric'}
                className="inline-flex rounded-full border border-[#DFD3BC] bg-[#F6F2E9] p-0.5"
              >
                {(
                  [
                    { key: 'rate', label: 'Rate %' },
                    { key: 'kes', label: 'KES' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={heightMetric === opt.key}
                    onClick={() => setHeightMetric(opt.key)}
                    className={`font-mono-tech min-h-[28px] cursor-pointer rounded-full px-2.5 text-[10.5px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-150 ${
                      heightMetric === opt.key
                        ? 'folio-tab-active'
                        : 'text-[#6B5A45] hover:text-[#161310]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
            <span className="font-mono-tech hidden text-[10.5px] text-[#5C626E] sm:inline">
              {COUNTY_OAG_SUMMARY.fiscalYear} · {COUNTY_OAG_SUMMARY.auditedCounties}/47 audited ·{' '}
              {formatKesCompact(COUNTY_OAG_SUMMARY.aggregateActualOsrKes)}
            </span>
          </div>
        </div>

        {/* Main Atlas Split: 8 cols Stage (3D Relief Map OR 2D SVG) | 4 cols Active County Dossier */}
        <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-7 sm:gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <div
              className={`relative overflow-hidden ${
                effectiveMode === '3d'
                  ? 'bg-transparent'
                  : 'rounded-3xl border border-[#DCD5C9] bg-[#F4F0E8]'
              }`}
            >
              {effectiveMode === '3d' ? (
                <div className="relative h-[380px] w-full overflow-visible touch-pan-y sm:h-[520px]">
                  <div
                    ref={canvasMountRef}
                    aria-label="Interactive 3D extruded relief map of Kenya's 47 counties"
                    className="h-full w-full touch-pan-y"
                  />

                  {/* Compact callout tags only for active/compared peaks (readout strip below handles hover) */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    {projectedPins.map((pin) => {
                      if (!pin.visible || pin.role === 'hovered') return null;
                      const rec = recordByCode.get(pin.code);
                      if (!rec) return null;
                      const isCompare = pin.role === 'compareA' || pin.role === 'compareB';
                      const shortName = rec.name.replace(' City', '');
                      return (
                        <div
                          key={`${pin.code}-${pin.role}`}
                          className="absolute flex flex-col items-center -translate-x-1/2 -translate-y-full"
                          style={{ left: pin.x, top: pin.y - 6 }}
                        >
                          <div
                            className={`font-mono-tech border tracking-[0.02em] whitespace-nowrap ${
                              isCompare
                                ? 'rounded-lg border-[#0E1013] bg-[#8C2D19] px-2 py-0.5 text-[10px] font-semibold text-[#FDFBF7]'
                                : 'rounded-full border-[#0E1013] bg-[#0A6C74] px-2 py-0.5 text-[9.5px] font-semibold text-[#FDFBF7]'
                            }`}
                            style={{ boxShadow: '0 1px 0 rgba(14,16,19,0.28)' }}
                          >
                            <span>
                              {shortName}
                              {rec.collectionPct !== null ? ` ${rec.collectionPct.toFixed(0)}%` : ''}
                            </span>
                            {isCompare && rec.actualOsrKes !== null && (
                              <span className="ml-1.5 font-normal text-[#fde9c8]">
                                {formatKesCompact(rec.actualOsrKes)}
                              </span>
                            )}
                          </div>
                          <span
                            aria-hidden="true"
                            className={`h-3 w-px ${isCompare ? 'bg-[#8C2D19]' : 'bg-[#0A6C74]'}`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Minimal floating controls: replay + zoom + reset + north */}
                  <div className="absolute top-0 right-0 flex items-center gap-1">
                    <span
                      aria-hidden="true"
                      className="font-mono-tech inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DCD5C9] bg-[#FBF9F5] text-[10px] font-bold text-[#0E1013]"
                    >
                      N↑
                    </span>
                    <button
                      type="button"
                      onClick={() => sceneCtrlRef.current?.zoomBy(0.8)}
                      aria-label={lang === 'sw' ? 'Kuza' : 'Zoom in'}
                      className="folio-tab-inactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-[color,background-color,border-color,box-shadow] duration-200"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sceneCtrlRef.current?.zoomBy(1.25)}
                      aria-label={lang === 'sw' ? 'Punguza' : 'Zoom out'}
                      className="folio-tab-inactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-[color,background-color,border-color,box-shadow] duration-200"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sceneCtrlRef.current?.replayAuditWave()}
                      aria-label={lang === 'sw' ? 'Cheza tena' : 'Replay audit wave'}
                      className="folio-tab-inactive font-mono-tech inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
                    >
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>{lang === 'sw' ? 'Cheza' : 'Replay'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => sceneCtrlRef.current?.resetView()}
                      className="folio-tab-inactive font-mono-tech inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>{lang === 'sw' ? 'Rudisha' : 'Reset'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mx-auto w-full max-w-[560px] p-4 sm:p-6">
                  <svg
                    viewBox={KENYA_MAP_VIEWBOX}
                    role="img"
                    aria-label="Map of Kenya's 47 counties shaded by OAG FY 2022/23 own-source revenue collection rate"
                    className="block h-auto w-full overflow-visible"
                  >
                    <defs>
                      <pattern
                        id="isiolo-hatch-v3"
                        width="6"
                        height="6"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                      >
                        <rect width="6" height="6" fill="#C8C0B4" />
                        <line x1="0" y1="0" x2="0" y2="6" stroke="#4D5562" strokeWidth="1.6" />
                      </pattern>
                    </defs>

                    {KENYA_COUNTY_PATHS.map((p) => {
                      const rec = recordByCode.get(p.code);
                      const isA = p.code === countyA.code;
                      const isArmedLocked = comparePhase === 'COMPARE_ARMED' && isA;
                      const isB = comparePhase === 'COMPARE_MODAL_OPEN' && countyB?.code === p.code;
                      const matchesFilter =
                        legendFilter === 'all' || getCountyBucket(rec) === legendFilter;
                      const fill = !matchesFilter
                        ? '#E7E1D6'
                        : isArmedLocked || isB
                          ? '#8C2D19'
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
                          stroke={isA || isB ? '#0E1013' : '#FFFFFF'}
                          strokeWidth={isA || isB ? 2 : 0.9}
                          strokeLinejoin="round"
                          tabIndex={isArmedLocked ? -1 : 0}
                          role="button"
                          aria-label={label}
                          aria-disabled={isArmedLocked || undefined}
                          onMouseEnter={() => setHoveredCode(p.code)}
                          onMouseLeave={() => setHoveredCode(null)}
                          onClick={() => handleCountyTap(p.code)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleCountyTap(p.code);
                            }
                          }}
                          style={{
                            pointerEvents: isArmedLocked ? 'none' : 'auto',
                            opacity: !matchesFilter
                              ? 0.45
                              : hoveredCode && hoveredCode !== p.code && !isA
                                ? 0.85
                                : 1,
                          }}
                          className="cursor-pointer transition-opacity focus:outline-none"
                        >
                          <title>{label}</title>
                        </path>
                      );
                    })}

                    {/* Caliper dashed terracotta arc connecting A & B */}
                    {pathA && pathB && (
                      <path
                        d={`M ${pathA.cx} ${pathA.cy} Q ${(pathA.cx + pathB.cx) / 2} ${
                          Math.min(pathA.cy, pathB.cy) - 48
                        } ${pathB.cx} ${pathB.cy}`}
                        fill="none"
                        stroke="#8C2D19"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                      />
                    )}
                  </svg>
                </div>
              )}

              {/* Minimal caption strip sitting lightly below the map */}
              <div
                className={`font-mono-tech flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px] text-[#3E434C] ${
                  effectiveMode === '3d'
                    ? 'border-[#DCD5C9]/80 bg-transparent px-1'
                    : 'border-[#DCD5C9] bg-[#FAF6EE] px-4 py-2'
                }`}
              >
                <span>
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
                              )}${
                                heightMetric === 'kes' &&
                                effectiveMode === '3d' &&
                                hoveredRecord.budgetedOsrKes !== null &&
                                hoveredRecord.actualOsrKes !== null &&
                                hoveredRecord.budgetedOsrKes > hoveredRecord.actualOsrKes
                                  ? ` · ${lang === 'sw' ? 'Pengo' : 'Gap'} ${formatKesCompact(
                                      hoveredRecord.budgetedOsrKes - hoveredRecord.actualOsrKes,
                                    )}`
                                  : ''
                              }`
                            : copy.atlasLegendNotSubmitted
                        }`
                      : legendFilter !== 'all'
                        ? `${bucketCounts[legendFilter]}/47 ${
                            lang === 'sw' ? 'kaunti zimeonyeshwa' : 'counties highlighted'
                          } · ${
                            lang === 'sw'
                              ? 'Gusa tena kuonyesha zote'
                              : 'Tap active filter to show all'
                          }`
                        : `${KENYA_MAP_ATTRIBUTION}${
                            effectiveMode === '3d'
                              ? lang === 'sw'
                                ? ' · Gusa kaunti kuchunguza na kulinganisha'
                                : ' · Tap any county to focus & compare'
                              : ''
                          }`}
                </span>
                <span className="text-[#5C626E]">OAG FY 2022/23</span>
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Active County Dossier Sheet */}
          <div className="lg:col-span-4">
            <article className="paper-sheet rounded-3xl border-[#4A3823] p-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#DCD5C9] pb-3.5">
                <div>
                  <p className="font-mono-tech text-[11px] text-[#5C626E]">
                    {lang === 'sw' ? 'Kaunti' : 'County'} {countyA.code} · {countyA.pageAnchor}
                  </p>
                  <h3 className="font-display mt-1 text-[1.75rem] leading-[1.1] font-bold text-[#0E1013]">
                    {countyA.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setComparePhase('COMPARE_ARMED')}
                  className="folio-tab-inactive font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[11.5px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>{copy.atlasCompareBtn}</span>
                </button>
              </div>

              {countyA.oagStatus === 'not_submitted' ? (
                <div className="mt-4 rounded-2xl border border-[#4D5562]/40 bg-[#ECEEF1] p-4">
                  <p className="font-mono-tech text-[11.5px] font-semibold text-[#4D5562]">
                    {copy.atlasNotSubmittedTitle} ({countyA.pageAnchor})
                  </p>
                  <p className="mt-1.5 text-[0.93rem] leading-[1.52] text-[#3E434C]">
                    {copy.atlasNotSubmittedBody}
                  </p>
                </div>
              ) : (
                <>
                  <dl className="mt-4 space-y-3 font-mono-tech text-[12px]">
                    <div className="flex items-baseline justify-between border-b border-[#DCD5C9] pb-2">
                      <dt className="text-[#5C626E]">{copy.atlasActual}</dt>
                      <dd className="text-[1.15rem] font-semibold text-[#0E1013] whitespace-nowrap">
                        {formatKesCompact(countyA.actualOsrKes ?? 0)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-b border-[#DCD5C9] pb-2">
                      <dt className="text-[#5C626E]">{copy.atlasBudgeted}</dt>
                      <dd className="font-semibold text-[#0E1013] whitespace-nowrap">
                        {formatKesCompact(countyA.budgetedOsrKes ?? 0)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-b border-[#DCD5C9] pb-2">
                      <dt className="text-[#5C626E]">{copy.atlasShortfallPct}</dt>
                      <dd
                        className="font-semibold whitespace-nowrap"
                        style={{ color: getRateInk(countyA) }}
                      >
                        {countyA.collectionPct?.toFixed(1)}%
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-b border-[#DCD5C9] pb-2">
                      <dt className="text-[#5C626E]">{copy.atlasSourceAnchor}</dt>
                      <dd className="font-semibold text-[#0E1013]">
                        OAG FY 2022/23 {countyA.pageAnchor}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <dt className="text-[#5C626E]">{copy.atlasCobFy2526}</dt>
                      <dd className="text-[11px] font-medium text-[#8A560F]">
                        {copy.atlasNotYetIndexed}
                      </dd>
                    </div>
                  </dl>

                  {countyA.budgetedOsrKes !== null && countyA.actualOsrKes !== null && (
                    <p className="font-mono-tech mt-3 text-[10.5px] leading-[1.45] text-[#5C626E]">
                      OAG printed: KES {formatKes(countyA.actualOsrKes, false)} / KES{' '}
                      {formatKes(countyA.budgetedOsrKes, false)}
                    </p>
                  )}
                </>
              )}

              {countyA.oagPrintedNote && (
                <p className="font-mono-tech mt-3 border-t border-dashed border-[#8A560F]/50 pt-2.5 text-[11px] leading-[1.45] text-[#6B5218]">
                  Note: {countyA.oagPrintedNote}
                </p>
              )}
            </article>
          </div>
        </div>
      </div>

      {/* Zero-Scroll 2-County Comparison <dialog> (capped at 4 compact rows) */}
      <dialog
        ref={compareDialogRef}
        onClose={() => {
          if (comparePhase === 'COMPARE_MODAL_OPEN') setComparePhase('COUNTY_A_OPEN');
        }}
        onClick={(e) => {
          if (e.target === compareDialogRef.current) setComparePhase('COUNTY_A_OPEN');
        }}
        className="archival-dialog dialog-top-rule w-[min(640px,94vw)]"
      >
        {countyB && (
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-[#4A3823]/75 bg-[#FAF6EE] px-5 py-3.5">
              <h3 className="font-display text-[1.25rem] font-bold text-[#0E1013]">
                {copy.atlasCompareTitle}
              </h3>
              <button
                type="button"
                onClick={() => setComparePhase('COUNTY_A_OPEN')}
                aria-label={copy.closeLabel}
                className="folio-tab-inactive inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full transition-[color,background-color,border-color,box-shadow] duration-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {/* 2-column header */}
              <div className="grid grid-cols-2 gap-4 border-b border-[#C8B38C] pb-3">
                {[countyA, countyB].map((c) => (
                  <div key={c.code} className="min-w-0">
                    <p className="font-mono-tech text-[10.5px] text-[#5C626E]">County {c.code}</p>
                    <p className="font-display truncate text-[1.3rem] font-bold text-[#0E1013]">
                      {c.name}
                    </p>
                  </div>
                ))}
              </div>

              {/* Strictly 4 compact rows */}
              <div className="divide-y divide-[#DCD5C9] font-mono-tech text-[12px]">
                {/* Row 1: Budgeted OSR */}
                <div className="py-3">
                  <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#5C626E]">
                    {copy.atlasBudgeted}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {[countyA, countyB].map((c) => (
                      <span key={c.code} className="font-semibold text-[#0E1013] whitespace-nowrap">
                        {c.budgetedOsrKes !== null ? formatKesCompact(c.budgetedOsrKes) : '—'}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Row 2: Actual collected + bar */}
                <div className="py-3">
                  <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#5C626E]">
                    {copy.atlasActual}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {[countyA, countyB].map((c) => (
                      <div key={c.code}>
                        <span className="font-semibold text-[#0E1013] whitespace-nowrap">
                          {c.actualOsrKes !== null ? formatKesCompact(c.actualOsrKes) : '—'}
                        </span>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#ECE6DA]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, c.collectionPct ?? 0)}%`,
                              backgroundColor:
                                c.oagStatus === 'not_submitted' ? '#4D5562' : '#8C2D19',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Row 3: % met / shortfall */}
                <div className="py-3">
                  <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#5C626E]">
                    {copy.atlasShortfallPct}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {[countyA, countyB].map((c) => (
                      <span
                        key={c.code}
                        className="font-semibold whitespace-nowrap"
                        style={{ color: getRateInk(c) }}
                      >
                        {c.collectionPct !== null ? `${c.collectionPct.toFixed(1)}%` : '—'}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Row 4: Primary source anchor */}
                <div className="py-3">
                  <p className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[#5C626E]">
                    {copy.atlasSourceAnchor}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {[countyA, countyB].map((c) => (
                      <span key={c.code} className="text-[11px] text-[#3E434C]">
                        OAG FY 2022/23 {c.pageAnchor}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCD5C9] pt-4">
                <button
                  type="button"
                  onClick={handleCopyComparison}
                  className="folio-tab-inactive font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-[11px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
                >
                  {copiedCmp ? <Check className="h-3.5 w-3.5 text-[#1F6B45]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCmp ? copy.copiedLabel : copy.atlasCopyComparison}</span>
                </button>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCountyBCode(null);
                      setComparePhase('COMPARE_ARMED');
                    }}
                    className="folio-tab-inactive font-mono-tech min-h-[44px] cursor-pointer rounded-full px-4 text-[11px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
                  >
                    {copy.atlasPickDiffB}
                  </button>
                  <button
                    type="button"
                    onClick={() => setComparePhase('COUNTY_A_OPEN')}
                    className="font-mono-tech min-h-[44px] cursor-pointer rounded-full bg-[#8C2D19] px-5 text-[11px] font-semibold text-[#FDFBF7] hover:bg-[#641E10]"
                  >
                    {copy.atlasDone}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
