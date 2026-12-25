import {
  COUNTY_FISCAL_RECORDS,
  type CountyFiscalRecord,
} from '../data/countyOagData';
import {
  PAYE_BANDS,
  PAYSLIP_RATES,
  type Verdict,
} from '../data/realLandingData';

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

export function formatKesCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '−' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}KES ${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}KES ${(abs / 1_000_000).toFixed(1)}M`;
  }
  return `${sign}KES ${formatKes(abs, false)}`;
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

export const VERDICT_HEX: Record<Verdict, string> = {
  Supported: '#1F6B45',
  Contradicted: '#8C2D19',
  'Missing Context': '#9A6314',
  Unverified: '#4D5562',
  'On the Record': '#0D5C63',
};

export type QueryRouteResult =
  | { kind: 'hero'; specimenId: string }
  | { kind: 'county'; countyCode: string }
  | { kind: 'payslip'; parsedGrossKes?: number }
  | { kind: 'abstain'; abstentionId?: string; customQuery: string };

export function matchQueryToRealRoute(rawQuery: string): QueryRouteResult {
  const trimmed = rawQuery.trim();
  const q = trimmed.toLowerCase();

  // Check real abstention queries first so e.g. "EPRA January 2026" or "Nairobi 2023/24" abstain honestly
  if (
    (q.includes('epra') && (q.includes('2026') || q.includes('jan'))) ||
    (q.includes('fuel') && q.includes('january 2026'))
  ) {
    return { kind: 'abstain', abstentionId: 'abstain-epra-jan-2026', customQuery: trimmed };
  }
  if (
    (q.includes('nairobi') && (q.includes('2023/24') || q.includes('2024/25'))) ||
    (q.includes('osr') && q.includes('2023/24'))
  ) {
    return { kind: 'abstain', abstentionId: 'abstain-nairobi-osr-2324', customQuery: trimmed };
  }
  if (
    q.includes('sexual offences') ||
    q.includes('kura') ||
    q.includes('wabunge') ||
    q.includes('30 septemba')
  ) {
    return { kind: 'abstain', abstentionId: 'abstain-hansard-sw', customQuery: trimmed };
  }

  // Payslip / statutory arithmetic queries
  if (
    q.includes('salary') ||
    q.includes('payslip') ||
    q.includes('paye') ||
    q.includes('sha') ||
    q.includes('shif') ||
    q.includes('housing levy') ||
    q.includes('nssf') ||
    q.includes('net pay') ||
    q.includes('take home') ||
    q.includes('mshahara') ||
    q.includes('makato')
  ) {
    const cleaned = trimmed.replace(/,/g, '');
    const kMatch = cleaned.match(/\b(\d{2,3})\s*k\b/i);
    const numMatch = cleaned.match(/\b(\d{5,6})\b/);
    let parsedGrossKes: number | undefined;
    if (kMatch) {
      const val = Number(kMatch[1]) * 1000;
      if (val >= PAYSLIP_RATES.minGrossKes && val <= PAYSLIP_RATES.maxGrossKes) {
        parsedGrossKes = val;
      }
    } else if (numMatch) {
      const val = Number(numMatch[1]);
      if (val >= PAYSLIP_RATES.minGrossKes && val <= PAYSLIP_RATES.maxGrossKes) {
        parsedGrossKes = val;
      }
    }
    return { kind: 'payslip', parsedGrossKes };
  }

  // Real hero specimen matches
  if (
    q.includes('housing') ||
    q.includes('200,000') ||
    q.includes('200000') ||
    q.includes('3,611') ||
    q.includes('3611') ||
    q.includes('nyumba')
  ) {
    return { kind: 'hero', specimenId: 'q24-affordable-housing' };
  }
  if (
    q.includes('epra') ||
    q.includes('342') ||
    q.includes('kwh') ||
    q.includes('electricity') ||
    q.includes('fuel energy') ||
    q.includes('umeme')
  ) {
    return { kind: 'hero', specimenId: 'q11-epra-fuel-charge' };
  }
  if (
    (q.includes('nairobi') && (q.includes('10.56') || q.includes('18.28') || q.includes('shortfall') || q.includes('own-source') || q.includes('osr')))
  ) {
    return { kind: 'hero', specimenId: 'q23-nairobi-osr' };
  }

  // Match any of the 47 Kenyan counties by name or 3-digit code
  const matchedCounty: CountyFiscalRecord | undefined = COUNTY_FISCAL_RECORDS.find((c) => {
    const cname = c.name.toLowerCase();
    const baseName = cname.replace(/\s+city$/, '');
    return (
      q.includes(cname) ||
      (baseName.length >= 4 && q.includes(baseName)) ||
      new RegExp(`\\b${c.code}\\b`).test(q)
    );
  });
  if (matchedCounty) {
    return { kind: 'county', countyCode: matchedCounty.code };
  }

  // Honest abstention for anything outside the curated index
  return { kind: 'abstain', customQuery: trimmed };
}

export function buildCitationText(params: {
  verdict: Verdict;
  claim: string;
  quote: string;
  sourceTitle: string;
  pageAnchor: string;
}): string {
  const anchorSuffix = params.pageAnchor.startsWith('#')
    ? ` (${params.pageAnchor})`
    : ` — ${params.pageAnchor}`;
  return [
    `[${params.verdict.toUpperCase()}] "${params.claim}"`,
    `Record: "${params.quote}"`,
    `Source: ${params.sourceTitle}${anchorSuffix}`,
    'Kenya Receipts · kenyareceipts.com',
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
