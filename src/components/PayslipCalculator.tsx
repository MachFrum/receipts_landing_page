import { useMemo } from 'react';
import type { UiCopy } from '../data/i18nCopy';
import {
  PAYSLIP_RATES,
  PAYSLIP_STATUTORY_CITATIONS,
} from '../data/realLandingData';
import { computePayslip, formatKes } from '../utils/civicMath';
import { ChevronDownIcon } from './BroadsideMarks';

interface PayslipCalculatorProps {
  copy: UiCopy;
  grossSalaryKes: number;
  onChangeGrossSalary: (kes: number) => void;
  staticMode: boolean;
}

const PRESETS = [50000, 85000, 150000, 300000] as const;

export function PayslipCalculator({
  copy,
  grossSalaryKes,
  onChangeGrossSalary,
  staticMode,
}: PayslipCalculatorProps) {
  const calc = useMemo(() => computePayslip(grossSalaryKes), [grossSalaryKes]);

  const segments = useMemo(() => {
    const g = Math.max(1, calc.grossKes);
    return [
      { key: 'net', label: copy.payslipLegendNet, value: calc.netPayKes, pct: (calc.netPayKes / g) * 100, color: '#1F6B45' },
      { key: 'paye', label: copy.payslipLegendPaye, value: calc.payeNetKes, pct: (calc.payeNetKes / g) * 100, color: '#8C2D19' },
      { key: 'nssf', label: copy.payslipLegendNssf, value: calc.nssfTotalKes, pct: (calc.nssfTotalKes / g) * 100, color: '#0D5C63' },
      { key: 'sha', label: copy.payslipLegendSha, value: calc.shaKes, pct: (calc.shaKes / g) * 100, color: '#9A6314' },
      { key: 'ahl', label: copy.payslipLegendAhl, value: calc.housingLevyKes, pct: (calc.housingLevyKes / g) * 100, color: '#4D5562' },
    ];
  }, [calc, copy]);

  const takeHomePct = calc.grossKes > 0 ? ((calc.netPayKes / calc.grossKes) * 100).toFixed(1) : '0.0';

  const handleNumberInput = (raw: string) => {
    const numeric = Number(raw.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(numeric)) return;
    const clamped = Math.max(
      PAYSLIP_RATES.minGrossKes,
      Math.min(PAYSLIP_RATES.maxGrossKes, numeric),
    );
    onChangeGrossSalary(clamped);
  };

  return (
    <div id="payslip-tape" className="mt-14 border-t border-[#1E2128] pt-8 sm:mt-16 sm:pt-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Controls */}
        <div className="lg:col-span-5">
          <h3 className="font-display text-[1.45rem] font-semibold leading-[1.15] text-[#0E1013] sm:text-[1.7rem]">
            {copy.payslipTitle}
          </h3>
          <p className="mt-1.5 text-[0.98rem] leading-[1.5] text-[#3E424B]">
            {copy.payslipSubtitle}
          </p>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="gross-salary-input"
                className="font-mono-tech text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#0E1013]"
              >
                {copy.payslipGrossLabel}
              </label>
              <input
                id="gross-salary-input"
                type="number"
                inputMode="numeric"
                min={PAYSLIP_RATES.minGrossKes}
                max={PAYSLIP_RATES.maxGrossKes}
                step={PAYSLIP_RATES.stepKes}
                value={grossSalaryKes}
                onChange={(e) => handleNumberInput(e.target.value)}
                className="font-mono-tech min-h-[44px] w-36 border border-[#1E2128] bg-[#FDFBF7] px-3 text-right text-[14px] font-semibold text-[#0E1013]"
              />
            </div>

            <input
              type="range"
              aria-label={copy.payslipGrossLabel}
              min={PAYSLIP_RATES.minGrossKes}
              max={PAYSLIP_RATES.maxGrossKes}
              step={PAYSLIP_RATES.stepKes}
              value={grossSalaryKes}
              onChange={(e) => onChangeGrossSalary(Number(e.target.value))}
              className="civic-slider mt-1 w-full"
            />

            <div className="font-mono-tech flex justify-between text-[10.5px] text-[#6B707B]">
              <span>KES {formatKes(PAYSLIP_RATES.minGrossKes, false)}</span>
              <span>KES {formatKes(PAYSLIP_RATES.maxGrossKes, false)}</span>
            </div>

            {/* Quick presets */}
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((preset) => {
                const isActive = grossSalaryKes === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onChangeGrossSalary(preset)}
                    className={`font-mono-tech min-h-[44px] shrink-0 cursor-pointer px-3 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#0E1013] text-[#FBF9F5]'
                        : 'border border-[#DDD6C8] bg-[#FDFBF7] text-[#3E424B] hover:border-[#1E2128] hover:text-[#0E1013]'
                    }`}
                  >
                    KES {preset / 1000}k
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Adding-machine odometer readout + proportional horizontal ink bar */}
        <div className="border-t-2 border-b border-[#1E2128] bg-[#FDFBF7] px-4 py-5 sm:px-6 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E7E1D6] pb-4">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#6B707B]">
                {copy.payslipNetPayLabel}
              </p>
              <p
                key={staticMode ? 'static-net' : calc.netPayKes}
                className={`font-mono-tech mt-1 text-[2rem] font-semibold leading-none text-[#1F6B45] sm:text-[2.4rem] ${
                  staticMode ? '' : 'odometer-pop'
                }`}
              >
                KES {formatKes(calc.netPayKes)}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono-tech text-[12px] font-semibold text-[#0E1013]">
                {takeHomePct}% {copy.payslipTakeHomeShare}
              </p>
              <p className="font-mono-tech mt-0.5 text-[11px] text-[#6B707B]">
                {copy.payslipDeductionsLabel}: KES {formatKes(calc.totalDeductionsKes)} (
                {calc.effectiveDeductionPct.toFixed(1)}%)
              </p>
            </div>
          </div>

          {/* Clean proportional horizontal ink bar (NO banknote graphic) */}
          <div className="mt-5">
            <div
              role="img"
              aria-label={`Monthly pay split: ${takeHomePct}% take-home, ${calc.effectiveDeductionPct.toFixed(1)}% statutory deductions`}
              className="flex h-4 w-full overflow-hidden border border-[#1E2128]/20 bg-[#EAE5DB]"
            >
              {segments.map((seg) => (
                <span
                  key={seg.key}
                  style={{
                    width: `${seg.pct}%`,
                    backgroundColor: seg.color,
                  }}
                  className="block h-full transition-[width] duration-150"
                />
              ))}
            </div>

            {/* Inline unboxed legend with exact KES amounts */}
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {segments.map((seg) => (
                <div key={seg.key}>
                  <dt className="font-mono-tech flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.04em] text-[#6B707B]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span>{seg.label}</span>
                  </dt>
                  <dd className="font-mono-tech mt-0.5 text-[12px] font-semibold text-[#0E1013]">
                    {formatKes(seg.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Taxable & personal relief hairline row */}
          <div className="font-mono-tech mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E1D6] pt-3 text-[11px] text-[#3E424B]">
            <span>
              {copy.payslipTaxableLabel}: <strong>KES {formatKes(calc.taxablePayKes)}</strong>
            </span>
            <span>
              {copy.payslipReliefLabel}: <strong>−KES {formatKes(calc.personalReliefKes)}</strong>
            </span>
          </div>

          {/* Native <details>/<summary> statutory rules & PAYE bands (Ctrl+F friendly) */}
          <details className="group mt-3 border-t border-dashed border-[#DDD6C8] pt-2">
            <summary className="civic-summary font-mono-tech flex min-h-[44px] cursor-pointer items-center justify-between gap-2 text-[11.5px] font-semibold text-[#0E1013] hover:text-[#8C2D19]">
              <span>{copy.payslipBreakdownSummary}</span>
              <span className="transition-transform group-open:rotate-180">
                <ChevronDownIcon />
              </span>
            </summary>

            <div className="pb-2 pt-1">
              <p className="font-mono-tech text-[10.5px] text-[#6B707B]">
                {copy.payslipEffectiveLabel}
              </p>

              {/* Progressive PAYE bands table */}
              <div className="mt-3 overflow-x-auto">
                <table className="font-mono-tech w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-[#1E2128] text-left text-[#6B707B]">
                      <th className="py-1.5 pr-3 font-semibold">Band</th>
                      <th className="py-1.5 pr-3 text-right font-semibold">Rate</th>
                      <th className="py-1.5 pr-3 text-right font-semibold">Slice (KES)</th>
                      <th className="py-1.5 text-right font-semibold">Tax (KES)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.bandBreakdown.map((band) => (
                      <tr key={band.label} className="border-b border-[#E7E1D6] text-[#0E1013]">
                        <td className="py-1.5 pr-3">{band.label}</td>
                        <td className="py-1.5 pr-3 text-right">
                          {(band.rate * 100).toFixed(band.rate === 0.325 ? 1 : 0)}%
                        </td>
                        <td className="py-1.5 pr-3 text-right">
                          {formatKes(band.taxableSliceKes)}
                        </td>
                        <td className="py-1.5 text-right">{formatKes(band.taxKes)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Honest statutory Act & Section citations (no invented #page=N) */}
              <ul className="mt-4 space-y-2 border-t border-[#E7E1D6] pt-3">
                {PAYSLIP_STATUTORY_CITATIONS.map((cite) => (
                  <li key={cite.id} className="text-[0.87rem] leading-[1.45]">
                    <span className="font-mono-tech text-[11px] font-semibold text-[#0E1013]">
                      {cite.label}
                    </span>{' '}
                    <span className="text-[#3E424B]">— {cite.rule}.</span>{' '}
                    <span className="font-mono-tech text-[10.5px] text-[#6B707B]">
                      {cite.statute}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
