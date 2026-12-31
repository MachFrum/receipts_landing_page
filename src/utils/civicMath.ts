import {
  COUNTY_FISCAL_RECORDS,
  type CountyFiscalRecord,
} from '../data/countyOagData';
import { type Verdict } from '../data/realLandingData';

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

export const VERDICT_HEX: Record<Verdict, string> = {
  Supported: '#1F6B45',
  Contradicted: '#8C2D19',
  'Missing Context': '#8A560F',
  Unverified: '#4D5562',
  'On the Record': '#0A6C74',
};

export type ComposerMode = 'CHECK' | 'LOOK UP' | 'EXPLAIN';

export function detectComposerMode(rawQuery: string): ComposerMode {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 'CHECK';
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
