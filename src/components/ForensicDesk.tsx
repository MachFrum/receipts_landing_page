import React, { useEffect, useRef, useState } from 'react';
import {
  COUNTY_LOOKUP_CELLS,
  LANDING_COPY,
  SPECIMEN_RECEIPTS,
  type CountyLookupCell,
  type SpecimenReceipt,
} from '../data/landingFixtures';
import {
  VERDICT_COLOR_VAR,
  buildCitationText,
  formatKes,
} from '../utils/civicMath';
import { CheckIcon, ChevronDownIcon, CopyIcon, RedlineSpan } from './Icons';
import { PayslipTape } from './PayslipTape';

export interface ForensicDeskProps {
  activeSpecimen: SpecimenReceipt;
  submittedCustomClaim: string | null;
  animKey: number;
  selectedCounty: string;
  onSelectCounty: (county: string) => void;
  grossSalaryKes: number;
  onGrossSalaryChange: (value: number) => void;
  onSelectSpecimen: (specimenId: string) => void;
  saveDataMode: boolean;
  hideModeTabs?: boolean;
  variant?: 'card' | 'ledger';
}

export const ForensicDesk: React.FC<ForensicDeskProps> = ({
  activeSpecimen,
  submittedCustomClaim,
  animKey,
  selectedCounty,
  onSelectCounty,
  grossSalaryKes,
  onGrossSalaryChange,
  onSelectSpecimen,
  saveDataMode,
  hideModeTabs = false,
  variant = 'card',
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [activeSpecimen.id, selectedCounty, submittedCustomClaim]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const countyCell: CountyLookupCell =
    COUNTY_LOOKUP_CELLS.find((c) => c.county === selectedCounty) ?? COUNTY_LOOKUP_CELLS[0];

  const isLookup = activeSpecimen.mode === 'Look up';
  const isCompute = activeSpecimen.mode === 'Compute';
  const isAbstain = activeSpecimen.mode === 'Not in the Record';
  const isCheck = activeSpecimen.mode === 'Check';

  const displayedClaim =
    isAbstain && submittedCustomClaim
      ? submittedCustomClaim
      : isLookup
        ? `${countyCell.county} County absorbed ${countyCell.absorptionPct.toFixed(1)}% of its ${countyCell.fiscalYear} approved development budget.`
        : activeSpecimen.claim;

  const displayedSource = isLookup ? countyCell.sourceTitle : activeSpecimen.sourceTitle;
  const displayedAnchor = isLookup ? countyCell.pageAnchor : activeSpecimen.pageAnchor;
  const displayedQuote = isLookup ? countyCell.quote : activeSpecimen.quote;
  const verdictColor = VERDICT_COLOR_VAR[activeSpecimen.verdict];

  const handleCopy = async () => {
    const text = buildCitationText({
      verdict: activeSpecimen.verdict,
      claim: displayedClaim,
      quote: displayedQuote,
      sourceTitle: displayedSource,
      pageAnchor: displayedAnchor,
    });
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback copy for restricted iframe contexts
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  // Subtle desktop-only Paper-Lamp radial sheen + <= 1.2deg CSS tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (saveDataMode || !cardRef.current || variant === 'ledger') return;
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    const rotateY = (xPct - 0.5) * 2.1; // max ~1.05deg
    const rotateX = (0.5 - yPct) * 2.1;
    cardRef.current.style.setProperty('--paper-lamp-x', `${(xPct * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--paper-lamp-y', `${(yPct * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--lamp-opacity', '1');
    cardRef.current.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--lamp-opacity', '0');
    cardRef.current.style.transform = '';
  };

  const renderClaimText = () => {
    if (isCheck && activeSpecimen.wrongSpan && displayedClaim.includes(activeSpecimen.wrongSpan)) {
      const idx = displayedClaim.indexOf(activeSpecimen.wrongSpan);
      const before = displayedClaim.slice(0, idx);
      const after = displayedClaim.slice(idx + activeSpecimen.wrongSpan.length);
      return (
        <>
          “{before}
          <RedlineSpan text={activeSpecimen.wrongSpan} animKey={animKey} />
          {after}”
        </>
      );
    }
    return <>“{displayedClaim}”</>;
  };

  const citationBlock = (
    <details open className="border-t border-[var(--border-main)] pt-3">
      <summary className="civic-summary flex min-h-[44px] cursor-pointer items-center justify-between gap-2 font-mono-tech text-xs font-semibold text-[var(--text-primary)]">
        <span className="truncate">
          {isAbstain ? displayedAnchor : `${displayedSource} · ${displayedAnchor}`}
        </span>
        <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
      </summary>
      <div className="space-y-2 pb-1">
        <blockquote className="border-t border-dashed border-[var(--border-main)] pt-2.5 font-body text-[15px] leading-relaxed text-[var(--text-secondary)]">
          “{displayedQuote}”
        </blockquote>
        <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
          {isAbstain
            ? 'No matching archived source in OAG, COB, Hansard, or Kenya Gazette.'
            : `${displayedSource} · ${displayedAnchor}`}
        </p>
      </div>
    </details>
  );

  const verdictStamp = (
    <span
      key={`${activeSpecimen.id}-${animKey}`}
      style={{ borderColor: verdictColor, color: verdictColor }}
      className={`font-mono-tech inline-flex shrink-0 items-center border-2 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] ${
        isCheck || isAbstain ? 'verdict-stamp-animated' : ''
      }`}
    >
      {activeSpecimen.verdict}
    </span>
  );

  const copyButton = (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[var(--border-main)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono-tech text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
    >
      {copied ? (
        <>
          <CheckIcon className="h-3.5 w-3.5 text-[var(--verdict-supported)]" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <CopyIcon className="h-3.5 w-3.5" />
          <span>Copy citation</span>
        </>
      )}
    </button>
  );

  const countySwitcher = isLookup && (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select county budget record">
        {COUNTY_LOOKUP_CELLS.map((cell) => {
          const active = cell.county === countyCell.county;
          return (
            <button
              key={cell.county}
              type="button"
              onClick={() => onSelectCounty(cell.county)}
              className={`min-h-[44px] cursor-pointer whitespace-nowrap border px-3 py-1.5 font-mono-tech text-xs transition-colors ${
                active
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-main)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
              }`}
            >
              {cell.county}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 border border-[var(--border-main)] bg-[var(--bg-canvas)] font-mono-tech">
        <div className="border-r border-[var(--border-main)] p-2.5">
          <p className="text-[11px] text-[var(--text-muted)]">Approved</p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
            {formatKes(countyCell.approvedDevKesB)}B
          </p>
        </div>
        <div className="border-r border-[var(--border-main)] p-2.5">
          <p className="text-[11px] text-[var(--text-muted)]">Spent</p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
            {formatKes(countyCell.actualSpentKesB)}B
          </p>
        </div>
        <div className="p-2.5">
          <p className="text-[11px] text-[var(--text-muted)]">Absorbed</p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--verdict-supported)]">
            {countyCell.absorptionPct.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );

  // Take B — Full-width horizontal 3-column Command Docket Ledger
  if (variant === 'ledger') {
    return (
      <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        {!hideModeTabs && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-main)] px-4 py-2.5">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Evidence modes">
              {SPECIMEN_RECEIPTS.map((item) => {
                const active = item.id === activeSpecimen.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectSpecimen(item.id)}
                    className={`min-h-[44px] cursor-pointer whitespace-nowrap border px-3.5 py-1.5 font-mono-tech text-xs transition-colors ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                        : 'border-[var(--border-main)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
                    }`}
                  >
                    {item.mode}
                  </button>
                );
              })}
            </div>
            <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {LANDING_COPY.sandboxLabel} · {activeSpecimen.docCode}
            </span>
          </div>
        )}

        <div
          key={`${activeSpecimen.id}-${animKey}-ledger`}
          className="receipt-enter grid divide-y divide-[var(--border-main)] lg:grid-cols-3 lg:divide-x lg:divide-y-0"
        >
          {/* Column 1: Claim & Redline */}
          <div className="flex flex-col justify-between gap-4 p-5">
            <div className="space-y-3">
              <p className="font-mono-tech text-[11px] font-semibold text-[var(--text-muted)]">
                01. Claim &amp; Redline
              </p>
              <p className="font-display text-xl font-semibold leading-snug text-[var(--text-primary)]">
                {renderClaimText()}
              </p>
              {isCheck && activeSpecimen.correctionSpan && (
                <p className="font-mono-tech text-xs text-[var(--text-secondary)]">
                  Record shows:{' '}
                  <strong className="text-[var(--verdict-contradicted)]">
                    {activeSpecimen.correctionSpan}
                  </strong>
                </p>
              )}
            </div>
            <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {activeSpecimen.speakerMeta}
            </p>
          </div>

          {/* Column 2: Verbatim Source & Page Anchor */}
          <div className="flex flex-col justify-between gap-4 p-5">
            <div className="space-y-3">
              <p className="font-mono-tech text-[11px] font-semibold text-[var(--text-muted)]">
                02. Source &amp; Page Anchor
              </p>
              {citationBlock}
              {countySwitcher}
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                {isAbstain ? 'Unindexed query' : activeSpecimen.dateStr}
              </span>
              {copyButton}
            </div>
          </div>

          {/* Column 3: ComputeTape / Verdict Stamp */}
          <div className="flex flex-col justify-between gap-4 p-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-tech text-[11px] font-semibold text-[var(--text-muted)]">
                  03. Arithmetic &amp; Verdict
                </p>
                {verdictStamp}
              </div>

              {isCompute ? (
                <PayslipTape
                  grossSalaryKes={grossSalaryKes}
                  onGrossSalaryChange={onGrossSalaryChange}
                  compact
                />
              ) : activeSpecimen.tapeLines && !isLookup ? (
                <pre className="font-mono-tech overflow-x-auto border border-[var(--border-main)] bg-[var(--bg-canvas)] p-3 text-[11px] leading-relaxed text-[var(--text-primary)]">
                  {activeSpecimen.tapeLines.join('\n')}
                </pre>
              ) : (
                <div className="border border-[var(--border-main)] bg-[var(--bg-canvas)] p-3.5 font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeSpecimen.verdictSummary}
                </div>
              )}
            </div>
            {isCompute || !activeSpecimen.tapeLines || isLookup ? null : (
              <p className="font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                {activeSpecimen.verdictSummary}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Take A / Take C — Tactile Forensic Proof Card
  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="paper-lamp-surface overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-surface)]"
    >
      <div className="paper-lamp-overlay" aria-hidden="true" />

      {!hideModeTabs && (
        <div className="border-b border-[var(--border-main)] px-4 py-3 sm:px-5">
          <div className="mb-2 flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-primary)]">
              {LANDING_COPY.sandboxLabel}
            </span>
            <span>{activeSpecimen.docCode}</span>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Evidence modes">
            {SPECIMEN_RECEIPTS.map((item) => {
              const active = item.id === activeSpecimen.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectSpecimen(item.id)}
                  className={`min-h-[44px] cursor-pointer whitespace-nowrap border px-3 py-1.5 font-mono-tech text-xs transition-colors ${
                    active
                      ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-main)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
                  }`}
                >
                  {item.mode}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div key={`${activeSpecimen.id}-${animKey}`} className="receipt-enter space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-0.5">
            <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {activeSpecimen.speakerMeta}
            </p>
            {isCheck && activeSpecimen.correctionSpan && (
              <p className="font-mono-tech text-[11px] text-[var(--verdict-contradicted)]">
                Corrected figure: {activeSpecimen.correctionSpan}
              </p>
            )}
          </div>
          {verdictStamp}
        </div>

        <p className="font-display text-xl font-semibold leading-snug text-[var(--text-primary)] sm:text-[22px]">
          {renderClaimText()}
        </p>

        {isCompute && (
          <PayslipTape
            grossSalaryKes={grossSalaryKes}
            onGrossSalaryChange={onGrossSalaryChange}
          />
        )}

        {countySwitcher}

        {isCheck && activeSpecimen.tapeLines && (
          <pre className="font-mono-tech overflow-x-auto border border-[var(--border-main)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--text-primary)]">
            {activeSpecimen.tapeLines.join('\n')}
          </pre>
        )}

        {citationBlock}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
          <p className="max-w-[42ch] font-body text-sm leading-relaxed text-[var(--text-secondary)]">
            {activeSpecimen.verdictSummary}
          </p>
          {copyButton}
        </div>
      </div>
    </div>
  );
};
