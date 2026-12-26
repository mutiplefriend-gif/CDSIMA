import { z } from 'zod';
import { CURRENT_AFFAIRS_CATEGORIES, type CurrentAffairsCategory } from '../gk/gkSyllabus.js';
import type { QuestionOptionLabel } from '../scoring/cdsScoring.js';

export type CaVerificationStatus = 'verified' | 'needs_review' | 'developing' | 'archived';

export interface CaLinkedMcq {
  id: string;
  entryId: string;
  category: CurrentAffairsCategory;
  monthKey: string;
  difficulty: 'beginner' | 'intermediate' | 'cds_level';
  origin: 'original_practice';
  stem: string;
  options: Record<QuestionOptionLabel, string>;
  correctOption: QuestionOptionLabel;
  explanation: string;
  sourceReference: string;
}

/**
 * Full 18-field Current Affairs learning record used by the standalone
 * Current Affairs Academy (/current-affairs).
 */
export interface RichCurrentAffairsEntry {
  id: string;
  title: string;
  eventDate: string;
  publicationDate: string;
  accessDate: string;
  monthKey: string;
  category: CurrentAffairsCategory;
  locationOrInstitution: string;
  detailedExplanation: string;
  background: string;
  whyItMatters: string;
  cdsRelevance: 'high' | 'medium' | 'supplementary';
  cdsImportanceReason: string;
  difficulty: 'beginner' | 'intermediate' | 'cds_level';
  keyFacts: string[];
  relatedGkSlugs: string[];
  relatedDefenceSlugs: string[];
  organizationsOrPersonalities: string[];
  sourceName: string;
  sourceInstitution: string;
  sourceUrl: string;
  verificationStatus: CaVerificationStatus;
  origin: 'official_verified_seed' | 'user_verified_manual';
  mcqs: CaLinkedMcq[];
}

export interface MonthlyMagazineSummary {
  monthKey: string;
  entryCount: number;
  verifiedCount: number;
  coveredCategories: CurrentAffairsCategory[];
  missingCoreSections: string[];
  isComplete: boolean;
  completionLabel: 'Complete' | 'Incomplete Coverage';
  entries: RichCurrentAffairsEntry[];
}

const CORE_MAGAZINE_GROUPS: readonly { label: string; categories: readonly CurrentAffairsCategory[] }[] = [
  { label: 'National Affairs', categories: ['National Affairs', 'Government Schemes'] },
  { label: 'International Affairs', categories: ['International Affairs', 'Summits & Conferences'] },
  { label: 'Defence', categories: ['Defence News'] },
  { label: 'Science & Tech', categories: ['Science & Technology', 'Space Developments'] },
  { label: 'Economy & Banking', categories: ['Economy & Banking'] },
  { label: 'Environment', categories: ['Environment'] },
  { label: 'Awards & Appointments', categories: ['Awards & Honours', 'Important Appointments'] },
  { label: 'Sports', categories: ['Sports'] },
  { label: 'Reports & Indices', categories: ['Reports & Indices'] },
  { label: 'Important Days', categories: ['Important Days'] },
];

export function buildMonthlyMagazineSummary(
  monthKey: string,
  entries: readonly RichCurrentAffairsEntry[],
): MonthlyMagazineSummary {
  const monthEntries = entries.filter((e) => e.monthKey === monthKey);
  const coveredSet = new Set(monthEntries.map((e) => e.category));
  const missingCoreSections = CORE_MAGAZINE_GROUPS.filter(
    (g) => !g.categories.some((c) => coveredSet.has(c)),
  ).map((g) => g.label);
  const isComplete = monthEntries.length > 0 && missingCoreSections.length === 0;

  return {
    monthKey,
    entryCount: monthEntries.length,
    verifiedCount: monthEntries.filter((e) => e.verificationStatus === 'verified').length,
    coveredCategories: [...coveredSet],
    missingCoreSections,
    isComplete,
    completionLabel: isComplete ? 'Complete' : 'Incomplete Coverage',
    entries: monthEntries,
  };
}

// ---------------------------------------------------------------------------
// Defence Knowledge Academy Inventory & Structured Public Directories
// ---------------------------------------------------------------------------

export type DefenceServiceScope =
  | 'tri_service'
  | 'army'
  | 'navy'
  | 'air_force'
  | 'coast_guard'
  | 'organisations'
  | 'policy_international';

export interface DefenceChapterInventoryItem {
  syllabusCode: string;
  slug: string;
  service: DefenceServiceScope;
  serviceLabel: string;
  title: string;
  classification: 'official' | 'supplementary';
  status: 'authored';
  level: 'foundation' | 'intermediate' | 'cds_level';
  prerequisites: string[];
  estimatedMinutes: number;
  summary: string;
}

/**
 * Cross-links to the 2 existing Phase 9 GK Defence chapters so they are reused
 * rather than duplicated.
 */
export const EXISTING_GK_DEFENCE_LINKS: readonly {
  syllabusCode: string;
  slug: string;
  title: string;
  path: string;
  note: string;
}[] = [
  {
    syllabusCode: 'GK-DF-001',
    slug: 'indian-armed-forces-ranks-commands',
    title: 'Indian Armed Forces: Structure, Commands, Ranks & Academies',
    path: '/gk/indian-armed-forces-ranks-commands',
    note: 'Core Phase 9 GK primer reused directly (never duplicated).',
  },
  {
    syllabusCode: 'GK-DF-002',
    slug: 'defence-orgs-exercises-tech-space',
    title: 'Defence Organisations, Exercises, Indigenous Systems & Space',
    path: '/gk/defence-orgs-exercises-tech-space',
    note: 'Core Phase 9 GK primer reused directly (never duplicated).',
  },
] as const;

export const DEFENCE_CHAPTER_INVENTORY: readonly DefenceChapterInventoryItem[] = [
  { syllabusCode: 'DEF-AF-001', slug: 'armed-forces-constitutional-overview', service: 'tri_service', serviceLabel: 'Tri-Service Overview', title: 'Indian Armed Forces Overview, Civilian Control & MoD', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], estimatedMinutes: 55, summary: 'Constitutional authority of the President, Ministry of Defence structure, CDS/DMA, and tri-service synergy.' },
  { syllabusCode: 'DEF-AR-001', slug: 'indian-army-deep-dive', service: 'army', serviceLabel: 'Indian Army', title: 'Indian Army: Organisation, Arms, Services & Regiments', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['DEF-AF-001'], estimatedMinutes: 70, summary: 'Combat arms, combat-support arms, services, regiment traditions, UN peacekeeping, and public operational roles.' },
  { syllabusCode: 'DEF-NV-001', slug: 'indian-navy-deep-dive', service: 'navy', serviceLabel: 'Indian Navy', title: 'Indian Navy: Commands, Fleet Categories & Maritime Roles', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['DEF-AF-001'], estimatedMinutes: 65, summary: 'Blue-water doctrine, fleet vessel categories, maritime security, training establishments, and oceanic duties.' },
  { syllabusCode: 'DEF-AF-002', slug: 'indian-air-force-deep-dive', service: 'air_force', serviceLabel: 'Indian Air Force', title: 'Indian Air Force: Commands, Air Power & Modernisation', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['DEF-AF-001'], estimatedMinutes: 65, summary: 'Operational & functional commands, fighter/transport/surveillance roles, and public modernisation focus.' },
  { syllabusCode: 'DEF-CG-001', slug: 'indian-coast-guard', service: 'coast_guard', serviceLabel: 'Indian Coast Guard', title: 'Indian Coast Guard: Coastal Security, SAR & Environment', classification: 'official', status: 'authored', level: 'foundation', prerequisites: ['DEF-AF-001'], estimatedMinutes: 45, summary: 'Maritime law enforcement, Search & Rescue (SAR), marine pollution control, and Coast Guard Act (1978).' },
  { syllabusCode: 'DEF-RK-001', slug: 'ranks-insignia-officer-or', service: 'tri_service', serviceLabel: 'Tri-Service Overview', title: 'Ranks, Equivalence & Officer vs Other-Rank Distinctions', classification: 'official', status: 'authored', level: 'foundation', prerequisites: ['DEF-AF-001'], estimatedMinutes: 50, summary: 'Commissioned officers, JCOs/SNCOs/ORs, official terminology, and accurate text-based insignia cues.' },
  { syllabusCode: 'DEF-IN-001', slug: 'defence-training-institutions', service: 'tri_service', serviceLabel: 'Tri-Service Overview', title: 'Defence Training Institutions: NDA to NDC & DSSC', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['DEF-RK-001'], estimatedMinutes: 55, summary: 'Pre-commissioning and career-stage establishments, locations, mandates, and CDS/SSB entry relevance.' },
  { syllabusCode: 'DEF-OG-001', slug: 'defence-organisations-dpsus', service: 'organisations', serviceLabel: 'Defence Organisations', title: 'MoD, DMA, DRDO & Defence Public Sector Undertakings', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['DEF-AF-001'], estimatedMinutes: 60, summary: 'Departmental roles of MoD/DMA/DDP/DRDO and major DPSUs (HAL, BEL, BDL, MDL, GRSE, CSL).' },
  { syllabusCode: 'DEF-EX-001', slug: 'joint-military-exercises-tech', service: 'organisations', serviceLabel: 'Defence Organisations', title: 'Defence Exercises, Technology Fundamentals & Space-Defence', classification: 'supplementary', status: 'authored', level: 'cds_level', prerequisites: ['DEF-OG-001'], estimatedMinutes: 70, summary: 'Public non-operational overview of bilateral/multilateral exercises, radar/EW concepts, unmanned & space awareness.' },
  { syllabusCode: 'DEF-PL-001', slug: 'defence-policy-international', service: 'policy_international', serviceLabel: 'Policy & International', title: 'Defence Policy, Atmanirbhar Bharat, Peacekeeping & Alliances', classification: 'supplementary', status: 'authored', level: 'cds_level', prerequisites: ['DEF-OG-001'], estimatedMinutes: 65, summary: 'Self-reliance, public export policy context, UN peacekeeping contributions, NATO, and maritime cooperation.' },
] as const;

export interface TriServiceRankRow {
  tier: string;
  group: 'Commissioned Officer' | 'JCO / Equivalent' | 'Non-Commissioned / OR';
  army: string;
  navy: string;
  airForce: string;
  insigniaNote: string;
}

export const TRI_SERVICE_RANKS: readonly TriServiceRankRow[] = [
  { tier: '5-Star (Honorary)', group: 'Commissioned Officer', army: 'Field Marshal', navy: 'Admiral of the Fleet', airForce: 'Marshal of the Air Force', insigniaNote: 'Crossed batons/wreath (Army) — honorary lifetime rank.' },
  { tier: '4-Star (Service Chief)', group: 'Commissioned Officer', army: 'General', navy: 'Admiral', airForce: 'Air Chief Marshal', insigniaNote: 'Army: emblem + star + crossed baton/sword.' },
  { tier: '3-Star', group: 'Commissioned Officer', army: 'Lieutenant General', navy: 'Vice Admiral', airForce: 'Air Marshal', insigniaNote: 'Army: emblem + crossed baton/sword.' },
  { tier: '2-Star', group: 'Commissioned Officer', army: 'Major General', navy: 'Rear Admiral', airForce: 'Air Vice Marshal', insigniaNote: 'Army: 1 star + crossed baton/sword.' },
  { tier: '1-Star', group: 'Commissioned Officer', army: 'Brigadier', navy: 'Commodore', airForce: 'Air Commodore', insigniaNote: 'Army: emblem + 3 stars in triangle.' },
  { tier: 'Senior Field', group: 'Commissioned Officer', army: 'Colonel', navy: 'Captain', airForce: 'Group Captain', insigniaNote: 'Army: emblem + 2 stars (Navy Captain = Army Colonel!).' },
  { tier: 'Field', group: 'Commissioned Officer', army: 'Lieutenant Colonel', navy: 'Commander', airForce: 'Wing Commander', insigniaNote: 'Army: emblem + 1 star.' },
  { tier: 'Junior Field', group: 'Commissioned Officer', army: 'Major', navy: 'Lieutenant Commander', airForce: 'Squadron Leader', insigniaNote: 'Army: national emblem (Ashoka Lion).' },
  { tier: 'Company Grade', group: 'Commissioned Officer', army: 'Captain', navy: 'Lieutenant', airForce: 'Flight Lieutenant', insigniaNote: 'Army: 3 five-pointed stars.' },
  { tier: 'Entry Officer', group: 'Commissioned Officer', army: 'Lieutenant', navy: 'Sub Lieutenant', airForce: 'Flying Officer', insigniaNote: 'Army: 2 five-pointed stars (first commissioned rank).' },
  { tier: 'Senior JCO / Eq.', group: 'JCO / Equivalent', army: 'Subedar Major', navy: 'Master Chief Petty Officer I', airForce: 'Master Warrant Officer', insigniaNote: 'Senior enlisted leadership bridging officers and troops.' },
  { tier: 'JCO / Eq.', group: 'JCO / Equivalent', army: 'Subedar / Naib Subedar', navy: 'MCPO II / CPO', airForce: 'Warrant Officer / Junior WO', insigniaNote: 'Experienced technical/command supervisors.' },
  { tier: 'SNCO / NCO', group: 'Non-Commissioned / OR', army: 'Havildar / Naik / Lance Naik', navy: 'Petty Officer / Leading Seaman', airForce: 'Sergeant / Corporal / LAC', insigniaNote: 'Section and squad-level front-line supervisors.' },
  { tier: 'Entry Enlisted', group: 'Non-Commissioned / OR', army: 'Sepoy / Rifleman / Gunner', navy: 'Seaman', airForce: 'Aircraftsman', insigniaNote: 'Initial enlisted service rank.' },
] as const;

export interface DefenceInstitutionItem {
  id: string;
  acronym: string;
  name: string;
  location: string;
  service: 'Tri-Service' | 'Army' | 'Navy' | 'Air Force' | 'Coast Guard';
  stage: 'Pre-Commission' | 'Mid-Career / Senior';
  cdsRelevant: boolean;
  purpose: string;
}

export const DEFENCE_INSTITUTIONS: readonly DefenceInstitutionItem[] = [
  { id: 'inst-nda', acronym: 'NDA', name: 'National Defence Academy', location: 'Khadakwasla, Pune (MH)', service: 'Tri-Service', stage: 'Pre-Commission', cdsRelevant: false, purpose: 'Joint 3-year undergraduate academy for Army, Navy & IAF cadets after Class 12.' },
  { id: 'inst-ima', acronym: 'IMA', name: 'Indian Military Academy', location: 'Dehradun (UK)', service: 'Army', stage: 'Pre-Commission', cdsRelevant: true, purpose: 'Permanent Commission officer training for Indian Army (motto: Valour and Wisdom).' },
  { id: 'inst-ina', acronym: 'INA', name: 'Indian Naval Academy', location: 'Ezhimala, Kannur (KL)', service: 'Navy', stage: 'Pre-Commission', cdsRelevant: true, purpose: 'Initial officer training academy for Indian Navy & Coast Guard cadets.' },
  { id: 'inst-afa', acronym: 'AFA', name: 'Air Force Academy', location: 'Dundigal, Hyderabad (TS)', service: 'Air Force', stage: 'Pre-Commission', cdsRelevant: true, purpose: 'Flying, ground-duty & technical commissioning academy of the IAF.' },
  { id: 'inst-ota-c', acronym: 'OTA (Chennai)', name: 'Officers Training Academy, Chennai', location: 'Chennai (TN)', service: 'Army', stage: 'Pre-Commission', cdsRelevant: true, purpose: 'Short Service Commission (SSC) training for men & women officers.' },
  { id: 'inst-ota-g', acronym: 'OTA (Gaya)', name: 'Officers Training Academy, Gaya', location: 'Gaya (BR)', service: 'Army', stage: 'Pre-Commission', cdsRelevant: false, purpose: 'Pre-commissioning training for Technical Entry Scheme (TES) & SCO entries.' },
  { id: 'inst-dssc', acronym: 'DSSC', name: 'Defence Services Staff College', location: 'Wellington, Nilgiris (TN)', service: 'Tri-Service', stage: 'Mid-Career / Senior', cdsRelevant: false, purpose: 'Tri-service mid-career command & staff training for officers of India & friendly nations.' },
  { id: 'inst-ndc', acronym: 'NDC', name: 'National Defence College', location: 'New Delhi', service: 'Tri-Service', stage: 'Mid-Career / Senior', cdsRelevant: false, purpose: 'Apex strategic leadership & national-security course for senior military & civil officers.' },
  { id: 'inst-cga', acronym: 'CGA / INA', name: 'Coast Guard Academy (under development / INA Ezhimala training)', location: 'Ezhimala (current initial training) / Mangaluru', service: 'Coast Guard', stage: 'Pre-Commission', cdsRelevant: false, purpose: 'Assistant Commandant basic naval orientation conducted with INA Ezhimala.' },
] as const;

export interface DefenceExerciseItem {
  id: string;
  name: string;
  partners: string;
  category: 'Bilateral' | 'Multilateral';
  service: 'Army' | 'Navy' | 'Air Force' | 'Tri-Service';
  purpose: string;
  latestEditionStatus: string;
  sourceUrl: string;
}

export const DEFENCE_EXERCISES: readonly DefenceExerciseItem[] = [
  { id: 'ex-yudh', name: 'Yudh Abhyas', partners: 'India – USA', category: 'Bilateral', service: 'Army', purpose: 'Counter-terrorism, mountain/combined-arms interoperability & UN-charter peacekeeping drills.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-malabar', name: 'Malabar', partners: 'India, USA, Japan, Australia (Quad)', category: 'Multilateral', service: 'Navy', purpose: 'Indo-Pacific maritime interoperability, HADR, and sea-lane security.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-shakti', name: 'Shakti', partners: 'India – France', category: 'Bilateral', service: 'Army', purpose: 'Tactical sub-conventional and joint counter-insurgency cooperation.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-varuna', name: 'Varuna', partners: 'India – France', category: 'Bilateral', service: 'Navy', purpose: 'Joint naval operations, maritime safety & surface/sub-surface coordination.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-garuda', name: 'Garuda', partners: 'India – France', category: 'Bilateral', service: 'Air Force', purpose: 'Mutual flying exchange and air-operation interoperability.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-indra', name: 'Indra', partners: 'India – Russia', category: 'Bilateral', service: 'Tri-Service', purpose: 'Joint tri-service counter-terror and maritime drills.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-surya', name: 'Surya Kiran', partners: 'India – Nepal', category: 'Bilateral', service: 'Army', purpose: 'Jungle warfare, HADR, and counter-terrorism training.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-mitra', name: 'Mitra Shakti', partners: 'India – Sri Lanka', category: 'Bilateral', service: 'Army', purpose: 'Joint sub-conventional operations under UN mandate.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
  { id: 'ex-dharma', name: 'Dharma Guardian', partners: 'India – Japan', category: 'Bilateral', service: 'Army', purpose: 'Urban/semi-urban counter-terrorism and bilateral security ties.', latestEditionStatus: 'Check PIB for latest edition date', sourceUrl: 'https://pib.gov.in/' },
] as const;

export interface DefenceGlossaryTerm {
  term: string;
  acronym?: string;
  category: 'Command & Org' | 'Operations & Safety' | 'Technology' | 'Maritime & Air';
  definition: string;
}

export const DEFENCE_GLOSSARY: readonly DefenceGlossaryTerm[] = [
  { term: 'Chief of Defence Staff', acronym: 'CDS', category: 'Command & Org', definition: 'Four-star officer heading the Department of Military Affairs (DMA) and permanent Chair of the Chiefs of Staff Committee.' },
  { term: 'Humanitarian Assistance & Disaster Relief', acronym: 'HADR', category: 'Operations & Safety', definition: 'Non-combat military relief operations aiding civilians during floods, earthquakes, cyclones, or evacuations.' },
  { term: 'Search and Rescue', acronym: 'SAR', category: 'Operations & Safety', definition: 'Coordinated maritime/aerial effort to locate and aid people in distress, a core Indian Coast Guard mandate.' },
  { term: 'Exclusive Economic Zone', acronym: 'EEZ', category: 'Maritime & Air', definition: 'Sea zone extending up to 200 nautical miles from a coastal nation’s baseline for sovereign resource rights.' },
  { term: 'Radio Detection and Ranging', acronym: 'RADAR', category: 'Technology', definition: 'Public electromagnetic sensing system determining range, angle, or velocity of objects.' },
  { term: 'Sound Navigation and Ranging', acronym: 'SONAR', category: 'Technology', definition: 'Acoustic echo-based underwater detection and seafloor mapping system.' },
  { term: 'Ballistic vs Cruise Missile', category: 'Technology', definition: 'Ballistic follows a high parabolic arc mostly unpowered after boost; Cruise flies low and continuously powered within the atmosphere.' },
  { term: 'Interoperability', category: 'Operations & Safety', definition: 'Ability of different Armed Forces services or partner nations to communicate, coordinate, and operate effectively together.' },
  { term: 'Antim Pag', category: 'Command & Org', definition: 'Final step taken across the Chetwode Hall threshold at IMA Dehradun marking commissioning as an Indian Army officer.' },
  { term: 'Defence Public Sector Undertaking', acronym: 'DPSU', category: 'Command & Org', definition: 'Government-owned defence manufacturing corporations such as HAL, BEL, BDL, MDL, and GRSE.' },
] as const;

export function getDefenceInventoryStats() {
  const totalChapters = DEFENCE_CHAPTER_INVENTORY.length;
  const officialCount = DEFENCE_CHAPTER_INVENTORY.filter((c) => c.classification === 'official').length;
  return {
    totalChapters,
    authoredChapters: totalChapters,
    linkedPhase9Chapters: EXISTING_GK_DEFENCE_LINKS.length,
    officialCount,
    supplementaryCount: totalChapters - officialCount,
  };
}

// ---------------------------------------------------------------------------
// Database-Backed Current Affairs API Schemas & DTOs
// ---------------------------------------------------------------------------

export const CA_VERIFICATION_STATUSES = [
  'verified',
  'needs_review',
  'developing',
  'archived',
] as const;

const ISO_DATE_RX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_KEY_RX = /^\d{4}-\d{2}$/;

const SAFE_HTTP_URL_SCHEMA = z
  .string()
  .trim()
  .url('Source URL must be a valid URL')
  .refine(
    (v) => v.startsWith('https://') || v.startsWith('http://'),
    'Source URL must start with https:// or http://',
  );

export const currentAffairsFilterSchema = z
  .object({
    category: z.enum(CURRENT_AFFAIRS_CATEGORIES).optional(),
    monthKey: z.string().regex(MONTH_KEY_RX, 'monthKey must be YYYY-MM').optional(),
    date: z.string().regex(ISO_DATE_RX, 'date must be YYYY-MM-DD').optional(),
    verificationStatus: z.enum(CA_VERIFICATION_STATUSES).optional(),
    q: z.string().trim().max(120).optional(),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export type CurrentAffairsFilterInput = z.infer<typeof currentAffairsFilterSchema>;

export const createCurrentAffairsEntrySchema = z
  .object({
    title: z.string().trim().min(5, 'Title must be at least 5 characters').max(240),
    eventDate: z.string().regex(ISO_DATE_RX, 'eventDate must be YYYY-MM-DD'),
    publicationDate: z.string().regex(ISO_DATE_RX, 'publicationDate must be YYYY-MM-DD'),
    category: z.enum(CURRENT_AFFAIRS_CATEGORIES),
    summary: z.string().trim().min(10, 'Summary must be at least 10 characters').max(3000),
    examRelevance: z.string().trim().min(5, 'Exam relevance is required').max(1500),
    keyFacts: z.array(z.string().trim().min(1).max(400)).max(20).default([]),
    sourceName: z.string().trim().min(2, 'Source name is required').max(200),
    sourceUrl: SAFE_HTTP_URL_SCHEMA,
    verificationStatus: z.enum(CA_VERIFICATION_STATUSES).default('needs_review'),
    isPublished: z.boolean().default(false),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.isPublished && data.verificationStatus !== 'verified') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['verificationStatus'],
        message: 'Current affairs entries cannot be published unless verificationStatus is "verified".',
      });
    }
  });

export type CreateCurrentAffairsEntryInput = z.infer<typeof createCurrentAffairsEntrySchema>;

export const updateCurrentAffairsEntrySchema = z
  .object({
    title: z.string().trim().min(5).max(240).optional(),
    eventDate: z.string().regex(ISO_DATE_RX).optional(),
    publicationDate: z.string().regex(ISO_DATE_RX).optional(),
    category: z.enum(CURRENT_AFFAIRS_CATEGORIES).optional(),
    summary: z.string().trim().min(10).max(3000).optional(),
    examRelevance: z.string().trim().min(5).max(1500).optional(),
    keyFacts: z.array(z.string().trim().min(1).max(400)).max(20).optional(),
    sourceName: z.string().trim().min(2).max(200).optional(),
    sourceUrl: SAFE_HTTP_URL_SCHEMA.optional(),
    verificationStatus: z.enum(CA_VERIFICATION_STATUSES).optional(),
    isPublished: z.boolean().optional(),
  })
  .strict();

export type UpdateCurrentAffairsEntryInput = z.infer<typeof updateCurrentAffairsEntrySchema>;

export const bulkImportCurrentAffairsSchema = z
  .object({
    items: z.array(createCurrentAffairsEntrySchema).min(1).max(200),
  })
  .strict();

export type BulkImportCurrentAffairsInput = z.infer<typeof bulkImportCurrentAffairsSchema>;

export const saveCaNoteSchema = z
  .object({
    noteText: z.string().trim().max(4000),
  })
  .strict();

export interface CurrentAffairsEntryDTO {
  id: string;
  title: string;
  eventDate: string;
  publicationDate: string;
  monthKey: string;
  category: CurrentAffairsCategory;
  summary: string;
  examRelevance: string;
  keyFacts: string[];
  sourceName: string;
  sourceUrl: string;
  verificationStatus: CaVerificationStatus;
  lastVerifiedAt: string | null;
  isPublished: boolean;
  isBookmarked?: boolean;
  userNote?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CurrentAffairsCoverageDTO {
  total: number;
  published: number;
  verified: number;
  pendingVerification: number;
  byCategory: Record<string, number>;
  byMonth: Record<string, { total: number; verified: number }>;
  dateRange: { earliest: string | null; latest: string | null };
}

// ---------------------------------------------------------------------------
// Defence Academy MongoDB Persistence Schemas & DTOs
// ---------------------------------------------------------------------------

export const defenceSlugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9-]+$/, 'Invalid defence chapter slug.');

export const defenceCompletionSchema = z
  .object({
    isRevised: z.boolean(),
  })
  .strict();

export const defenceNoteSchema = z
  .object({
    noteText: z.string().trim().max(4000),
  })
  .strict();

export const defenceAttemptAnswerSchema = z
  .object({
    questionId: z.string().trim().min(1).max(120),
    selectedOption: z.enum(['A', 'B', 'C', 'D']).nullable(),
    isCorrect: z.boolean().nullable(),
  })
  .strict();

export const createDefenceAttemptSchema = z
  .object({
    chapterSlug: defenceSlugSchema,
    totalQuestions: z.coerce.number().int().min(1).max(200),
    attemptedCount: z.coerce.number().int().min(0).max(200),
    correctCount: z.coerce.number().int().min(0).max(200),
    incorrectCount: z.coerce.number().int().min(0).max(200),
    unattemptedCount: z.coerce.number().int().min(0).max(200),
    rawScore: z.coerce.number().min(-200).max(500),
    maxScore: z.coerce.number().positive().max(500),
    accuracyPct: z.coerce.number().min(0).max(100),
    answers: z.array(defenceAttemptAnswerSchema).max(200).default([]),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.attemptedCount !== data.correctCount + data.incorrectCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['attemptedCount'],
        message: 'attemptedCount must equal correctCount + incorrectCount.',
      });
    }
    if (data.attemptedCount + data.unattemptedCount !== data.totalQuestions) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['totalQuestions'],
        message: 'totalQuestions must equal attemptedCount + unattemptedCount.',
      });
    }
    if (data.rawScore > data.maxScore + 0.01) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rawScore'],
        message: 'rawScore cannot exceed maxScore.',
      });
    }
  });

export type CreateDefenceAttemptInput = z.infer<typeof createDefenceAttemptSchema>;

export interface DefenceChapterStateDTO {
  chapterSlug: string;
  isRevised: boolean;
  isBookmarked: boolean;
  noteText: string | null;
  bestAccuracyPct: number | null;
  lastAccuracyPct: number | null;
  attemptCount: number;
  updatedAt: string;
}

export interface DefenceAttemptDTO {
  id: string;
  chapterSlug: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  rawScore: number;
  maxScore: number;
  accuracyPct: number;
  submittedAt: string;
}

export interface DefenceStudentProgressDTO {
  chapters: DefenceChapterStateDTO[];
  recentAttempts: DefenceAttemptDTO[];
  stats: {
    revisedCount: number;
    bookmarkedCount: number;
    notesCount: number;
    totalAttempts: number;
  };
}
