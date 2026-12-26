import { type MouseEvent, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pin, Search } from 'lucide-react';
import {
  COUNTY_FISCAL_RECORDS,
  COUNTY_OAG_SUMMARY,
  type CountyFiscalRecord,
} from '../data/countyOagData';
import type { UiCopy } from '../data/i18nCopy';
import {
  KENYA_COUNTY_PATHS,
  KENYA_MAP_ATTRIBUTION,
  KENYA_MAP_VIEWBOX,
} from '../data/kenyaMapPaths';
import { formatKes, formatKesCompact } from '../utils/civicMath';

interface CountyFiscalAtlasProps {
  copy: UiCopy;
  selectedCountyCode: string;
  onSelectCounty: (code: string) => void;
  pinnedCountyCode: string | null;
  onTogglePinCounty: (code: string) => void;
  onClearPinned: () => void;
  staticMode: boolean;
}

/** Aligned v2 4-stop archival choropleth ramp + diagonal hatch for Isiolo non-submission */
function getCountyFill(record: CountyFiscalRecord | undefined): string {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 'url(#isiolo-hatch-v2)';
  }
  if (record.collectionPct >= 100) return '#1F6B45';
  if (record.collectionPct >= 80) return '#E8D8BE';
  if (record.collectionPct >= 60) return '#B87A3D';
  return '#8C2D19';
}

function getCollectionInkColor(record: CountyFiscalRecord): string {
  if (record.oagStatus === 'not_submitted' || record.collectionPct === null) return '#4D5562';
  if (record.collectionPct >= 100) return '#1F6B45';
  if (record.collectionPct >= 80) return '#6B5218';
  if (record.collectionPct >= 60) return '#8B4D18';
  return '#8C2D19';
}

export function CountyFiscalAtlas({
  copy,
  selectedCountyCode,
  onSelectCounty,
  pinnedCountyCode,
  onTogglePinCounty,
  onClearPinned,
  staticMode,
}: CountyFiscalAtlasProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState<string>('ALL');
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const mapStageRef = useRef<HTMLDivElement | null>(null);

  const recordByCode = useMemo(() => {
    const map = new Map<string, CountyFiscalRecord>();
    for (const r of COUNTY_FISCAL_RECORDS) map.set(r.code, r);
    return map;
  }, []);

  const regions = useMemo(() => {
    const seen = new Set<string>();
    for (const r of COUNTY_FISCAL_RECORDS) seen.add(r.region);
    return ['ALL', ...Array.from(seen).sort()];
  }, []);

  const filteredCounties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COUNTY_FISCAL_RECORDS.filter((c) => {
      if (activeRegion !== 'ALL' && c.region !== activeRegion) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.code.includes(q);
    });
  }, [searchQuery, activeRegion]);

  const selected =
    recordByCode.get(selectedCountyCode) ??
    recordByCode.get('047') ??
    COUNTY_FISCAL_RECORDS[0];

  const pinned = pinnedCountyCode ? recordByCode.get(pinnedCountyCode) ?? null : null;
  const selectedIsPinned = pinned?.code === selected.code;
  const hoveredRecord = hoveredCode ? recordByCode.get(hoveredCode) ?? null : null;

  const selectedPathMeta = KENYA_COUNTY_PATHS.find((p) => p.code === selected.code);
  const pinnedPathMeta = pinned
    ? KENYA_COUNTY_PATHS.find((p) => p.code === pinned.code)
    : undefined;
  const hoveredPathMeta = hoveredCode
    ? KENYA_COUNTY_PATHS.find((p) => p.code === hoveredCode)
    : undefined;

  const handleMapMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!mapStageRef.current) return;
    const rect = mapStageRef.current.getBoundingClientRect();
    const rawX = e.clientX - rect.left + 14;
    const rawY = e.clientY - rect.top - 12;
    const clampedX = Math.max(8, Math.min(rect.width - 196, rawX));
    const clampedY = Math.max(8, Math.min(rect.height - 68, rawY));
    setTooltipPos({ x: clampedX, y: clampedY });
  };

  return (
    <section
      id="county-atlas"
      aria-labelledby="atlas-heading"
      className="surface-architectural-atlas relative w-full py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        {/* Chapter header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="font-mono-tech text-[11px] font-medium tracking-[0.06em] text-[#8C2D19]">
              02 · {copy.band2Kicker}
            </p>
            <h2
              id="atlas-heading"
              className="font-display mt-2.5 text-[2.1rem] leading-[1.06] font-bold tracking-[-0.025em] text-[#0E1013] sm:text-[3rem]"
            >
              {copy.atlasTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-[1.05rem] leading-[1.58] text-[#3E424B]">
              {copy.atlasSubtitle}
            </p>
          </div>
          <p className="font-mono-tech shrink-0 text-[11px] text-[#6B707B]">
            {COUNTY_OAG_SUMMARY.fiscalYear} · {COUNTY_OAG_SUMMARY.auditedCounties}/
            {COUNTY_OAG_SUMMARY.totalCounties} audited ·{' '}
            {formatKesCompact(COUNTY_OAG_SUMMARY.aggregateActualOsrKes)} collected
          </p>
        </div>

        {/* Unboxed 4-stop choropleth legend */}
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#DDD6C8] pb-4">
          <span className="font-mono-tech text-[11px] font-semibold text-[#0E1013]">
            {copy.atlasLegendTitle}
          </span>
          {[
            { label: copy.atlasLegendExceeded, color: '#1F6B45', hatch: false },
            { label: copy.atlasLegendMidHigh, color: '#E8D8BE', hatch: false },
            { label: copy.atlasLegendMidLow, color: '#B87A3D', hatch: false },
            { label: copy.atlasLegendDeep, color: '#8C2D19', hatch: false },
            { label: copy.atlasLegendNotSubmitted, color: '#4D5562', hatch: true },
          ].map((item) => (
            <span
              key={item.label}
              className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] text-[#3E424B] whitespace-nowrap"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
                {item.hatch ? (
                  <>
                    <rect width="14" height="14" rx="2" fill="#C7BFB1" fillOpacity="0.45" stroke="#4D5562" strokeWidth="1" />
                    <path d="M0 14L14 0M-3 7L7 -3M7 17L17 7" stroke="#4D5562" strokeWidth="1.4" />
                  </>
                ) : (
                  <rect width="14" height="14" rx="2" fill={item.color} stroke="#1E2128" strokeOpacity="0.28" strokeWidth="0.8" />
                )}
              </svg>
              <span>{item.label}</span>
            </span>
          ))}
        </div>

        {/* Wide asymmetric 12-column fiscal stage: 7 cols unboxed map | 5 cols elevated dossier */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left 7 cols — Large unboxed Kenya 47-county SVG with physical hover-lift & floating glass tooltip */}
          <div className="lg:col-span-7">
            <div
              ref={mapStageRef}
              onMouseMove={handleMapMouseMove}
              onMouseLeave={() => {
                setHoveredCode(null);
                setTooltipPos(null);
              }}
              className="relative mx-auto w-full max-w-[540px] lg:max-w-[600px]"
            >
              <svg
                viewBox={KENYA_MAP_VIEWBOX}
                role="img"
                aria-label="Map of Kenya's 47 counties shaded by OAG FY 2022/23 own-source revenue collection rate"
                className="block h-auto w-full overflow-visible drop-shadow-[0_22px_36px_rgba(14,16,19,0.08)]"
              >
                <defs>
                  <pattern
                    id="isiolo-hatch-v2"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <rect width="6" height="6" fill="#C7BFB1" fillOpacity="0.55" />
                    <line x1="0" y1="0" x2="0" y2="6" stroke="#4D5562" strokeWidth="1.75" />
                  </pattern>
                  <filter id="county-lift-shadow" x="-15%" y="-15%" width="130%" height="130%">
                    <feDropShadow dx="0" dy="3" stdDeviation="2.6" floodColor="#0E1013" floodOpacity="0.28" />
                  </filter>
                </defs>

                {KENYA_COUNTY_PATHS.map((p) => {
                  const rec = recordByCode.get(p.code);
                  const isSelected = p.code === selected.code;
                  const isPinned = pinned?.code === p.code;
                  const isHovered = hoveredCode === p.code;
                  const fill = getCountyFill(rec);
                  const titleText = rec
                    ? rec.oagStatus === 'not_submitted'
                      ? `${rec.name} (${rec.code}): No filing`
                      : `${rec.name} (${rec.code}): ${rec.collectionPct?.toFixed(1)}%`
                    : p.name;

                  return (
                    <path
                      key={p.code}
                      d={p.d}
                      fill={fill}
                      stroke={isSelected ? '#0E1013' : isPinned ? '#0D5C63' : '#FFFFFF'}
                      strokeWidth={isSelected ? 2 : isPinned ? 1.6 : 0.95}
                      strokeLinejoin="round"
                      tabIndex={0}
                      role="button"
                      aria-label={titleText}
                      aria-pressed={isSelected}
                      onMouseEnter={() => setHoveredCode(p.code)}
                      onFocus={() => {
                        setHoveredCode(p.code);
                        setTooltipPos(null);
                      }}
                      onBlur={() => setHoveredCode(null)}
                      onClick={() => onSelectCounty(p.code)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectCounty(p.code);
                        }
                      }}
                      className="cursor-pointer transition-opacity focus:outline-none"
                      style={{
                        opacity: hoveredCode && !isHovered && !isSelected ? 0.84 : 1,
                      }}
                    >
                      <title>{titleText}</title>
                    </path>
                  );
                })}

                {/* Physical hover-lift duplicate path drawn above neighbors */}
                {hoveredPathMeta && !staticMode && (
                  <path
                    d={hoveredPathMeta.d}
                    fill={getCountyFill(recordByCode.get(hoveredPathMeta.code))}
                    stroke="#0E1013"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    filter="url(#county-lift-shadow)"
                    className="pointer-events-none"
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      transform: 'scale(1.035) translateY(-1px)',
                      transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                )}

                {/* Tiny county pin / selection rings */}
                {pinnedPathMeta && pinnedPathMeta.code !== selected.code && (
                  <circle
                    cx={pinnedPathMeta.cx}
                    cy={pinnedPathMeta.cy}
                    r="5.8"
                    fill="none"
                    stroke="#0D5C63"
                    strokeWidth="2.2"
                    className="pointer-events-none"
                  />
                )}
                {selectedPathMeta && (
                  <g className="pointer-events-none">
                    <circle
                      cx={selectedPathMeta.cx}
                      cy={selectedPathMeta.cy}
                      r="6.6"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                    />
                    <circle
                      cx={selectedPathMeta.cx}
                      cy={selectedPathMeta.cy}
                      r="6.6"
                      fill="none"
                      stroke="#0E1013"
                      strokeWidth="1.6"
                    />
                  </g>
                )}
              </svg>

              {/* Floating frosted-glass hover tooltip (desktop pointer) */}
              <AnimatePresence>
                {hoveredRecord && tooltipPos && (
                  <motion.div
                    key="map-tooltip"
                    initial={staticMode ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: staticMode ? 0 : 0.12 }}
                    style={{ left: tooltipPos.x, top: tooltipPos.y }}
                    className="hud-glass pointer-events-none absolute z-20 hidden rounded-[12px] px-3 py-2 text-[#FBF9F5] sm:block"
                  >
                    <p className="font-mono-tech text-[10px] text-[#C7CDD6]">
                      {hoveredRecord.code} · {hoveredRecord.region}
                    </p>
                    <p className="font-display text-[0.95rem] leading-tight font-semibold">
                      {hoveredRecord.name}
                    </p>
                    <p className="font-mono-tech mt-0.5 text-[11px] font-semibold text-[#E8D8BE]">
                      {hoveredRecord.oagStatus === 'not_submitted' || hoveredRecord.collectionPct === null
                        ? copy.atlasLegendNotSubmitted
                        : `${hoveredRecord.collectionPct.toFixed(1)}% · ${
                            hoveredRecord.actualOsrKes !== null
                              ? formatKesCompact(hoveredRecord.actualOsrKes)
                              : '—'
                          }`}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p className="font-mono-tech mt-4 text-center text-[10.5px] text-[#6B707B]">
              {KENYA_MAP_ATTRIBUTION}
            </p>
          </div>

          {/* Right 5 cols — Elevated Floating County Dossier Plate + Wrapped Region Filter + Search */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <motion.div
              key={selected.code}
              initial={staticMode ? { opacity: 1, y: 0 } : { opacity: 0.65, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                staticMode
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 320, damping: 28 }
              }
              className="archival-plate rounded-[6px] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono-tech text-[11px] text-[#6B707B]">
                    County {selected.code} · {selected.region} · {selected.pageAnchor}
                  </p>
                  <h3 className="font-display mt-1 text-[1.85rem] leading-[1.1] font-bold text-[#0E1013]">
                    {selected.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePinCounty(selected.code)}
                  className={`font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[11.5px] font-semibold whitespace-nowrap transition-colors ${
                    selectedIsPinned
                      ? 'bg-[#0D5C63] text-[#FDFBF7]'
                      : 'border border-[#1E2128]/25 bg-[#FBF9F5] text-[#0E1013] hover:border-[#0D5C63] hover:text-[#0D5C63]'
                  }`}
                >
                  <Pin className="h-3.5 w-3.5" fill={selectedIsPinned ? 'currentColor' : 'none'} />
                  <span>{selectedIsPinned ? copy.atlasPinnedButton : copy.atlasPinButton}</span>
                </button>
              </div>

              {selected.oagStatus === 'not_submitted' ? (
                <div className="mt-5 rounded-[4px] border border-[#4D5562]/30 bg-[#EAE5DB]/65 p-4">
                  <p className="font-mono-tech text-[11.5px] font-semibold text-[#4D5562]">
                    {copy.atlasNotSubmittedTitle} ({selected.pageAnchor})
                  </p>
                  <p className="mt-1.5 text-[0.95rem] leading-[1.52] text-[#3E424B]">
                    {copy.atlasNotSubmittedBody}
                  </p>
                </div>
              ) : (
                <>
                  {/* Oversized tabular hero figures */}
                  <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4 border-t border-b border-[#E7E1D6] py-4">
                    <div>
                      <p className="font-mono-tech text-[10.5px] text-[#6B707B]">
                        {copy.atlasActual}
                      </p>
                      <p className="font-mono-tech mt-0.5 text-[clamp(1.75rem,3vw,2.45rem)] leading-none font-semibold text-[#0E1013]">
                        {selected.actualOsrKes !== null
                          ? formatKesCompact(selected.actualOsrKes)
                          : '—'}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-mono-tech text-[10.5px] text-[#6B707B]">
                        {copy.atlasCollection}
                      </p>
                      <p
                        className="font-mono-tech mt-0.5 text-[clamp(1.6rem,2.8vw,2.2rem)] leading-none font-semibold"
                        style={{ color: getCollectionInkColor(selected) }}
                      >
                        {selected.collectionPct !== null
                          ? `${selected.collectionPct.toFixed(1)}%`
                          : '—'}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <dt className="font-mono-tech text-[10.5px] text-[#6B707B]">
                        {copy.atlasBudgeted}
                      </dt>
                      <dd className="font-mono-tech mt-0.5 text-[0.98rem] font-semibold text-[#0E1013]">
                        {selected.budgetedOsrKes !== null
                          ? formatKesCompact(selected.budgetedOsrKes)
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-tech text-[10.5px] text-[#6B707B]">
                        {copy.atlasVariance}
                      </dt>
                      <dd
                        className="font-mono-tech mt-0.5 text-[0.98rem] font-semibold"
                        style={{
                          color: (selected.varianceKes ?? 0) >= 0 ? '#1F6B45' : '#8C2D19',
                        }}
                      >
                        {selected.varianceKes !== null
                          ? formatKesCompact(selected.varianceKes)
                          : '—'}
                      </dd>
                    </div>
                  </dl>

                  {selected.budgetedOsrKes !== null && selected.actualOsrKes !== null && (
                    <p className="font-mono-tech mt-3 text-[10.5px] leading-[1.48] text-[#6B707B]">
                      OAG printed: Budgeted KES {formatKes(selected.budgetedOsrKes, false)} ·
                      Actual KES {formatKes(selected.actualOsrKes, false)}
                      {selected.varianceKes !== null
                        ? ` · Variance KES ${formatKes(selected.varianceKes, false)}`
                        : ''}
                    </p>
                  )}
                </>
              )}

              {/* Verbatim OAG casting/rounding footnote (Kirinyaga 020 / Vihiga 038) */}
              {selected.oagPrintedNote && (
                <p className="font-mono-tech mt-3 border-t border-dashed border-[#9A6314]/50 pt-2.5 text-[11px] leading-[1.48] text-[#6B5218]">
                  Note: {selected.oagPrintedNote}
                </p>
              )}

              {/* Honest COB FY 2024/25 Indexing label */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E1D6] pt-3">
                <span className="font-mono-tech text-[11px] text-[#6B707B]">
                  {copy.atlasCobLabel}
                </span>
                <span className="font-mono-tech text-[11px] font-semibold tracking-[0.04em] text-[#9A6314]">
                  {copy.atlasCobBadge}
                </span>
              </div>
            </motion.div>

            {/* Pin & Compare side-by-side drawer */}
            <AnimatePresence>
              {pinned && pinned.code !== selected.code && (
                <motion.div
                  key="compare-panel"
                  initial={staticMode ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={staticMode ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  className="archival-plate-sm rounded-[6px] border-[#0D5C63]/35 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono-tech text-[11px] font-semibold text-[#0D5C63]">
                      {copy.atlasCompareHeading}
                    </p>
                    <button
                      type="button"
                      onClick={onClearPinned}
                      className="font-mono-tech min-h-[36px] cursor-pointer px-2 text-[11px] font-semibold text-[#3E424B] underline underline-offset-4 hover:text-[#0E1013]"
                    >
                      {copy.atlasClearPin}
                    </button>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-4">
                    {[pinned, selected].map((c) => (
                      <div key={c.code} className="min-w-0">
                        <p className="font-display truncate text-[1.08rem] font-semibold text-[#0E1013]">
                          {c.name}
                        </p>
                        <p className="font-mono-tech text-[10.5px] text-[#6B707B]">
                          {c.code} · {c.pageAnchor}
                        </p>
                        {c.oagStatus === 'not_submitted' ? (
                          <p className="font-mono-tech mt-1 text-[11.5px] font-semibold text-[#4D5562]">
                            {copy.atlasLegendNotSubmitted}
                          </p>
                        ) : (
                          <div className="font-mono-tech mt-1 space-y-0.5 text-[12px]">
                            <p className="font-semibold" style={{ color: getCollectionInkColor(c) }}>
                              {c.collectionPct?.toFixed(1)}%
                            </p>
                            <p className="text-[#3E424B]">
                              {c.actualOsrKes !== null ? formatKesCompact(c.actualOsrKes) : '—'}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Searchable county directory with cleanly WRAPPED region pills (zero clipping) */}
            <div>
              <div className="flex min-h-[46px] items-center gap-2.5 rounded-full border border-[#1E2128]/16 bg-white px-4 shadow-xs focus-within:border-[#0E1013]">
                <Search className="h-4 w-4 shrink-0 text-[#6B707B]" />
                <label htmlFor="county-search-input" className="sr-only">
                  {copy.atlasSearchPlaceholder}
                </label>
                <input
                  id="county-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.atlasSearchPlaceholder}
                  className="civic-search-clean font-mono-tech min-h-[44px] w-full bg-transparent text-[12px] text-[#0E1013] placeholder:text-[#6B707B] focus:outline-none"
                />
              </div>

              {/* Cleanly wrapped region filter buttons — NEVER clipped horizontally */}
              <div
                role="group"
                aria-label="Filter counties by region"
                className="mt-3 flex flex-wrap items-center gap-1.5"
              >
                {regions.map((region) => {
                  const isActive = activeRegion === region;
                  return (
                    <button
                      key={region}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveRegion(region)}
                      className={`font-mono-tech min-h-[38px] cursor-pointer rounded-full px-3.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#0E1013] text-[#FBF9F5]'
                          : 'border border-[#1E2128]/14 bg-white/80 text-[#3E424B] hover:border-[#0E1013]/40 hover:text-[#0E1013]'
                      }`}
                    >
                      {region === 'ALL' ? copy.atlasAllRegions : region}
                    </button>
                  );
                })}
              </div>

              {/* Accessible scrollable county list */}
              <div
                role="listbox"
                aria-label="Kenyan counties"
                className="mt-3 max-h-[252px] overflow-y-auto rounded-[6px] border border-[#1E2128]/10 bg-white/85"
              >
                {filteredCounties.length === 0 ? (
                  <p className="font-mono-tech px-4 py-5 text-[12px] text-[#6B707B]">
                    {copy.atlasNoMatches}
                  </p>
                ) : (
                  filteredCounties.map((c) => {
                    const isSelected = c.code === selected.code;
                    const isPinned = pinned?.code === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => onSelectCounty(c.code)}
                        className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 border-b border-[#E7E1D6] px-4 text-left last:border-b-0 transition-colors ${
                          isSelected
                            ? 'bg-[#F4EFE6] text-[#0E1013]'
                            : 'bg-transparent text-[#3E424B] hover:bg-[#F4EFE6]/55'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="font-mono-tech shrink-0 text-[11px] text-[#6B707B]">
                            {c.code}
                          </span>
                          <span
                            className={`truncate text-[0.95rem] ${
                              isSelected ? 'font-semibold text-[#0E1013]' : ''
                            }`}
                          >
                            {c.name}
                          </span>
                          {isPinned && (
                            <span className="font-mono-tech shrink-0 text-[10px] font-semibold text-[#0D5C63]">
                              {copy.atlasPinnedButton}
                            </span>
                          )}
                        </span>
                        <span
                          className="font-mono-tech shrink-0 text-[12px] font-semibold whitespace-nowrap"
                          style={{ color: getCollectionInkColor(c) }}
                        >
                          {c.oagStatus === 'not_submitted' || c.collectionPct === null
                            ? copy.atlasLegendNotSubmitted
                            : `${c.collectionPct.toFixed(1)}%`}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
