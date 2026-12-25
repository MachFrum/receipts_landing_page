// Curated, primary-source-verified Kenyan landing-page specimens.
// Every quote and #page=N anchor is verified directly against official PDFs in the
// Kenya Receipts corpus (zero named politicians; institutional/fiscal/statutory only).

import type { Verdict } from './landingFixtures';

export interface HighlightRectPct {
  /** Percentage coordinates (0–100) relative to the cropped PDF proof image */
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface RealHeroSpecimen {
  id: string;
  tabLabel: string;
  verdict: Verdict;
  claim: string;
  redlineSpan?: string;
  speakerMeta: string;
  sourceTitle: string;
  docId: string;
  pageAnchor: string;
  printedPageLabel: string;
  verbatimQuote: string;
  verdictSummary: string;
  dateStr: string;
  proofCropUrl: string;
  proofCropAlt: string;
  highlightRects: HighlightRectPct[];
  tapeLines?: string[];
}

export interface RealAbstentionSpecimen {
  id: string;
  chipLabel: string;
  lang: 'en' | 'sw';
  query: string;
  whyAbstained: string;
  checkedSources: string[];
  closestRecordNote: string;
}

export const REAL_HERO_SPECIMENS: RealHeroSpecimen[] = [
  {
    id: 'q24-affordable-housing',
    tabLabel: 'Affordable Housing',
    verdict: 'Contradicted',
    claim: 'Government says it builds 200,000 affordable houses every year.',
    redlineSpan: '200,000 affordable houses every year',
    speakerMeta: 'National Housing Development Fund · Public Delivery Claim',
    sourceTitle:
      'Office of the Auditor-General — Report on National Government Funds (FY 2024/25)',
    docId: 'a-gs-report-on-national-government-funds-2024-2025-4',
    pageAnchor: '#page=81',
    printedPageLabel: 'OAG Report p. 65 (PDF #page=81)',
    verbatimQuote:
      '…underperformed on delivery of the affordable houses against set targets with only 3,611 units having been completed.',
    verdictSummary:
      'Contradicted by the Auditor-General on page 81: against the annual target of 200,000 units under the Fourth MTP, actual performance showed only 3,611 units completed.',
    dateStr: 'OAG FY 2024/25',
    proofCropUrl: '/media/proof-crops/q24-oag-housing-p81.webp',
    proofCropAlt:
      'Cropped scan of OAG Report on National Government Funds FY 2024/25, Section 227: Performance on Delivery of Affordable Houses',
    highlightRects: [
      { top: 65, left: 3, width: 94, height: 11 },
      { top: 75, left: 3, width: 34, height: 9 },
    ],
    tapeLines: [
      'ANNUAL_TARGET    = 200,000 units / year (4th MTP)',
      'ACTUAL_COMPLETED =   3,611 units (OAG Section 227)',
      'DELIVERY_SHARE   =   1.81% of annual target',
    ],
  },
  {
    id: 'q23-nairobi-osr',
    tabLabel: 'Nairobi Revenue',
    verdict: 'Missing Context',
    claim: 'Nairobi City County collected Kshs. 10.56 billion in own-source revenue in FY 2022/23.',
    redlineSpan: 'collected Kshs. 10.56 billion',
    speakerMeta: 'County Governments Revenue Funds · OAG Summary Table 4',
    sourceTitle:
      'Office of the Auditor-General — Combined Summary Report on County Governments Revenue Funds (FY 2022/23)',
    docId: 'combined-summary-report-county-governments-revenue-funds-2023-oag',
    pageAnchor: '#page=20',
    printedPageLabel: 'OAG Table 4, p. 8 (PDF #page=20)',
    verbatimQuote:
      'Nairobi City — Budgeted Amounts: Kshs. 18,277,834,347 · Actual Amounts: Kshs. 10,561,592,493 · Shortfall: Kshs. 7,716,241,854 (42%).',
    verdictSummary:
      'The Kshs. 10.56B collection figure matches OAG Table 4, but omits that Nairobi fell Kshs. 7.72B (42%) short of its Kshs. 18.28B own-source revenue budget — and received an adverse audit opinion (#page=229).',
    dateStr: 'OAG FY 2022/23',
    proofCropUrl: '/media/proof-crops/q23-oag-nairobi-osr-p20.webp',
    proofCropAlt:
      'Cropped scan of OAG County Governments Revenue Funds FY 2022/23 Table 4 showing Nairobi City budgeted vs actual own-source revenue',
    highlightRects: [{ top: 31, left: 3, width: 94, height: 7.5 }],
    tapeLines: [
      'BUDGETED_OSR = KES 18,277,834,347',
      'ACTUAL_OSR   = KES 10,561,592,493',
      'SHORTFALL    = KES  7,716,241,854 (42.2%)',
    ],
  },
  {
    id: 'q11-epra-fuel-charge',
    tabLabel: 'EPRA Electricity',
    verdict: 'Supported',
    claim:
      'EPRA set the Fuel Energy Cost Charge at +342 Kenya cents per kWh for December 2025 meter readings.',
    speakerMeta: 'Kenya Gazette Notice No. 19128 · Energy & Petroleum Regulatory Authority',
    sourceTitle: 'The Kenya Gazette — Vol. CXXVII No. 266 (24 December 2025)',
    docId: 'kenya-gazette-vol-cxxviino-266',
    pageAnchor: '#page=27',
    printedPageLabel: 'Kenya Gazette p. 9243 (PDF #page=27)',
    verbatimQuote:
      'Fuel Energy Cost Charge of Plus 342 Kenya cents per kWh for all meter readings to be taken in December 2025.',
    verdictSummary:
      'Supported verbatim by Kenya Gazette Notice No. 19128 published 24 December 2025 under Clause 1 of Part III of the Schedule of Tariffs 2023.',
    dateStr: 'Gazette Dec 2025',
    proofCropUrl: '/media/proof-crops/q11-gazette-epra-p27.webp',
    proofCropAlt:
      'Cropped scan of Kenya Gazette Vol. CXXVII No. 266 Gazette Notice No. 19128 setting EPRA Fuel Energy Cost Charge at Plus 342 Kenya cents per kWh',
    highlightRects: [{ top: 39, left: 3, width: 94, height: 9 }],
  },
];

export const REAL_ABSTENTION_SPECIMENS: RealAbstentionSpecimen[] = [
  {
    id: 'abstain-epra-jan-2026',
    chipLabel: 'EPRA fuel charge (Jan 2026)',
    lang: 'en',
    query: 'What fuel energy cost charge did EPRA set for January 2026?',
    whyAbstained:
      'Zero primary matches for January 2026. The indexed Kenya Gazette volume holds December 2025 (Gazette Notice No. 19128) only — Receipts refuses to extrapolate forward.',
    checkedSources: ['HANSARD', 'KENYA GAZETTE', 'OAG', 'COB', 'KENYA LAW'],
    closestRecordNote: 'Latest indexed EPRA notice: December 2025 (GN 19128, #page=27).',
  },
  {
    id: 'abstain-nairobi-osr-2324',
    chipLabel: 'Nairobi OSR (FY 2023/24)',
    lang: 'en',
    query: 'How much own-source revenue did Nairobi City County collect in FY 2023/24?',
    whyAbstained:
      'Zero audited primary matches for FY 2023/24 in the current OAG index. Audited county revenue figures on file cover FY 2022/23 only.',
    checkedSources: ['HANSARD', 'KENYA GAZETTE', 'OAG', 'COB', 'KENYA LAW'],
    closestRecordNote: 'Latest audited OAG county revenue report on file: FY 2022/23 (#page=20).',
  },
  {
    id: 'abstain-hansard-sw',
    chipLabel: 'Kura za Bunge (Kiswahili)',
    lang: 'sw',
    query:
      'Wabunge wangapi walipiga kura kupitisha Sexual Offences Amendment Bill tarehe 30 Septemba?',
    whyAbstained:
      'Zero vote tally recorded in the indexed Hansard. Debate was interrupted during Second Reading with no division tally recorded — Receipts will not invent a count.',
    checkedSources: ['HANSARD', 'KENYA GAZETTE', 'OAG', 'COB', 'KENYA LAW'],
    closestRecordNote: 'Hansard record shows interrupted Second Reading debate; no division tally.',
  },
];

export const PAYSLIP_STATUTORY_CITATIONS = [
  {
    id: 'nssf',
    label: 'NSSF (Year 4 · Feb 2026)',
    rule: 'Tier I 6% up to KES 9,000 + Tier II 6% up to KES 108,000 (allowable deduction)',
    statute: 'NSSF Act, 2013 · Third Schedule (Year 4 phase-in)',
  },
  {
    id: 'sha',
    label: 'SHA (2.75% of gross)',
    rule: '2.75% of gross monthly pay (allowable deduction under Tax Laws Amendment Act 2024)',
    statute: 'Social Health Insurance Act, 2023 · Reg. 17',
  },
  {
    id: 'ahl',
    label: 'Affordable Housing Levy (1.5%)',
    rule: '1.5% of gross monthly pay (allowable deduction under Tax Laws Amendment Act 2024)',
    statute: 'Affordable Housing Act, 2024 · Section 4',
  },
  {
    id: 'paye',
    label: 'PAYE (Progressive Bands − KES 2,400 Relief)',
    rule: '10% / 25% / 30% / 32.5% / 35% on taxable pay after NSSF, SHA & AHL',
    statute: 'Income Tax Act (Cap. 470) · Section 3 & Third Schedule',
  },
] as const;
