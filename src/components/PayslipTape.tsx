import React from 'react';
import { PAYSLIP_RATES } from '../data/landingFixtures';
import { computePayslip, formatKes } from '../utils/civicMath';
import { ChevronDownIcon } from './Icons';

interface PayslipTapeProps {
  grossSalaryKes: number;
  onGrossSalaryChange: (value: number) => void;
  compact?: boolean;
}

export const PayslipTape: React.FC<PayslipTapeProps> = ({
  grossSalaryKes,
  onGrossSalaryChange,
  compact = false,
}) => {
  const calc = computePayslip(grossSalaryKes);

  const handleNumberInput = (raw: string) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    if (!cleaned) {
      onGrossSalaryChange(PAYSLIP_RATES.minGrossKes);
      return;
    }
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) {
      onGrossSalaryChange(
        Math.max(0, Math.min(2000000, parsed)),
      );
    }
  };

  const sliderVal = Math.max(
    PAYSLIP_RATES.minGrossKes,
    Math.min(PAYSLIP_RATES.maxGrossKes, grossSalaryKes),
  );

  return (
    <div className="space-y-3 border border-[var(--border-main)] bg-[var(--bg-canvas)] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <label
            htmlFor={compact ? 'gross-salary-compact' : 'gross-salary-input'}
            className="font-mono-tech block text-[11px] font-semibold text-[var(--text-primary)]"
          >
            Monthly Gross Salary (KES)
          </label>
          <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            {PAYSLIP_RATES.effectiveLabel}
          </p>
        </div>

        <div className="flex items-center border border-[var(--border-strong)] bg-[var(--bg-surface)]">
          <span className="font-mono-tech px-2.5 text-xs text-[var(--text-muted)]">KES</span>
          <input
            id={compact ? 'gross-salary-compact' : 'gross-salary-input'}
            type="text"
            inputMode="numeric"
            value={String(Math.round(grossSalaryKes))}
            onChange={(e) => handleNumberInput(e.target.value)}
            aria-label="Monthly gross salary in Kenyan shillings"
            className="font-mono-tech min-h-[44px] w-28 bg-transparent pr-2.5 text-right text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <input
          type="range"
          min={PAYSLIP_RATES.minGrossKes}
          max={PAYSLIP_RATES.maxGrossKes}
          step={PAYSLIP_RATES.stepKes}
          value={sliderVal}
          onChange={(e) => onGrossSalaryChange(Number(e.target.value))}
          aria-label="Adjust monthly gross salary slider"
          className="civic-slider w-full"
        />
        <div className="font-mono-tech flex justify-between text-[11px] text-[var(--text-muted)]">
          <span>25,000</span>
          <span>85,000</span>
          <span>250,000</span>
          <span>500,000</span>
        </div>
      </div>

      <div className="border-t border-[var(--border-main)] pt-2.5 font-mono-tech text-xs">
        <div className="space-y-1.5">
          <TapeRow label="Gross Pay" value={`KES ${formatKes(calc.grossKes)}`} strong />
          <TapeRow
            label={`NSSF Yr 4 (I: ${formatKes(calc.nssfTier1Kes, false)} + II: ${formatKes(calc.nssfTier2Kes, false)})`}
            value={`-${formatKes(calc.nssfTotalKes)}`}
            muted
          />
          <TapeRow label="SHA Health Fund (2.75%)" value={`-${formatKes(calc.shaKes)}`} muted />
          <TapeRow label="Housing Levy (1.50%)" value={`-${formatKes(calc.housingLevyKes)}`} muted />
          <div className="border-t border-dashed border-[var(--border-main)] pt-1.5">
            <TapeRow label="Taxable Pay (after statutory deductions)" value={`KES ${formatKes(calc.taxablePayKes)}`} />
          </div>
          <TapeRow
            label="PAYE (less KES 2,400 relief)"
            value={`-${formatKes(calc.payeNetKes)}`}
            muted
          />
          <div className="mt-2 border-t-2 border-[var(--border-strong)] pt-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono-tech text-xs font-semibold text-[var(--verdict-recordonly)]">
                Estimated Net Pay
              </span>
              <span className="font-mono-tech text-base font-semibold text-[var(--text-primary)]">
                KES {formatKes(calc.netPayKes)}
              </span>
            </div>
            <p className="mt-1 font-mono-tech text-[11px] text-[var(--text-muted)]">
              Total deductions: KES {formatKes(calc.totalDeductionsKes)} ({calc.effectiveDeductionPct.toFixed(1)}% of gross)
            </p>
          </div>
        </div>
      </div>

      <details className="border-t border-[var(--border-subtle)] pt-2">
        <summary className="civic-summary flex min-h-[44px] cursor-pointer items-center justify-between gap-2 font-mono-tech text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          <span>Inspect progressive PAYE bands used</span>
          <ChevronDownIcon className="h-3.5 w-3.5 shrink-0" />
        </summary>
        <div className="space-y-1 pb-1 font-mono-tech text-[11px] text-[var(--text-secondary)]">
          {calc.bandBreakdown.map((band) => (
            <div key={band.label} className="flex justify-between gap-2">
              <span className="truncate">
                {band.label} ({(band.rate * 100).toFixed(band.rate === 0.325 ? 1 : 0)}%)
              </span>
              <span className="shrink-0 text-[var(--text-primary)]">
                KES {formatKes(band.taxKes)}
              </span>
            </div>
          ))}
          <div className="flex justify-between gap-2 border-t border-dashed border-[var(--border-main)] pt-1">
            <span>Personal relief</span>
            <span>-KES {formatKes(calc.personalReliefKes)}</span>
          </div>
        </div>
      </details>
    </div>
  );
};

const TapeRow: React.FC<{
  label: string;
  value: string;
  strong?: boolean;
  muted?: boolean;
}> = ({ label, value, strong = false, muted = false }) => (
  <div className="flex items-baseline justify-between gap-3">
    <span className={`${muted ? 'text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'} ${strong ? 'font-semibold' : ''}`}>
      {label}
    </span>
    <span
      className={`shrink-0 ${strong ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-primary)]'}`}
    >
      {value}
    </span>
  </div>
);
