import { useEffect, useState } from 'react';

export type FidelityTier = 'rich' | 'standard' | 'lite';

interface NetworkConnection {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export function detectFidelityTier(): FidelityTier {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'standard';
  }

  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const conn = (navigator as Navigator & { connection?: NetworkConnection }).connection;
  const saveData = Boolean(conn?.saveData);
  const effType = conn?.effectiveType;
  const isSlowNet = effType === '2g' || effType === 'slow-2g';

  if (saveData || isSlowNet || reducedMotion) {
    return 'lite';
  }

  const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const hasGoodRam = typeof deviceMem !== 'number' || deviceMem >= 4;

  let hasWebGl2 = false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    hasWebGl2 = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    hasWebGl2 = false;
  }

  if (hasWebGl2 && hasGoodRam) {
    return 'rich';
  }
  return 'standard';
}

export function useFidelityTier(): {
  tier: FidelityTier;
  isLite: boolean;
  canUse3D: boolean;
} {
  const [tier, setTier] = useState<FidelityTier>(() => detectFidelityTier());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => {
      const next = detectFidelityTier();
      setTier(next);
      document.documentElement.setAttribute('data-fidelity', next);
    };
    sync();

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    mq?.addEventListener('change', sync);

    const conn = (navigator as Navigator & { connection?: NetworkConnection }).connection;
    conn?.addEventListener?.('change', sync);

    return () => {
      mq?.removeEventListener('change', sync);
      conn?.removeEventListener?.('change', sync);
    };
  }, []);

  return {
    tier,
    isLite: tier === 'lite',
    canUse3D: tier === 'rich',
  };
}
