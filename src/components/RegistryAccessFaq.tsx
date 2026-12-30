import { type FormEvent, useRef, useState } from 'react';
import { m } from 'motion/react';
import { Plus } from 'lucide-react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import {
  COVERAGE_FALLBACK,
  FAQ_ITEMS,
  PRIMARY_REGISTRIES,
} from '../data/realLandingData';
import {
  activeWaitlistAdapter,
  type WaitlistResult,
  type WaitlistSubmission,
} from '../utils/waitlistStore';

/** Set VITE_SHOW_ACCESS_TIERS=false in .env to hide the Access Tiers & waitlist block. */
export const SHOW_ACCESS_TIERS = import.meta.env.VITE_SHOW_ACCESS_TIERS !== 'false';

interface RegistryAccessFaqProps {
  copy: UiCopy;
  lang: UiLang;
  activeRegistryId: string;
  onSelectRegistry: (id: string) => void;
  isLite: boolean;
}

export function RegistryAccessFaq({
  copy,
  lang,
  activeRegistryId,
  onSelectRegistry,
  isLite,
}: RegistryAccessFaqProps) {
  const [tierInterest, setTierInterest] =
    useState<WaitlistSubmission['tierInterest']>('analyst-pro');
  const [weeklyBrief, setWeeklyBrief] = useState(true);
  const [earlyAccess, setEarlyAccess] = useState(true);
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<WaitlistResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const activeReg =
    PRIMARY_REGISTRIES.find((r) => r.id === activeRegistryId) ?? PRIMARY_REGISTRIES[0];

  const handleJoinTier = (tier: WaitlistSubmission['tierInterest']) => {
    setTierInterest(tier);
    setEarlyAccess(true);
    setResult(null);
    emailInputRef.current?.focus();
    emailInputRef.current?.scrollIntoView({
      behavior: isLite ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await activeWaitlistAdapter.submit({
        email,
        weeklyBrief,
        earlyAccess,
        tierInterest,
      });
      setResult(res);
      if (res.status === 'success') {
        setEmail('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="registries"
      aria-labelledby="registry-heading"
      className="w-full scroll-mt-[72px] border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Block A: 01-05 Primary Registry Index */}
        <div>
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--verdict-contradicted-ink)]">
            {copy.registryEyebrow}
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <h2
              id="registry-heading"
              className="font-display text-[1.9rem] leading-[1.1] font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[2.35rem]"
            >
              {copy.registryHeading}
            </h2>
            <span className="font-mono-tech rounded-full border border-[var(--verdict-contradicted-ink)] px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--verdict-contradicted-ink)]">
              {copy.registryExclusionStamp}
            </span>
          </div>

          {/* Desktop 2-col index rail + crossfade specimen card */}
          <div className="mt-7 hidden grid-cols-12 overflow-hidden rounded-3xl border border-[var(--border-hairline)] lg:grid">
            <div className="col-span-5 divide-y divide-[var(--border-hairline)] border-r border-[var(--border-hairline)]">
              {PRIMARY_REGISTRIES.map((reg) => {
                const isActive = reg.id === activeReg.id;
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => onSelectRegistry(reg.id)}
                    onMouseEnter={() => onSelectRegistry(reg.id)}
                    className={`relative flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-4 px-5 text-left transition-colors ${
                      isActive ? 'bg-[var(--bg-chamber)]' : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-chamber)]/60'
                    }`}
                  >
                    {isActive && (
                      <m.span
                        layoutId="registryActiveRail"
                        aria-hidden="true"
                        transition={
                          isLite
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 460, damping: 34 }
                        }
                        className="absolute inset-y-0 left-0 w-[3px] bg-[var(--verdict-contradicted-ink)]"
                      />
                    )}
                    <span className="font-display text-[1.08rem] font-semibold text-[var(--ink-primary)]">
                      <span className="font-mono-tech mr-2.5 text-[11px] font-normal text-[var(--ink-muted)]">
                        {reg.num}
                      </span>
                      {lang === 'sw' ? reg.nameSw : reg.name}
                    </span>
                    <span className="font-mono-tech text-[11.5px] text-[var(--ink-muted)]">
                      {reg.pages.toLocaleString('en-KE')} {copy.registryPagesUnit}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="col-span-7 bg-[var(--bg-chamber)] p-7">
              <m.div
                key={activeReg.id}
                initial={isLite ? false : { opacity: 0.85, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: isLite ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="font-mono-tech flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-muted)]">
                  <span className="font-semibold text-[var(--verdict-contradicted-ink)]">{activeReg.num}</span>
                  <span>{activeReg.sourceDomain}</span>
                  <span>·</span>
                  <span>{activeReg.dateSpan}</span>
                </div>
                <h3 className="font-display mt-2 text-[1.55rem] font-bold text-[var(--ink-primary)]">
                  {lang === 'sw' ? activeReg.nameSw : activeReg.name}
                </h3>
                <p className="mt-2.5 text-[1rem] leading-[1.58] text-[var(--ink-secondary)]">
                  {lang === 'sw' ? activeReg.descriptionSw : activeReg.description}
                </p>

                {/* Proportional share of the 18,698+ indexed corpus */}
                <div className="mt-5">
                  <div className="font-mono-tech flex items-center justify-between text-[10.5px] text-[var(--ink-muted)]">
                    <span>
                      {lang === 'sw' ? 'Sehemu ya kurasa zote' : 'Share of total corpus'}
                    </span>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {((activeReg.pages / COVERAGE_FALLBACK.total_pages) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E6DFD2] dark:bg-[#2C313A]">
                    <div
                      className={`h-full rounded-full bg-[#8C2D19] ${
                        isLite ? 'ink-bar-instant' : 'ink-bar-smooth'
                      }`}
                      style={{
                        width: `${Math.max(
                          2,
                          (activeReg.pages / COVERAGE_FALLBACK.total_pages) * 100,
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-4 font-mono-tech text-[11.5px]">
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                      {lang === 'sw' ? 'Ukubwa ulioorodheshwa' : 'Indexed volume'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                      {activeReg.pages.toLocaleString('en-KE')} {copy.registryPagesUnit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                      {lang === 'sw' ? 'Muundo wa nanga' : 'Anchor format'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                      {activeReg.anchorFormat}
                    </dd>
                  </div>
                </dl>
                <p className="font-mono-tech mt-4 border-t border-dashed border-[var(--border-hairline)] pt-3 text-[11px] leading-[1.5] text-[var(--ink-muted)]">
                  {activeReg.sampleCitation}
                </p>
              </m.div>
            </div>
          </div>

          {/* Mobile <details> accordions (01 OAG Audits open by default) */}
          <div className="mt-6 divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] lg:hidden">
            {PRIMARY_REGISTRIES.map((reg, idx) => (
              <details key={reg.id} open={idx === 0} className="faq-accordion bg-[var(--bg-surface)]">
                <summary className="civic-summary flex min-h-[52px] cursor-pointer items-center justify-between gap-3 px-4">
                  <span className="font-display text-[1.05rem] font-semibold text-[var(--ink-primary)]">
                    <span className="font-mono-tech mr-2 text-[11px] font-normal text-[var(--verdict-contradicted-ink)]">
                      {reg.num}
                    </span>
                    {lang === 'sw' ? reg.nameSw : reg.name}
                  </span>
                  <Plus className="faq-plus h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                </summary>
                <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-chamber)] px-4 py-3.5 text-[0.94rem] text-[var(--ink-secondary)]">
                  <p>{lang === 'sw' ? reg.descriptionSw : reg.description}</p>
                  <p className="font-mono-tech mt-2 text-[11px] text-[var(--ink-muted)]">
                    {reg.pages.toLocaleString('en-KE')} {copy.registryPagesUnit} · {reg.dateSpan} ·{' '}
                    {reg.sourceDomain}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Block B: Razor-lean 3-Tier Access Ledger & Waitlist (toggled by VITE_SHOW_ACCESS_TIERS) */}
        {SHOW_ACCESS_TIERS && (
        <div className="mt-16 border-t border-[#4A3823]/30 dark:border-[#2C313A] pt-12">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--verdict-contradicted-ink)]">
            {copy.tiersEyebrow}
          </p>
          <h2 className="font-display mt-2 text-[1.85rem] leading-[1.1] font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[2.2rem]">
            {copy.tiersHeading}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-0 md:overflow-hidden md:rounded-3xl md:border md:border-[var(--border-hairline)]">
            {/* Tier 1: Citizen Free Forever (featured LIVE TODAY brass hairline) */}
            <div className="folio-tier-orbit z-10 flex flex-col justify-between rounded-3xl p-5 shadow-[0_8px_22px_-14px_rgba(96,68,30,0.22)] dark:shadow-[0_10px_26px_-12px_rgba(0,0,0,0.6)] md:rounded-l-3xl md:rounded-r-none">
              <div>
                <div className="font-mono-tech flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                  <span className="font-semibold uppercase tracking-[0.06em] text-[var(--verdict-supported-ink)]">
                    {copy.tierLiveBadge}
                  </span>
                  <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[var(--ink-secondary)]">
                    {lang === 'sw' ? '+ Pasi 1 ya Pro / Siku (Wave 3)' : '+ 1 Pro Pass / Day (Wave 3)'}
                  </span>
                </div>
                <h3 className="font-display mt-3 text-[1.35rem] font-bold text-[var(--ink-primary)]">
                  {lang === 'sw' ? 'Mwananchi Bure Daima' : 'Citizen Free Forever'}
                </h3>
                <p className="font-mono-tech mt-1 text-[1.25rem] font-semibold text-[var(--ink-primary)]">
                  KES 0
                </p>
                <p className="mt-2.5 text-[0.94rem] leading-[1.52] text-[var(--ink-secondary)]">
                  {lang === 'sw'
                    ? 'Risiti zote zilizohifadhiwa, kurasa za kaunti zote 47, vikokotoo vya kisheria, ukaguzi 3/siku bila kuingia, na kadi za QR 1080×1350.'
                    : 'Unlimited cached receipts, all 47 county pages, statutory calculators, 3 anonymous checks/day, and shareable 1080×1350 QR cards.'}
                </p>
              </div>
              <p className="font-mono-tech mt-5 border-t border-[var(--border-hairline)] pt-3 text-[11px] font-medium text-[var(--verdict-supported-ink)]">
                {lang === 'sw' ? 'Inapatikana sasa · Bila kuingia' : 'Available right now · No login'}
              </p>
            </div>

            {/* Tier 2: Analyst Pro */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 md:rounded-none md:border-y-0 md:border-r md:border-l-0">
              <div>
                <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--verdict-context-ink)]">
                  {copy.tierWaitlistBadge}
                </span>
                <h3 className="font-display mt-3 text-[1.35rem] font-bold text-[var(--ink-primary)]">
                  {lang === 'sw' ? 'Mchambuzi Pro' : 'Analyst Pro'}
                </h3>
                <p className="font-mono-tech mt-1 text-[1.25rem] font-semibold text-[var(--ink-primary)]">
                  KES 1,500<span className="text-[12px] font-normal text-[var(--ink-muted)]">/{lang === 'sw' ? 'mwezi' : 'mo'}</span>
                </p>
                <p className="mt-2.5 text-[0.94rem] leading-[1.52] text-[var(--ink-secondary)]">
                  {lang === 'sw'
                    ? 'Ukaguzi 150 mapya/siku, ripoti za kina za PDF/Markdown, ufuatiliaji wa nyaraka 50, na uhamishaji wa CSV/Excel.'
                    : '150 fresh checks/day, Deep Dossiers with PDF/Markdown export, 50 filing watches, and CSV/Excel county exports.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleJoinTier('analyst-pro')}
                className="folio-tab-inactive font-mono-tech mt-5 min-h-[44px] w-full cursor-pointer rounded-full text-[11.5px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
              >
                {copy.tierCtaWaitlist}
              </button>
            </div>

            {/* Tier 3: Civic Desk */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 md:rounded-none md:border-0">
              <div>
                <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--verdict-context-ink)]">
                  {copy.tierWaitlistBadge}
                </span>
                <h3 className="font-display mt-3 text-[1.35rem] font-bold text-[var(--ink-primary)]">
                  {lang === 'sw' ? 'Meza ya Habari (Civic Desk)' : 'Civic Desk'}
                </h3>
                <p className="font-mono-tech mt-1 text-[1.25rem] font-semibold text-[var(--ink-primary)]">
                  KES 15,000–60,000<span className="text-[12px] font-normal text-[var(--ink-muted)]">/{lang === 'sw' ? 'mwezi' : 'mo'}</span>
                </p>
                <p className="mt-2.5 text-[0.94rem] leading-[1.52] text-[var(--ink-secondary)]">
                  {lang === 'sw'
                    ? 'Ukaguzi 1,000/siku kwa vyumba vya habari, orodha za pamoja kwa kaunti 47, REST API ya kusoma pekee, na wijeti za kupachika.'
                    : '1,000 pooled checks/day for newsrooms, shared watchlists across 47 counties, read-only REST API, and embeddable receipt widgets.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleJoinTier('civic-desk')}
                className="folio-tab-inactive font-mono-tech mt-5 min-h-[44px] w-full cursor-pointer rounded-full text-[11.5px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
              >
                {copy.tierCtaWaitlist}
              </button>
            </div>
          </div>

          {/* Inline Waitlist Preview Form (localStorage adapter, ready to swap to backend) */}
          <form
            onSubmit={handleSubmit}
            className="mt-5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-chamber)] p-4 sm:p-5"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-[var(--ink-secondary)]">
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 font-mono-tech text-[11.5px]">
                  <input
                    type="checkbox"
                    checked={weeklyBrief}
                    onChange={(e) => setWeeklyBrief(e.target.checked)}
                    className="h-4 w-4 accent-[#8C2D19]"
                  />
                  <span>{copy.waitlistCheckBrief}</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 font-mono-tech text-[11.5px]">
                  <input
                    type="checkbox"
                    checked={earlyAccess}
                    onChange={(e) => setEarlyAccess(e.target.checked)}
                    className="h-4 w-4 accent-[#8C2D19]"
                  />
                  <span>{copy.waitlistCheckEarly}</span>
                </label>
              </div>

              <div className="flex w-full max-w-md items-center gap-2 rounded-full border border-[#C8B38C] dark:border-[#C4AA7A]/35 bg-[var(--bg-surface)] py-1 pr-1 pl-4 transition-colors focus-within:border-[#8C2D19]">
                <label htmlFor="waitlist-email" className="sr-only">
                  Email address
                </label>
                <input
                  ref={emailInputRef}
                  id="waitlist-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={copy.waitlistEmailPlaceholder}
                  className="font-mono-tech min-h-[40px] min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="font-mono-tech min-h-[40px] shrink-0 cursor-pointer rounded-full bg-[#8C2D19] px-5 text-[11.5px] font-semibold text-[#FDFBF7] whitespace-nowrap transition-colors hover:bg-[#641E10] disabled:opacity-60"
                >
                  {copy.waitlistSubmit}
                </button>
              </div>
            </div>

            {result && (
              <p
                role={result.status === 'invalid_email' ? 'alert' : 'status'}
                className={`font-mono-tech mt-3 text-[11.5px] font-medium ${
                  result.status === 'success'
                    ? 'text-[var(--verdict-supported-ink)]'
                    : result.status === 'already_subscribed'
                      ? 'text-[var(--verdict-context-ink)]'
                      : 'text-[var(--verdict-contradicted-ink)]'
                }`}
              >
                {result.status === 'success'
                  ? copy.waitlistSuccess
                  : result.status === 'already_subscribed'
                    ? copy.waitlistDuplicate
                    : copy.waitlistInvalid}
              </p>
            )}
          </form>
        </div>
        )}

        {/* Block C: Founder's Note + 2x3 Native <details> FAQ */}
        <div className="mt-16 border-t border-[#4A3823]/30 dark:border-[#2C313A] pt-12">
          <blockquote className="font-display max-w-3xl text-[1.4rem] leading-[1.3] font-medium text-[var(--ink-primary)] sm:text-[1.75rem]">
            “{copy.founderQuote}”
          </blockquote>

          <details className="faq-accordion mt-4 max-w-3xl border-t border-b border-[var(--border-hairline)]">
            <summary className="civic-summary font-mono-tech flex min-h-[48px] cursor-pointer items-center justify-between gap-3 text-[12px] font-semibold text-[var(--verdict-contradicted-ink)]">
              <span>{copy.founderSummary}</span>
              <Plus className="faq-plus h-4 w-4 shrink-0" />
            </summary>
            <div className="space-y-3 pb-4 text-[0.98rem] leading-[1.6] text-[var(--ink-secondary)]">
              {copy.founderParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              <p className="font-mono-tech pt-1 text-[11.5px] font-semibold text-[var(--ink-primary)]">
                — {copy.founderSignature}
              </p>
            </div>
          </details>

          <h3 className="font-mono-tech mt-10 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {copy.faqHeading}
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-x-8 border-t border-[var(--border-hairline)] md:grid-cols-2">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.qEn}
                className="faq-accordion border-b border-[var(--border-hairline)]"
              >
                <summary className="civic-summary flex min-h-[52px] cursor-pointer items-center justify-between gap-3 py-2 text-left font-display text-[1.02rem] font-semibold text-[var(--ink-primary)] hover:text-[var(--verdict-contradicted-ink)]">
                  <span>{lang === 'sw' ? item.qSw : item.qEn}</span>
                  <Plus className="faq-plus h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                </summary>
                <p className="pb-4 text-[0.94rem] leading-[1.56] text-[var(--ink-secondary)]">
                  {lang === 'sw' ? item.aSw : item.aEn}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
