export type Verdict =
  | 'Supported'
  | 'Contradicted'
  | 'Missing Context'
  | 'Unverified'
  | 'On the Record';

export type DeskMode = 'Check' | 'Compute' | 'Look up' | 'Not in the Record';

export interface SpecimenReceipt {
  id: string;
  mode: DeskMode;
  verdict: Verdict;
  claim: string;
  wrongSpan?: string;
  correctionSpan?: string;
  speakerMeta: string;
  sourceTitle: string;
  docCode: string;
  pageAnchor: string;
  quote: string;
  verdictSummary: string;
  dateStr: string;
  tapeLines?: string[];
}

export interface StarterClaim {
  id: string;
  mode: DeskMode;
  label: string;
  specimenId: string;
  lang: 'en' | 'sw';
}

export interface CountyLookupCell {
  county: string;
  fiscalYear: string;
  approvedDevKesB: number;
  actualSpentKesB: number;
  absorptionPct: number;
  sourceTitle: string;
  pageAnchor: string;
  quote: string;
}

export interface PayeBand {
  label: string;
  limitKes: number;
  rate: number;
}

export const PAYSLIP_RATES = {
  defaultGrossKes: 85000,
  minGrossKes: 25000,
  maxGrossKes: 500000,
  stepKes: 5000,
  shaRate: 0.0275,
  housingLevyRate: 0.015,
  personalReliefKes: 2400,
  nssfTier1CapKes: 9000,
  nssfTier2CapKes: 108000,
  nssfRate: 0.06,
  effectiveLabel: 'Feb 2026 NSSF Year 4 · Tax Laws (Amendment) Act 2024',
  sourceTitle:
    'Kenya Income Tax Act (Cap. 470) · NSSF Act Year 4 (Feb 2026) · SHA Regulations 2024 · Affordable Housing Act 2024',
  pageAnchor: '#page=11',
} as const;

export const PAYE_BANDS: PayeBand[] = [
  { label: 'First KES 24,000', limitKes: 24000, rate: 0.1 },
  { label: 'Next KES 8,333', limitKes: 8333, rate: 0.25 },
  { label: 'Next KES 467,667', limitKes: 467667, rate: 0.3 },
  { label: 'Next KES 300,000', limitKes: 300000, rate: 0.325 },
  { label: 'Above KES 800,000', limitKes: Infinity, rate: 0.35 },
];

export const LANDING_COPY = {
  deskKicker: "Kenya's Civic Evidence Desk",
  editionLine:
    'Primary Records · Hansard · Kenya Gazette · Auditor-General · Controller of Budget · Kenya Law',
  headline: "Ask Kenya's public record. Get the receipt.",
  subLine:
    "The number, the exact page, and the missing piece — straight from Kenya's official record.",
  sandboxLabel: 'Sample Receipts (UI Sandbox)',
  sandboxNotice:
    'Demo mode uses sample fiscal fixtures. Queries outside the four samples honestly fall back to Not in the Record.',
  structuralTruth:
    'Sample Receipts (UI Sandbox) · Illustrative citations modeled on official Kenyan record formats.',
  askLabel: 'Check a public claim',
  askPlaceholder: 'Paste a speech quote, county budget figure, or payslip question…',
  askSubmit: 'Check this claim',
  openTryBadge: '3 free checks daily · No login required',
  howItWorks: [
    'Submit a Kenyan public claim in English or Kiswahili.',
    'Matched against primary record formats (Hansard, Kenya Gazette, OAG, COB, Kenya Law).',
    'Every verdict pairs structured arithmetic or a source quote with an explicit page anchor — or abstains.',
  ],
  footerNote:
    'Sample Receipts (UI Sandbox) demonstrates Kenya Receipts verification layouts across illustrative Kenyan fiscal and statutory records.',
} as const;

export const STARTER_CLAIMS: StarterClaim[] = [
  {
    id: 'starter-check',
    mode: 'Check',
    label: "Kenya's debt service is under 40% of ordinary revenue.",
    specimenId: 'check-debt-service',
    lang: 'en',
  },
  {
    id: 'starter-compute',
    mode: 'Compute',
    label: 'Calculate net pay, SHA (2.75%) and Housing Levy (1.5%) on KES 85,000.',
    specimenId: 'compute-payslip-85k',
    lang: 'en',
  },
  {
    id: 'starter-lookup',
    mode: 'Look up',
    label: 'How much of its FY 2024/25 development budget did Nairobi County absorb?',
    specimenId: 'lookup-county-cob',
    lang: 'en',
  },
  {
    id: 'starter-abstain',
    mode: 'Not in the Record',
    label: 'Je, kuna makubaliano ya siri ya msamaha wa Ksh 400M katika kaunti?',
    specimenId: 'abstain-unverified',
    lang: 'sw',
  },
];

export const COUNTY_LOOKUP_CELLS: CountyLookupCell[] = [
  {
    county: 'Nairobi',
    fiscalYear: 'FY 2024/25',
    approvedDevKesB: 14.32,
    actualSpentKesB: 4.51,
    absorptionPct: 31.5,
    sourceTitle: 'Controller of Budget — County Governments BIRR (FY 2024/25)',
    pageAnchor: '#page=241',
    quote:
      'Nairobi City County spent KES 4.51 billion on development programmes against an approved development budget of KES 14.32 billion, representing an absorption rate of 31.5 per cent.',
  },
  {
    county: 'Mombasa',
    fiscalYear: 'FY 2024/25',
    approvedDevKesB: 5.18,
    actualSpentKesB: 2.24,
    absorptionPct: 43.2,
    sourceTitle: 'Controller of Budget — County Governments BIRR (FY 2024/25)',
    pageAnchor: '#page=224',
    quote:
      'Mombasa County recorded development expenditure of KES 2.24 billion against an approved development allocation of KES 5.18 billion (43.2 per cent absorption).',
  },
  {
    county: 'Kisumu',
    fiscalYear: 'FY 2024/25',
    approvedDevKesB: 4.65,
    actualSpentKesB: 2.51,
    absorptionPct: 54.0,
    sourceTitle: 'Controller of Budget — County Governments BIRR (FY 2024/25)',
    pageAnchor: '#page=168',
    quote:
      'Kisumu County absorbed KES 2.51 billion out of KES 4.65 billion approved for development expenditure during the review period, translating to 54.0 per cent.',
  },
  {
    county: 'Nakuru',
    fiscalYear: 'FY 2024/25',
    approvedDevKesB: 6.94,
    actualSpentKesB: 4.02,
    absorptionPct: 57.9,
    sourceTitle: 'Controller of Budget — County Governments BIRR (FY 2024/25)',
    pageAnchor: '#page=253',
    quote:
      'Nakuru County reported development expenditure of KES 4.02 billion against an approved development budget of KES 6.94 billion, an absorption rate of 57.9 per cent.',
  },
  {
    county: 'Turkana',
    fiscalYear: 'FY 2024/25',
    approvedDevKesB: 5.82,
    actualSpentKesB: 3.19,
    absorptionPct: 54.8,
    sourceTitle: 'Controller of Budget — County Governments BIRR (FY 2024/25)',
    pageAnchor: '#page=318',
    quote:
      'Turkana County expended KES 3.19 billion on development projects against an approved development budget of KES 5.82 billion, representing 54.8 per cent absorption.',
  },
];

export const SPECIMEN_RECEIPTS: SpecimenReceipt[] = [
  {
    id: 'check-debt-service',
    mode: 'Check',
    verdict: 'Contradicted',
    claim: "Kenya's debt service is under 40% of ordinary revenue.",
    wrongSpan: 'under 40%',
    correctionSpan: '68.4% of ordinary revenue',
    speakerMeta: 'Public fiscal claim · National Treasury & COB Review',
    sourceTitle: 'National Government Budget Implementation Review Report (COB)',
    docCode: 'COB-NG-FY2023/24',
    pageAnchor: '#page=19',
    quote:
      'Total public debt service expenditure stood at KES 1,568.4 billion against ordinary revenue collections of KES 2,293.1 billion, representing 68.4 per cent of ordinary revenue.',
    verdictSummary:
      'Contradicted by the Controller of Budget national schedule on page 19: debt service absorbed 68.4% of ordinary revenue, not under 40%.',
    dateStr: 'COB FY2023/24',
    tapeLines: [
      'DEBT_SERVICE     = KES 1,568.40B',
      'ORDINARY_REVENUE = KES 2,293.10B',
      'RATIO            = 1568.40 / 2293.10 = 68.40%',
      'CLAIMED_CEILING  = < 40.00%  (GAP = +28.40 pp)',
    ],
  },
  {
    id: 'compute-payslip-85k',
    mode: 'Compute',
    verdict: 'On the Record',
    claim:
      'Statutory deductions on a KES 85,000 Kenyan gross salary include NSSF (Year 4), SHA (2.75%), Housing Levy (1.5%), and PAYE.',
    speakerMeta: 'Everyday Money · Deterministic Statutory Tape',
    sourceTitle: PAYSLIP_RATES.sourceTitle,
    docCode: 'KRA-NSSF4-2026',
    pageAnchor: PAYSLIP_RATES.pageAnchor,
    quote:
      'Under NSSF Year 4 (Feb 2026: Tier I KES 9,000, Tier II KES 108,000 at 6%), Social Health Insurance is 2.75% of gross pay and Affordable Housing Levy is 1.5%. All three statutory deductions reduce taxable income before progressive PAYE bands and KES 2,400 personal relief.',
    verdictSummary:
      'Computed deterministically in plain arithmetic from current Kenyan statutory rates — placed on the record without editorializing.',
    dateStr: 'Feb 2026 Rates',
    tapeLines: [
      'GROSS_PAY        = KES 85,000.00',
      'NSSF (TIER I+II) = KES  5,100.00',
      'SHA (2.75%)      = KES  2,337.50',
      'HOUSING (1.50%)  = KES  1,275.00',
      'TAXABLE_PAY      = KES 76,287.50',
      'PAYE (NET RELIEF)= KES 15,269.60',
      'NET_PAY          = KES 61,017.90',
    ],
  },
  {
    id: 'lookup-county-cob',
    mode: 'Look up',
    verdict: 'Supported',
    claim:
      'Nairobi County absorbed 31.5% of its FY 2024/25 approved development budget.',
    speakerMeta: 'County Budget Cell · 47 Counties Index',
    sourceTitle: COUNTY_LOOKUP_CELLS[0].sourceTitle,
    docCode: 'COB-CG-FY2024/25',
    pageAnchor: COUNTY_LOOKUP_CELLS[0].pageAnchor,
    quote: COUNTY_LOOKUP_CELLS[0].quote,
    verdictSummary:
      'Exact county development-absorption cell retrieved directly from the Controller of Budget FY 2024/25 table.',
    dateStr: 'COB FY2024/25',
  },
  {
    id: 'abstain-unverified',
    mode: 'Not in the Record',
    verdict: 'Unverified',
    claim:
      'A private memorandum between two county officials promised a Ksh 400M tax waiver.',
    speakerMeta: 'Unpublished correspondence claim',
    sourceTitle: 'No matching public record in OAG, COB, Hansard, or Kenya Gazette',
    docCode: 'ABSTAIN-00',
    pageAnchor: 'No archived record cited',
    quote:
      'Receipts does not guess or extrapolate from unarchived private correspondence.',
    verdictSummary:
      'Abstained honestly: no primary Kenyan public record in the sample sandbox supports or contradicts this claim.',
    dateStr: 'Abstention',
  },
];
