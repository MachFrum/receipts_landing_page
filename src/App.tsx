import { useEffect, useRef, useState } from 'react';
import { AbstentionBand } from './components/AbstentionBand';
import { SoundIcon, WaxSealMark } from './components/BroadsideMarks';
import { CountyFiscalAtlas } from './components/CountyFiscalAtlas';
import { HeroProofStage } from './components/HeroProofStage';
import { PayslipCalculator } from './components/PayslipCalculator';
import { UI_COPY, type UiLang } from './data/i18nCopy';
import {
  PAYSLIP_RATES,
  REAL_ABSTENTION_SPECIMENS,
  REAL_HERO_SPECIMENS,
} from './data/realLandingData';
import {
  detectNativeSaveData,
  detectPrefersReducedMotion,
  matchQueryToRealRoute,
} from './utils/civicMath';

const SESSION_CHECKS_KEY = 'kr_session_checks_v1';

function readSessionChecks(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CHECKS_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
  } catch {
    return 0;
  }
}

export function App() {
  const [lang, setLang] = useState<UiLang>('en');
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [activeSpecimenId, setActiveSpecimenId] = useState<string>(
    REAL_HERO_SPECIMENS[0].id,
  );
  const [heroAnimKey, setHeroAnimKey] = useState(0);

  const [selectedCountyCode, setSelectedCountyCode] = useState<string>('047');
  const [pinnedCountyCode, setPinnedCountyCode] = useState<string | null>(null);

  const [grossSalaryKes, setGrossSalaryKes] = useState<number>(
    PAYSLIP_RATES.defaultGrossKes,
  );

  const [activeAbstentionId, setActiveAbstentionId] = useState<string>(
    REAL_ABSTENTION_SPECIMENS[0].id,
  );
  const [customAbstentionQuery, setCustomAbstentionQuery] = useState<string | null>(null);
  const [abstainAnimKey, setAbstainAnimKey] = useState(0);

  const [checksUsed, setChecksUsed] = useState<number>(readSessionChecks);
  const [routeNotice, setRouteNotice] = useState<string | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(detectPrefersReducedMotion);
  const [nativeSaveData] = useState<boolean>(detectNativeSaveData);

  const askInputRef = useRef<HTMLInputElement | null>(null);

  const staticMode = reducedMotion || nativeSaveData;
  const copy = UI_COPY[lang];

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (nativeSaveData) {
      document.documentElement.setAttribute('data-save-data', 'true');
    } else {
      document.documentElement.removeAttribute('data-save-data');
    }
  }, [nativeSaveData]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleSelectSpecimen = (id: string) => {
    setActiveSpecimenId(id);
    setHeroAnimKey((k) => k + 1);
    setRouteNotice(null);
  };

  const handleTogglePinCounty = (code: string) => {
    setPinnedCountyCode((prev) => (prev === code ? null : code));
  };

  const handleSelectAbstention = (id: string) => {
    setCustomAbstentionQuery(null);
    setActiveAbstentionId(id);
    setAbstainAnimKey((k) => k + 1);
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: staticMode ? 'auto' : 'smooth', block: 'start' });
  };

  // Soft session counter ONLY — never hard-locks local exploration
  const handleSubmitQuery = (query: string) => {
    const nextCount = checksUsed + 1;
    setChecksUsed(nextCount);
    try {
      window.sessionStorage.setItem(SESSION_CHECKS_KEY, String(nextCount));
    } catch {
      // Ignore storage quota / privacy mode errors
    }

    const route = matchQueryToRealRoute(query);
    if (route.kind === 'hero') {
      setActiveSpecimenId(route.specimenId);
      setHeroAnimKey((k) => k + 1);
      setRouteNotice(copy.routeNoticeHero);
      scrollToElement('proof-stage');
    } else if (route.kind === 'county') {
      setSelectedCountyCode(route.countyCode);
      setRouteNotice(copy.routeNoticeCounty);
      scrollToElement('county-atlas');
    } else if (route.kind === 'payslip') {
      if (typeof route.parsedGrossKes === 'number') {
        setGrossSalaryKes(route.parsedGrossKes);
      }
      setRouteNotice(copy.routeNoticePayslip);
      scrollToElement('payslip-tape');
    } else {
      if (route.abstentionId) {
        setCustomAbstentionQuery(null);
        setActiveAbstentionId(route.abstentionId);
      } else {
        setCustomAbstentionQuery(route.customQuery);
      }
      setAbstainAnimKey((k) => k + 1);
      setRouteNotice(copy.routeNoticeAbstain);
      scrollToElement('not-in-the-record');
    }
  };

  const handlePrimaryCta = () => {
    scrollToElement('proof-stage');
    window.setTimeout(() => {
      askInputRef.current?.focus();
    }, staticMode ? 0 : 280);
  };

  return (
    <div className="min-h-dvh w-full">
      {/* Band 0 — Broadside Masthead */}
      <header className="mx-auto max-w-[1160px] px-4 pt-3 sm:px-6 sm:pt-4">
        <div className="masthead-double-rule flex min-h-[54px] items-center justify-between gap-2 py-2">
          <a
            href="#proof-stage"
            className="inline-flex min-h-[44px] min-w-0 items-center gap-2.5 text-[#0E1013] no-underline"
          >
            <WaxSealMark size={26} />
            <span className="font-display truncate text-[1.15rem] font-bold tracking-[-0.015em] sm:text-[1.35rem]">
              {copy.brandName}
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* EN | SW language switcher */}
            <div
              role="group"
              aria-label={copy.langSwitchAria}
              className="inline-flex border border-[#1E2128]"
            >
              {(['en', 'sw'] as const).map((code) => {
                const isActive = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setLang(code)}
                    className={`font-mono-tech min-h-[44px] min-w-[44px] cursor-pointer px-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#0E1013] text-[#FBF9F5]'
                        : 'bg-[#FBF9F5] text-[#3E424B] hover:text-[#0E1013]'
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                );
              })}
            </div>

            {/* Opt-in muted-by-default Desk Sound toggle */}
            <button
              type="button"
              aria-pressed={soundEnabled}
              aria-label={copy.soundAria}
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap sm:px-3 ${
                soundEnabled
                  ? 'border-[#8C2D19] bg-[#8C2D19] text-[#FDFBF7]'
                  : 'border-[#DDD6C8] bg-[#FBF9F5] text-[#3E424B] hover:border-[#1E2128] hover:text-[#0E1013]'
              }`}
            >
              <SoundIcon muted={!soundEnabled} />
              <span className="hidden sm:inline">
                {soundEnabled ? copy.soundOn : copy.soundOff}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Band 1 — Hero Lead + Instant Ask Bar + <1s Real-Page Proof Stage + Tear-Off PNG */}
        <HeroProofStage
          copy={copy}
          lang={lang}
          activeSpecimenId={activeSpecimenId}
          onSelectSpecimen={handleSelectSpecimen}
          animKey={heroAnimKey}
          soundEnabled={soundEnabled}
          staticMode={staticMode}
          checksUsed={checksUsed}
          routeNotice={routeNotice}
          onSubmitQuery={handleSubmitQuery}
          askInputRef={askInputRef}
        />

        {/* Band 2 — Follow Every Shilling (47-County Atlas + Payslip Tape) */}
        <section
          id="follow-every-shilling"
          aria-labelledby="band2-heading"
          className="border-t border-[#DDD6C8] bg-[#F4EFE6]/45 py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C2D19]">
              {copy.band2Kicker}
            </p>
            <h2
              id="band2-heading"
              className="font-display mt-2 mb-8 text-[1.95rem] font-bold leading-[1.1] text-[#0E1013] sm:mb-10 sm:text-[2.6rem]"
            >
              {copy.band2Heading}
            </h2>

            <CountyFiscalAtlas
              copy={copy}
              selectedCountyCode={selectedCountyCode}
              onSelectCounty={setSelectedCountyCode}
              pinnedCountyCode={pinnedCountyCode}
              onTogglePinCounty={handleTogglePinCounty}
              onClearPinned={() => setPinnedCountyCode(null)}
            />

            <PayslipCalculator
              copy={copy}
              grossSalaryKes={grossSalaryKes}
              onChangeGrossSalary={setGrossSalaryKes}
              staticMode={staticMode}
            />
          </div>
        </section>

        {/* Band 3 — What We Refuse to Do (NOT IN THE RECORD Abstention Showcase) */}
        <AbstentionBand
          copy={copy}
          lang={lang}
          activeAbstentionId={activeAbstentionId}
          onSelectAbstention={handleSelectAbstention}
          customAbstentionQuery={customAbstentionQuery}
          animKey={abstainAnimKey}
          soundEnabled={soundEnabled}
          staticMode={staticMode}
        />
      </main>

      {/* Band 4 — Static Gazette Index Ledger & Colophon (Zero Marquee) */}
      <footer className="border-t-2 border-[#1E2128] bg-[#FBF9F5] py-12 sm:py-14">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
          <p className="font-mono-tech text-[11.5px] leading-[1.7] tracking-[0.04em] text-[#3E424B]">
            Hansard · Kenya Gazette · OAG · COB · Kenya Law · 47 Counties · 290 Constituencies · EN / SW
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center bg-[#0E1013] px-5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#FBF9F5] transition-colors hover:bg-[#8C2D19] whitespace-nowrap"
            >
              {copy.band4Cta}
            </button>
          </div>

          <details className="mt-5 max-w-2xl">
            <summary className="civic-summary font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center text-[12px] text-[#3E424B] underline decoration-[#8C2D19]/60 underline-offset-4 hover:text-[#0E1013]">
              {copy.band4PartnerLink}
            </summary>
            <div className="mt-2 border-t border-b border-[#DDD6C8] bg-[#F4EFE6]/70 px-4 py-3">
              <p className="font-display text-[1.05rem] font-semibold text-[#0E1013]">
                {copy.band4PartnerTitle}
              </p>
              <p className="mt-1 text-[0.94rem] leading-[1.55] text-[#3E424B]">
                {copy.band4PartnerBody}
              </p>
            </div>
          </details>

          <p className="font-mono-tech mt-8 border-t border-[#E7E1D6] pt-4 text-[11px] text-[#6B707B]">
            {copy.band4Colophon}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
