import React from 'react';
import { LANDING_COPY } from '../data/landingFixtures';

const STEP_LABELS = [
  { num: '01', title: 'State the claim' },
  { num: '02', title: 'Locate the record' },
  { num: '03', title: 'Read the receipt' },
] as const;

export const HowItWorksLedger: React.FC = () => (
  <section
    aria-labelledby="how-it-works-heading"
    className="scroll-depth-ledger mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 sm:pb-20"
  >
    <div className="border-t-2 border-[var(--border-strong)] pt-6">
      <h2
        id="how-it-works-heading"
        className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl"
      >
        How a claim becomes a receipt
      </h2>

      <div className="mt-5 grid border border-[var(--border-main)] bg-[var(--bg-surface)] divide-y divide-[var(--border-main)] md:grid-cols-3 md:divide-x md:divide-y-0">
        {LANDING_COPY.howItWorks.map((description, index) => (
          <div key={STEP_LABELS[index].num} className="flex flex-col gap-2 p-5">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono-tech text-xs font-semibold text-[var(--text-muted)]">
                {STEP_LABELS[index].num}.
              </span>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                {STEP_LABELS[index].title}
              </h3>
            </div>
            <p className="font-body text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          </div>
        ))}
      </div>
    </div>

    <footer className="mt-10 flex flex-col justify-between gap-4 border-t border-[var(--border-main)] pt-5 sm:flex-row sm:items-end">
      <div className="max-w-2xl space-y-1">
        <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
          Kenya Receipts · kenyareceipts.com
        </p>
        <p className="font-body text-sm text-[var(--text-secondary)]">
          {LANDING_COPY.footerNote}
        </p>
      </div>
      <p className="font-mono-tech shrink-0 text-[11px] text-[var(--text-muted)]">
        47 Counties · 290 Constituencies · English &amp; Kiswahili
      </p>
    </footer>
  </section>
);
