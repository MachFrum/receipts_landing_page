import { useEffect, useState } from 'react';

export type FidelityTier = 'rich' | 'standard' | 'lite';

interface NetworkConnection {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

const DISABLE_3D_SESSION_KEY = 'kr_disable_3d';
const SOFTWARE_GL_RE = /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Microsoft Basic/i;

function is3DDisabledForSession(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(DISABLE_3D_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function mark3DRuntimeFallback(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(DISABLE_3D_SESSION_KEY, '1');
    }
  } catch {
    // Ignore storage errors in restricted/private contexts
  }
}

function probeWebGl2Hardware(): { hasWebGl2: boolean; isSoftwareGl: boolean } {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return { hasWebGl2: false, isSoftwareGl: false };
    let gpu = '';
    try {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      gpu = String(gl.getParameter(param) ?? '');
    } catch {
      gpu = '';
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      hasWebGl2: true,
      isSoftwareGl: Boolean(gpu) && SOFTWARE_GL_RE.test(gpu),
    };
  } catch {
    return { hasWebGl2: false, isSoftwareGl: false };
  }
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

  if (is3DDisabledForSession()) {
    return 'standard';
  }

  const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const hasGoodRam = typeof deviceMem !== 'number' || deviceMem >= 4;

  const cpuCores = navigator.hardwareConcurrency;
  const hasEnoughCores = typeof cpuCores !== 'number' || cpuCores >= 4;

  const { hasWebGl2, isSoftwareGl } = probeWebGl2Hardware();

  if (hasWebGl2 && !isSoftwareGl && hasGoodRam && hasEnoughCores) {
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
