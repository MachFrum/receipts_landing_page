import type { Verdict } from './realLandingData';

export type UiLang = 'en' | 'sw';

export interface UiCopy {
  brandName: string;
  soundOn: string;
  soundOff: string;
  soundAria: string;
  langSwitchAria: string;
  heroHeadline: string;
  heroSubline: string;
  heroTruthLine: string;
  askLabel: string;
  askPlaceholder: string;
  askSubmit: string;
  askBadge: string;
  askNoLockHint: string;
  proofSectionLabel: string;
  tapToInspectScan: string;
  closeReader: string;
  readerSheetHint: string;
  verbatimRecordLabel: string;
  verdictLabels: Record<Verdict, string>;
  tearOffButton: string;
  tearOffBusy: string;
  exportReadyTitle: string;
  downloadPng: string;
  sharePng: string;
  copyCitation: string;
  copiedLabel: string;
  closeExport: string;
  band2Kicker: string;
  band2Heading: string;
  atlasTitle: string;
  atlasSubtitle: string;
  atlasSearchPlaceholder: string;
  atlasAllRegions: string;
  atlasLegendTitle: string;
  atlasLegendExceeded: string;
  atlasLegendMidHigh: string;
  atlasLegendMidLow: string;
  atlasLegendDeep: string;
  atlasLegendNotSubmitted: string;
  atlasBudgeted: string;
  atlasActual: string;
  atlasVariance: string;
  atlasCollection: string;
  atlasCobLabel: string;
  atlasCobBadge: string;
  atlasPinButton: string;
  atlasPinnedButton: string;
  atlasCompareHeading: string;
  atlasClearPin: string;
  atlasNoMatches: string;
  atlasNotSubmittedTitle: string;
  atlasNotSubmittedBody: string;
  payslipTitle: string;
  payslipSubtitle: string;
  payslipGrossLabel: string;
  payslipNetPayLabel: string;
  payslipTakeHomeShare: string;
  payslipDeductionsLabel: string;
  payslipTaxableLabel: string;
  payslipReliefLabel: string;
  payslipBreakdownSummary: string;
  payslipEffectiveLabel: string;
  payslipLegendNet: string;
  payslipLegendPaye: string;
  payslipLegendNssf: string;
  payslipLegendSha: string;
  payslipLegendAhl: string;
  band3Kicker: string;
  band3Heading: string;
  band3Subtitle: string;
  band3MatchesLabel: string;
  band3StampLabel: string;
  band3ClosestLabel: string;
  band3CheckingLabel: string;
  band3CustomLabel: string;
  band4Cta: string;
  band4PartnerLink: string;
  band4PartnerTitle: string;
  band4PartnerBody: string;
  band4Colophon: string;
  routeNoticeHero: string;
  routeNoticeCounty: string;
  routeNoticePayslip: string;
  routeNoticeAbstain: string;
  specimenTabLabels: Record<string, string>;
  hudShortLabels: Record<string, string>;
  hudAsk: string;
  hudTear: string;
  hudSpecimens: string;
  drawerHeading: string;
  drawerQuickLabel: string;
  reStampLabel: string;
  reStampHolding: string;
  realityBarLabel: string;
  interludePrefix: string;
  interludeEmphasis: string;
  interludeSuffix: string;
  chapterNames: string[];
}

export const UI_COPY: Record<UiLang, UiCopy> = {
  en: {
    brandName: 'Kenya Receipts',
    soundOn: 'Sound On',
    soundOff: 'Desk Sound',
    soundAria: 'Toggle desk stamp sound effect',
    langSwitchAria: 'Switch interface language',
    heroHeadline: "Ask Kenya's public record. Get the receipt.",
    heroSubline:
      "The number, the exact page, and the missing piece — straight from Kenya's official record.",
    heroTruthLine:
      'Every quote shown is verified against the cited official Kenyan public record.',
    askLabel: 'Ask a public claim',
    askPlaceholder: 'Try "affordable housing", "Mombasa revenue", or "salary 120000"…',
    askSubmit: 'Get receipt',
    askBadge: '3 free checks daily · No login required',
    askNoLockHint: 'Open preview — explore all specimens freely.',
    proofSectionLabel: 'Real official page proof',
    tapToInspectScan: 'Open full-width scan',
    closeReader: 'Close',
    readerSheetHint: 'Scroll horizontally to inspect printed figures at full legibility.',
    verbatimRecordLabel: 'Verbatim primary record',
    verdictLabels: {
      Supported: 'Supported',
      Contradicted: 'Contradicted',
      'Missing Context': 'Missing Context',
      Unverified: 'Unverified — Not in the Record',
      'On the Record': 'On the Record',
    },
    tearOffButton: 'Tear off receipt (PNG)',
    tearOffBusy: 'Preparing PNG…',
    exportReadyTitle: 'Portrait broadside ready (1080×1350)',
    downloadPng: 'Download PNG',
    sharePng: 'Share',
    copyCitation: 'Copy citation',
    copiedLabel: 'Citation copied',
    closeExport: 'Dismiss',
    band2Kicker: 'Follow every shilling',
    band2Heading: 'Check your county and your payslip.',
    atlasTitle: '47-County Own-Source Revenue Atlas',
    atlasSubtitle:
      'Audited FY 2022/23 own-source revenue from the Office of the Auditor-General. Select any county from the map or list to inspect and compare.',
    atlasSearchPlaceholder: 'Search county name or code (e.g. Nairobi, 047)…',
    atlasAllRegions: 'All',
    atlasLegendTitle: 'OAG collection %',
    atlasLegendExceeded: '100%+',
    atlasLegendMidHigh: '80–99%',
    atlasLegendMidLow: '60–79%',
    atlasLegendDeep: '<60%',
    atlasLegendNotSubmitted: 'No filing',
    atlasBudgeted: 'Budgeted OSR',
    atlasActual: 'Actual OSR',
    atlasVariance: 'Variance',
    atlasCollection: 'Collection rate',
    atlasCobLabel: 'COB FY 2024/25 development absorption',
    atlasCobBadge: 'Indexing',
    atlasPinButton: 'Pin to compare',
    atlasPinnedButton: 'Pinned',
    atlasCompareHeading: 'Side-by-side comparison',
    atlasClearPin: 'Clear',
    atlasNoMatches: 'No county matches your search.',
    atlasNotSubmittedTitle: 'Did not submit financial statements',
    atlasNotSubmittedBody:
      'The Office of the Auditor-General records no submitted FY 2022/23 financial statements for audit. Receipts never fills missing audits with zeros.',
    payslipTitle: 'Monthly Statutory Payslip Tape',
    payslipSubtitle:
      'Slide or enter your monthly gross pay in Kenyan shillings. Every deduction updates instantly in plain arithmetic.',
    payslipGrossLabel: 'Gross monthly pay (KES)',
    payslipNetPayLabel: 'Monthly take-home pay',
    payslipTakeHomeShare: 'of gross',
    payslipDeductionsLabel: 'Total statutory deductions',
    payslipTaxableLabel: 'Taxable pay after NSSF, SHA & AHL',
    payslipReliefLabel: 'Personal relief',
    payslipBreakdownSummary: 'Statutory rules & progressive PAYE breakdown',
    payslipEffectiveLabel: 'Feb 2026 NSSF Year 4 · Tax Laws (Amendment) Act 2024',
    payslipLegendNet: 'Take-Home',
    payslipLegendPaye: 'PAYE',
    payslipLegendNssf: 'NSSF',
    payslipLegendSha: 'SHA',
    payslipLegendAhl: 'Housing',
    band3Kicker: 'What we refuse to do',
    band3Heading: 'When the record is silent, we say so.',
    band3Subtitle:
      'Pick a real corpus-tested query below. Receipts checks the five official indexes and refuses to extrapolate or invent a number.',
    band3MatchesLabel: '0 PRIMARY MATCHES',
    band3StampLabel: 'UNVERIFIED — NOT IN THE RECORD',
    band3ClosestLabel: 'Closest indexed record on file',
    band3CheckingLabel: 'Scanning index',
    band3CustomLabel: 'Your submitted query',
    band4Cta: 'Check your first claim',
    band4PartnerLink: 'For newsrooms & civic partners →',
    band4PartnerTitle: 'Built for everyday citizens — ready for newsroom desks.',
    band4PartnerBody:
      'Journalists, civic researchers, and public-interest teams can reach Kenya Receipts at kenyareceipts.com for bulk record citations, verification methodology notes, and structured county datasets.',
    band4Colophon: 'kenyareceipts.com · Official primary records, verbatim with #page=N anchors.',
    routeNoticeHero: 'Matched verified specimen in the proof stage above.',
    routeNoticeCounty: 'Opened audited OAG FY 2022/23 record in the 47-county atlas below.',
    routeNoticePayslip: 'Updated statutory arithmetic in the payslip tape below.',
    routeNoticeAbstain: 'Outside the indexed specimens — routed honestly to Not in the Record.',
    specimenTabLabels: {
      'q24-affordable-housing': 'Affordable Housing',
      'q23-nairobi-osr': 'Nairobi Revenue',
      'q11-epra-fuel-charge': 'EPRA Electricity',
    },
    hudShortLabels: {
      'q24-affordable-housing': 'Housing',
      'q23-nairobi-osr': 'Nairobi',
      'q11-epra-fuel-charge': 'EPRA',
    },
    hudAsk: 'Ask a claim',
    hudTear: 'Tear PNG',
    hudSpecimens: 'Proofs',
    drawerHeading: 'Search the curated public record',
    drawerQuickLabel: 'Quick checks',
    reStampLabel: 'Hold to re-stamp',
    reStampHolding: 'Verifying…',
    realityBarLabel: 'Recorded scale against target',
    interludePrefix: 'Every figure traced to the',
    interludeEmphasis: 'printed page.',
    interludeSuffix: 'Never invented.',
    chapterNames: ['01 Proof', '02 Counties', '03 Silence', '04 Payslip'],
  },
  sw: {
    brandName: 'Kenya Receipts',
    soundOn: 'Sauti Imewaka',
    soundOff: 'Sauti ya Meza',
    soundAria: 'Washa au zima sauti ya muhuri',
    langSwitchAria: 'Badilisha lugha ya kiolesura',
    heroHeadline: "Ask Kenya's public record. Get the receipt.",
    heroSubline:
      'Nambari, ukurasa halisi, na kipande kinachokosekana — moja kwa moja kutoka kumbukumbu rasmi za Kenya.',
    heroTruthLine:
      'Kila nukuu inayoonyeshwa imethibitishwa dhidi ya kumbukumbu rasmi ya umma ya Kenya iliyotajwa.',
    askLabel: 'Uliza dai la umma',
    askPlaceholder: 'Jaribu "affordable housing", "Mombasa revenue", au "salary 120000"…',
    askSubmit: 'Pata risiti',
    askBadge: 'Ukaguzi 3 wa bure kila siku · Hakuna kuingia',
    askNoLockHint: 'Onyesho la wazi — chunguza mifano yote kwa uhuru.',
    proofSectionLabel: 'Uthibitisho wa ukurasa rasmi halisi',
    tapToInspectScan: 'Fungua nakala nzima',
    closeReader: 'Funga',
    readerSheetHint: 'Sogeza kushoto au kulia kusoma nambari zilizochapishwa kwa uwazi.',
    verbatimRecordLabel: 'Nukuu halisi ya kumbukumbu (lugha ya asili)',
    verdictLabels: {
      Supported: 'Imethibitishwa',
      Contradicted: 'Imepingwa',
      'Missing Context': 'Inakosa Muktadha',
      Unverified: 'Haijathibitishwa — Haipo Kumbukumbuni',
      'On the Record': 'Kwenye Kumbukumbu',
    },
    tearOffButton: 'Chana risiti (PNG)',
    tearOffBusy: 'Inatayarisha PNG…',
    exportReadyTitle: 'Bango la picha liko tayari (1080×1350)',
    downloadPng: 'Pakua PNG',
    sharePng: 'Shiriki',
    copyCitation: 'Nakili chanzo',
    copiedLabel: 'Chanzo kimenakiliwa',
    closeExport: 'Funga',
    band2Kicker: 'Fuata kila shilingi',
    band2Heading: 'Angalia kaunti yako na hati yako ya mshahara.',
    atlasTitle: 'Ramani ya Mapato ya Kaunti 47',
    atlasSubtitle:
      'Mapato ya ndani yaliyokaguliwa FY 2022/23 kutoka Ofisi ya Mkaguzi Mkuu (OAG). Chagua kaunti yoyote kwenye ramani au orodha kukagua na kulinganisha.',
    atlasSearchPlaceholder: 'Tafuta jina la kaunti au nambari (mfano Nairobi, 047)…',
    atlasAllRegions: 'Zote',
    atlasLegendTitle: 'Ukusanyaji wa OAG %',
    atlasLegendExceeded: '100%+',
    atlasLegendMidHigh: '80–99%',
    atlasLegendMidLow: '60–79%',
    atlasLegendDeep: '<60%',
    atlasLegendNotSubmitted: 'Hakuna ripoti',
    atlasBudgeted: 'Lengo la bajeti',
    atlasActual: 'Mapato halisi',
    atlasVariance: 'Tofauti',
    atlasCollection: 'Kiwango cha ukusanyaji',
    atlasCobLabel: 'Matumizi ya maendeleo ya COB FY 2024/25',
    atlasCobBadge: 'Inapangwa',
    atlasPinButton: 'Weka kulinganisha',
    atlasPinnedButton: 'Imewekwa',
    atlasCompareHeading: 'Ulinganisho wa kaunti mbili',
    atlasClearPin: 'Ondoa',
    atlasNoMatches: 'Hakuna kaunti inayolingana na utafutaji wako.',
    atlasNotSubmittedTitle: 'Haikuwasilisha taarifa za fedha',
    atlasNotSubmittedBody:
      'Ofisi ya Mkaguzi Mkuu haina taarifa za fedha za FY 2022/23 zilizowasilishwa kwa ukaguzi. Receipts haijazi sufuri kwa ripoti zisizowasilishwa.',
    payslipTitle: 'Hesabu ya Mshahara na Makato ya Kisheria',
    payslipSubtitle:
      'Sogeza au andika mshahara wako wa jumla kwa shilingi za Kenya. Kila kato linasasishwa mara moja kwa hesabu sahihi.',
    payslipGrossLabel: 'Mshahara wa jumla kwa mwezi (KES)',
    payslipNetPayLabel: 'Mshahara wa mkononi kwa mwezi',
    payslipTakeHomeShare: 'ya jumla',
    payslipDeductionsLabel: 'Jumla ya makato ya kisheria',
    payslipTaxableLabel: 'Mapato yanayotozwa ushuru baada ya NSSF, SHA & AHL',
    payslipReliefLabel: 'Nafuu ya ushuru',
    payslipBreakdownSummary: 'Sheria za makato na mgawanyo wa PAYE',
    payslipEffectiveLabel: 'NSSF Mwaka wa 4 (Feb 2026) · Sheria ya Marekebisho ya Kodi 2024',
    payslipLegendNet: 'Mkononi',
    payslipLegendPaye: 'PAYE',
    payslipLegendNssf: 'NSSF',
    payslipLegendSha: 'SHA',
    payslipLegendAhl: 'Nyumba',
    band3Kicker: 'Tunachokataa kufanya',
    band3Heading: 'Kumbukumbu inapokuwa kimya, tunasema ukweli.',
    band3Subtitle:
      'Chagua swali halisi hapa chini. Receipts hukagua faharasa tano rasmi na hukataa kukisia au kubuni nambari.',
    band3MatchesLabel: '0 MAWIANO RASMI',
    band3StampLabel: 'HAIJATHIBITISHWA — HAIPO KUMBUKUMBUNI',
    band3ClosestLabel: 'Kumbukumbu ya karibu iliyopo',
    band3CheckingLabel: 'Inakagua faharasa',
    band3CustomLabel: 'Swali ulilowasilisha',
    band4Cta: 'Kagua dai lako la kwanza',
    band4PartnerLink: 'Kwa vyumba vya habari na washirika →',
    band4PartnerTitle: 'Imejengwa kwa wananchi — tayari kwa vyumba vya habari.',
    band4PartnerBody:
      'Waandishi wa habari, watafiti wa kiraia, na mashirika ya umma wanaweza kuwasiliana na Kenya Receipts kupitia kenyareceipts.com kwa nukuu za pamoja, mbinu za ukaguzi, na takwimu za kaunti.',
    band4Colophon: 'kenyareceipts.com · Kumbukumbu rasmi za umma, nukuu halisi na #page=N.',
    routeNoticeHero: 'Imelingana na mfano uliothibitishwa kwenye meza ya ushahidi hapo juu.',
    routeNoticeCounty: 'Imefungua rekodi iliyokaguliwa ya OAG FY 2022/23 kwenye ramani ya kaunti 47.',
    routeNoticePayslip: 'Imesasisha hesabu ya kisheria kwenye kikokotoo cha mshahara hapa chini.',
    routeNoticeAbstain: 'Nje ya mifano iliyohifadhiwa — imepelekwa kwa uaminifu kwenye sehemu ya Haipo Kumbukumbuni.',
    specimenTabLabels: {
      'q24-affordable-housing': 'Nyumba Nafuu',
      'q23-nairobi-osr': 'Mapato Nairobi',
      'q11-epra-fuel-charge': 'Umeme EPRA',
    },
    hudShortLabels: {
      'q24-affordable-housing': 'Nyumba',
      'q23-nairobi-osr': 'Nairobi',
      'q11-epra-fuel-charge': 'EPRA',
    },
    hudAsk: 'Uliza dai',
    hudTear: 'Chana PNG',
    hudSpecimens: 'Mifano',
    drawerHeading: 'Tafuta kwenye kumbukumbu za umma',
    drawerQuickLabel: 'Mifano ya haraka',
    reStampLabel: 'Shikilia kupiga muhuri',
    reStampHolding: 'Inathibitisha…',
    realityBarLabel: 'Utekelezaji halisi dhidi ya lengo',
    interludePrefix: 'Kila nambari inatokana na',
    interludeEmphasis: 'ukurasa uliochapishwa.',
    interludeSuffix: 'Haijabuniwa.',
    chapterNames: ['01 Ushahidi', '02 Kaunti', '03 Kimya', '04 Mshahara'],
  },
};
