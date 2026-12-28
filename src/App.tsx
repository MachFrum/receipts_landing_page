import { useCallback, useEffect, useRef, useState } from 'react';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { AbstentionBand } from './components/AbstentionBand';
import { WaxSealMark } from './components/BroadsideMarks';
import { ClosingColophon } from './components/ClosingColophon';
import { CountyFiscalAtlas } from './components/CountyFiscalAtlas';
import { HeroProofStage } from './components/HeroProofStage';
import { ManifestoStrip } from './components/ManifestoStrip';
import { PayslipCalculator } from './components/PayslipCalculator';
import {
  MobileClaimDeskDialog,
  ScanLoupeDialog,
  TearOffLightbox,
} from './components/ReceiptOverlays';
import { RegistryAccessFaq } from './components/RegistryAccessFaq';
import { COUNTY_FISCAL_RECORDS } from './data/countyOagData';
import { UI_COPY, type UiLang } from './data/i18nCopy';
import {
  PAYSLIP_RATES,
  REAL_HERO_SPECIMENS,
  type RealHeroSpecimen,
} from './data/realLandingData';
import { formatKes, matchQueryToRealRoute } from './utils/civicMath';
import { useFidelityTier } from './utils/fidelity';

const SESSION_CHECKS_KEY = 'kr_session_checks_v3';
const MAX_DAILY_CHECKS = 3;

function readInitialChecks(): number {
  if (typeof window === 'undefined') return MAX_DAILY_CHECKS;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CHECKS_KEY);
    if (raw === null) return MAX_DAILY_CHECKS;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= MAX_DAILY_CHECKS) {
      return Math.floor(parsed);
    }
  } catch {
    // Ignore storage restrictions
  }
  return MAX_DAILY_CHECKS;
}

function extractReceiptIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  const match = hash.match(/receipt=([a-z0-9-]+)/i);
  if (!match) return null;
  const id = match[1];
  return REAL_HERO_SPECIMENS.some((s) => s.id === id) ? id : null;
}

export function App() {
  const { tier, isLite, canUse3D } = useFidelityTier();

  const [lang, setLang] = useState<UiLang>('en');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [checksRemaining, setChecksRemaining] = useState<number>(readInitialChecks);

  const [activeSpecimenId, setActiveSpecimenId] = useState<string>(
    () => extractReceiptIdFromHash() ?? REAL_HERO_SPECIMENS[0].id,
  );
  const [selectedCountyCode, setSelectedCountyCode] = useState<string>('047');
  const [activeRefusalId, setActiveRefusalId] = useState<string>('abstain-epra-next-month');
  const [customRefusalQuery, setCustomRefusalQuery] = useState<string | null>(null);

  const [moneyTab, setMoneyTab] = useState<'payslip' | 'kplc'>('payslip');
  const [grossSalaryKes, setGrossSalaryKes] = useState<number>(PAYSLIP_RATES.defaultGrossKes);
  const [kplcKwh, setKplcKwh] = useState<number>(100);
  const [activeRegistryId, setActiveRegistryId] = useState<string>('oag');

  const [routeNotice, setRouteNotice] = useState<string | null>(null);
  const [lightboxSpecimen, setLightboxSpecimen] = useState<RealHeroSpecimen | null>(null);
  const [scanLoupeSpecimen, setScanLoupeSpecimen] = useState<RealHeroSpecimen | null>(null);
  const [mobileDeskOpen, setMobileDeskOpen] = useState(false);
  const [atlasDialogOpen, setAtlasDialogOpen] = useState(false);
  const [colophonDialogOpen, setColophonDialogOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState<string>('the-record');

  const inlineInputRef = useRef<HTMLTextAreaElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const copy = UI_COPY[lang];

  // Sync <html lang="..." data-fidelity="...">
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.fidelity = tier;
  }, [tier]);

  // Active-section scroll-spy for masthead nav + hairline reading progress bar
  useEffect(() => {
    const sectionIds = ['the-record', 'county-atlas', 'not-in-the-record', 'statutory-math'];
    const els = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer =
      typeof IntersectionObserver !== 'undefined' && els.length > 0
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries
                .filter((e) => e.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
              if (visible[0]?.target.id) {
                setActiveNavId(visible[0].target.id);
              }
            },
            { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
          )
        : null;

    els.forEach((el) => observer?.observe(el));

    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${frac})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer?.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Honor QR deep links (`#receipt=<id>`) on initial load and hash changes
  useEffect(() => {
    const syncFromHash = () => {
      const matchedId = extractReceiptIdFromHash();
      if (!matchedId) return;
      setActiveSpecimenId(matchedId);
      const spec = REAL_HERO_SPECIMENS.find((s) => s.id === matchedId);
      if (spec) {
        setRouteNotice(
          copy.routeNoticeHero(lang === 'sw' ? spec.tabLabelSw : spec.tabLabel),
        );
      }
      const el = document.getElementById('the-record');
      el?.scrollIntoView({ behavior: isLite ? 'auto' : 'smooth', block: 'start' });
    };

    if (extractReceiptIdFromHash()) {
      window.setTimeout(syncFromHash, 80);
    }
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [copy, lang, isLite]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: isLite ? 'auto' : 'smooth', block: 'start' });
    },
    [isLite],
  );

  const decrementCheck = useCallback(() => {
    setChecksRemaining((prev) => {
      const next = Math.max(0, prev - 1);
      try {
        window.sessionStorage.setItem(SESSION_CHECKS_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleRouteQuery = useCallback(
    (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;
      if (checksRemaining <= 0) {
        setRouteNotice(copy.composerLimitNote);
        scrollToSection('the-record');
        return;
      }

      decrementCheck();
      const route = matchQueryToRealRoute(trimmed);

      if (route.kind === 'hero') {
        const spec = REAL_HERO_SPECIMENS.find((s) => s.id === route.specimenId);
        if (spec) {
          setActiveSpecimenId(spec.id);
          setRouteNotice(
            copy.routeNoticeHero(lang === 'sw' ? spec.tabLabelSw : spec.tabLabel),
          );
        }
        scrollToSection('the-record');
        return;
      }

      if (route.kind === 'county') {
        setSelectedCountyCode(route.countyCode);
        const rec = COUNTY_FISCAL_RECORDS.find((c) => c.code === route.countyCode);
        setRouteNotice(copy.routeNoticeCounty(rec?.name ?? route.countyCode));
        scrollToSection('county-atlas');
        return;
      }

      if (route.kind === 'payslip') {
        setMoneyTab('payslip');
        const nextGross = route.parsedGrossKes ?? grossSalaryKes;
        if (route.parsedGrossKes) setGrossSalaryKes(route.parsedGrossKes);
        setRouteNotice(copy.routeNoticePayslip(`KES ${formatKes(nextGross, false)}`));
        scrollToSection('statutory-math');
        return;
      }

      if (route.kind === 'kplc') {
        setMoneyTab('kplc');
        if (route.parsedKwh) setKplcKwh(Math.min(1500, Math.max(10, route.parsedKwh)));
        setRouteNotice(copy.routeNoticeKplc);
        scrollToSection('statutory-math');
        return;
      }

      // Honest abstention route
      if (route.refusalId) {
        setActiveRefusalId(route.refusalId);
        setCustomRefusalQuery(null);
      } else {
        setCustomRefusalQuery(route.customQuery);
      }
      setRouteNotice(copy.routeNoticeAbstain);
      scrollToSection('not-in-the-record');
    },
    [checksRemaining, copy, decrementCheck, grossSalaryKes, lang, scrollToSection],
  );

  const handleJumpToRegistry = useCallback(
    (registryId: string) => {
      setActiveRegistryId(registryId);
      scrollToSection('registries');
    },
    [scrollToSection],
  );

  const handleMobileAskClick = () => {
    if (window.scrollY < 420 && inlineInputRef.current) {
      inlineInputRef.current.focus();
      inlineInputRef.current.scrollIntoView({
        behavior: isLite ? 'auto' : 'smooth',
        block: 'center',
      });
      return;
    }
    setMobileDeskOpen(true);
  };

  const anyDialogOpen =
    lightboxSpecimen !== null ||
    scanLoupeSpecimen !== null ||
    mobileDeskOpen ||
    atlasDialogOpen ||
    colophonDialogOpen;

  const navTargets = [
    { id: 'the-record', label: copy.navItems[0] },
    { id: 'county-atlas', label: copy.navItems[1] },
    { id: 'not-in-the-record', label: copy.navItems[2] },
    { id: 'statutory-math', label: copy.navItems[3] },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="min-h-screen bg-[#FBF9F5] text-[#0E1013]">
          {/* Sticky Opaque 56px Broadside Masthead */}
          <header className="sticky top-0 z-40 h-14 w-full border-b border-[#DCD5C9] bg-[#FBF9F5]">
            <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <a
                href="#the-record"
                className="flex min-h-[44px] shrink-0 items-center gap-2.5 text-[#0E1013]"
              >
                <WaxSealMark size={24} />
                <span className="font-display text-[1.15rem] font-bold tracking-[-0.02em] whitespace-nowrap">
                  {copy.brandName}
                </span>
              </a>

              <nav
                aria-label="Primary sections"
                className="hidden items-center gap-6 lg:flex"
              >
                {navTargets.map((item) => {
                  const isActive = activeNavId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`font-mono-tech relative flex h-14 items-center text-[11px] tracking-[0.04em] whitespace-nowrap transition-colors ${
                        isActive
                          ? 'font-semibold text-[#8C2D19]'
                          : 'font-medium text-[#3E434C] hover:text-[#8C2D19]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#8C2D19]"
                        />
                      )}
                    </a>
                  );
                })}
              </nav>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLang((l) => (l === 'en' ? 'sw' : 'en'))}
                  aria-label={copy.langSwitchAria}
                  className="font-mono-tech flex min-h-[44px] min-w-[68px] cursor-pointer items-center justify-center rounded-full border border-[#DCD5C9] bg-[#FFFFFF] px-3 text-[11px] font-semibold text-[#0E1013] hover:border-[#0E1013]"
                >
                  <span className={lang === 'en' ? 'text-[#8C2D19]' : 'text-[#5C626E]'}>EN</span>
                  <span className="mx-1 text-[#DCD5C9]" aria-hidden="true">
                    |
                  </span>
                  <span className={lang === 'sw' ? 'text-[#8C2D19]' : 'text-[#5C626E]'}>SW</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-pressed={soundEnabled}
                  aria-label={copy.soundAria}
                  className="font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#DCD5C9] bg-[#FFFFFF] px-2.5 text-[11px] font-medium whitespace-nowrap text-[#3E434C] hover:border-[#0E1013] hover:text-[#0E1013]"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#8C2D19]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[#5C626E]" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {soundEnabled ? copy.soundOn : copy.soundOff}
                  </span>
                </button>
              </div>
            </div>
            {/* Hairline terracotta reading progress bar */}
            <span
              ref={progressBarRef}
              aria-hidden="true"
              className="masthead-progress-bar pointer-events-none block h-[2px] w-full bg-[#8C2D19]"
              style={{ transform: 'scaleX(0)' }}
            />
          </header>

          {/* 7-Section Broadside Archive */}
          <main className="pb-[88px] md:pb-0">
            <HeroProofStage
              copy={copy}
              lang={lang}
              activeSpecimenId={activeSpecimenId}
              onSelectSpecimen={(id) => {
                setActiveSpecimenId(id);
                setRouteNotice(null);
              }}
              onSubmitQuery={handleRouteQuery}
              checksRemaining={checksRemaining}
              routeNotice={routeNotice}
              soundEnabled={soundEnabled}
              isLite={isLite}
              onOpenLightbox={setLightboxSpecimen}
              onOpenScanLoupe={setScanLoupeSpecimen}
              inlineInputRef={inlineInputRef}
            />

            <ManifestoStrip
              copy={copy}
              isLite={isLite}
              onJumpToRegistry={handleJumpToRegistry}
            />

            <CountyFiscalAtlas
              copy={copy}
              lang={lang}
              selectedCountyCode={selectedCountyCode}
              onSelectCounty={setSelectedCountyCode}
              canUse3D={canUse3D}
              isLite={isLite}
              soundEnabled={soundEnabled}
              onDialogStateChange={setAtlasDialogOpen}
            />

            <AbstentionBand
              copy={copy}
              lang={lang}
              activeRefusalId={activeRefusalId}
              onSelectRefusal={(id) => {
                setActiveRefusalId(id);
                setCustomRefusalQuery(null);
              }}
              customQuery={customRefusalQuery}
              soundEnabled={soundEnabled}
              isLite={isLite}
            />

            <PayslipCalculator
              copy={copy}
              lang={lang}
              activeTab={moneyTab}
              onChangeTab={setMoneyTab}
              grossSalaryKes={grossSalaryKes}
              onChangeGrossSalary={setGrossSalaryKes}
              kplcKwh={kplcKwh}
              onChangeKplcKwh={setKplcKwh}
              isLite={isLite}
            />

            <RegistryAccessFaq
              copy={copy}
              lang={lang}
              activeRegistryId={activeRegistryId}
              onSelectRegistry={setActiveRegistryId}
              isLite={isLite}
            />

            <ClosingColophon
              copy={copy}
              lang={lang}
              onToggleLang={() => setLang((l) => (l === 'en' ? 'sw' : 'en'))}
              onSubmitQuery={handleRouteQuery}
              onJumpToSection={scrollToSection}
              onDialogStateChange={setColophonDialogOpen}
              isLite={isLite}
            />
          </main>

          {/* Single Mobile Bottom Pill (<768px only; hidden whenever a dialog is open) */}
          {!anyDialogOpen && (
            <div
              className="fixed right-0 left-0 z-30 flex justify-center md:hidden"
              style={{ bottom: 'max(12px, env(safe-area-inset-bottom))' }}
            >
              <button
                type="button"
                onClick={handleMobileAskClick}
                className="font-mono-tech mobile-ask-pill min-h-[48px] cursor-pointer rounded-full border border-[#0E1013] bg-[#8C2D19] px-6 text-[13px] font-semibold tracking-[0.02em] text-[#FDFBF7] hover:bg-[#641E10]"
                style={{ boxShadow: '0 2px 0 rgba(14, 16, 19, 0.35)' }}
              >
                {copy.mobileAskPill}
              </button>
            </div>
          )}

          {/* Overlays */}
          <TearOffLightbox
            specimen={lightboxSpecimen}
            onClose={() => setLightboxSpecimen(null)}
            copy={copy}
            lang={lang}
            soundEnabled={soundEnabled}
            isLite={isLite}
          />

          <ScanLoupeDialog
            specimen={scanLoupeSpecimen}
            onClose={() => setScanLoupeSpecimen(null)}
            copy={copy}
          />

          <MobileClaimDeskDialog
            open={mobileDeskOpen}
            onClose={() => setMobileDeskOpen(false)}
            copy={copy}
            lang={lang}
            checksRemaining={checksRemaining}
            onSubmitQuery={handleRouteQuery}
          />
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}

export default App;
