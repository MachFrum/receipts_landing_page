import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  COUNTY_LOOKUP_CELLS,
  PAYSLIP_RATES,
  SPECIMEN_RECEIPTS,
  type StarterClaim,
} from './data/landingFixtures';
import {
  StudioBar,
  type StudioTweaks,
  type TakeId,
} from './components/StudioBar';
import { TakeBroadside, type TakeViewProps } from './components/takes/TakeBroadside';
import { TakeDocket } from './components/takes/TakeDocket';
import { TakeSpecimen } from './components/takes/TakeSpecimen';
import {
  detectNativeSaveData,
  detectPrefersReducedMotion,
  matchQueryToSpecimen,
} from './utils/civicMath';
import { playStampThud } from './utils/deskAudio';

const CHECKS_STORAGE_KEY = 'kenya_receipts_demo_checks_v1';
const INITIAL_FREE_CHECKS = 3;

function readInitialChecks(): number {
  if (typeof window === 'undefined') return INITIAL_FREE_CHECKS;
  try {
    const raw = window.sessionStorage.getItem(CHECKS_STORAGE_KEY);
    if (raw === null) return INITIAL_FREE_CHECKS;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return INITIAL_FREE_CHECKS;
    return Math.max(0, Math.min(INITIAL_FREE_CHECKS, Math.floor(parsed)));
  } catch {
    return INITIAL_FREE_CHECKS;
  }
}

export function App() {
  const [activeTake, setActiveTake] = useState<TakeId>('A');
  const [claimText, setClaimText] = useState('');
  const [activeSpecimenId, setActiveSpecimenId] = useState<string>(SPECIMEN_RECEIPTS[0].id);
  const [submittedCustomClaim, setSubmittedCustomClaim] = useState<string | null>(null);
  const [selectedCounty, setSelectedCounty] = useState<string>(COUNTY_LOOKUP_CELLS[0].county);
  const [grossSalaryKes, setGrossSalaryKes] = useState<number>(PAYSLIP_RATES.defaultGrossKes);
  const [animKey, setAnimKey] = useState<number>(1);
  const [checksRemaining, setChecksRemaining] = useState<number>(readInitialChecks);

  const [nativeSaveData] = useState<boolean>(() => detectNativeSaveData());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => detectPrefersReducedMotion());

  const [tweaks, setTweaks] = useState<StudioTweaks>({
    paperWarmth: '#FBF9F5',
    ruleWeight: '1px',
    h1Scale: 1,
    motionSpeed: 1,
    saveDataSim: false,
    soundEnabled: false,
  });

  // Listen to prefers-reduced-motion changes live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const saveDataActive = nativeSaveData || tweaks.saveDataSim || reducedMotion;

  // Apply live Dev Tweaks CSS custom properties to document root
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-canvas', tweaks.paperWarmth);
    root.style.setProperty(
      '--bg-surface',
      tweaks.paperWarmth === '#FFFFFF'
        ? '#F5F4F0'
        : tweaks.paperWarmth === '#F7F3EA'
          ? '#EDE6D8'
          : '#F4EFE6',
    );
    root.style.setProperty('--rule-weight', tweaks.ruleWeight);
    root.style.setProperty('--h1-scale', String(tweaks.h1Scale));
    root.style.setProperty(
      '--motion-scale',
      saveDataActive ? '0' : String(tweaks.motionSpeed),
    );
    root.setAttribute('data-save-data', saveDataActive ? 'true' : 'false');
  }, [tweaks, saveDataActive]);

  // Persist demo checks count in sessionStorage
  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHECKS_STORAGE_KEY, String(checksRemaining));
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }, [checksRemaining]);

  const activeSpecimen = useMemo(
    () => SPECIMEN_RECEIPTS.find((item) => item.id === activeSpecimenId) ?? SPECIMEN_RECEIPTS[0],
    [activeSpecimenId],
  );

  const triggerStampFeedback = useCallback(
    (specimenId: string) => {
      setAnimKey((k) => k + 1);
      if (
        tweaks.soundEnabled &&
        !saveDataActive &&
        (specimenId === 'check-debt-service' || specimenId === 'abstain-unverified')
      ) {
        playStampThud();
      }
    },
    [tweaks.soundEnabled, saveDataActive],
  );

  const decrementChecks = useCallback(() => {
    setChecksRemaining((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  const handleResetChecks = useCallback(() => {
    setChecksRemaining(INITIAL_FREE_CHECKS);
  }, []);

  const handleSelectSpecimen = useCallback(
    (specimenId: string) => {
      setActiveSpecimenId(specimenId);
      setSubmittedCustomClaim(null);
      triggerStampFeedback(specimenId);
    },
    [triggerStampFeedback],
  );

  const handleSelectStarter = useCallback(
    (starter: StarterClaim) => {
      setClaimText(starter.label);
      setActiveSpecimenId(starter.specimenId);
      setSubmittedCustomClaim(
        starter.specimenId === 'abstain-unverified' ? starter.label : null,
      );
      if (starter.specimenId === 'lookup-county-cob') {
        setSelectedCounty('Nairobi');
      }
      if (starter.specimenId === 'compute-payslip-85k') {
        setGrossSalaryKes(PAYSLIP_RATES.defaultGrossKes);
      }
      decrementChecks();
      triggerStampFeedback(starter.specimenId);
    },
    [decrementChecks, triggerStampFeedback],
  );

  const handleSubmitClaim = useCallback(
    (rawQuery: string) => {
      const match = matchQueryToSpecimen(rawQuery);
      setActiveSpecimenId(match.specimenId);
      setSubmittedCustomClaim(
        match.specimenId === 'abstain-unverified' ? match.customClaim ?? rawQuery.trim() : null,
      );
      if (match.countyName) {
        setSelectedCounty(match.countyName);
      }
      if (match.parsedGrossKes) {
        setGrossSalaryKes(match.parsedGrossKes);
      }
      decrementChecks();
      triggerStampFeedback(match.specimenId);
    },
    [decrementChecks, triggerStampFeedback],
  );

  const handleChangeTweaks = useCallback((partial: Partial<StudioTweaks>) => {
    setTweaks((prev) => ({ ...prev, ...partial }));
  }, []);

  const sharedProps: TakeViewProps = {
    claimText,
    onClaimTextChange: setClaimText,
    onSubmitClaim: handleSubmitClaim,
    onSelectStarter: handleSelectStarter,
    activeSpecimen,
    submittedCustomClaim,
    animKey,
    selectedCounty,
    onSelectCounty: setSelectedCounty,
    grossSalaryKes,
    onGrossSalaryChange: setGrossSalaryKes,
    onSelectSpecimen: handleSelectSpecimen,
    checksRemaining,
    onResetChecks: handleResetChecks,
    saveDataActive,
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {activeTake === 'A' && <TakeBroadside {...sharedProps} />}
      {activeTake === 'B' && <TakeDocket {...sharedProps} />}
      {activeTake === 'C' && <TakeSpecimen {...sharedProps} />}

      <StudioBar
        activeTake={activeTake}
        onSelectTake={setActiveTake}
        tweaks={tweaks}
        onChangeTweaks={handleChangeTweaks}
      />
    </div>
  );
}

export default App;
