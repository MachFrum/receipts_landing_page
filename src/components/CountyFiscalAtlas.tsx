import { useMemo, useState } from 'react';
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
import { PinIcon, SearchIcon } from './BroadsideMarks';

interface CountyFiscalAtlasProps {
  copy: UiCopy;
  selectedCountyCode: string;
  onSelectCounty: (code: string) => void;
  pinnedCountyCode: string | null;
  onTogglePinCounty: (code: string) => void;
  onClearPinned: () => void;
}

/** 4-stop archival ink choropleth ramp + hatched Slate for Isiolo non-submission */
function getCountyFill(record: CountyFiscalRecord | undefined): string {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 'url(#isiolo-hatch)';
  }
  if (record.collectionPct >= 100) return '#1F6B45';
  if (record.collectionPct >= 80) return '#DEC89A';
  if (record.collectionPct >= 60) return '#C27D42';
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
}: CountyFiscalAtlasProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState<string>('ALL');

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

  const selectedPathMeta = KENYA_COUNTY_PATHS.find((p) => p.code === selected.code);
  const pinnedPathMeta = pinned
    ? KENYA_COUNTY_PATHS.find((p) => p.code === pinned.code)
    : undefined;

  return (
    <div id="county-atlas" className="border-t border-[#1E2128] pt-8 sm:pt-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-[1.45rem] font-semibold leading-[1.15] text-[#0E1013] sm:text-[1.7rem]">
            {copy.atlasTitle}
          </h3>
          <p className="mt-1.5 max-w-2xl text-[0.98rem] leading-[1.5] text-[#3E424B]">
            {copy.atlasSubtitle}
          </p>
        </div>
        <p className="font-mono-tech shrink-0 text-[11px] text-[#6B707B]">
          {COUNTY_OAG_SUMMARY.fiscalYear} · {COUNTY_OAG_SUMMARY.auditedCounties}/
          {COUNTY_OAG_SUMMARY.totalCounties} audited ·{' '}
          {formatKesCompact(COUNTY_OAG_SUMMARY.aggregateActualOsrKes)} collected
        </p>
      </div>

      {/* Inline unboxed 4-stop choropleth legend + hatched Isiolo */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#E7E1D6] pb-3">
        <span className="font-mono-tech text-[11px] font-semibold tracking-[0.04em] uppercase text-[#0E1013]">
          {copy.atlasLegendTitle}:
        </span>
        {[
          { label: copy.atlasLegendExceeded, color: '#1F6B45', hatch: false },
          { label: copy.atlasLegendMidHigh, color: '#DEC89A', hatch: false },
          { label: copy.atlasLegendMidLow, color: '#C27D42', hatch: false },
          { label: copy.atlasLegendDeep, color: '#8C2D19', hatch: false },
          { label: copy.atlasLegendNotSubmitted, color: '#4D5562', hatch: true },
        ].map((item) => (
          <span
            key={item.label}
            className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] text-[#3E424B] whitespace-nowrap"
          >
            <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true" className="shrink-0">
              {item.hatch ? (
                <>
                  <rect width="13" height="13" fill="#EAE5DB" stroke="#4D5562" strokeWidth="1" />
                  <path d="M0 13L13 0M-3 6L6 -3M7 16L16 7" stroke="#4D5562" strokeWidth="1.4" />
                </>
              ) : (
                <rect width="13" height="13" fill={item.color} stroke="#1E2128" strokeOpacity="0.35" strokeWidth="0.8" />
              )}
            </svg>
            <span>{item.label}</span>
          </span>
        ))}
      </div>

      {/* Main Atlas grid: Real Kenya SVG map | Searchable selector + detail ledger */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Copperplate real Kenya 47-county silhouette */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-[390px] bg-[#F4EFE6]/70 p-3 sm:p-4 border border-[#DDD6C8]">
            <svg
              viewBox={KENYA_MAP_VIEWBOX}
              role="img"
              aria-label="Map of Kenya's 47 counties shaded by OAG FY 2022/23 own-source revenue collection rate"
              className="block h-auto w-full"
            >
              <defs>
                <pattern
                  id="isiolo-hatch"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <rect width="6" height="6" fill="#EAE5DB" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#4D5562" strokeWidth="1.75" />
                </pattern>
              </defs>

              {KENYA_COUNTY_PATHS.map((p) => {
                const rec = recordByCode.get(p.code);
                const isSelected = p.code === selected.code;
                const isPinned = pinned?.code === p.code;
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
                    stroke={isSelected ? '#0E1013' : isPinned ? '#0D5C63' : '#FBF9F5'}
                    strokeWidth={isSelected ? 2.1 : isPinned ? 1.7 : 0.75}
                    strokeLinejoin="round"
                    tabIndex={0}
                    role="button"
                    aria-label={titleText}
                    aria-pressed={isSelected}
                    onClick={() => onSelectCounty(p.code)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCounty(p.code);
                      }
                    }}
                    className="cursor-pointer transition-opacity hover:opacity-85 focus:outline-none"
                  >
                    <title>{titleText}</title>
                  </path>
                );
              })}

              {/* Small pin ring marker so tiny counties like Nairobi/Mombasa/Vihiga stay visible */}
              {pinnedPathMeta && pinnedPathMeta.code !== selected.code && (
                <circle
                  cx={pinnedPathMeta.cx}
                  cy={pinnedPathMeta.cy}
                  r="5.5"
                  fill="none"
                  stroke="#0D5C63"
                  strokeWidth="2"
                  className="pointer-events-none"
                />
              )}
              {selectedPathMeta && (
                <g className="pointer-events-none">
                  <circle
                    cx={selectedPathMeta.cx}
                    cy={selectedPathMeta.cy}
                    r="6.2"
                    fill="none"
                    stroke="#FBF9F5"
                    strokeWidth="2.8"
                  />
                  <circle
                    cx={selectedPathMeta.cx}
                    cy={selectedPathMeta.cy}
                    r="6.2"
                    fill="none"
                    stroke="#0E1013"
                    strokeWidth="1.5"
                  />
                </g>
              )}
            </svg>
          </div>
          <p className="font-mono-tech mt-2 text-center text-[10.5px] text-[#6B707B]">
            {KENYA_MAP_ATTRIBUTION}
          </p>
        </div>

        {/* Right column: Detail ledger + Pin Compare + Searchable county directory */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Active county detail ledger */}
          <div className="border-t-2 border-b border-[#1E2128] bg-[#FDFBF7] px-4 py-4 sm:px-5 sm:py-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.06em] uppercase text-[#6B707B]">
                  County {selected.code} · {selected.region} · {selected.pageAnchor}
                </p>
                <h4 className="font-display mt-1 text-[1.5rem] font-bold leading-[1.15] text-[#0E1013]">
                  {selected.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => onTogglePinCounty(selected.code)}
                className={`font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                  selectedIsPinned
                    ? 'bg-[#0D5C63] text-[#FDFBF7]'
                    : 'border border-[#1E2128] bg-[#FBF9F5] text-[#0E1013] hover:bg-[#F4EFE6]'
                }`}
              >
                <PinIcon filled={selectedIsPinned} />
                <span>{selectedIsPinned ? copy.atlasPinnedButton : copy.atlasPinButton}</span>
              </button>
            </div>

            {selected.oagStatus === 'not_submitted' ? (
              <div className="mt-4 border-t border-b border-[#4D5562]/40 bg-[#EAE5DB]/60 px-3.5 py-3">
                <p className="font-mono-tech text-[12px] font-semibold uppercase tracking-[0.05em] text-[#4D5562]">
                  {copy.atlasNotSubmittedTitle} ({selected.pageAnchor})
                </p>
                <p className="mt-1.5 text-[0.94rem] leading-[1.5] text-[#3E424B]">
                  {copy.atlasNotSubmittedBody}
                </p>
              </div>
            ) : (
              <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-[#E7E1D6] pt-4 sm:grid-cols-4">
                <div>
                  <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.04em] text-[#6B707B]">
                    {copy.atlasBudgeted}
                  </dt>
                  <dd className="font-mono-tech mt-0.5 text-[0.92rem] font-semibold text-[#0E1013]">
                    {selected.budgetedOsrKes !== null
                      ? formatKesCompact(selected.budgetedOsrKes)
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.04em] text-[#6B707B]">
                    {copy.atlasActual}
                  </dt>
                  <dd className="font-mono-tech mt-0.5 text-[0.92rem] font-semibold text-[#0E1013]">
                    {selected.actualOsrKes !== null
                      ? formatKesCompact(selected.actualOsrKes)
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.04em] text-[#6B707B]">
                    {copy.atlasVariance}
                  </dt>
                  <dd
                    className="font-mono-tech mt-0.5 text-[0.92rem] font-semibold"
                    style={{
                      color:
                        (selected.varianceKes ?? 0) >= 0 ? '#1F6B45' : '#8C2D19',
                    }}
                  >
                    {selected.varianceKes !== null
                      ? formatKesCompact(selected.varianceKes)
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.04em] text-[#6B707B]">
                    {copy.atlasCollection}
                  </dt>
                  <dd
                    className="font-mono-tech mt-0.5 text-[1.05rem] font-semibold"
                    style={{ color: getCollectionInkColor(selected) }}
                  >
                    {selected.collectionPct !== null
                      ? `${selected.collectionPct.toFixed(1)}%`
                      : '—'}
                  </dd>
                </div>
              </dl>
            )}

            {/* Exact KES values line for full precision */}
            {selected.oagStatus !== 'not_submitted' &&
              selected.budgetedOsrKes !== null &&
              selected.actualOsrKes !== null && (
                <p className="font-mono-tech mt-2.5 text-[10.5px] leading-[1.45] text-[#6B707B]">
                  Exact OAG printed figures: Budgeted KES {formatKes(selected.budgetedOsrKes, false)} ·
                  Actual KES {formatKes(selected.actualOsrKes, false)}
                  {selected.varianceKes !== null
                    ? ` · Printed variance KES ${formatKes(selected.varianceKes, false)}`
                    : ''}
                </p>
              )}

            {/* Verbatim OAG casting/rounding footnote for Kirinyaga (020) & Vihiga (038) */}
            {selected.oagPrintedNote && (
              <p className="font-mono-tech mt-2.5 border-t border-dashed border-[#9A6314]/50 pt-2 text-[11px] leading-[1.45] text-[#6B5218]">
                Note: {selected.oagPrintedNote}
              </p>
            )}

            {/* Secondary COB FY 2024/25 status — unboxed crisp Indexing label */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E1D6] pt-2.5">
              <span className="font-mono-tech text-[11px] text-[#6B707B]">
                {copy.atlasCobLabel}
              </span>
              <span className="font-mono-tech text-[11px] font-semibold tracking-[0.06em] uppercase text-[#9A6314]">
                {copy.atlasCobBadge}
              </span>
            </div>
          </div>

          {/* Side-by-side Pin & Compare panel */}
          {pinned && pinned.code !== selected.code && (
            <div className="border-t border-b border-[#0D5C63] bg-[#F4EFE6]/80 px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0D5C63]">
                  {copy.atlasCompareHeading}
                </p>
                <button
                  type="button"
                  onClick={onClearPinned}
                  className="font-mono-tech min-h-[44px] cursor-pointer px-2 text-[11px] font-semibold text-[#3E424B] underline underline-offset-4 hover:text-[#0E1013]"
                >
                  {copy.atlasClearPin}
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-4">
                {[pinned, selected].map((c) => (
                  <div key={c.code} className="min-w-0">
                    <p className="font-display truncate text-[1.05rem] font-semibold text-[#0E1013]">
                      {c.name}
                    </p>
                    <p className="font-mono-tech mt-0.5 text-[11px] text-[#6B707B]">
                      {c.code} · {c.pageAnchor}
                    </p>
                    {c.oagStatus === 'not_submitted' ? (
                      <p className="font-mono-tech mt-1 text-[11.5px] font-semibold text-[#4D5562]">
                        {copy.atlasLegendNotSubmitted}
                      </p>
                    ) : (
                      <div className="font-mono-tech mt-1 space-y-0.5 text-[11.5px]">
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
            </div>
          )}

          {/* Searchable 47-county directory (>=44px rows for tiny counties) */}
          <div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="flex min-h-[44px] flex-1 items-center gap-2 border border-[#DDD6C8] bg-[#FDFBF7] px-3 focus-within:border-[#1E2128]">
                <span className="text-[#6B707B]">
                  <SearchIcon />
                </span>
                <label htmlFor="county-search-input" className="sr-only">
                  {copy.atlasSearchPlaceholder}
                </label>
                <input
                  id="county-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.atlasSearchPlaceholder}
                  className="font-mono-tech min-h-[44px] w-full bg-transparent text-[12px] text-[#0E1013] placeholder:text-[#6B707B] focus:outline-none"
                />
              </div>
            </div>

            {/* Regional filter strip (single-line scrollable on mobile) */}
            <div
              role="group"
              aria-label="Filter counties by region"
              className="no-scrollbar mt-2 flex items-center gap-1 overflow-x-auto pb-1"
            >
              {regions.map((region) => {
                const isActive = activeRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveRegion(region)}
                    className={`font-mono-tech min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap px-3 text-[11px] transition-colors ${
                      isActive
                        ? 'border-b-2 border-[#0E1013] font-semibold text-[#0E1013]'
                        : 'border-b-2 border-transparent text-[#6B707B] hover:text-[#0E1013]'
                    }`}
                  >
                    {region === 'ALL' ? copy.atlasAllRegions : region}
                  </button>
                );
              })}
            </div>

            {/* Accessible scrollable list */}
            <div
              role="listbox"
              aria-label="Kenyan counties"
              className="mt-1 max-h-[268px] overflow-y-auto border-t border-b border-[#DDD6C8]"
            >
              {filteredCounties.length === 0 ? (
                <p className="font-mono-tech px-3 py-4 text-[12px] text-[#6B707B]">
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
                      className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 border-b border-[#E7E1D6] px-3 text-left last:border-b-0 transition-colors ${
                        isSelected
                          ? 'bg-[#F4EFE6] text-[#0E1013]'
                          : 'bg-transparent text-[#3E424B] hover:bg-[#F4EFE6]/60'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="font-mono-tech shrink-0 text-[11px] text-[#6B707B]">
                          {c.code}
                        </span>
                        <span className={`truncate text-[0.95rem] ${isSelected ? 'font-semibold text-[#0E1013]' : ''}`}>
                          {c.name}
                        </span>
                        {isPinned && (
                          <span className="font-mono-tech shrink-0 text-[10px] font-semibold uppercase text-[#0D5C63]">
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
  );
}
