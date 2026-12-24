export type Verdict =
  | 'Supported'
  | 'Contradicted'
  | 'Missing Context'
  | 'Unverified';

export type DeskMode = 'Check' | 'Compute' | 'Look up' | 'Not in the Record';

export interface SpecimenReceipt {
  id: string;
  mode: DeskMode;
  verdict: Verdict;
  claim: string;
  speakerMeta: string;
  sourceTitle: string;
  pageAnchor: string;
  quote: string;
  verdictSummary: string;
  dateStr: string;
  tapeLines?: string[];
}

export const LANDING_COPY = {
  deskKicker: "Kenya's Civic Evidence Desk",
  editionLine: 'Primary Records · Hansard · Kenya Gazette · Auditor-General · Kenya Law',
  headline: 'State the claim. Read the verbatim proof. Follow it where it leads.',
  subLine:
    'We check public statements against official Kenyan records and bring back the exact quote and page number.',
  askLabel: 'Check a public claim',
  askPlaceholder: 'Paste a speech quote, county figure, or budget claim…',
  askSubmit: 'Check this claim',
  howItWorks: [
    'Submit a Kenyan public claim in English or Kiswahili.',
    'We search primary official records (Hansard, Kenya Gazette, OAG, Kenya Law).',
    'Every verdict rests on verbatim quotes with exact page citations.',
  ],
  footerNote: 'Receipts checks claims against primary Kenyan records with verifiable citations.',
} as const;

export const STARTER_CLAIMS: string[] = [
  '46 out of 47 county governments submitted annual revenue statements for FY 2022/23.',
  'How much did Mombasa County spend on pending bills vs. approved development?',
  'Did the Finance Act gazette notice take effect before the court stay order?',
];

export const SPECIMEN_RECEIPTS: SpecimenReceipt[] = [
  {
    id: 'check-oag-46',
    mode: 'Check',
    verdict: 'Supported',
    claim:
      '46 out of 47 county governments submitted their annual revenue statements for the 2022/23 audit cycle.',
    speakerMeta: 'Public briefing · Nairobi · FY 2022/23 Audit Cycle',
    sourceTitle: 'Report of the Auditor-General on County Governments (FY 2022/23)',
    pageAnchor: '#page=14',
    quote:
      'Forty-six (46) county executives submitted their revenue statements within the statutory window; one county submitted after the close of audit fieldwork.',
    verdictSummary:
      'Confirmed by the primary audit schedule on page 14, with the late-submission footnote preserved verbatim.',
    dateStr: 'OAG FY2022/23',
  },
  {
    id: 'compute-cob-variance',
    mode: 'Compute',
    verdict: 'Missing Context',
    claim:
      'County absorption of development budgets rose by more than half year-on-year.',
    speakerMeta: 'Press statement · Controller of Budget Figures',
    sourceTitle: 'County Governments Budget Implementation Review Report (COB)',
    pageAnchor: '#page=27',
    quote:
      'Aggregate development expenditure reached KES 94.2B against an approved budget of KES 181.6B (51.9% absorption), compared to 44.1% in the prior period.',
    verdictSummary:
      'Absorption is 51.9% overall — an increase of 7.8 percentage points, not a >50% relative jump.',
    dateStr: 'COB FY2023/24',
    tapeLines: [
      'APPROVED_DEV = KES 181.60B',
      'ACTUAL_SPENT = KES  94.20B',
      'ABSORPTION   = 94.20 / 181.60 = 51.87%',
      'PRIOR_YEAR   = 44.10%  (DELTA = +7.77 pp)',
    ],
  },
  {
    id: 'lookup-gazette-cell',
    mode: 'Look up',
    verdict: 'Supported',
    claim:
      'Legal Notice No. 104 appointed the taskforce members for a 90-day term.',
    speakerMeta: 'Kenya Gazette · Vol. CXXVI',
    sourceTitle: 'The Kenya Gazette — Special Issue',
    pageAnchor: '#page=3',
    quote:
      'The Cabinet Secretary appoints the persons named in the Schedule to serve for a period of ninety (90) days from the date of publication.',
    verdictSummary:
      'Exact statutory term and effective date verified directly on Gazette page 3.',
    dateStr: 'Gazette #104',
  },
  {
    id: 'abstain-unverified',
    mode: 'Not in the Record',
    verdict: 'Unverified',
    claim:
      'A private memorandum between two county officials promised a Ksh 400M waiver.',
    speakerMeta: 'Unpublished correspondence claim',
    sourceTitle: 'No matching public record in OAG, COB, Hansard, or Kenya Gazette',
    pageAnchor: 'Abstained',
    quote:
      'Receipts does not guess or extrapolate from unarchived private correspondence.',
    verdictSummary:
      'Abstained honestly: no primary Kenyan public record in the corpus supports or contradicts this claim.',
    dateStr: 'Abstention',
  },
];
