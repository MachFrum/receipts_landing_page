import React, { useState } from 'react';
import {
  LANDING_COPY,
  SPECIMEN_RECEIPTS,
  STARTER_CLAIMS,
  type Verdict,
} from './data/landingFixtures';

const VERDICT_COLOR_VAR: Record<Verdict, string> = {
  Supported: 'var(--verdict-supported)',
  Contradicted: 'var(--verdict-contradicted)',
  'Missing Context': 'var(--verdict-missing)',
  Unverified: 'var(--verdict-unverified)',
  'On the Record': 'var(--verdict-recordonly)',
};

export function App() {
  const [claimText, setClaimText] = useState('');
  const [activeId, setActiveId] = useState(SPECIMEN_RECEIPTS[0].id);

  const activeSpecimen =
    SPECIMEN_RECEIPTS.find((item) => item.id === activeId) ?? SPECIMEN_RECEIPTS[0];
  const verdictColor = VERDICT_COLOR_VAR[activeSpecimen.verdict];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = claimText.trim().toLowerCase();
    if (!q) return;
    if (q.includes('salary') || q.includes('sha') || q.includes('paye') || q.includes('85')) {
      setActiveId('compute-payslip-85k');
    } else if (q.includes('county') || q.includes('nairobi') || q.includes('budget')) {
      setActiveId('lookup-county-cob');
    } else if (q.includes('debt') || q.includes('40%') || q.includes('revenue')) {
      setActiveId('check-debt-service');
    } else {
      setActiveId('abstain-unverified');
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-t-[3px] border-b border-[var(--border-strong)] px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-seal)]">
              {LANDING_COPY.deskKicker}
            </p>
            <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {LANDING_COPY.editionLine}
            </p>
          </div>
          <span className="font-mono-tech border border-[var(--border-main)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
            {LANDING_COPY.openTryBadge}
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-7">
          <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl">
            {LANDING_COPY.headline}
          </h1>
          <p className="max-w-[58ch] font-body text-lg leading-relaxed text-[var(--text-secondary)]">
            {LANDING_COPY.subLine}
          </p>

          <form onSubmit={handleSubmit} className="space-y-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
            <label htmlFor="claim-input" className="sr-only">
              {LANDING_COPY.askLabel}
            </label>
            <textarea
              id="claim-input"
              rows={2}
              value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              placeholder={LANDING_COPY.askPlaceholder}
              className="w-full resize-none border border-[var(--border-main)] bg-[var(--bg-canvas)] p-3 font-body text-base focus:border-[var(--brand-seal)] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="min-h-[44px] bg-[var(--brand-seal)] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.1em] text-[var(--brand-seal-ivory)] transition-opacity hover:opacity-90"
              >
                {LANDING_COPY.askSubmit}
              </button>
              <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                {LANDING_COPY.structuralTruth}
              </span>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {STARTER_CLAIMS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setClaimText(sample.label);
                  setActiveId(sample.specimenId);
                }}
                className="min-h-[44px] border border-[var(--border-main)] bg-[var(--bg-canvas)] px-3 py-2 text-left font-body text-xs text-[var(--text-secondary)] hover:border-[var(--text-primary)]"
              >
                <span className="font-mono-tech mr-1.5 font-semibold uppercase text-[var(--text-primary)]">
                  {sample.mode}:
                </span>
                {sample.label}
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5">
          <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
            <div className="mb-4 flex flex-wrap gap-1.5 border-b border-[var(--border-main)] pb-3">
              {SPECIMEN_RECEIPTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`min-h-[44px] border px-3 py-1.5 font-mono-tech text-xs ${
                    item.id === activeSpecimen.id
                      ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-main)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  {item.mode}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                  {activeSpecimen.speakerMeta}
                </span>
                <span
                  style={{ borderColor: verdictColor, color: verdictColor }}
                  className="font-mono-tech border px-2 py-0.5 text-[11px] font-semibold uppercase"
                >
                  {activeSpecimen.verdict}
                </span>
              </div>

              <p className="font-display text-xl font-semibold leading-snug">
                “{activeSpecimen.claim}”
              </p>

              {activeSpecimen.tapeLines && (
                <pre className="font-mono-tech overflow-x-auto border border-[var(--border-main)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed">
                  {activeSpecimen.tapeLines.join('\n')}
                </pre>
              )}

              <details open className="border-t border-[var(--border-main)] pt-3">
                <summary className="cursor-pointer font-mono-tech text-xs font-semibold text-[var(--text-primary)]">
                  {activeSpecimen.sourceTitle} · {activeSpecimen.pageAnchor}
                </summary>
                <blockquote className="mt-2 border-l-2 border-[var(--border-main)] pl-3 font-body text-sm text-[var(--text-secondary)]">
                  “{activeSpecimen.quote}”
                </blockquote>
              </details>

              <p className="font-body text-sm text-[var(--text-secondary)]">
                {activeSpecimen.verdictSummary}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
