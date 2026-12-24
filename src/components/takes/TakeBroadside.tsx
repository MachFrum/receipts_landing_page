import React from 'react';
import {
  LANDING_COPY,
  STARTER_CLAIMS,
  type SpecimenReceipt,
  type StarterClaim,
} from '../../data/landingFixtures';
import { AskBar } from '../AskBar';
import { ForensicDesk } from '../ForensicDesk';
import { HowItWorksLedger } from '../HowItWorksLedger';
import { WaxSealMark } from '../Icons';

export interface TakeViewProps {
  claimText: string;
  onClaimTextChange: (next: string) => void;
  onSubmitClaim: (query: string) => void;
  onSelectStarter: (starter: StarterClaim) => void;
  activeSpecimen: SpecimenReceipt;
  submittedCustomClaim: string | null;
  animKey: number;
  selectedCounty: string;
  onSelectCounty: (county: string) => void;
  grossSalaryKes: number;
  onGrossSalaryChange: (value: number) => void;
  onSelectSpecimen: (specimenId: string) => void;
  checksRemaining: number;
  onResetChecks: () => void;
  saveDataActive: boolean;
}

export const TakeBroadside: React.FC<TakeViewProps> = ({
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
      {/* Heavy double-ruled Gazette Broadside Masthead */}
      <header className="masthead-double-rule px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <WaxSealMark className="h-7 w-7 shrink-0" />
            <span className="font-display truncate text-lg font-bold tracking-tight text-[var(--text-primary)]">
              Kenya Receipts
            </span>
          </div>

          <span className="font-mono-tech hidden text-[11px] text-[var(--text-muted)] lg:inline">
            {LANDING_COPY.deskKicker}
          </span>

          <span className="font-mono-tech shrink-0 whitespace-nowrap text-[11px] font-semibold text-[var(--text-secondary)]">
            <span className="sm:hidden">3 free checks</span>
            <span className="hidden sm:inline">{LANDING_COPY.openTryBadge}</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-6 pt-8 sm:px-6 sm:pt-12">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Asymmetric 7-column Editorial Broadside Lead */}
          <section className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                {LANDING_COPY.editionLine}
              </p>
              <h1 className="hero-headline-scaled font-display font-bold text-[var(--text-primary)]">
                {LANDING_COPY.headline}
              </h1>
              <p className="max-w-[54ch] font-body text-lg leading-relaxed text-[var(--text-secondary)] sm:text-[19px]">
                {LANDING_COPY.subLine}
              </p>
            </div>

            <AskBar
              value={claimText}
              onChange={onClaimTextChange}
              onSubmit={onSubmitClaim}
              checksRemaining={checksRemaining}
              onResetChecks={onResetChecks}
            />

            {/* 4 mode-tagged starter cuttings */}
            <div className="space-y-2 pt-1">
              <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                Try a sample cutting (English &amp; Kiswahili)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {STARTER_CLAIMS.map((sample) => {
                  const active = activeSpecimen.id === sample.specimenId;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSelectStarter(sample)}
                      className={`min-h-[44px] cursor-pointer border p-3 text-left transition-colors ${
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-main)] bg-[var(--bg-canvas)] hover:border-[var(--text-primary)]'
                      }`}
                    >
                      <span className="font-mono-tech block text-[11px] font-semibold text-[var(--text-primary)]">
                        {sample.mode}
                        <span className="ml-1.5 font-normal text-[var(--text-muted)]">
                          · {sample.lang === 'sw' ? 'Kiswahili' : 'English'}
                        </span>
                      </span>
                      <span className="mt-1 block font-body text-[14px] leading-snug text-[var(--text-secondary)]">
                        {sample.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="font-mono-tech border-t border-[var(--border-subtle)] pt-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {LANDING_COPY.sandboxNotice}
            </p>
          </section>

          {/* 5-column Forensic Proof Desk */}
          <section aria-label="Interactive proof desk" className="lg:col-span-5">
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
          </section>
        </div>
      </main>

      <HowItWorksLedger />
    </div>
  );
};
