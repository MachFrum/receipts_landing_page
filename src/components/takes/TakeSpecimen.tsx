import React, { Suspense, lazy, useState } from 'react';
import {
  LANDING_COPY,
  STARTER_CLAIMS,
} from '../../data/landingFixtures';
import { AskBar } from '../AskBar';
import { ForensicDesk } from '../ForensicDesk';
import { HowItWorksLedger } from '../HowItWorksLedger';
import { CubeIcon, WaxSealMark } from '../Icons';
import { PayslipTape } from '../PayslipTape';
import type { TakeViewProps } from './TakeBroadside';

// Dynamic lazy import guarantees 0 B of Three.js on initial paint.
const LazyEvidenceStack3D = lazy(() => import('../EvidenceStack3D'));

export const TakeSpecimen: React.FC<TakeViewProps> = ({
  claimText,
  onClaimTextChange,
  onSubmitClaim,
  onSelectStarter,
  activeSpecimen,
  submittedCustomClaim,
  animKey,
  selectedCounty,
  onSelectCounty,
  grossSalaryKes,
  onGrossSalaryChange,
  onSelectSpecimen,
  checksRemaining,
  onResetChecks,
  saveDataActive,
}) => {
  const [show3D, setShow3D] = useState(false);

  const canLaunch3D = !saveDataActive;

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="masthead-double-rule px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <WaxSealMark className="h-7 w-7 shrink-0" />
            <span className="font-display truncate text-lg font-bold tracking-tight text-[var(--text-primary)]">
              Kenya Receipts
            </span>
          </div>
          <span className="font-mono-tech shrink-0 whitespace-nowrap text-[11px] text-[var(--text-secondary)]">
            <span className="sm:hidden">UI Sandbox</span>
            <span className="hidden sm:inline">{LANDING_COPY.sandboxLabel}</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pb-6 pt-7 sm:px-6 sm:pt-10">
        {/* Compact proof-first header + inline Ask bar */}
        <section className="grid items-end gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-6">
            <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {LANDING_COPY.deskKicker}
            </p>
            <h1 className="hero-headline-docket font-display font-bold text-[var(--text-primary)]">
              {LANDING_COPY.headline}
            </h1>
            <p className="max-w-[52ch] font-body text-[17px] leading-relaxed text-[var(--text-secondary)]">
              {LANDING_COPY.subLine}
            </p>
          </div>
          <div className="lg:col-span-6">
            <AskBar
              value={claimText}
              onChange={onClaimTextChange}
              onSubmit={onSubmitClaim}
              checksRemaining={checksRemaining}
              onResetChecks={onResetChecks}
              compact
            />
          </div>
        </section>

        {/* Opt-in 3D Evidence Layers control strip */}
        <section className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-main)] py-2.5">
          <div className="flex flex-wrap gap-1.5">
            {STARTER_CLAIMS.map((sample) => {
              const active = activeSpecimen.id === sample.specimenId;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectStarter(sample)}
                  className={`min-h-[44px] cursor-pointer whitespace-nowrap border px-3 py-1.5 font-mono-tech text-xs transition-colors ${
                    active
                      ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-main)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
                  }`}
                >
                  {sample.mode}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {canLaunch3D ? (
              <button
                type="button"
                onClick={() => setShow3D((prev) => !prev)}
                aria-expanded={show3D}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 font-mono-tech text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--text-primary)] hover:text-[var(--bg-canvas)]"
              >
                <CubeIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{show3D ? 'Close 3D Layers' : 'Inspect 3D Evidence Layers'}</span>
              </button>
            ) : (
              <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                3D paused (Save-Data / Reduced Motion · 0 B loaded)
              </span>
            )}
          </div>
        </section>

        {/* Proof-first specimen table (switches to lazy 3D stack only on opt-in click) */}
        {show3D && canLaunch3D ? (
          <Suspense
            fallback={
              <div className="flex h-[380px] items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono-tech text-xs text-[var(--text-secondary)]">
                Loading opt-in 3D viewer…
              </div>
            }
          >
            <LazyEvidenceStack3D
              specimen={activeSpecimen}
              onClose={() => setShow3D(false)}
            />
          </Suspense>
        ) : (
          <section className="grid items-stretch gap-5 lg:grid-cols-12">
            {/* Active interactive specimen (Redline / Look up / Compute / Abstain) */}
            <div className="lg:col-span-7">
              <ForensicDesk
                activeSpecimen={activeSpecimen}
                submittedCustomClaim={submittedCustomClaim}
                animKey={animKey}
                selectedCounty={selectedCounty}
                onSelectCounty={onSelectCounty}
                grossSalaryKes={grossSalaryKes}
                onGrossSalaryChange={onGrossSalaryChange}
                onSelectSpecimen={onSelectSpecimen}
                saveDataMode={saveDataActive}
              />
            </div>

            {/* Paired permanent live Payslip ComputeTape specimen */}
            <div className="flex flex-col justify-between border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-main)] pb-2.5">
                <span className="font-mono-tech text-[11px] font-semibold text-[var(--text-primary)]">
                  Live Statutory Tape · Feb 2026
                </span>
                <span
                  style={{
                    borderColor: 'var(--verdict-recordonly)',
                    color: 'var(--verdict-recordonly)',
                  }}
                  className="font-mono-tech border-2 px-2 py-0.5 text-[11px] font-semibold uppercase"
                >
                  On the Record
                </span>
              </div>

              <PayslipTape
                grossSalaryKes={grossSalaryKes}
                onGrossSalaryChange={onGrossSalaryChange}
                compact
              />

              <p className="mt-3 font-mono-tech text-[11px] text-[var(--text-muted)]">
                Deterministic Kenyan payroll math — editable live alongside the active receipt.
              </p>
            </div>
          </section>
        )}
      </main>

      <HowItWorksLedger />
    </div>
  );
};
