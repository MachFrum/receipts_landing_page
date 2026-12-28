import {
  COUNTY_FISCAL_RECORDS,
  type CountyFiscalRecord,
} from '../data/countyOagData';
import {
  KPLC_FUEL_CHARGE,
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

export function computeKplcFuelCharge(kwh: number): number {
  const safe = Number.isFinite(kwh) ? Math.max(0, kwh) : 0;
  return round2(safe * KPLC_FUEL_CHARGE.ratePerKwhKes);
}

export const VERDICT_HEX: Record<Verdict, string> = {
  Supported: '#1F6B45',
  Contradicted: '#8C2D19',
  'Missing Context': '#8A560F',
  Unverified: '#4D5562',
  'On the Record': '#0A6C74',
};

export type ComposerMode = 'CHECK' | 'LOOK UP' | 'COMPUTE' | 'EXPLAIN';

export function detectComposerMode(rawQuery: string): ComposerMode {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 'CHECK';
  if (
    q.includes('salary') ||
    q.includes('payslip') ||
    q.includes('paye') ||
    q.includes('nssf') ||
    q.includes('sha') ||
    q.includes('kwh') ||
    q.includes('mshahara') ||
    q.includes('calculate') ||
    q.includes('compute')
  ) {
    return 'COMPUTE';
  }
  if (
    q.startsWith('why') ||
    q.startsWith('how does') ||
    q.includes('explain') ||
    q.includes('what is') ||
    q.includes('kwa nini')
  ) {
    return 'EXPLAIN';
  }
  if (
    COUNTY_FISCAL_RECORDS.some((c) => {
      const name = c.name.toLowerCase();
      return q.includes(name) || new RegExp(`\\b${c.code}\\b`).test(q);
    }) &&
    !q.includes('shortfall') &&
    !q.includes('10.56')
  ) {
    return 'LOOK UP';
  }
  return 'CHECK';
}

export type QueryRouteResult =
  | { kind: 'hero'; specimenId: string }
  | { kind: 'county'; countyCode: string }
  | { kind: 'payslip'; parsedGrossKes?: number }
  | { kind: 'kplc'; parsedKwh?: number }
  | { kind: 'abstain'; refusalId?: string; customQuery: string };

export function matchQueryToRealRoute(rawQuery: string): QueryRouteResult {
  const trimmed = rawQuery.trim();
  const q = trimmed.toLowerCase();

  // Check explicit abstention cases first (future tariff, un-tabled FY 2025/26 audit, viral rumor)
  if (
    q.includes('next month') ||
    (q.includes('epra') && (q.includes('2026') || q.includes('jan') || q.includes('mwezi ujao')))
  ) {
    return { kind: 'abstain', refusalId: 'abstain-epra-next-month', customQuery: trimmed };
  }
  if (q.includes('nairobi') && (q.includes('2025/26') || q.includes('2023/24') || q.includes('2024/25'))) {
    return { kind: 'abstain', refusalId: 'abstain-nairobi-osr-2526', customQuery: trimmed };
  }
  if (q.includes('whatsapp') || q.includes('viral') || q.includes('state house') || q.includes('payout')) {
    return { kind: 'abstain', refusalId: 'abstain-viral-social-claim', customQuery: trimmed };
  }

  // Payslip / statutory arithmetic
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

  // KPLC fuel energy cost charge compute
  if ((q.includes('kplc') || q.includes('token') || q.includes('units')) && q.match(/\d+/)) {
    const kwhMatch = q.match(/(\d{2,4})\s*kwh/);
    const num = kwhMatch ? Number(kwhMatch[1]) : undefined;
    return { kind: 'kplc', parsedKwh: num };
  }

  // Hero 3 verified specimens
  if (
    q.includes('housing') ||
    q.includes('200,000') ||
    q.includes('200000') ||
    q.includes('3,611') ||
    q.includes('3611') ||
    q.includes('1.81') ||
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
    q.includes('nairobi') &&
    (q.includes('10.56') || q.includes('18.28') || q.includes('shortfall') || q.includes('42%') || q.includes('own-source') || q.includes('osr'))
  ) {
    return { kind: 'hero', specimenId: 'q23-nairobi-osr' };
  }

  // Match any of the 47 Kenyan counties by name or 3-digit code (including Isiolo 011 & Mombasa 001)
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
  shareUrl?: string;
}): string {
  const anchorSuffix = params.pageAnchor.startsWith('#')
    ? ` (${params.pageAnchor})`
    : ` — ${params.pageAnchor}`;
  const lines = [
    `[${params.verdict.toUpperCase()}] "${params.claim}"`,
    `Record: "${params.quote}"`,
    `Source: ${params.sourceTitle}${anchorSuffix}`,
    params.shareUrl ? `Verify: ${params.shareUrl}` : 'Kenya Receipts · kenyareceipts.com',
  ];
  return lines.join('\n');
}

export function getReceiptDeepLink(specimenId: string): string {
  if (typeof window === 'undefined') {
    return `https://kenyareceipts.com/#receipt=${encodeURIComponent(specimenId)}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#receipt=${encodeURIComponent(specimenId)}`;
}
