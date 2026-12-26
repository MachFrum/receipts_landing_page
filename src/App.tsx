import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { AbstentionBand } from './components/AbstentionBand';
import { WaxSealMark } from './components/BroadsideMarks';
import { CommandHud } from './components/CommandHud';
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

const CHAPTER_IDS = [
  'proof-stage',
  'county-atlas',
  'not-in-the-record',
  'payslip-tape',
] as const;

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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [exportSignal, setExportSignal] = useState(0);
  const [exportBusy, setExportBusy] = useState(false);

  const [reducedMotion, setReducedMotion] = useState<boolean>(detectPrefersReducedMotion);
  const [nativeSaveData] = useState<boolean>(detectNativeSaveData);

  const askInputRef = useRef<HTMLInputElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const interludeRef = useRef<HTMLElement | null>(null);

  const staticMode = reducedMotion || nativeSaveData;
  const copy = UI_COPY[lang];

  // Top whisper-thin reading-progress rail
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  // Scroll-linked motion for Gazette Terracotta Editorial Statement Interlude
  const { scrollYProgress: interludeScroll } = useScroll({
    target: interludeRef,
    offset: ['start end', 'end start'],
  });
  const interludeScale = useTransform(interludeScroll, [0, 0.5, 1], [0.95, 1, 0.98]);
  const interludeY = useTransform(interludeScroll, [0, 0.5, 1], [28, 0, -24]);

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

  // Conditional Lenis inertial smooth scrolling (disabled under prefers-reduced-motion / Save-Data)
  useEffect(() => {
    if (staticMode || typeof window === 'undefined') {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [staticMode]);

  // Global Cmd/Ctrl+K shortcut for floating Ask command drawer + Escape close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen((open) => !open);
      } else if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const scrollToElement = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current && !staticMode) {
        lenisRef.current.scrollTo(el, { offset: -12 });
      } else {
        el.scrollIntoView({ behavior: staticMode ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [staticMode],
  );

  const handleSelectSpecimen = (id: string) => {
    setActiveSpecimenId(id);
    setHeroAnimKey((k) => k + 1);
    setRouteNotice(null);
    if (window.scrollY > window.innerHeight * 0.7) {
      scrollToElement('proof-stage');
    }
  };

  const handleReplayStamp = useCallback(() => {
    setHeroAnimKey((k) => k + 1);
  }, []);

  const handleTogglePinCounty = (code: string) => {
    setPinnedCountyCode((prev) => (prev === code ? null : code));
  };

  const handleSelectAbstention = (id: string) => {
    setCustomAbstentionQuery(null);
    setActiveAbstentionId(id);
    setAbstainAnimKey((k) => k + 1);
  };

  const handleSubmitQuery = (query: string) => {
    const nextCount = checksUsed + 1;
    setChecksUsed(nextCount);
    try {
      window.sessionStorage.setItem(SESSION_CHECKS_KEY, String(nextCount));
    } catch {
      // Ignore privacy/quota storage errors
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

  const handleTriggerExportFromHud = () => {
    if (window.scrollY > window.innerHeight * 0.75) {
      scrollToElement('proof-stage');
    }
    setExportSignal((s) => s + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh w-full bg-[#FBF9F5]">
        {/* Whisper-thin 2px terracotta reading-progress rail */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: staticMode ? scrollYProgress : smoothProgress }}
          className="fixed top-0 left-0 right-0 z-50 h-[2.5px] origin-left bg-[#8C2D19]"
        />

        {/* Minimal Floating Top Bar — sleek, airy, <=50px height */}
        <header className="pointer-events-none fixed inset-x-0 top-3 z-30 px-3 sm:px-6 lg:px-10">
          <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4">
            <a
              href="#proof-stage"
              onClick={(e) => {
                e.preventDefault();
                scrollToElement('proof-stage');
              }}
              className="hud-glass-light pointer-events-auto inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full pr-4 pl-2 text-[#0E1013] no-underline"
            >
              <WaxSealMark size={24} />
              <span className="font-display text-[1rem] font-bold tracking-[-0.015em] whitespace-nowrap sm:text-[1.1rem]">
                {copy.brandName}
              </span>
            </a>

            {/* Compact desktop chapter folio jump links */}
            <nav
              aria-label="Chapters"
              className="hud-glass-light pointer-events-auto hidden items-center gap-1 rounded-full px-1.5 py-1 lg:flex"
            >
              {CHAPTER_IDS.map((id, idx) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToElement(id);
                  }}
                  className="font-mono-tech rounded-full px-3 py-1.5 text-[11px] font-medium text-[#3E424B] whitespace-nowrap transition-colors hover:bg-[#0E1013]/6 hover:text-[#0E1013]"
                >
                  {copy.chapterNames[idx]}
                </a>
              ))}
            </nav>

            {/* EN | SW language switch + Desk Sound toggle */}
            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
              <div
                role="group"
                aria-label={copy.langSwitchAria}
                className="hud-glass-light inline-flex items-center rounded-full p-0.5"
              >
                {(['en', 'sw'] as const).map((code) => {
                  const isActive = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setLang(code)}
                      className={`font-mono-tech min-h-[38px] min-w-[38px] cursor-pointer rounded-full px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#0E1013] text-[#FBF9F5]'
                          : 'text-[#3E424B] hover:text-[#0E1013]'
                      }`}
                    >
                      {code.toUpperCase()}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-pressed={soundEnabled}
                aria-label={copy.soundAria}
                onClick={() => setSoundEnabled((prev) => !prev)}
                className={`font-mono-tech inline-flex min-h-[42px] min-w-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  soundEnabled
                    ? 'bg-[#8C2D19] text-[#FDFBF7] shadow-md'
                    : 'hud-glass-light text-[#3E424B] hover:text-[#0E1013]'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {soundEnabled ? copy.soundOn : copy.soundOff}
                </span>
              </button>
            </div>
          </div>
        </header>

        <main>
          {/* Chapter 01 — Sunlit Architectural Hero & Elevated Light-Table Proof Stage */}
          <HeroProofStage
            copy={copy}
            lang={lang}
            activeSpecimenId={activeSpecimenId}
            animKey={heroAnimKey}
            soundEnabled={soundEnabled}
            staticMode={staticMode}
            onReplayStamp={handleReplayStamp}
            exportSignal={exportSignal}
            onExportBusyChange={setExportBusy}
          />

          {/* Full-Bleed Gazette Terracotta Editorial Statement Interlude (Loopsii color wipe) */}
          <section
            ref={interludeRef}
            aria-label="Editorial principle"
            className="relative w-full overflow-hidden bg-[#8C2D19] py-20 text-[#FDFBF7] sm:py-28 lg:py-32"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(ellipse 75% 70% at 80% 20%, rgba(253, 251, 247, 0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 60% at 15% 85%, rgba(11, 13, 16, 0.24) 0%, transparent 60%)',
              }}
            />
            <motion.div
              style={staticMode ? undefined : { scale: interludeScale, y: interludeY }}
              className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10"
            >
              <p className="font-mono-tech text-[11px] font-medium tracking-[0.08em] text-[#FDFBF7]/75">
                {copy.heroTruthLine}
              </p>
              <h2 className="font-display interlude-statement mt-4 max-w-5xl font-semibold text-[#FDFBF7]">
                {copy.interludePrefix}{' '}
                <span className="font-display-italic font-normal text-[#F5DFC2]">
                  {copy.interludeEmphasis}
                </span>{' '}
                {copy.interludeSuffix}
              </h2>
            </motion.div>
          </section>

          {/* Chapter 02 — Wide Asymmetric 47-County Fiscal Atlas */}
          <CountyFiscalAtlas
            copy={copy}
            selectedCountyCode={selectedCountyCode}
            onSelectCounty={setSelectedCountyCode}
            pinnedCountyCode={pinnedCountyCode}
            onTogglePinCounty={handleTogglePinCounty}
            onClearPinned={() => setPinnedCountyCode(null)}
            staticMode={staticMode}
          />

          {/* Chapter 03 — Full-Bleed Deep Obsidian Silence Curtain */}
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

          {/* Chapter 04 — Wide Sculpted Payslip Stage */}
          <PayslipCalculator
            copy={copy}
            grossSalaryKes={grossSalaryKes}
            onChangeGrossSalary={setGrossSalaryKes}
            staticMode={staticMode}
          />
        </main>

        {/* Chapter 05 — Broadside Colophon with pb-28+ clearance for Floating Bottom HUD */}
        <footer className="border-t border-[#DDD6C8] bg-[#F6F2EA] pt-14 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:pt-16">
          <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono-tech text-[11.5px] leading-[1.7] tracking-[0.04em] text-[#3E424B]">
                  Hansard · Kenya Gazette · OAG · COB · Kenya Law · 47 Counties · 290 Constituencies · EN / SW
                </p>
                <p className="font-mono-tech mt-3 text-[11px] text-[#6B707B]">
                  {copy.band4Colophon}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="font-mono-tech inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0E1013] px-6 text-[12px] font-semibold text-[#FBF9F5] whitespace-nowrap transition-colors hover:bg-[#8C2D19]"
              >
                {copy.band4Cta}
              </button>
            </div>

            <details className="mt-6 max-w-2xl border-t border-[#DDD6C8] pt-3">
              <summary className="civic-summary font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center text-[12px] text-[#3E424B] underline decoration-[#8C2D19]/60 underline-offset-4 hover:text-[#0E1013]">
                {copy.band4PartnerLink}
              </summary>
              <div className="mt-2 rounded-[6px] border border-[#DDD6C8] bg-[#FDFBF7] px-5 py-4">
                <p className="font-display text-[1.1rem] font-semibold text-[#0E1013]">
                  {copy.band4PartnerTitle}
                </p>
                <p className="mt-1.5 text-[0.95rem] leading-[1.58] text-[#3E424B]">
                  {copy.band4PartnerBody}
                </p>
              </div>
            </details>
          </div>
        </footer>

        {/* Floating Frosted-Glass Bottom Command Capsule (Zero HUD) */}
        <CommandHud
          copy={copy}
          activeSpecimenId={activeSpecimenId}
          onSelectSpecimen={handleSelectSpecimen}
          drawerOpen={drawerOpen}
          onSetDrawerOpen={setDrawerOpen}
          onSubmitQuery={handleSubmitQuery}
          onTriggerExport={handleTriggerExportFromHud}
          exportBusy={exportBusy}
          checksUsed={checksUsed}
          routeNotice={routeNotice}
          staticMode={staticMode}
          askInputRef={askInputRef}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
