import { type CSSProperties, useMemo } from 'react';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { UiCopy } from '../data/i18nCopy';
import {
  PAYSLIP_RATES,
  PAYSLIP_STATUTORY_CITATIONS,
} from '../data/realLandingData';
import { computePayslip, formatKes } from '../utils/civicMath';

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
  const sliderPct =
    ((grossSalaryKes - PAYSLIP_RATES.minGrossKes) /
      (PAYSLIP_RATES.maxGrossKes - PAYSLIP_RATES.minGrossKes)) *
    100;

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
    <section
      id="payslip-tape"
      aria-labelledby="payslip-heading"
      className="surface-architectural-light relative w-full py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left 5 cols — Sculpted custom slider + clean numeric input + layoutId presets */}
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-[11px] font-medium tracking-[0.06em] text-[#8C2D19]">
              04 · {copy.payslipEffectiveLabel}
            </p>
            <h2
              id="payslip-heading"
              className="font-display mt-2.5 text-[2.1rem] leading-[1.06] font-bold tracking-[-0.025em] text-[#0E1013] sm:text-[2.95rem]"
            >
              {copy.payslipTitle}
            </h2>
            <p className="mt-3 text-[1.04rem] leading-[1.58] text-[#3E424B]">
              {copy.payslipSubtitle}
            </p>

            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor="gross-salary-input"
                  className="font-mono-tech text-[11.5px] font-semibold text-[#0E1013]"
                >
                  {copy.payslipGrossLabel}
                </label>
                <div className="flex min-h-[46px] items-center rounded-full border border-[#1E2128]/18 bg-white px-4 shadow-xs focus-within:border-[#0E1013]">
                  <span className="font-mono-tech mr-1.5 text-[11px] text-[#6B707B]">
                    KES
                  </span>
                  <input
                    id="gross-salary-input"
                    type="number"
                    inputMode="numeric"
                    min={PAYSLIP_RATES.minGrossKes}
                    max={PAYSLIP_RATES.maxGrossKes}
                    step={PAYSLIP_RATES.stepKes}
                    value={grossSalaryKes}
                    onChange={(e) => handleNumberInput(e.target.value)}
                    className="civic-number-input font-mono-tech w-24 bg-transparent text-right text-[15px] font-semibold text-[#0E1013] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-3">
                <input
                  type="range"
                  aria-label={copy.payslipGrossLabel}
                  min={PAYSLIP_RATES.minGrossKes}
                  max={PAYSLIP_RATES.maxGrossKes}
                  step={PAYSLIP_RATES.stepKes}
                  value={grossSalaryKes}
                  onChange={(e) => onChangeGrossSalary(Number(e.target.value))}
                  style={{ '--slider-pct': `${sliderPct}%` } as CSSProperties}
                  className="civic-slider-v2"
                />
                <div className="font-mono-tech flex justify-between text-[10.5px] text-[#6B707B]">
                  <span>KES {formatKes(PAYSLIP_RATES.minGrossKes, false)}</span>
                  <span>KES {formatKes(PAYSLIP_RATES.maxGrossKes, false)}</span>
                </div>
              </div>

              {/* Elevated quick preset pills with layoutId active indicator */}
              <div className="mt-5 flex flex-wrap gap-2">
                {PRESETS.map((preset) => {
                  const isActive = grossSalaryKes === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onChangeGrossSalary(preset)}
                      className={`font-mono-tech relative min-h-[44px] shrink-0 cursor-pointer rounded-full px-4 text-[12px] font-semibold whitespace-nowrap transition-colors ${
                        isActive
                          ? 'text-[#FBF9F5]'
                          : 'border border-[#1E2128]/14 bg-white text-[#3E424B] hover:border-[#0E1013]/40 hover:text-[#0E1013]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeSalaryPreset"
                          transition={
                            staticMode
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 360, damping: 28 }
                          }
                          className="absolute inset-0 rounded-full bg-[#0E1013]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">KES {preset / 1000}k</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 7 cols — Elevated Payslip Ledger Plate */}
          <div className="archival-plate rounded-[6px] p-5 sm:p-8 lg:col-span-7">
            {/* Monumental rolling tabular take-home + CLEANLY LEFT-ALIGNED % of gross row */}
            <div className="border-b border-[#E7E1D6] pb-6 text-left">
              <p className="font-mono-tech text-[11px] font-medium text-[#6B707B]">
                {copy.payslipNetPayLabel}
              </p>
              <motion.p
                key={staticMode ? 'static-net' : calc.netPayKes}
                initial={staticMode ? { opacity: 1, y: 0 } : { opacity: 0.6, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  staticMode
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 380, damping: 26 }
                }
                className="font-mono-tech mt-2 text-[clamp(2.25rem,4.8vw,3.95rem)] leading-none font-bold tracking-[-0.03em] text-[#1F6B45]"
              >
                KES {formatKes(calc.netPayKes)}
              </motion.p>
              <div className="font-mono-tech mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#3E424B]">
                <span className="font-semibold text-[#0E1013]">
                  {takeHomePct}% {copy.payslipTakeHomeShare}
                </span>
                <span aria-hidden="true" className="text-[#DDD6C8]">
                  ·
                </span>
                <span>
                  {copy.payslipDeductionsLabel}: KES {formatKes(calc.totalDeductionsKes)} (
                  {calc.effectiveDeductionPct.toFixed(1)}%)
                </span>
              </div>
            </div>

            {/* Thick animated proportional horizontal ink bar */}
            <div className="mt-6">
              <div
                role="img"
                aria-label={`Monthly pay split: ${takeHomePct}% take-home, ${calc.effectiveDeductionPct.toFixed(1)}% statutory deductions`}
                className="flex h-5 w-full overflow-hidden rounded-full bg-[#ECE6DA]"
              >
                {segments.map((seg) => (
                  <motion.span
                    key={seg.key}
                    animate={{ width: `${seg.pct}%` }}
                    transition={
                      staticMode
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 260, damping: 30 }
                    }
                    style={{ backgroundColor: seg.color }}
                    className="block h-full"
                  />
                ))}
              </div>

              {/* Clean breakdown tiles */}
              <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {segments.map((seg) => (
                  <div
                    key={seg.key}
                    className="rounded-[4px] border border-[#E7E1D6] bg-[#FBF9F5] p-3"
                  >
                    <dt className="font-mono-tech flex items-center gap-1.5 text-[10.5px] text-[#6B707B]">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span>{seg.label}</span>
                    </dt>
                    <dd className="font-mono-tech mt-1 text-[12.5px] font-semibold text-[#0E1013]">
                      {formatKes(seg.value)}
                    </dd>
                    <dd className="font-mono-tech mt-0.5 text-[10px] text-[#6B707B]">
                      {seg.pct.toFixed(1)}%
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Taxable & personal relief hairline row */}
            <div className="font-mono-tech mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E1D6] pt-4 text-[11.5px] text-[#3E424B]">
              <span>
                {copy.payslipTaxableLabel}:{' '}
                <strong className="text-[#0E1013]">KES {formatKes(calc.taxablePayKes)}</strong>
              </span>
              <span>
                {copy.payslipReliefLabel}:{' '}
                <strong className="text-[#0E1013]">−KES {formatKes(calc.personalReliefKes)}</strong>
              </span>
            </div>

            {/* Native <details>/<summary> statutory breakdown (Ctrl+F friendly) */}
            <details className="group mt-3 border-t border-dashed border-[#DDD6C8] pt-2">
              <summary className="civic-summary font-mono-tech flex min-h-[44px] cursor-pointer items-center justify-between gap-2 text-[11.5px] font-semibold text-[#0E1013] hover:text-[#8C2D19]">
                <span>{copy.payslipBreakdownSummary}</span>
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </summary>

              <div className="pt-2 pb-2">
                <div className="overflow-x-auto">
                  <table className="font-mono-tech w-full border-collapse text-[11.5px]">
                    <thead>
                      <tr className="border-b border-[#1E2128] text-left text-[#6B707B]">
                        <th className="py-2 pr-3 font-semibold">Band</th>
                        <th className="py-2 pr-3 text-right font-semibold">Rate</th>
                        <th className="py-2 pr-3 text-right font-semibold">Slice (KES)</th>
                        <th className="py-2 text-right font-semibold">Tax (KES)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {calc.bandBreakdown.map((band) => (
                        <tr key={band.label} className="border-b border-[#E7E1D6] text-[#0E1013]">
                          <td className="py-2 pr-3">{band.label}</td>
                          <td className="py-2 pr-3 text-right">
                            {(band.rate * 100).toFixed(band.rate === 0.325 ? 1 : 0)}%
                          </td>
                          <td className="py-2 pr-3 text-right">
                            {formatKes(band.taxableSliceKes)}
                          </td>
                          <td className="py-2 text-right">{formatKes(band.taxKes)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="mt-4 space-y-2 border-t border-[#E7E1D6] pt-3">
                  {PAYSLIP_STATUTORY_CITATIONS.map((cite) => (
                    <li key={cite.id} className="text-[0.9rem] leading-[1.48]">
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
    </section>
  );
}
