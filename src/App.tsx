import React, { useState } from 'react';
import { LANDING_COPY, SPECIMEN_RECEIPTS, STARTER_CLAIMS } from './data/landingFixtures';

export function App() {
  const [claimText, setClaimText] = useState('');
  const [activeId, setActiveId] = useState(SPECIMEN_RECEIPTS[0].id);
  const [submittedClaim, setSubmittedClaim] = useState<string | null>(null);

  const activeSpecimen =
    SPECIMEN_RECEIPTS.find((item) => item.id === activeId) ?? SPECIMEN_RECEIPTS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimText.trim()) return;
    setSubmittedClaim(claimText.trim());
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-main)] px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-seal)]">
              {LANDING_COPY.deskKicker}
            </p>
            <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              {LANDING_COPY.editionLine}
            </p>
          </div>
          <span className="font-mono-tech border border-[var(--border-main)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
            3 free checks · No login required
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-6">
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
            {LANDING_COPY.headline}
          </h1>
          <p className="max-w-[58ch] font-body text-lg leading-relaxed text-[var(--text-secondary)]">
            {LANDING_COPY.subLine}
          </p>

          <form onSubmit={handleSubmit} className="space-y-3 border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
            <label htmlFor="claim-input" className="font-mono-tech block text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {LANDING_COPY.askLabel}
            </label>
            <textarea
              id="claim-input"
              rows={3}
              value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              placeholder={LANDING_COPY.askPlaceholder}
              className="w-full resize-none border border-[var(--border-main)] bg-[var(--bg-canvas)] p-3 font-body text-base focus:border-[var(--brand-seal)] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="min-h-[44px] bg-[var(--brand-seal)] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.1em] text-[#FBF9F5] transition-opacity hover:opacity-90"
              >
                {LANDING_COPY.askSubmit}
              </button>
              <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                Baseline Shell · Ready for Redesign
              </span>
            </div>
          </form>

          {submittedClaim && (
            <div className="border-l-2 border-[var(--brand-seal)] bg-[var(--bg-surface)] p-3 font-body text-sm">
              <span className="font-mono-tech text-xs uppercase text-[var(--brand-seal)]">Preview queued: </span>
              {submittedClaim}
            </div>
          )}

          <div className="space-y-2">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Try a sample claim
            </p>
            <div className="flex flex-wrap gap-2">
              {STARTER_CLAIMS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setClaimText(sample)}
                  className="min-h-[44px] border border-[var(--border-main)] bg-[var(--bg-canvas)] px-3 py-2 text-left font-body text-xs text-[var(--text-secondary)] hover:border-[var(--text-primary)]"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-6">
          <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-main)] pb-3">
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-seal)]">
                Live Proof Desk
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SPECIMEN_RECEIPTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className={`min-h-[36px] border px-2.5 py-1 font-mono-tech text-[11px] ${
                      item.id === activeSpecimen.id
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                        : 'border-[var(--border-main)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {item.mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-xs uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  {activeSpecimen.speakerMeta}
                </span>
                <span className="font-mono-tech border border-[var(--brand-seal)] px-2 py-0.5 text-[11px] font-semibold uppercase text-[var(--brand-seal)]">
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
                <blockquote className="mt-2 border-l-2 border-[var(--border-main)] pl-3 font-body text-sm italic text-[var(--text-secondary)]">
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
