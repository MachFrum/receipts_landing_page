import type { Verdict } from './realLandingData';

export type UiLang = 'en' | 'sw';

export interface UiCopy {
  brandName: string;
  navItems: [string, string, string, string];
  langSwitchAria: string;
  themeSwitchToDarkAria: string;
  themeSwitchToLightAria: string;
  mobileAskPill: string;

  // Section 1: Hero & Light-Table Claim Desk
  heroEyebrow: string;
  heroH1: string;
  heroSubhead: string;
  composerCta: string;
  composerFooterLeft: string;
  composerChecksLeft: (n: number) => string;
  composerNoLogin: string;
  composerLimitNote: string;
  previewShareBtn: string;
  copyCitationBtn: string;
  copiedLabel: string;
  openScanBtn: string;
  loupeHint: string;
  verbatimRecordLabel: string;
  htmlFallbackNotice: string;
  showScanFallback: string;
  verdictLabels: Record<Verdict, string>;

  // Rumor Tax bridge
  bridgeHeading: string;
  bridgeCols: [
    { tag: string; title: string; body: string },
    { tag: string; title: string; body: string },
    { tag: string; title: string; body: string },
  ];

  // Section 2: Terracotta Manifesto
  manifestoHeadline: string;
  counterLabels: {
    oag: string;
    county_budgets: string;
    treasury: string;
    gazette: string;
    hansard: string;
    knbs_moh: string;
  };
  manifestoSummaryTag: string;

  // Section 3: 47-County Atlas
  atlasEyebrow: string;
  atlasHeading: string;
  atlasSubtitle: string;
  atlasQuickCompare: string;
  atlasSelectPlaceholder: string;
  atlasToggle2D: string;
  atlasToggle3D: string;
  atlasLegendTitle: string;
  atlasLegendExceeded: string;
  atlasLegendMidHigh: string;
  atlasLegendMidLow: string;
  atlasLegendDeep: string;
  atlasLegendNotSubmitted: string;
  atlasCompareBtn: string;
  atlasLockedBanner: (name: string) => string;
  atlasCancelCompare: string;
  atlasBudgeted: string;
  atlasActual: string;
  atlasShortfallPct: string;
  atlasSourceAnchor: string;
  atlasCobFy2526: string;
  atlasNotYetIndexed: string;
  atlasNotSubmittedTitle: string;
  atlasNotSubmittedBody: string;
  atlasCompareTitle: string;
  atlasCopyComparison: string;
  atlasPickDiffB: string;
  atlasDone: string;

  // Section 4: Refusal Stack
  refusalEyebrow: string;
  refusalHeading: string;
  refusalSubhead: string;
  covenants: [
    { num: string; title: string; body: string },
    { num: string; title: string; body: string },
    { num: string; title: string; body: string },
  ];
  refusalZeroMatches: string;
  refusalCheckedLabel: string;
  refusalClosestLabel: string;

  // Section 5: Everyday Kenyan Money
  moneyEyebrow: string;
  moneyHeading: string;
  moneySubhead: string;
  moneyTabPayslip: string;
  moneyTabKplc: string;
  payslipGrossLabel: string;
  payslipNetPayLabel: string;
  payslipTakeHomeShare: string;
  payslipDeductionsLabel: string;
  payslipTaxableLabel: string;
  payslipReliefLabel: string;
  payslipRulesSummary: string;
  kplcUnitsLabel: string;
  kplcChargeLabel: string;
  kplcPerUnitNote: string;
  kplcBaseTariffNote: string;

  // Section 6: Registry, Access Tiers, Founder & FAQ
  registryEyebrow: string;
  registryHeading: string;
  registryExclusionStamp: string;
  registryPagesUnit: string;
  tiersEyebrow: string;
  tiersHeading: string;
  tierLiveBadge: string;
  tierWaitlistBadge: string;
  tierCtaWaitlist: string;
  waitlistEmailPlaceholder: string;
  waitlistSubmit: string;
  waitlistCheckBrief: string;
  waitlistCheckEarly: string;
  waitlistSuccess: string;
  waitlistDuplicate: string;
  waitlistInvalid: string;
  founderQuote: string;
  founderSummary: string;
  founderSignature: string;
  founderParagraphs: string[];
  faqHeading: string;

  // Section 7: Closing Claim Press & Colophon
  closingEyebrow: string;
  closingHeading: string;
  closingPlaceholder: string;
  closingLinks: {
    sources: string;
    counties: string;
    methods: string;
    privacy: string;
  };
  countiesTitle: string;
  countiesBody: string;
  countiesSeeComparisons: string;
  methodsTitle: string;
  methodsBody: string;
  privacyTitle: string;
  privacyBody: string;

  // Overlays
  lightboxTitle: string;
  shareReceiptBtn: string;
  shareWhatsApp: string;
  sharePostX: string;
  shareCopyLink: string;
  shareDevice: string;
  shareCopiedLink: string;
  shareBlockedNotice: string;
  downloadPng: string;
  dismissLabel: string;
  scanLoupeHint: string;
  closeLabel: string;
  mobileDeskTitle: string;

  // Route feedback notices
  routeNoticeHero: (tab: string) => string;
  routeNoticeCounty: (name: string) => string;
  routeNoticePayslip: (gross: string) => string;
  routeNoticeKplc: string;
  routeNoticeAbstain: string;
}

export const UI_COPY: Record<UiLang, UiCopy> = {
  en: {
    brandName: 'Kenya Receipts',
    navItems: ['01 The record', '02 47 Counties', '03 Not in the record', '04 Statutory math'],
    langSwitchAria: 'Switch language between English and Swahili',
    themeSwitchToDarkAria: 'Switch to dark mode',
    themeSwitchToLightAria: 'Switch to light mode',
    mobileAskPill: 'Ask a claim',

    heroEyebrow: 'PRIMARY KENYAN RECORDS · ZERO SOCIAL MEDIA',
    heroH1: 'Claims fly fast in Kenya. Settle them with the official page.',
    heroSubhead:
      'Public debates get flooded with cropped screenshots and invented numbers. Paste any budget, bill, tariff, or speech claim — we check 93 official Kenyan filings and return the verbatim quote and page number.',
    composerCta: 'Pull the receipt →',
    composerFooterLeft: '93 official filings',
    composerChecksLeft: (n) => `${n} free checks today`,
    composerNoLogin: 'No login',
    composerLimitNote: 'Daily preview limit reached — browse all verified proofs below.',
    previewShareBtn: 'Preview & share receipt',
    copyCitationBtn: 'Copy citation',
    copiedLabel: 'Citation copied',
    openScanBtn: 'Open full-width scan',
    loupeHint: 'Hover scan for 1.75× glass loupe',
    verbatimRecordLabel: 'Verbatim primary record',
    htmlFallbackNotice: 'Lite / Save-Data mode — typeset official extract shown first.',
    showScanFallback: 'Load scanned PDF excerpt',
    verdictLabels: {
      Supported: 'Supported',
      Contradicted: 'Contradicted',
      'Missing Context': 'Missing Context',
      Unverified: 'Not in the Record',
      'On the Record': 'On the Record',
    },

    bridgeHeading: 'The rumor tax vs. the record',
    bridgeCols: [
      {
        tag: '01 · VIRAL THREAD',
        title: 'Cropped screenshot, zero page',
        body: 'Recycled charts strip out the target, fiscal year, or footnote that flips the headline claim.',
      },
      {
        tag: '02 · GENERIC CHATBOT',
        title: 'Plausible summary, invented line',
        body: 'Fluent prose blends press releases with blog guesses and rarely cites an actual printed PDF page.',
      },
      {
        tag: '03 · KENYA RECEIPTS',
        title: 'Verbatim quote, #page=N anchor',
        body: 'Returns the exact official line from .go.ke filings — or honestly prints Not in the Record.',
      },
    ],

    manifestoHeadline:
      'Every figure traced to an official printed page. Zero social media. Zero guesswork.',
    counterLabels: {
      oag: 'OAG AUDITS',
      county_budgets: 'COUNTY BUDGETS',
      treasury: 'TREASURY ESTIMATES',
      gazette: 'KENYA GAZETTE',
      hansard: 'HANSARD & VOTES',
      knbs_moh: 'KNBS & MOH',
    },
    manifestoSummaryTag: '18,698+ INDEXED PAGES · 93 FILINGS · 47 COUNTIES MAPPED · 2015–2026',

    atlasEyebrow: '02 · 47 COUNTIES',
    atlasHeading: 'Follow every county shilling.',
    atlasSubtitle:
      'Audited FY 2022/23 own-source revenue from the Office of the Auditor-General. Tap any county to inspect and compare; tap again or outside to reset.',
    atlasQuickCompare: 'Try: Nairobi vs. Mombasa →',
    atlasSelectPlaceholder: 'Select county (A–Z) ▾',
    atlasToggle2D: '2D Map',
    atlasToggle3D: '3D Relief',
    atlasLegendTitle: 'OAG collection %',
    atlasLegendExceeded: '100%+',
    atlasLegendMidHigh: '80–99%',
    atlasLegendMidLow: '60–79%',
    atlasLegendDeep: '<60%',
    atlasLegendNotSubmitted: 'No filing',
    atlasCompareBtn: 'Compare',
    atlasLockedBanner: (name) => `Locked: ${name} · Tap a second county`,
    atlasCancelCompare: 'Cancel',
    atlasBudgeted: 'Budgeted OSR',
    atlasActual: 'Actual collected',
    atlasShortfallPct: '% met / shortfall',
    atlasSourceAnchor: 'Primary source anchor',
    atlasCobFy2526: 'CoB FY 2025/26 tables',
    atlasNotYetIndexed: 'Not yet indexed',
    atlasNotSubmittedTitle: 'Did not submit financial statements',
    atlasNotSubmittedBody:
      'The Office of the Auditor-General records no submitted FY 2022/23 financial statements (#page=17). Missing audits are never filled with zeros.',
    atlasCompareTitle: '2-County OAG Comparison',
    atlasCopyComparison: 'Copy comparison citation',
    atlasPickDiffB: 'Pick different County B',
    atlasDone: 'Done',

    refusalEyebrow: '03 · WHEN NO OFFICIAL RECORD EXISTS',
    refusalHeading: "If it isn't on an official page, we don't claim it.",
    refusalSubhead:
      'Bring any claim you saw on X, WhatsApp, or TV — we check it strictly against official Kenyan filings. We never follow, scrape, or cite social media as evidence. When a notice is un-gazetted or an audit is un-tabled, you get an honest refusal.',
    covenants: [
      {
        num: '01',
        title: 'Official filings only',
        body: 'We index primary .go.ke PDFs, Hansard, Kenya Gazette, OAG, CoB, and National Treasury estimates.',
      },
      {
        num: '02',
        title: 'Social media is never a source',
        body: 'Test viral X or WhatsApp claims here anytime — we just never cite tweets, forwards, or blogs as proof.',
      },
      {
        num: '03',
        title: 'Honest abstention',
        body: 'Zero primary matches returns Not in the Record, naming every registry checked.',
      },
    ],
    refusalZeroMatches: '0 PRIMARY MATCHES',
    refusalCheckedLabel: 'Registries checked',
    refusalClosestLabel: 'Closest indexed record',

    moneyEyebrow: '04 · EVERYDAY KENYAN MONEY',
    moneyHeading: 'Statutory math pinned to the printed rule.',
    moneySubhead:
      'Check monthly payslip deductions or calculate the gazetted EPRA fuel energy cost charge per kWh. Zero invented rates.',
    moneyTabPayslip: 'Payslip',
    moneyTabKplc: 'KPLC Fuel Cost Charge',
    payslipGrossLabel: 'Gross monthly pay (KES)',
    payslipNetPayLabel: 'Monthly take-home pay',
    payslipTakeHomeShare: 'of gross',
    payslipDeductionsLabel: 'Total deductions',
    payslipTaxableLabel: 'Taxable pay (after NSSF, SHA & AHL)',
    payslipReliefLabel: 'Personal relief',
    payslipRulesSummary: 'Statutory rules & progressive PAYE bands',
    kplcUnitsLabel: 'Monthly electricity used (kWh)',
    kplcChargeLabel: 'Fuel Energy Cost Charge',
    kplcPerUnitNote: 'Exact rate: kWh × KES 3.42 (+342 Kenya cents/kWh)',
    kplcBaseTariffNote:
      'Full KES-to-token conversion requires the gazetted domestic base tariff band (excluded here so no unverified tariff is invented).',

    registryEyebrow: '05 · INDEX & ACCESS',
    registryHeading: 'What sits inside the record.',
    registryExclusionStamp: '0 Social Media / 0 Unverified Blogs',
    registryPagesUnit: 'pages',
    tiersEyebrow: 'ACCESS TIERS',
    tiersHeading: 'Free for citizens. Honest about Wave 3.',
    tierLiveBadge: 'LIVE TODAY',
    tierWaitlistBadge: 'WAVE 3 · WAITLIST',
    tierCtaWaitlist: 'Join waitlist',
    waitlistEmailPlaceholder: 'you@newsroom.co.ke',
    waitlistSubmit: 'Join Wave 3',
    waitlistCheckBrief: 'Weekly Record Brief updates',
    waitlistCheckEarly: 'Pro Pass / Civic Desk early access',
    waitlistSuccess: 'Added to Wave 3 early access preview (saved locally in this browser).',
    waitlistDuplicate: 'Already subscribed in this browser preview.',
    waitlistInvalid: 'Please enter a valid email address.',
    founderQuote:
      'Public arguments in Kenya should never hinge on who shouts loudest with a cropped screenshot. If a figure is true, it lives on an official printed page anyone can open and verify.',
    founderSummary: 'A note from the founder — Why Kenya Receipts exists',
    founderSignature: 'Peter, Founder · Kenya Receipts',
    founderParagraphs: [
      'Every budget season, the same cycle repeats across WhatsApp groups and X threads: a headline claim goes viral, a cropped chart answers it, and ordinary citizens have no fast way to open the underlying 400-page Auditor-General PDF or Kenya Gazette notice.',
      'Kenya Receipts indexes those primary .go.ke filings word by word with #page=N anchors — and keeps a strict abstention rule so silence in the record stays silence.',
    ],
    faqHeading: 'Frequently asked questions',

    closingEyebrow: 'LIVE CLAIM PRESS',
    closingHeading: 'Test a claim right now.',
    closingPlaceholder: 'Paste a claim, county name, or "salary 28000"…',
    closingLinks: {
      sources: 'Sources Indexed',
      counties: '47 Counties',
      methods: 'Methods & Corrections',
      privacy: 'Privacy (DPA 2019)',
    },
    countiesTitle: 'What “47 Counties” covers',
    countiesBody:
      'Every devolved Kenyan county is tracked against the Office of the Auditor-General (OAG) FY 2022/23 Combined Summary Report on own-source revenue: 4 counties exceeded their target (#page=19), 42 fell short (#page=20–21), and 1 (Isiolo) did not submit financial statements (#page=17) — never filled with zeros. Aggregate budgeted revenue was KES 64.23B vs. KES 45.41B collected (29% shortfall).',
    countiesSeeComparisons: 'See comparisons →',
    methodsTitle: 'Methods & Corrections Policy',
    methodsBody:
      'Every receipt anchors strictly to printed .go.ke PDFs (OAG, CoB, National Treasury, Kenya Gazette, Parliament Hansard). Claims naming living politicians are never auto-published. Contradicted uses a stricter evidentiary bar and fails toward Missing Context or Not in the Record when fiscal years or notices are absent.',
    privacyTitle: 'Privacy Notice (Kenya DPA 2019)',
    privacyBody:
      'Kenya Receipts requires no login for citizen checks. Your daily preview counter uses browser sessionStorage only, and Wave 3 waitlist entries in this build stay locally inside localStorage until backend verification is enabled.',

    lightboxTitle: 'Tear-off broadside receipt (1080×1350)',
    shareReceiptBtn: 'Share receipt ▾',
    shareWhatsApp: 'Share to WhatsApp',
    sharePostX: 'Post on X',
    shareCopyLink: 'Copy receipt link',
    shareDevice: 'Send PNG via device share…',
    shareCopiedLink: '✓ Receipt link copied',
    shareBlockedNotice: 'Published verified receipts only (Hard Rule 4).',
    downloadPng: 'Download PNG',
    dismissLabel: 'Dismiss',
    scanLoupeHint: 'Drag horizontally to inspect the full printed line',
    closeLabel: 'Close',
    mobileDeskTitle: 'Check a claim against the record',

    routeNoticeHero: (tab) => `Matched verified receipt: ${tab}. Opening proof stack above.`,
    routeNoticeCounty: (name) => `Matched county audit: ${name} (OAG FY 2022/23). Jumping to atlas.`,
    routeNoticePayslip: (gross) => `Updated statutory payslip calculator to ${gross}.`,
    routeNoticeKplc: 'Opened EPRA Fuel Energy Cost Charge calculator (+342c/kWh).',
    routeNoticeAbstain: 'No primary filing matched — routed honestly to Not in the Record.',
  },
  sw: {
    brandName: 'Kenya Receipts',
    navItems: ['01 Rekodi', '02 Kaunti 47', '03 Haipo rekodini', '04 Hesabu'],
    langSwitchAria: 'Badilisha lugha kati ya Kiingereza na Kiswahili',
    themeSwitchToDarkAria: 'Washa hali ya giza',
    themeSwitchToLightAria: 'Washa hali ya mwanga',
    mobileAskPill: 'Uliza dai',

    heroEyebrow: 'REKODI RASMI ZA KENYA · SIFURI MITANDAO YA KIJAMII',
    heroH1: 'Madai husambaa haraka Kenya. Yathibitishe kwa ukurasa rasmi.',
    heroSubhead:
      'Mijadala ya umma hufurika picha zilizokatwa na takwimu za kubuni. Bandika dai la bajeti, mswada, ushuru, au hotuba — tunakagua nyaraka 93 rasmi za Kenya na kurudisha nukuu halisi na ukurasa.',
    composerCta: 'Vuta risiti →',
    composerFooterLeft: 'Nyaraka 93 rasmi',
    composerChecksLeft: (n) => `Ukaguzi ${n} wa bure leo`,
    composerNoLogin: 'Bila kuingia',
    composerLimitNote: 'Ukomo wa majaribio ya leo umefika — vinjari uthibitisho wote hapa chini.',
    previewShareBtn: 'Hakiki & shiriki risiti',
    copyCitationBtn: 'Nakili chanzo',
    copiedLabel: 'Chanzo kimenakiliwa',
    openScanBtn: 'Fungua nakala nzima',
    loupeHint: 'Weka kielekezi kwa lenzi ya 1.75×',
    verbatimRecordLabel: 'Nukuu halisi ya rekodi (lugha ya asili)',
    htmlFallbackNotice: 'Hali ya Lite / Save-Data — dondoo iliyochapwa inaonyeshwa kwanza.',
    showScanFallback: 'Pakia picha ya ukurasa wa PDF',
    verdictLabels: {
      Supported: 'Imethibitishwa',
      Contradicted: 'Imepingwa',
      'Missing Context': 'Inakosa Muktadha',
      Unverified: 'Haipo Kumbukumbuni',
      'On the Record': 'Kwenye Kumbukumbu',
    },

    bridgeHeading: 'Gharama ya uvumi dhidi ya rekodi',
    bridgeCols: [
      {
        tag: '01 · UZI WA MTANDAO',
        title: 'Picha iliyokatwa, bila ukurasa',
        body: 'Chati zinazosambazwa huondoa lengo, mwaka wa fedha, au maelezo yanayobadilisha maana.',
      },
      {
        tag: '02 · CHATBOT YA KAWAIDA',
        title: 'Muhtasari mzuri, mstari wa kubuni',
        body: 'Maneno laini huchanganya habari na makisio bila kurejelea ukurasa halisi wa PDF.',
      },
      {
        tag: '03 · KENYA RECEIPTS',
        title: 'Nukuu halisi, #page=N',
        body: 'Hurejesha mstari halisi kutoka nyaraka za .go.ke — au kusema Haipo Kumbukumbuni.',
      },
    ],

    manifestoHeadline:
      'Kila nambari inarejelea ukurasa rasmi uliochapishwa. Hakuna mitandao ya kijamii. Hakuna kukisia.',
    counterLabels: {
      oag: 'UKAGUZI WA OAG',
      county_budgets: 'BAJETI ZA KAUNTI',
      treasury: 'MAKADIRIO YA HAZINA',
      gazette: 'GAZETI LA KENYA',
      hansard: 'HANSARD NA KURA',
      knbs_moh: 'KNBS & MOH',
    },
    manifestoSummaryTag: 'KURASA 18,698+ · NYARAKA 93 · KAUNTI 47 · 2015–2026',

    atlasEyebrow: '02 · KAUNTI 47',
    atlasHeading: 'Fuata kila shilingi ya kaunti.',
    atlasSubtitle:
      'Mapato ya ndani yaliyokaguliwa FY 2022/23 kutoka Ofisi ya Mkaguzi Mkuu (OAG). Gusa kaunti kukagua na kulinganisha; gusa tena au nje kuweka upya.',
    atlasQuickCompare: 'Jaribu: Nairobi vs. Mombasa →',
    atlasSelectPlaceholder: 'Chagua kaunti (A–Z) ▾',
    atlasToggle2D: 'Ramani 2D',
    atlasToggle3D: 'Mandhari 3D',
    atlasLegendTitle: 'Ukusanyaji wa OAG %',
    atlasLegendExceeded: '100%+',
    atlasLegendMidHigh: '80–99%',
    atlasLegendMidLow: '60–79%',
    atlasLegendDeep: '<60%',
    atlasLegendNotSubmitted: 'Hakuna ripoti',
    atlasCompareBtn: 'Linganisha',
    atlasLockedBanner: (name) => `Imefungwa: ${name} · Gusa kaunti ya pili`,
    atlasCancelCompare: 'Ghairi',
    atlasBudgeted: 'Lengo la bajeti',
    atlasActual: 'Mapato halisi',
    atlasShortfallPct: '% lengo / upungufu',
    atlasSourceAnchor: 'Chanzo kikuu',
    atlasCobFy2526: 'Jedwali za CoB FY 2025/26',
    atlasNotYetIndexed: 'Bado hazijaorodheshwa',
    atlasNotSubmittedTitle: 'Haikuwasilisha taarifa za fedha',
    atlasNotSubmittedBody:
      'Ofisi ya Mkaguzi Mkuu haina taarifa za fedha za FY 2022/23 (#page=17). Ripoti zisizowasilishwa hazijazwi sufuri.',
    atlasCompareTitle: 'Ulinganisho wa Kaunti 2 (OAG)',
    atlasCopyComparison: 'Nakili chanzo cha ulinganisho',
    atlasPickDiffB: 'Chagua Kaunti B nyingine',
    atlasDone: 'Maliza',

    refusalEyebrow: '03 · REKODI RASMI ISIPOPATIKANA',
    refusalHeading: 'Kama haiko kwenye ukurasa rasmi, hatuidai.',
    refusalSubhead:
      'Leta dai lolote uliloona X, WhatsApp, au TV — tunalikagua dhidi ya nyaraka rasmi za Kenya pekee. Hatufuati wala kutumia mitandao ya kijamii kama ushahidi. Kama notisi haijachapishwa au ukaguzi haujawasilishwa, unapata kataa ya uaminifu.',
    covenants: [
      {
        num: '01',
        title: 'Nyaraka rasmi pekee',
        body: 'Tunahifadhi PDF za .go.ke, Hansard, Gazeti la Kenya, OAG, CoB, na makadirio ya Hazina ya Kitaifa.',
      },
      {
        num: '02',
        title: 'Mitandao ya kijamii si chanzo',
        body: 'Kagua madai ya X au WhatsApp hapa — hatutumii jumbe au blogu kama uthibitisho.',
      },
      {
        num: '03',
        title: 'Kataa ya uaminifu',
        body: 'Hakuna mawiano rasmi hurudisha Haipo Kumbukumbuni na kutaja faharasa zilizokaguliwa.',
      },
    ],
    refusalZeroMatches: '0 MAWIANO RASMI',
    refusalCheckedLabel: 'Faharasa zilizokaguliwa',
    refusalClosestLabel: 'Rekodi ya karibu iliyopo',

    moneyEyebrow: '04 · FEDHA ZA KILA SIKU',
    moneyHeading: 'Hesabu ya kisheria iliyofungwa kwenye sheria.',
    moneySubhead:
      'Angalia makato ya mshahara kwa mwezi au kokotoa tozo rasmi ya mafuta ya umeme ya EPRA kwa kila kWh. Hakuna viwango vya kubuni.',
    moneyTabPayslip: 'Mshahara',
    moneyTabKplc: 'Tozo ya Mafuta KPLC',
    payslipGrossLabel: 'Mshahara wa jumla (KES)',
    payslipNetPayLabel: 'Mshahara wa mkononi',
    payslipTakeHomeShare: 'ya jumla',
    payslipDeductionsLabel: 'Jumla ya makato',
    payslipTaxableLabel: 'Mapato yanayotozwa kodi (baada ya NSSF, SHA & AHL)',
    payslipReliefLabel: 'Nafuu ya ushuru',
    payslipRulesSummary: 'Sheria za makato na viwango vya PAYE',
    kplcUnitsLabel: 'Matumizi ya umeme (kWh)',
    kplcChargeLabel: 'Tozo ya Mafuta ya Umeme',
    kplcPerUnitNote: 'Kiwango halisi: kWh × KES 3.42 (senti +342/kWh)',
    kplcBaseTariffNote:
      'Ubadilishaji kamili wa pesa kuwa uniti unahitaji kiwango cha msingi kilichochapishwa kwenye Gazeti (kimeachwa ili kuzuia makisio).',

    registryEyebrow: '05 · FAHARASA NA UFIKIAJI',
    registryHeading: 'Vilivyomo ndani ya rekodi.',
    registryExclusionStamp: '0 Mitandao ya Kijamii / 0 Blogu',
    registryPagesUnit: 'kurasa',
    tiersEyebrow: 'VIWANGO VYA UFIKIAJI',
    tiersHeading: 'Bure kwa wananchi. Uwazi kuhusu Wave 3.',
    tierLiveBadge: 'INAPATIKANA LEO',
    tierWaitlistBadge: 'WAVE 3 · ORODHA YA KUSUBIRI',
    tierCtaWaitlist: 'Jiunge na orodha',
    waitlistEmailPlaceholder: 'wewe@chumba.co.ke',
    waitlistSubmit: 'Jiunge Wave 3',
    waitlistCheckBrief: 'Muhtasari wa Rekodi wa kila wiki',
    waitlistCheckEarly: 'Ufikiaji wa mapema wa Pro / Civic Desk',
    waitlistSuccess: 'Umeongezwa kwenye majaribio ya Wave 3 (imehifadhiwa kwenye kivinjari hiki).',
    waitlistDuplicate: 'Barua pepe hii tayari ipo kwenye majaribio ya kivinjari hiki.',
    waitlistInvalid: 'Tafadhali weka anwani sahihi ya barua pepe.',
    founderQuote:
      'Mijadala ya umma Kenya haifai kutegemea picha zilizokatwa. Kama takwimu ni ya kweli, imo kwenye ukurasa rasmi ambao mtu yeyote anaweza kuufungua na kuuthibitisha.',
    founderSummary: 'Ujumbe kutoka kwa mwanzilishi — Kwa nini Kenya Receipts ipo',
    founderSignature: 'Peter, Mwanzilishi · Kenya Receipts',
    founderParagraphs: [
      'Kila msimu wa bajeti, mzunguko uleule hujirudia kwenye WhatsApp na X: dai husambaa, chati iliyokatwa hujibu, na wananchi hawana njia ya haraka kufungua ripoti ya Mkaguzi Mkuu au Gazeti la Kenya.',
      'Kenya Receipts huorodhesha nyaraka hizo za .go.ke neno kwa neno na nanga za #page=N — na kufuata sheria kali ya kukaa kimya rekodi isipokuwepo.',
    ],
    faqHeading: 'Maswali yanayoulizwa mara kwa mara',

    closingEyebrow: 'CHOMBO CHA KUKAGUA DAI',
    closingHeading: 'Jaribu dai sasa hivi.',
    closingPlaceholder: 'Bandika dai, jina la kaunti, au "salary 28000"…',
    closingLinks: {
      sources: 'Vyanzo Vilivyoorodheshwa',
      counties: 'Kaunti 47',
      methods: 'Mbinu & Marekebisho',
      privacy: 'Faragha (DPA 2019)',
    },
    countiesTitle: 'Maana ya “Kaunti 47”',
    countiesBody:
      'Kila kaunti ya Kenya inafuatiliwa kupitia ripoti ya Ofisi ya Mkaguzi Mkuu (OAG) FY 2022/23 kuhusu mapato ya ndani: kaunti 4 zilivuka lengo (#page=19), 42 zilikuwa na upungufu (#page=20–21), na 1 (Isiolo) haikuwasilisha taarifa za fedha (#page=17) — bila kujazwa sufuri. Jumla ya bajeti ilikuwa KES 64.23B dhidi ya KES 45.41B zilizokusanywa (upungufu wa 29%).',
    countiesSeeComparisons: 'Tazama ulinganisho →',
    methodsTitle: 'Sera ya Mbinu na Marekebisho',
    methodsBody:
      'Kila risiti inarejelea PDF rasmi za .go.ke (OAG, CoB, Hazina ya Kitaifa, Gazeti la Kenya, Hansard). Madai yanayotaja wanasiasa binafsi hayachapishwi otomatiki. Hukumu ya Imepingwa hutumia kigezo kikali zaidi.',
    privacyTitle: 'Ilani ya Faragha (DPA 2019)',
    privacyBody:
      'Kenya Receipts haihitaji kuingia kwa ukaguzi wa wananchi. Hesabu ya majaribio ya kila siku na orodha ya Wave 3 zinahifadhiwa kwenye kivinjari chako pekee.',

    lightboxTitle: 'Risiti ya kuchana (1080×1350)',
    shareReceiptBtn: 'Shiriki risiti ▾',
    shareWhatsApp: 'Shiriki WhatsApp',
    sharePostX: 'Chapisha X',
    shareCopyLink: 'Nakili kiungo cha risiti',
    shareDevice: 'Tuma PNG kupitia kifaa…',
    shareCopiedLink: '✓ Kiungo kimenakiliwa',
    shareBlockedNotice: 'Risiti zilizothibitishwa na kuchapishwa pekee (Kanuni 4).',
    downloadPng: 'Pakua PNG',
    dismissLabel: 'Funga',
    scanLoupeHint: 'Sogeza kushoto/kulia kukagua mstari kamili uliochapishwa',
    closeLabel: 'Funga',
    mobileDeskTitle: 'Kagua dai kwenye rekodi',

    routeNoticeHero: (tab) => `Imelingana na risiti iliyothibitishwa: ${tab}.`,
    routeNoticeCounty: (name) => `Imefungua rekodi ya kaunti: ${name} (OAG FY 2022/23).`,
    routeNoticePayslip: (gross) => `Imesasisha hesabu ya mshahara hadi ${gross}.`,
    routeNoticeKplc: 'Imefungua kikokotoo cha tozo ya mafuta ya umeme EPRA (+342c/kWh).',
    routeNoticeAbstain: 'Hakuna nyaraka rasmi iliyolingana — imepelekwa Haipo Kumbukumbuni.',
  },
};
