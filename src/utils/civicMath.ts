import {
  COUNTY_LOOKUP_CELLS,
  PAYE_BANDS,
  PAYSLIP_RATES,
  type CountyLookupCell,
  type Verdict,
} from '../data/landingFixtures';

export interface PayeBandBreakdown {
  label: string;
  rate: number;
  taxableSliceKes: number;
  taxKes: number;
}

export interface PayslipCalculation {
  grossKes: number;
  nssfTier1Kes: number;
  nssfTier2Kes: number;
  nssfTotalKes: number;
  shaKes: number;
  housingLevyKes: number;
  taxablePayKes: number;
  payeBeforeReliefKes: number;
  personalReliefKes: number;
  payeNetKes: number;
  totalDeductionsKes: number;
  netPayKes: number;
  effectiveDeductionPct: number;
  bandBreakdown: PayeBandBreakdown[];
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatKes(amount: number, showDecimals = true): string {
  return amount.toLocaleString('en-KE', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
}

export function computePayslip(rawGrossKes: number): PayslipCalculation {
  const grossKes = Number.isFinite(rawGrossKes) ? Math.max(0, round2(rawGrossKes)) : 0;

  const tier1Base = Math.min(grossKes, PAYSLIP_RATES.nssfTier1CapKes);
  const tier2Base = Math.max(
    0,
    Math.min(grossKes, PAYSLIP_RATES.nssfTier2CapKes) - PAYSLIP_RATES.nssfTier1CapKes,
  );
  const nssfTier1Kes = round2(tier1Base * PAYSLIP_RATES.nssfRate);
  const nssfTier2Kes = round2(tier2Base * PAYSLIP_RATES.nssfRate);
  const nssfTotalKes = round2(nssfTier1Kes + nssfTier2Kes);

  const shaKes = round2(grossKes * PAYSLIP_RATES.shaRate);
  const housingLevyKes = round2(grossKes * PAYSLIP_RATES.housingLevyRate);

  // Under Tax Laws (Amendment) Act 2024, NSSF, SHA, and AHL are allowable deductions before PAYE.
  const taxablePayKes = Math.max(0, round2(grossKes - nssfTotalKes - shaKes - housingLevyKes));

  let remaining = taxablePayKes;
  let grossTax = 0;
  const bandBreakdown: PayeBandBreakdown[] = [];

  for (const band of PAYE_BANDS) {
    if (remaining <= 0) break;
    const slice = band.limitKes === Infinity ? remaining : Math.min(remaining, band.limitKes);
    const taxKes = round2(slice * band.rate);
    grossTax = round2(grossTax + taxKes);
    bandBreakdown.push({
      label: band.label,
      rate: band.rate,
      taxableSliceKes: round2(slice),
      taxKes,
    });
    remaining = round2(remaining - slice);
  }

  const personalReliefKes = taxablePayKes > 0 ? PAYSLIP_RATES.personalReliefKes : 0;
  const payeNetKes = Math.max(0, round2(grossTax - personalReliefKes));
  const totalDeductionsKes = round2(nssfTotalKes + shaKes + housingLevyKes + payeNetKes);
  const netPayKes = Math.max(0, round2(grossKes - totalDeductionsKes));
  const effectiveDeductionPct = grossKes > 0 ? round2((totalDeductionsKes / grossKes) * 100) : 0;

  return {
    grossKes,
    nssfTier1Kes,
    nssfTier2Kes,
    nssfTotalKes,
    shaKes,
    housingLevyKes,
    taxablePayKes,
    payeBeforeReliefKes: grossTax,
    personalReliefKes,
    payeNetKes,
    totalDeductionsKes,
    netPayKes,
    effectiveDeductionPct,
    bandBreakdown,
  };
}

export const VERDICT_COLOR_VAR: Record<Verdict, string> = {
  Supported: 'var(--verdict-supported)',
  Contradicted: 'var(--verdict-contradicted)',
  'Missing Context': 'var(--verdict-missing)',
  Unverified: 'var(--verdict-unverified)',
  'On the Record': 'var(--verdict-recordonly)',
};

export interface QueryMatchResult {
  specimenId: string;
  countyName?: string;
  customClaim?: string;
  parsedGrossKes?: number;
}

export function matchQueryToSpecimen(rawQuery: string): QueryMatchResult {
  const trimmed = rawQuery.trim();
  const q = trimmed.toLowerCase();

  // Check if user mentioned a specific county in the 5-county lookup index
  const matchedCounty: CountyLookupCell | undefined = COUNTY_LOOKUP_CELLS.find((c) =>
    q.includes(c.county.toLowerCase()),
  );

  // Check for payslip / statutory arithmetic terms
  if (
    q.includes('salary') ||
    q.includes('payslip') ||
    q.includes('paye') ||
    q.includes('sha') ||
    q.includes('shif') ||
    q.includes('housing levy') ||
    q.includes('nssf') ||
    q.includes('net pay') ||
    q.includes('mshahara')
  ) {
    const numMatch = trimmed.replace(/,/g, '').match(/\b(\d{5,6})\b/);
    const parsedNum = numMatch ? Number(numMatch[1]) : undefined;
    const clampedGross =
      parsedNum && parsedNum >= PAYSLIP_RATES.minGrossKes && parsedNum <= PAYSLIP_RATES.maxGrossKes
        ? parsedNum
        : undefined;
    return {
      specimenId: 'compute-payslip-85k',
      parsedGrossKes: clampedGross,
      customClaim: trimmed,
    };
  }

  // Check for county budget lookup terms
  if (
    matchedCounty ||
    q.includes('county budget') ||
    q.includes('absorption') ||
    q.includes('development budget') ||
    q.includes('birr')
  ) {
    return {
      specimenId: 'lookup-county-cob',
      countyName: matchedCounty?.county ?? 'Nairobi',
      customClaim: trimmed,
    };
  }

  // Check for debt service fiscal claim
  if (
    q.includes('debt') ||
    q.includes('40%') ||
    q.includes('ordinary revenue') ||
    q.includes('deni')
  ) {
    return {
      specimenId: 'check-debt-service',
      customClaim: trimmed,
    };
  }

  // Honest abstention fallback for any query outside the 4 sample fixtures
  return {
    specimenId: 'abstain-unverified',
    customClaim: trimmed,
  };
}

export function buildCitationText(params: {
  verdict: Verdict;
  claim: string;
  quote: string;
  sourceTitle: string;
  pageAnchor: string;
}): string {
  const anchorSuffix =
    params.pageAnchor.startsWith('#') ? ` (${params.pageAnchor})` : ` — ${params.pageAnchor}`;
  return [
    `[${params.verdict.toUpperCase()}] "${params.claim}"`,
    `Record: "${params.quote}"`,
    `Source: ${params.sourceTitle}${anchorSuffix}`,
    'Kenya Receipts · Sample Receipts (UI Sandbox)',
  ].join('\n');
}

export function detectNativeSaveData(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

export function detectPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
