import { type CSSProperties, useMemo, useState } from 'react';
import { m } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { ChevronDown } from 'lucide-react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import {
  KPLC_FUEL_CHARGE,
  PAYSLIP_RATES,
  PAYSLIP_STATUTORY_CITATIONS,
} from '../data/realLandingData';
import { computeKplcFuelCharge, computePayslip, formatKes } from '../utils/civicMath';

interface PayslipCalculatorProps {
  copy: UiCopy;
  lang: UiLang;
  activeTab: 'payslip' | 'kplc';
  onChangeTab: (tab: 'payslip' | 'kplc') => void;
  grossSalaryKes: number;
  onChangeGrossSalary: (kes: number) => void;
  kplcKwh: number;
  onChangeKplcKwh: (kwh: number) => void;
  isLite: boolean;
}

const PAYSLIP_PRESETS = [28000, 55000, 120000] as const;
const KPLC_TIERS = [25, 50, 100, 250] as const;

export function PayslipCalculator({
  copy,
  lang,
  activeTab,
  onChangeTab,
  grossSalaryKes,
  onChangeGrossSalary,
  kplcKwh,
  onChangeKplcKwh,
  isLite,
}: PayslipCalculatorProps) {
  const [dragging, setDragging] = useState(false);

  const calc = useMemo(() => computePayslip(grossSalaryKes), [grossSalaryKes]);
  const fuelChargeKes = useMemo(() => computeKplcFuelCharge(kplcKwh), [kplcKwh]);
  const takeHomePct =
    calc.grossKes > 0 ? ((calc.netPayKes / calc.grossKes) * 100).toFixed(1) : '0.0';

  const payslipPct =
    ((grossSalaryKes - PAYSLIP_RATES.minGrossKes) /
      (PAYSLIP_RATES.maxGrossKes - PAYSLIP_RATES.minGrossKes)) *
    100;
  const kplcPct =
    ((kplcKwh - KPLC_FUEL_CHARGE.minKwh) /
      (KPLC_FUEL_CHARGE.maxKwh - KPLC_FUEL_CHARGE.minKwh)) *
    100;

  const handleGrossInput = (raw: string) => {
    const num = Number(raw.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(
      PAYSLIP_RATES.minGrossKes,
      Math.min(PAYSLIP_RATES.maxGrossKes, num),
    );
    onChangeGrossSalary(clamped);
  };

  const handleKwhInput = (raw: string) => {
    const num = Number(raw.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(
      KPLC_FUEL_CHARGE.minKwh,
      Math.min(KPLC_FUEL_CHARGE.maxKwh, num),
    );
    onChangeKplcKwh(clamped);
  };

  const rows = [
    {
      label: lang === 'sw' ? 'Mshahara wa mkononi' : 'Take-home pay',
      value: calc.netPayKes,
      color: 'var(--verdict-supported-ink)',
    },
    {
      label: lang === 'sw' ? 'PAYE (halisi)' : 'PAYE (net)',
      value: calc.payeNetKes,
      color: 'var(--verdict-contradicted-ink)',
    },
    {
      label: lang === 'sw' ? 'NSSF (Ngazi I + II)' : 'NSSF (Tier I + II)',
      value: calc.nssfTotalKes,
      color: 'var(--accent-verdigris)',
    },
    {
      label: 'SHA (2.75%)',
      value: calc.shaKes,
      color: 'var(--verdict-context-ink)',
    },
    {
      label: lang === 'sw' ? 'Ushuru wa Nyumba (1.5%)' : 'Housing Levy (1.5%)',
      value: calc.housingLevyKes,
      color: 'var(--verdict-silent-ink)',
    },
  ];

  const renderNumber = (val: number, decimals = 2) => {
    if (isLite || dragging) {
      return val.toLocaleString('en-KE', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    }
    return (
      <NumberFlow
        value={val}
        format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }}
        transformTiming={{ duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
    );
  };

  return (
    <section
      id="statutory-math"
      aria-labelledby="money-heading"
      className="w-full scroll-mt-[72px] bg-[var(--bg-rag-paper)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--verdict-contradicted-ink)]">
              {copy.moneyEyebrow}
            </p>
            <h2
              id="money-heading"
              className="font-display mt-2 text-[2rem] leading-[1.08] font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[2.55rem]"
            >
              {copy.moneyHeading}
            </h2>
            <p className="mt-2.5 text-[1.02rem] leading-[1.55] text-[var(--ink-secondary)]">
              {copy.moneySubhead}
            </p>
          </div>

          {/* 2 Standalone Rounded Pill Tabs */}
          <div
            role="tablist"
            aria-label="Everyday Kenyan money calculators"
            className="flex flex-wrap items-center gap-2 lg:self-end"
          >
            {(['payslip', 'kplc'] as const).map((tabId) => {
              const isSelected = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onChangeTab(tabId)}
                  className={`font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 text-[12px] whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200 ${
                    isSelected
                      ? 'folio-tab-active font-semibold'
                      : 'folio-tab-inactive font-medium'
                  }`}
                >
                  <span>{tabId === 'payslip' ? copy.moneyTabPayslip : copy.moneyTabKplc}</span>
                  <span
                    className={`text-[10.5px] tabular-nums ${
                      isSelected ? 'text-[var(--verdict-contradicted-ink)]' : 'text-[#6B5A45] dark:text-[#B4A994]'
                    }`}
                  >
                    {tabId === 'payslip'
                      ? `KES ${Math.round(calc.netPayKes / 1000)}k`
                      : `KES ${fuelChargeKes.toFixed(0)}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Calculator Panel */}
        <m.div
          key={activeTab}
          initial={isLite ? false : { opacity: 0.9, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: isLite ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="paper-sheet mt-8 rounded-3xl border-[#4A3823] dark:border-[#C4AA7A]/45 p-5 sm:p-8"
        >
          {activeTab === 'payslip' ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left 5 cols: Tactile slider + numeric input + presets */}
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label
                    htmlFor="gross-salary-input"
                    className="font-mono-tech text-[11.5px] font-semibold text-[var(--ink-primary)]"
                  >
                    {copy.payslipGrossLabel}
                  </label>
                  <div className="flex min-h-[44px] items-center rounded-full border border-[#C8B38C] dark:border-[#C4AA7A]/35 bg-[var(--bg-chamber)] px-4 transition-colors focus-within:border-[#8C2D19]">
                    <span className="font-mono-tech mr-1.5 text-[11px] text-[var(--ink-muted)]">KES</span>
                    <input
                      id="gross-salary-input"
                      type="number"
                      inputMode="numeric"
                      min={PAYSLIP_RATES.minGrossKes}
                      max={PAYSLIP_RATES.maxGrossKes}
                      step={PAYSLIP_RATES.stepKes}
                      value={grossSalaryKes}
                      onChange={(e) => handleGrossInput(e.target.value)}
                      className="civic-number-input font-mono-tech w-24 bg-transparent text-right text-[15px] font-semibold text-[var(--ink-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  aria-label={copy.payslipGrossLabel}
                  min={PAYSLIP_RATES.minGrossKes}
                  max={PAYSLIP_RATES.maxGrossKes}
                  step={PAYSLIP_RATES.stepKes}
                  value={grossSalaryKes}
                  onPointerDown={() => setDragging(true)}
                  onPointerUp={() => setDragging(false)}
                  onPointerCancel={() => setDragging(false)}
                  onChange={(e) => onChangeGrossSalary(Number(e.target.value))}
                  style={{ '--slider-pct': `${payslipPct}%` } as CSSProperties}
                  className="ledger-slider mt-3"
                />
                <div className="font-mono-tech flex justify-between text-[10.5px] text-[var(--ink-muted)]">
                  <span>KES {formatKes(PAYSLIP_RATES.minGrossKes, false)}</span>
                  <span>KES {formatKes(PAYSLIP_RATES.maxGrossKes, false)}</span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {PAYSLIP_PRESETS.map((preset) => {
                    const active = grossSalaryKes === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeGrossSalary(preset)}
                        className={`font-mono-tech min-h-[44px] cursor-pointer rounded-full px-4 text-[12px] whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200 ${
                          active
                            ? 'folio-tab-active font-semibold'
                            : 'folio-tab-inactive font-semibold'
                        }`}
                      >
                        KES {preset / 1000}k
                      </button>
                    );
                  })}
                </div>
                <p className="font-mono-tech mt-4 text-[10.5px] leading-[1.45] text-[var(--ink-muted)]">
                  {PAYSLIP_RATES.effectiveLabel}
                </p>
              </div>

              {/* Right 7 cols: Ledger readout + mobile stacked 2-col rows */}
              <div className="lg:col-span-7">
                <div className="border-b border-[var(--border-hairline)] pb-4">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    {copy.payslipNetPayLabel}
                  </p>
                  <p className="font-mono-tech mt-1 text-[clamp(2.1rem,4.4vw,3.3rem)] leading-none font-bold text-[var(--verdict-supported-ink)]">
                    KES {renderNumber(calc.netPayKes, 2)}
                  </p>
                  <p className="font-mono-tech mt-2 text-[12px] text-[var(--ink-secondary)]">
                    <strong className="text-[var(--ink-primary)]">
                      {takeHomePct}% {copy.payslipTakeHomeShare}
                    </strong>{' '}
                    · {copy.payslipDeductionsLabel}: KES {formatKes(calc.totalDeductionsKes)} (
                    {calc.effectiveDeductionPct.toFixed(1)}%)
                  </p>
                </div>

                {/* Proportional horizontal ink bar (0ms instant drag bypass) */}
                <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full border border-[#0E1013]/20 dark:border-[#F4F0E8]/20 bg-[var(--bg-vellum)]">
                  {rows.map((r) => (
                    <span
                      key={r.label}
                      style={{
                        width: `${(r.value / Math.max(1, calc.grossKes)) * 100}%`,
                        backgroundColor: r.color,
                      }}
                      className={`block h-full ${dragging || isLite ? 'ink-bar-instant' : 'ink-bar-smooth'}`}
                    />
                  ))}
                </div>

                {/* Stacked 2-column ledger rows (with % of gross share) */}
                <dl className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)] font-mono-tech text-[12.5px]">
                  {rows.map((r) => {
                    const share = calc.grossKes > 0 ? (r.value / calc.grossKes) * 100 : 0;
                    return (
                      <div
                        key={r.label}
                        className="grid grid-cols-[1fr_auto] items-center gap-3 py-2.5"
                      >
                        <dt className="flex items-center gap-2 text-[var(--ink-secondary)]">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: r.color }}
                          />
                          <span>{r.label}</span>
                          <span className="text-[10.5px] text-[var(--ink-muted)]">
                            ({share.toFixed(1)}%)
                          </span>
                        </dt>
                        <dd className="font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                          KES {renderNumber(r.value, 2)}
                        </dd>
                      </div>
                    );
                  })}
                </dl>

                <div className="font-mono-tech mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                  <span>
                    {copy.payslipTaxableLabel}: KES {formatKes(calc.taxablePayKes)}
                  </span>
                  <span>
                    {copy.payslipReliefLabel}: −KES {formatKes(calc.personalReliefKes)}
                  </span>
                </div>

                <details className="faq-accordion mt-3 border-t border-dashed border-[var(--border-hairline)] pt-2">
                  <summary className="civic-summary font-mono-tech flex min-h-[44px] cursor-pointer items-center justify-between text-[11.5px] font-semibold text-[var(--ink-primary)] hover:text-[var(--verdict-contradicted-ink)]">
                    <span>{copy.payslipRulesSummary}</span>
                    <ChevronDown className="faq-plus h-4 w-4" />
                  </summary>
                  <div className="pt-2 pb-1">
                    <div className="divide-y divide-[var(--border-hairline)] font-mono-tech text-[11.5px]">
                      {calc.bandBreakdown.map((band) => (
                        <div
                          key={band.label}
                          className="grid grid-cols-[1fr_auto] gap-3 py-2 text-[var(--ink-secondary)]"
                        >
                          <span>
                            {band.label} ({(band.rate * 100).toFixed(band.rate === 0.325 ? 1 : 0)}%)
                          </span>
                          <span className="font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                            KES {formatKes(band.taxKes)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <ul className="mt-3 space-y-1.5 border-t border-[var(--border-hairline)] pt-3 text-[0.9rem] text-[var(--ink-secondary)]">
                      {PAYSLIP_STATUTORY_CITATIONS.map((c) => (
                        <li key={c.id}>
                          <strong className="font-mono-tech text-[11px] text-[var(--ink-primary)]">
                            {c.label}:
                          </strong>{' '}
                          {c.statute}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              </div>
            </div>
          ) : (
            /* Tab 2: kWh-driven KPLC Fuel Cost Charge (zero invented base tariffs) */
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label
                    htmlFor="kplc-kwh-input"
                    className="font-mono-tech text-[11.5px] font-semibold text-[var(--ink-primary)]"
                  >
                    {copy.kplcUnitsLabel}
                  </label>
                  <div className="flex min-h-[44px] items-center rounded-full border border-[#C8B38C] dark:border-[#C4AA7A]/35 bg-[var(--bg-chamber)] px-4 transition-colors focus-within:border-[#8C2D19]">
                    <input
                      id="kplc-kwh-input"
                      type="number"
                      inputMode="numeric"
                      min={KPLC_FUEL_CHARGE.minKwh}
                      max={KPLC_FUEL_CHARGE.maxKwh}
                      step={KPLC_FUEL_CHARGE.stepKwh}
                      value={kplcKwh}
                      onChange={(e) => handleKwhInput(e.target.value)}
                      className="civic-number-input font-mono-tech w-20 bg-transparent text-right text-[15px] font-semibold text-[var(--ink-primary)] focus:outline-none"
                    />
                    <span className="font-mono-tech ml-1.5 text-[11px] text-[var(--ink-muted)]">kWh</span>
                  </div>
                </div>

                <input
                  type="range"
                  aria-label={copy.kplcUnitsLabel}
                  min={KPLC_FUEL_CHARGE.minKwh}
                  max={KPLC_FUEL_CHARGE.maxKwh}
                  step={KPLC_FUEL_CHARGE.stepKwh}
                  value={kplcKwh}
                  onPointerDown={() => setDragging(true)}
                  onPointerUp={() => setDragging(false)}
                  onPointerCancel={() => setDragging(false)}
                  onChange={(e) => onChangeKplcKwh(Number(e.target.value))}
                  style={{ '--slider-pct': `${kplcPct}%` } as CSSProperties}
                  className="ledger-slider mt-3"
                />
                <div className="font-mono-tech flex justify-between text-[10.5px] text-[var(--ink-muted)]">
                  <span>{KPLC_FUEL_CHARGE.minKwh} kWh</span>
                  <span>{KPLC_FUEL_CHARGE.maxKwh} kWh</span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {KPLC_FUEL_CHARGE.presets.map((preset) => {
                    const active = kplcKwh === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeKplcKwh(preset)}
                        className={`font-mono-tech min-h-[44px] cursor-pointer rounded-full px-4 text-[12px] whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200 ${
                          active
                            ? 'folio-tab-active font-semibold'
                            : 'folio-tab-inactive font-semibold'
                        }`}
                      >
                        {preset} kWh
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="border-b border-[var(--border-hairline)] pb-4">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    {copy.kplcChargeLabel}
                  </p>
                  <p className="font-mono-tech mt-1 text-[clamp(2.1rem,4.4vw,3.3rem)] leading-none font-bold text-[var(--verdict-contradicted-ink)]">
                    KES {renderNumber(fuelChargeKes, 2)}
                  </p>
                  <p className="font-mono-tech mt-2 text-[12px] text-[var(--ink-secondary)]">
                    {copy.kplcPerUnitNote}
                  </p>
                </div>

                {/* Proportional meter relative to 250 kWh household benchmark */}
                <div className="mt-4">
                  <div className="h-3.5 w-full overflow-hidden rounded-full border border-[#0E1013]/20 dark:border-[#F4F0E8]/20 bg-[var(--bg-vellum)]">
                    <span
                      className={`block h-full rounded-full bg-[#8C2D19] ${
                        dragging || isLite ? 'ink-bar-instant' : 'ink-bar-smooth'
                      }`}
                      style={{ width: `${Math.min(100, (kplcKwh / 250) * 100)}%` }}
                    />
                  </div>
                  <div className="font-mono-tech mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
                    <span>0 kWh</span>
                    <span>100 kWh</span>
                    <span>250 kWh+</span>
                  </div>
                </div>

                <dl className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)] font-mono-tech text-[12.5px]">
                  {KPLC_TIERS.map((kwh) => {
                    const matched = kplcKwh === kwh;
                    return (
                      <div
                        key={kwh}
                        className={`grid grid-cols-[1fr_auto] items-center gap-3 px-3 py-2.5 ${
                          matched ? 'rounded-xl bg-[var(--verdict-contradicted-bg)]' : ''
                        }`}
                      >
                        <dt className={matched ? 'font-semibold text-[var(--verdict-contradicted-ink)]' : 'text-[var(--ink-secondary)]'}>
                          {kwh} kWh {lang === 'sw' ? 'tozo ya mafuta' : 'pass-through'}
                        </dt>
                        <dd className="font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                          KES {formatKes(computeKplcFuelCharge(kwh), true)}
                        </dd>
                      </div>
                    );
                  })}
                </dl>

                <p className="font-mono-tech mt-3 text-[11px] leading-[1.5] text-[var(--ink-muted)]">
                  {lang === 'sw' ? 'Chanzo' : 'Source'}: {KPLC_FUEL_CHARGE.citation}
                </p>
                <p className="mt-2 text-[0.92rem] leading-[1.5] text-[var(--ink-secondary)]">
                  {copy.kplcBaseTariffNote}
                </p>
              </div>
            </div>
          )}
        </m.div>
      </div>
    </section>
  );
}
