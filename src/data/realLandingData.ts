// Curated, primary-source-verified Kenyan landing-page specimens, coverage counts,
// registries, FAQ, and statutory rates. Every quote and #page=N anchor is verified
// directly against official PDFs in the Kenya Receipts corpus (strictly institutional;
// zero named political actors).

export type Verdict =
  | 'Supported'
  | 'Contradicted'
  | 'Missing Context'
  | 'Unverified'
  | 'On the Record';

export interface HighlightRectPct {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface RealHeroSpecimen {
  id: string;
  deckIndex: string; // '01' | '02' | '03'
  tabLabel: string;
  tabLabelSw: string;
  verdict: Verdict;
  stampAngleDeg: number;
  claim: string;
  claimSw: string;
  redlineSpan?: string;
  speakerMeta: string;
  sourceTitle: string;
  docId: string;
  pageAnchor: string;
  printedPageLabel: string;
  verbatimQuote: string;
  swSummary: string;
  verdictSummary: string;
  secondaryCitationNote?: string;
  dateStr: string;
  proofCropUrl: string;
  proofCropAlt: string;
  proofCropWidth: number;
  proofCropHeight: number;
  highlightRects: HighlightRectPct[];
  tapeLines?: string[];
  /** Hard Rule 4 (REC-D47): published-only WhatsApp / public share gate */
  canShare: boolean;
}

export interface RefusalSpecimen {
  id: string;
  deckIndex: string;
  tabLabel: string;
  tabLabelSw: string;
  stampText: string;
  stampTextSw: string;
  query: string;
  querySw: string;
  whyAbstained: string;
  whyAbstainedSw: string;
  checkedSources: string[];
  closestRecordNote: string;
  closestRecordNoteSw: string;
  canShare: boolean;
}

export interface CoverageCounters {
  oag: number;
  county_budgets: number;
  treasury: number;
  gazette: number;
  hansard: number;
  knbs_moh: number;
  total_pages: number;
  filings: number;
}

export const COVERAGE_FALLBACK: CoverageCounters = {
  oag: 6999,
  county_budgets: 5198,
  treasury: 4965,
  gazette: 1319,
  hansard: 166,
  knbs_moh: 51,
  total_pages: 18698,
  filings: 93,
};

export interface RegistryEntry {
  id: string;
  num: string;
  name: string;
  nameSw: string;
  pages: number;
  dateSpan: string;
  anchorFormat: string;
  description: string;
  descriptionSw: string;
  sampleCitation: string;
  sourceDomain: string;
}

export const PRIMARY_REGISTRIES: RegistryEntry[] = [
  {
    id: 'oag',
    num: '01',
    name: 'OAG Audits',
    nameSw: 'Ukaguzi wa OAG',
    pages: 6999,
    dateSpan: 'FY 2015/16 – FY 2024/25',
    anchorFormat: 'PDF #page=N · Table & Section',
    description:
      'Combined summary and consolidated audit volumes from the Office of the Auditor-General covering National Government Funds and all 47 county revenue funds.',
    descriptionSw:
      'Ripoti za pamoja za ukaguzi kutoka Ofisi ya Mkaguzi Mkuu (OAG) zinazohusu Mifuko ya Serikali ya Kitaifa na mapato ya kaunti zote 47.',
    sampleCitation:
      'OAG National Government Funds FY 2024/25, Sec. 227 (#page=81) · County Revenue Funds FY 2022/23, Table 4 (#page=20).',
    sourceDomain: 'oagkenya.go.ke',
  },
  {
    id: 'cob',
    num: '02',
    name: 'Controller of Budget',
    nameSw: 'Mdhibiti wa Bajeti',
    pages: 5198,
    dateSpan: '2015 – 2026',
    anchorFormat: 'PDF #page=N · County Budget Tables',
    description:
      'County and national budget implementation review reports tracking Exchequer releases, absorption rates, and recurrent versus development expenditure.',
    descriptionSw:
      'Ripoti za utekelezaji wa bajeti za kaunti na taifa zinazofuatilia fedha zilizotolewa na viwango vya matumizi.',
    sampleCitation:
      'Controller of Budget Implementation Review Reports (FY 2025/26 county table extraction in progress).',
    sourceDomain: 'cob.go.ke',
  },
  {
    id: 'treasury',
    num: '03',
    name: 'National Treasury',
    nameSw: 'Hazina ya Kitaifa',
    pages: 4965,
    dateSpan: '2015 – 2026',
    anchorFormat: 'PDF #page=N · Programme Estimates',
    description:
      'Printed estimates of revenue and expenditure, Budget Policy Statements, and macroeconomic fiscal tables tabled before Parliament.',
    descriptionSw:
      'Makadirio yaliyochapishwa ya mapato na matumizi, Taarifa za Sera ya Bajeti, na majedwali ya uchumi yaliyowasilishwa Bungeni.',
    sampleCitation:
      'National Treasury Estimates of Revenue and Expenditure (FY 2015/16 – FY 2025/26).',
    sourceDomain: 'treasury.go.ke',
  },
  {
    id: 'gazette',
    num: '04',
    name: 'Kenya Gazette',
    nameSw: 'Gazeti la Kenya',
    pages: 1319,
    dateSpan: '2015 – Dec 2025',
    anchorFormat: 'Gazette Notice No. · #page=N',
    description:
      'Official published legal notices, statutory appointments, and regulatory tariff orders including Energy and Petroleum Regulatory Authority (EPRA) schedules.',
    descriptionSw:
      'Matangazo rasmi ya kisheria, uteuzi wa kikatiba, na amri za ushuru wa kawi ikiwemo ratiba za EPRA.',
    sampleCitation:
      'The Kenya Gazette Vol. CXXVII No. 266, Gazette Notice No. 19128 (24 Dec 2025, #page=27).',
    sourceDomain: 'kenyalaw.org / governmentprinter.go.ke',
  },
  {
    id: 'hansard',
    num: '05',
    name: 'Parliament Hansard & Votes',
    nameSw: 'Hansard na Kura za Bunge',
    pages: 166,
    dateSpan: '2015 – 2026',
    anchorFormat: 'Sitting Date · #page=N',
    description:
      'Official verbatim transcripts of National Assembly and Senate sittings plus Votes and Proceedings. Interrupted debates without recorded tallies trigger honest abstention.',
    descriptionSw:
      'Nakala rasmi za mijadala ya Bunge la Kitaifa na Seneti pamoja na kumbukumbu za kura. Mijadala isiyo na matokeo ya kura hurudisha kataa ya uaminifu.',
    sampleCitation:
      'National Assembly Official Report (Hansard) — plus 51 indexed KNBS & Ministry of Health statistical pages.',
    sourceDomain: 'parliament.go.ke',
  },
];

export interface PayeBand {
  label: string;
  limitKes: number;
  rate: number;
}

export const PAYSLIP_RATES = {
  defaultGrossKes: 55000,
  minGrossKes: 15000,
  maxGrossKes: 500000,
  stepKes: 1000,
  shaRate: 0.0275,
  housingLevyRate: 0.015,
  personalReliefKes: 2400,
  nssfTier1CapKes: 9000,
  nssfTier2CapKes: 108000,
  nssfRate: 0.06,
  effectiveLabel: 'Feb 2026 NSSF Year 4 · Tax Laws (Amendment) Act 2024',
  sourceTitle:
    'Kenya Income Tax Act (Cap. 470) · NSSF Act, 2013 (Year 4) · Social Health Insurance Act, 2023 · Affordable Housing Act, 2024',
} as const;

export const KPLC_FUEL_CHARGE = {
  ratePerKwhKes: 3.42,
  rateLabelCents: '+342 Kenya cents/kWh',
  citation: 'Kenya Gazette Vol. CXXVII No. 266, Gazette Notice No. 19128 (24 Dec 2025, #page=27)',
  defaultKwh: 100,
  minKwh: 10,
  maxKwh: 1000,
  stepKwh: 5,
  presets: [25, 50, 100, 250] as const,
} as const;

export const PAYE_BANDS: PayeBand[] = [
  { label: 'First KES 24,000', limitKes: 24000, rate: 0.1 },
  { label: 'Next KES 8,333', limitKes: 8333, rate: 0.25 },
  { label: 'Next KES 467,667', limitKes: 467667, rate: 0.3 },
  { label: 'Next KES 300,000', limitKes: 300000, rate: 0.325 },
  { label: 'Above KES 800,000', limitKes: Infinity, rate: 0.35 },
];

export const OFFICIAL_INDEX_NAMES = [
  'OAG',
  'COB',
  'TREASURY',
  'KENYA GAZETTE',
  'HANSARD',
] as const;

// Section 1: Strictly 3 scan-backed physical stacked receipts (ordered per v3 Build Prompt)
export const REAL_HERO_SPECIMENS: RealHeroSpecimen[] = [
  {
    id: 'q24-affordable-housing',
    deckIndex: '01',
    tabLabel: 'Housing · #page=81',
    tabLabelSw: 'Nyumba · #page=81',
    verdict: 'Contradicted',
    stampAngleDeg: -1.1,
    claim: 'Government says it builds 200,000 affordable houses every year.',
    claimSw: 'Serikali inasema inajenga nyumba nafuu 200,000 kila mwaka.',
    redlineSpan: '200,000 affordable houses every year',
    speakerMeta: 'National Housing Development Fund · Public Delivery Claim',
    sourceTitle:
      'Office of the Auditor-General — Report on National Government Funds (FY 2024/25)',
    docId: 'a-gs-report-on-national-government-funds-2024-2025-4',
    pageAnchor: '#page=81',
    printedPageLabel: 'OAG Report p. 65 (PDF #page=81)',
    verbatimQuote:
      '…underperformed on delivery of the affordable houses against set targets with only 3,611 units having been completed.',
    swSummary:
      'Muktadha wa Kiswahili: Ripoti ya Mkaguzi Mkuu (ukurasa wa 81) inaonyesha ni nyumba 3,611 pekee zilizokamilika dhidi ya lengo la 200,000 — sawa na asilimia 1.81%.',
    verdictSummary:
      'Contradicted by the Auditor-General on page 81: against the annual target of 200,000 units under the Fourth MTP, actual performance showed only 3,611 units completed (1.81%).',
    dateStr: 'OAG FY 2024/25',
    proofCropUrl: '/media/proof-crops/q24-oag-housing-p81.webp',
    proofCropAlt:
      'Cropped scan of OAG Report on National Government Funds FY 2024/25, Section 227: Performance on Delivery of Affordable Houses',
    proofCropWidth: 1003,
    proofCropHeight: 393,
    highlightRects: [
      { top: 62.5, left: 2.8, width: 94.4, height: 8.2 },
      { top: 70.6, left: 2.8, width: 31.2, height: 7.4 },
    ],
    tapeLines: [
      'ANNUAL_TARGET    = 200,000 units / yr (4th MTP)',
      'ACTUAL_COMPLETED =   3,611 units (OAG Sec. 227)',
      'DELIVERY_SHARE   =   1.81% of annual target',
    ],
    canShare: true,
  },
  {
    id: 'q11-epra-fuel-charge',
    deckIndex: '02',
    tabLabel: 'EPRA power · #page=27',
    tabLabelSw: 'Umeme EPRA · #page=27',
    verdict: 'Supported',
    stampAngleDeg: 0.7,
    claim:
      'EPRA set the Fuel Energy Cost Charge at +342 Kenya cents per kWh for December 2025 meter readings.',
    claimSw:
      'EPRA iliweka tozo ya mafuta ya umeme kwa senti +342 za Kenya kwa kila kWh kwa usomaji wa Desemba 2025.',
    speakerMeta: 'Kenya Gazette Notice No. 19128 · Energy & Petroleum Regulatory Authority',
    sourceTitle: 'The Kenya Gazette — Vol. CXXVII No. 266 (24 December 2025)',
    docId: 'kenya-gazette-vol-cxxviino-266',
    pageAnchor: '#page=27',
    printedPageLabel: 'Kenya Gazette p. 9243 (PDF #page=27)',
    verbatimQuote:
      'Fuel Energy Cost Charge of Plus 342 Kenya cents per kWh for all meter readings to be taken in December 2025.',
    swSummary:
      'Muktadha wa Kiswahili: Gazeti la Kenya Na. 19128 (ukurasa wa 27) linathibitisha moja kwa moja tozo ya senti +342 kwa kila kWh kwa usomaji wa Desemba 2025.',
    verdictSummary:
      'Supported verbatim by Kenya Gazette Notice No. 19128 published 24 December 2025 under Clause 1 of Part III of the Schedule of Tariffs 2023.',
    dateStr: 'Gazette Dec 2025',
    proofCropUrl: '/media/proof-crops/q11-gazette-epra-p27.webp',
    proofCropAlt:
      'Cropped scan of Kenya Gazette Vol. CXXVII No. 266 Gazette Notice No. 19128 setting EPRA Fuel Energy Cost Charge at Plus 342 Kenya cents per kWh',
    proofCropWidth: 1023,
    proofCropHeight: 396,
    highlightRects: [{ top: 41.2, left: 2.8, width: 94.4, height: 6.4 }],
    tapeLines: [
      'GAZETTE_NOTICE = No. 19128 (24 Dec 2025)',
      'FUEL_CHARGE    = +342 Kenya cents / kWh',
      'PER_100_KWH    = KES 342.00 pass-through',
    ],
    canShare: true,
  },
  {
    id: 'q23-nairobi-osr',
    deckIndex: '03',
    tabLabel: 'Nairobi OSR · #page=20',
    tabLabelSw: 'Nairobi OSR · #page=20',
    verdict: 'Missing Context',
    stampAngleDeg: 1.2,
    claim: 'Nairobi City County collected Kshs. 10.56 billion in own-source revenue in FY 2022/23.',
    claimSw:
      'Kaunti ya Nairobi ilikusanya shilingi bilioni 10.56 za mapato ya ndani katika mwaka wa fedha 2022/23.',
    redlineSpan: 'collected Kshs. 10.56 billion',
    speakerMeta: 'County Governments Revenue Funds · OAG Summary Table 4',
    sourceTitle:
      'Office of the Auditor-General — Combined Summary Report on County Governments Revenue Funds (FY 2022/23)',
    docId: 'combined-summary-report-county-governments-revenue-funds-2023-oag',
    pageAnchor: '#page=20',
    printedPageLabel: 'OAG Table 4, p. 8 (PDF #page=20)',
    verbatimQuote:
      'Nairobi City — Budgeted Amounts: Kshs. 18,277,834,347 · Actual Amounts: Kshs. 10,561,592,493 · Shortfall: Kshs. 7,716,241,854 (42%).',
    swSummary:
      'Muktadha wa Kiswahili: Kiasi cha KES 10.56B ni sahihi kwenye Jedwali la 4, lakini kinaficha kuwa Nairobi ilipungukiwa na KES 7.72B (42%) chini ya lengo la KES 18.28B.',
    verdictSummary:
      'The Kshs. 10.56B collection figure matches OAG Table 4, but omits that Nairobi fell Kshs. 7.72B (42%) short of its Kshs. 18.28B own-source revenue budget.',
    secondaryCitationNote:
      'Separate secondary finding in the same OAG volume: Nairobi City received an adverse audit opinion (#page=229 — not shown in the Table 4 crop above).',
    dateStr: 'OAG FY 2022/23',
    proofCropUrl: '/media/proof-crops/q23-oag-nairobi-osr-p20.webp',
    proofCropAlt:
      'Cropped scan of OAG County Governments Revenue Funds FY 2022/23 Table 4 showing Nairobi City budgeted vs actual own-source revenue',
    proofCropWidth: 1003,
    proofCropHeight: 495,
    highlightRects: [{ top: 30.8, left: 3.3, width: 93.4, height: 6.9 }],
    tapeLines: [
      'BUDGETED_OSR = KES 18,277,834,347',
      'ACTUAL_OSR   = KES 10,561,592,493',
      'SHORTFALL    = KES  7,716,241,854 (42.2%)',
    ],
    canShare: true,
  },
];

// Section 4: 3 concrete institutional refusal specimens (never naming a living person)
export const REFUSAL_SPECIMENS: RefusalSpecimen[] = [
  {
    id: 'abstain-epra-next-month',
    deckIndex: '01',
    tabLabel: 'Un-gazetted tariff',
    tabLabelSw: 'Ushuru ambao haujachapishwa',
    stampText: 'NOT IN THE RECORD',
    stampTextSw: 'HAIPO KUMBUKUMBUNI',
    query: "EPRA fuel energy cost charge for next month's billing cycle.",
    querySw: 'Tozo ya mafuta ya umeme ya EPRA kwa mwezi ujao.',
    whyAbstained:
      'Zero primary matches found for next month. The indexed Kenya Gazette volume holds December 2025 (Gazette Notice No. 19128) only — Kenya Receipts never extrapolates a tariff before it is printed.',
    whyAbstainedSw:
      'Hakuna rekodi rasmi ya mwezi ujao. Gazeti lililohifadhiwa lina Desemba 2025 (GN 19128) pekee — Kenya Receipts haibashiri tozo kabla haijachapishwa.',
    checkedSources: [...OFFICIAL_INDEX_NAMES],
    closestRecordNote: 'Latest indexed EPRA notice: December 2025 (GN 19128, #page=27).',
    closestRecordNoteSw: 'Notisi ya hivi karibuni ya EPRA: Desemba 2025 (GN 19128, #page=27).',
    canShare: false,
  },
  {
    id: 'abstain-nairobi-osr-2526',
    deckIndex: '02',
    tabLabel: 'Un-tabled audit',
    tabLabelSw: 'Ukaguzi ambao haujawasilishwa',
    stampText: 'NOT IN THE RECORD',
    stampTextSw: 'HAIPO KUMBUKUMBUNI',
    query: 'Nairobi City County audited own-source revenue for FY 2025/26.',
    querySw: 'Mapato ya ndani yaliyokaguliwa ya Kaunti ya Nairobi kwa FY 2025/26.',
    whyAbstained:
      'Zero audited primary matches for FY 2025/26 in the OAG index. Audited county revenue figures on file cover FY 2022/23 only. Un-tabled audits are never filled with estimates or zeros.',
    whyAbstainedSw:
      'Hakuna ukaguzi rasmi wa FY 2025/26 kwenye faharasa ya OAG. Ripoti zilizopo zinaishia FY 2022/23 pekee. Hatujazi makadirio au sufuri.',
    checkedSources: [...OFFICIAL_INDEX_NAMES],
    closestRecordNote: 'Latest audited OAG county revenue report on file: FY 2022/23 (#page=20).',
    closestRecordNoteSw: 'Ripoti ya karibuni ya OAG iliyopo: FY 2022/23 (#page=20).',
    canShare: false,
  },
  {
    id: 'abstain-viral-social-claim',
    deckIndex: '03',
    tabLabel: 'Viral claim, zero record',
    tabLabelSw: 'Dai la mtandaoni, hakuna rekodi',
    stampText: 'NOT IN THE RECORD — SOCIAL MEDIA IS NOT A SOURCE',
    stampTextSw: 'HAIPO KUMBUKUMBUNI — MITANDAO SI CHANZO',
    query:
      'Viral X / WhatsApp claim alleging an unrecorded ministry warrant or payout.',
    querySw:
      'Dai linalosambaa X / WhatsApp kuhusu malipo ya wizara yasiyo kwenye kumbukumbu.',
    whyAbstained:
      'We welcome checking claims you saw on X or WhatsApp — but found zero matching warrants in Controller of Budget, National Treasury, or Kenya Gazette filings. Social media posts and forwards are never cited as evidence.',
    whyAbstainedSw:
      'Tunakaribisha kukagua madai kutoka X au WhatsApp — lakini hakuna nyaraka zinazolingana katika CoB, Hazina ya Kitaifa, au Gazeti la Kenya. Machapisho ya mitandao hayatumiki kama ushahidi.',
    checkedSources: [...OFFICIAL_INDEX_NAMES],
    closestRecordNote: '0 primary warrants found. Social media excluded from evidentiary corpus.',
    closestRecordNoteSw: 'Hakuna hati rasmi zilizopatikana. Mitandao ya kijamii imetengwa.',
    canShare: false,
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

export const HERO_STARTERS = {
  en: [
    { label: 'Affordable housing (1.81%)', query: 'affordable housing 200,000 units' },
    { label: 'EPRA +342c/kWh', query: 'EPRA +342 Kenya cents kWh' },
    { label: 'Nairobi OSR (42% shortfall)', query: 'Nairobi own-source revenue 10.56B shortfall' },
  ],
  sw: [
    { label: 'Nyumba nafuu (1.81%)', query: 'affordable housing 200,000 units' },
    { label: 'EPRA +342c/kWh', query: 'EPRA +342 Kenya cents kWh' },
    { label: 'Nairobi OSR (42%)', query: 'Nairobi own-source revenue 10.56B shortfall' },
  ],
} as const;

// Section 7 distinct quick example claims (resolved cleanly by matchQueryToRealRoute)
export const CLOSING_EXAMPLES = {
  en: [
    { label: 'Mombasa revenue shortfall', query: 'Mombasa county revenue FY 2022/23' },
    { label: 'Payslip at KES 28,000', query: 'salary 28000' },
    { label: 'Isiolo non-submission', query: 'Isiolo audit 011' },
  ],
  sw: [
    { label: 'Mapato ya Mombasa', query: 'Mombasa county revenue FY 2022/23' },
    { label: 'Mshahara wa KES 28,000', query: 'salary 28000' },
    { label: 'Isiolo kutowasilisha', query: 'Isiolo audit 011' },
  ],
} as const;

export const COMPOSER_PLACEHOLDERS = {
  en: [
    'Paste a claim: "Government builds 200,000 affordable houses every year"',
    'Check a county: "How much did Mombasa collect in FY 2022/23?"',
    'Compute statutory pay: "salary 55000" or "salary 22000"',
    'Verify electricity: "EPRA fuel energy cost charge December 2025"',
  ],
  sw: [
    'Bandika dai: "Serikali inajenga nyumba 200,000 kila mwaka"',
    'Angalia kaunti: "Mombasa ilikusanya kiasi gani FY 2022/23?"',
    'Hesabu mshahara: "mshahara 55000" au "salary 22000"',
    'Thibitisha umeme: "EPRA fuel energy cost charge December 2025"',
  ],
} as const;

export const FAQ_ITEMS = [
  {
    qEn: 'Where do Kenya Receipts sources come from?',
    aEn: 'Every citation comes exclusively from primary Kenyan public filings (.go.ke PDFs): Office of the Auditor-General, Controller of Budget, National Treasury, Kenya Gazette, and Parliament Hansard. No blogs, news recaps, or social media posts enter the index.',
    qSw: 'Vyanzo vya Kenya Receipts vinatoka wapi?',
    aSw: 'Kila nukuu inatoka moja kwa moja kwenye nyaraka rasmi za serikali (.go.ke): OAG, Mdhibiti wa Bajeti, Hazina ya Kitaifa, Gazeti la Kenya, na Hansard ya Bunge. Hakuna blogu au mitandao ya kijamii.',
  },
  {
    qEn: 'Is Kenya Receipts politically affiliated?',
    aEn: 'No. The index checks institutional, fiscal, and statutory claims strictly against printed government records. Our hard rule bars automatically publishing verdicts naming individual political actors.',
    qSw: 'Je, Kenya Receipts inaegemea chama cha kisiasa?',
    aSw: 'Hapana. Tunakagua madai ya kitaasisi, kifedha, na kisheria dhidi ya rekodi rasmi zilizochapishwa pekee. Hatuchapishi hukumu otomatiki zinazotaja wanasiasa binafsi.',
  },
  {
    qEn: 'Can I paste a claim from X or WhatsApp?',
    aEn: 'Yes — please do. We welcome checking viral forwards from X or WhatsApp. What we refuse is citing social media as evidence: if no official filing backs the claim, it returns Not in the Record.',
    qSw: 'Je, ninaweza kuangalia dai kutoka X au WhatsApp?',
    aSw: 'Ndiyo — karibu sana. Tunakagua madai yanayosambaa mtandaoni, lakini hatutumii mitandao ya kijamii kama ushahidi. Kama hakuna nyaraka rasmi, tunasema Haipo Kumbukumbuni.',
  },
  {
    qEn: 'Why does Contradicted require a higher bar?',
    aEn: 'Failing toward abstention protects civic trust. If a figure lacks the matching fiscal year, notice number, or complete table row, we return Missing Context or Not in the Record instead of accusing.',
    qSw: 'Kwa nini hukumu ya Imepingwa ina kigezo kikali zaidi?',
    aSw: 'Kukaa kimya kunalinda uaminifu wa umma. Kama mwaka wa fedha, nambari ya notisi, au jedwali kamili halipo, tunarudisha Inakosa Muktadha au Haipo Kumbukumbuni.',
  },
  {
    qEn: 'How are errors corrected or stale records updated?',
    aEn: 'When a revised audit or subsequent Gazette notice is indexed, cached receipts citing the superseded page are flagged and re-anchored to the new #page=N PDF location.',
    qSw: 'Makosa au rekodi za zamani zinasahihishwa vipi?',
    aSw: 'Ukaguzi mpya au notisi mpya ya Gazeti inapoongezwa, risiti zilizorejelea ukurasa wa zamani huwekwa alama na kuelekezwa kwenye ukurasa mpya wa #page=N.',
  },
  {
    qEn: 'How do you handle privacy (Kenya DPA 2019)?',
    aEn: 'Anonymous claim checks require zero account or login. The 3-check daily counter lives only in your browser session storage, and Wave 3 waitlist preview entries stay strictly local until you opt into launch.',
    qSw: 'Faragha inalindwaje (Sheria ya DPA 2019)?',
    aSw: 'Ukaguzi wa madai hauhitaji akaunti wala kuingia. Hesabu ya ukaguzi 3 wa kila siku na orodha ya kusubiri ya majaribio zinahifadhiwa kwenye kivinjari chako pekee.',
  },
] as const;

export const VERDICT_COLORS_LIGHT: Record<Verdict, { ink: string; bg: string }> = {
  Supported: { ink: '#1F6B45', bg: '#EEF5F0' },
  Contradicted: { ink: '#8C2D19', bg: '#F8EFEC' },
  'Missing Context': { ink: '#8A560F', bg: '#F7F0E3' },
  Unverified: { ink: '#4D5562', bg: '#ECEEF1' },
  'On the Record': { ink: '#0A6C74', bg: '#EBF3F4' },
};

export const VERDICT_COLORS_DARK: Record<Verdict, string> = {
  Supported: '#6DB884',
  Contradicted: '#E07A68',
  'Missing Context': '#D49456',
  Unverified: '#9AA8C7',
  'On the Record': '#5BA3A8',
};
