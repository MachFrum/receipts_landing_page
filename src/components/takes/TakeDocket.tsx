import React from 'react';
import {
  LANDING_COPY,
  SPECIMEN_RECEIPTS,
  STARTER_CLAIMS,
} from '../../data/landingFixtures';
import { AskBar } from '../AskBar';
import { ForensicDesk } from '../ForensicDesk';
import { HowItWorksLedger } from '../HowItWorksLedger';
import { WaxSealMark } from '../Icons';
import type { TakeViewProps } from './TakeBroadside';

export const TakeDocket: React.FC<TakeViewProps> = ({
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
  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Compact single-rule centered utility masthead */}
      <header className="desk-rule-b px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2">
            <WaxSealMark className="h-6 w-6 shrink-0" />
            <span className="font-display truncate text-base font-bold tracking-tight text-[var(--text-primary)]">
              Kenya Receipts
            </span>
          </div>
          <span className="font-mono-tech shrink-0 whitespace-nowrap text-[11px] text-[var(--text-secondary)]">
            <span className="sm:hidden">UI Sandbox · {checksRemaining} left</span>
            <span className="hidden sm:inline">{LANDING_COPY.sandboxLabel} · {checksRemaining} left</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pb-6 pt-8 sm:px-6 sm:pt-10">
        {/* Zero-split centered Command Docket header + unified Ask & Mode bar */}
        <section className="mx-auto max-w-3xl space-y-4 text-center">
          <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            {LANDING_COPY.deskKicker}
          </p>
          <h1 className="hero-headline-docket font-display font-bold text-[var(--text-primary)]">
            {LANDING_COPY.headline}
          </h1>
          <p className="mx-auto max-w-[54ch] font-body text-lg leading-relaxed text-[var(--text-secondary)]">
            {LANDING_COPY.subLine}
          </p>
        </section>

        <section className="space-y-3">
          <AskBar
            value={claimText}
            onChange={onClaimTextChange}
            onSubmit={onSubmitClaim}
            checksRemaining={checksRemaining}
            onResetChecks={onResetChecks}
            centered
            compact
          />

          {/* Centered unified Mode selector */}
          <div
            className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-1.5"
            role="tablist"
            aria-label="Evidence desk modes"
          >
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
        </section>

        {/* Full-width horizontal 3-column docket ledger */}
        <section aria-label="Three-column evidence docket">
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
            hideModeTabs
            variant="ledger"
          />
        </section>

        {/* Compact horizontal starter row */}
        <section className="border-t border-[var(--border-subtle)] pt-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {STARTER_CLAIMS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectStarter(sample)}
                className="min-h-[44px] cursor-pointer border border-[var(--border-main)] bg-[var(--bg-canvas)] px-3 py-2 text-left transition-colors hover:border-[var(--text-primary)]"
              >
                <span className="font-mono-tech block text-[11px] font-semibold text-[var(--text-primary)]">
                  {sample.mode}
                </span>
                <span className="mt-0.5 line-clamp-2 block font-body text-[13px] leading-snug text-[var(--text-secondary)]">
                  {sample.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <HowItWorksLedger />
    </div>
  );
};
