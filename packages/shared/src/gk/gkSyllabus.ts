export type GkBranchId =
  | 'indian_history'
  | 'world_history_culture'
  | 'indian_geography'
  | 'world_geography'
  | 'polity'
  | 'economy'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'environment'
  | 'defence';

export type GkClassification = 'official' | 'supplementary';
export type GkChapterStatus = 'authored' | 'planned';

export interface GkBranchMeta {
  id: GkBranchId;
  label: string;
  shortLabel: string;
  group: 'Humanities' | 'Polity & Economy' | 'General Science' | 'Environment & Defence';
  description: string;
}

export interface GkChapterInventoryItem {
  syllabusCode: string;
  slug: string;
  branch: GkBranchId;
  branchLabel: string;
  title: string;
  classification: GkClassification;
  status: GkChapterStatus;
  level: 'foundation' | 'intermediate' | 'cds_level';
  prerequisites: string[];
  subtopics: string[];
  estimatedMinutes: number;
  summary: string;
}

export const GK_BRANCHES: readonly GkBranchMeta[] = [
  {
    id: 'indian_history',
    label: 'Indian History',
    shortLabel: 'History',
    group: 'Humanities',
    description: 'Ancient, Medieval, and Modern India with deep emphasis on the freedom struggle (1857–1947).',
  },
  {
    id: 'world_history_culture',
    label: 'World History & Culture',
    shortLabel: 'World & Culture',
    group: 'Humanities',
    description: 'Major revolutions, world wars, UN institutions, Indian art/architecture, and UNESCO heritage.',
  },
  {
    id: 'indian_geography',
    label: 'Indian Geography',
    shortLabel: 'India Geo',
    group: 'Humanities',
    description: 'Physiography, Himalayas, drainage, monsoon, soils, agriculture, minerals, transport & census.',
  },
  {
    id: 'world_geography',
    label: 'World & Physical Geography',
    shortLabel: 'World Geo',
    group: 'Humanities',
    description: 'Earth structure, latitude/longitude, atmosphere, winds, ocean currents, continents & map reading.',
  },
  {
    id: 'polity',
    label: 'Indian Polity & Constitution',
    shortLabel: 'Polity',
    group: 'Polity & Economy',
    description: 'Constitutional history, Preamble, Rights, DPSP, Union/State executive, Parliament, Judiciary & bodies.',
  },
  {
    id: 'economy',
    label: 'Indian Economy',
    shortLabel: 'Economy',
    group: 'Polity & Economy',
    description: 'GDP/GNP, inflation, RBI & monetary policy, fiscal policy, budget, GST, trade & major schemes.',
  },
  {
    id: 'physics',
    label: 'General Science: Physics',
    shortLabel: 'Physics',
    group: 'General Science',
    description: 'Motion, laws of force, energy, gravitation, heat, waves, optics, electricity, magnetism & everyday tech.',
  },
  {
    id: 'chemistry',
    label: 'General Science: Chemistry',
    shortLabel: 'Chemistry',
    group: 'General Science',
    description: 'Matter, atomic structure, periodic table, reactions, acids/bases/salts, metals, carbon & fuels.',
  },
  {
    id: 'biology',
    label: 'General Science: Biology',
    shortLabel: 'Biology',
    group: 'General Science',
    description: 'Cells, human body systems, nutrition, genetics, diseases/immunity, plants & biotechnology basics.',
  },
  {
    id: 'environment',
    label: 'Environment & Ecology',
    shortLabel: 'Environment',
    group: 'Environment & Defence',
    description: 'Ecosystems, biodiversity, protected areas, climate change, pollution, conventions & Indian laws.',
  },
  {
    id: 'defence',
    label: 'Defence Awareness',
    shortLabel: 'Defence',
    group: 'Environment & Defence',
    description: 'Indian Armed Forces structure, commands, ranks, academies, exercises & indigenous public systems.',
  },
] as const;

/**
 * Official UPSC CDS GK syllabus is stated broadly as:
 * "Current events and matters of everyday observation and experience in their
 * scientific aspects as may be expected of an educated person. Includes History
 * of India and Geography of a nature candidates should answer without special study."
 * Core exam areas are marked 'official'; supporting world-history / extra defence
 * extensions are explicitly marked 'supplementary'.
 */
export const GK_CHAPTER_INVENTORY: readonly GkChapterInventoryItem[] = [
  // Indian History (6)
  { syllabusCode: 'GK-IH-001', slug: 'indus-valley-and-vedic', branch: 'indian_history', branchLabel: 'Indian History', title: 'Indus Valley Civilization & Vedic Period', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['IVC town planning & sites', 'Harappan script & seals', 'Rigvedic vs Later Vedic society', 'Vedic literature'], estimatedMinutes: 65, summary: 'Urban brilliance of Harappa/Mohenjo-daro and the transition to Early and Later Vedic society.' },
  { syllabusCode: 'GK-IH-002', slug: 'buddhism-jainism-mauryas', branch: 'indian_history', branchLabel: 'Indian History', title: 'Buddhism, Jainism, Mahajanapadas & Mauryan Empire', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-IH-001'], subtopics: ['Jain Tirthankaras & sects', 'Buddhist Councils & Noble Truths', '16 Mahajanapadas', 'Ashokan edicts & Arthashastra'], estimatedMinutes: 75, summary: 'Shramana philosophies, rise of Magadha, and Mauryan administration under Chandragupta and Ashoka.' },
  { syllabusCode: 'GK-IH-003', slug: 'gupta-post-gupta-south', branch: 'indian_history', branchLabel: 'Indian History', title: 'Gupta Empire, Post-Gupta India & South Indian Kingdoms', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-IH-002'], subtopics: ['Gupta golden-age science & art', 'Harshavardhana', 'Sangam Age', 'Pallavas, Cholas, Cheras & Pandyas'], estimatedMinutes: 70, summary: 'Classical Gupta culture, Harshavardhana, and the maritime/temple legacy of Cholas and Pallavas.' },
  { syllabusCode: 'GK-IH-004', slug: 'delhi-sultanate-mughals', branch: 'indian_history', branchLabel: 'Indian History', title: 'Delhi Sultanate, Mughal Empire & Medieval Administration', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-IH-003'], subtopics: ['5 Sultanate dynasties', 'Iqta & market reforms', 'Akbar to Aurangzeb', 'Mansabdari & architecture'], estimatedMinutes: 80, summary: 'Chronology, administration, revenue systems, and architectural landmarks from Slave dynasty to Mughals.' },
  { syllabusCode: 'GK-IH-005', slug: 'bhakti-sufi-marathas', branch: 'indian_history', branchLabel: 'Indian History', title: 'Bhakti & Sufi Movements, Vijayanagara & Marathas', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-IH-004'], subtopics: ['Nirguna & Saguna Bhakti saints', 'Sufi orders (Silsilas)', 'Vijayanagara & Bahmani', 'Shivaji & Ashtapradhan'], estimatedMinutes: 65, summary: 'Devotional reform movements, Deccan kingdoms, and Maratha military-administrative systems.' },
  { syllabusCode: 'GK-IH-006', slug: 'modern-india-freedom-struggle', branch: 'indian_history', branchLabel: 'Indian History', title: 'Modern India & Freedom Struggle (1757–1947)', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-IH-005'], subtopics: ['European arrival & British acts', 'Revolt of 1857', 'Socio-religious reforms', 'INC & Gandhian movements', 'Revolutionaries & Partition'], estimatedMinutes: 110, summary: 'Highest-yield CDS History chapter: Plassey to Independence, key Acts, movements, and leaders.' },

  // World History & Culture (3)
  { syllabusCode: 'GK-WH-001', slug: 'world-civilizations-renaissance-industrial', branch: 'world_history_culture', branchLabel: 'World History & Culture', title: 'Ancient Civilizations, Renaissance & Industrial Revolution', classification: 'supplementary', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Mesopotamia, Egypt, Greece & Rome', 'Renaissance humanism', 'Industrial Revolution phases & impacts'], estimatedMinutes: 55, summary: 'Foundational world history transitions shaping modern science, trade, and society.' },
  { syllabusCode: 'GK-WH-002', slug: 'modern-world-revolutions-wars-un', branch: 'world_history_culture', branchLabel: 'World History & Culture', title: 'World Revolutions, World Wars & United Nations', classification: 'supplementary', status: 'authored', level: 'intermediate', prerequisites: ['GK-WH-001'], subtopics: ['American, French & Russian Revolutions', 'WWI & WWII causes/outcomes', 'UN organs & agencies'], estimatedMinutes: 70, summary: 'Key democratic revolutions, twentieth-century conflicts, and modern international institutions.' },
  { syllabusCode: 'GK-WH-003', slug: 'indian-art-architecture-unesco', branch: 'world_history_culture', branchLabel: 'World History & Culture', title: 'Indian Art, Architecture, Classical Dances & UNESCO Heritage', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-IH-003'], subtopics: ['Nagara, Dravida & Vesara styles', 'Classical dances & music', 'Paintings & literature', 'UNESCO sites in India'], estimatedMinutes: 65, summary: 'Temple styles, performing arts, literature, festivals, and heritage recognition across India.' },

  // Indian Geography (4)
  { syllabusCode: 'GK-IG-001', slug: 'india-physiography-himalayas-peninsula', branch: 'indian_geography', branchLabel: 'Indian Geography', title: 'Physical Geography of India: Himalayas, Plains & Peninsula', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Standard meridian & borders', 'Himalayan ranges & passes', 'Northern plains', 'Western/Eastern Ghats & islands'], estimatedMinutes: 70, summary: 'India’s latitudinal extent, tectonic relief divisions, passes, peaks, coasts, and island chains.' },
  { syllabusCode: 'GK-IG-002', slug: 'india-rivers-lakes-wetlands', branch: 'indian_geography', branchLabel: 'Indian Geography', title: 'Indian Drainage Systems, Rivers, Lakes & Wetlands', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-IG-001'], subtopics: ['Indus, Ganga & Brahmaputra', 'East vs West flowing Peninsular rivers', 'Major lakes & dams', 'Ramsar wetlands'], estimatedMinutes: 75, summary: 'Origins, tributaries, deltas, estuaries, multipurpose projects, and key wetland ecosystems.' },
  { syllabusCode: 'GK-IG-003', slug: 'india-climate-monsoon-soils', branch: 'indian_geography', branchLabel: 'Indian Geography', title: 'Indian Climate, Monsoon Mechanism & Soils', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-IG-001'], subtopics: ['SW & NE monsoons', 'El Niño / La Niña / IOD', 'Koppen zones', 'ICAR soil types & vegetation'], estimatedMinutes: 75, summary: 'How seasonal wind reversals drive rainfall and how alluvial, black, red, and laterite soils differ.' },
  { syllabusCode: 'GK-IG-004', slug: 'india-agriculture-minerals-infra-pop', branch: 'indian_geography', branchLabel: 'Indian Geography', title: 'Agriculture, Minerals, Industries, Transport, Census & Disasters', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-IG-003'], subtopics: ['Kharif/Rabi/Zaid crops', 'Coal, iron, petroleum & renewables', 'National highways & ports', 'Census concepts & disasters'], estimatedMinutes: 70, summary: 'Economic and human geography of India, major corridors, ports, demographic metrics, and hazard zones.' },

  // World & Physical Geography (3)
  { syllabusCode: 'GK-WG-001', slug: 'earth-latlong-interior-tectonics', branch: 'world_geography', branchLabel: 'World & Physical Geography', title: 'Earth, Latitude/Longitude, Interior, Earthquakes & Volcanoes', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Solar system & motions', 'Time zones & IDL', 'Crust/mantle/core', 'Rocks, plates, earthquakes & volcanoes'], estimatedMinutes: 75, summary: 'Core physical geography mechanics from planetary rotation to seismic waves and rock cycles.' },
  { syllabusCode: 'GK-WG-002', slug: 'atmosphere-weather-winds-currents', branch: 'world_geography', branchLabel: 'World & Physical Geography', title: 'Atmosphere, Weather, Pressure Belts, Winds & Ocean Currents', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-WG-001'], subtopics: ['Atmospheric layers', 'Temperature inversion', 'Planetary & local winds', 'Cyclones & warm/cold ocean currents'], estimatedMinutes: 80, summary: 'Global heat balance, Coriolis force, jet streams, cyclones, and major ocean gyres.' },
  { syllabusCode: 'GK-WG-003', slug: 'continents-oceans-landforms-maps', branch: 'world_geography', branchLabel: 'World & Physical Geography', title: 'Continents, Oceans, Landforms, Capitals & Map Reading', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-WG-001'], subtopics: ['Major straits & canals', 'Fold/block/volcanic mountains', 'Plateaus & deserts', 'Map scale & contours'], estimatedMinutes: 65, summary: 'Essential world location literacy, strategic straits, major landforms, and topographic basics.' },

  // Indian Polity & Constitution (5)
  { syllabusCode: 'GK-PO-001', slug: 'constitution-history-preamble', branch: 'polity', branchLabel: 'Indian Polity & Constitution', title: 'Historical Background, Constituent Assembly & Preamble', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Key British Acts (1773–1947)', 'Cabinet Mission & Drafting Committee', 'Borrowed features', 'Preamble keywords & cases'], estimatedMinutes: 65, summary: 'How the Constitution evolved, its guiding philosophy, and its landmark Preamble terms.' },
  { syllabusCode: 'GK-PO-002', slug: 'fundamental-rights-dpsp-duties', branch: 'polity', branchLabel: 'Indian Polity & Constitution', title: 'Fundamental Rights, DPSP, Fundamental Duties & Citizenship', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-PO-001'], subtopics: ['Articles 12–35 & 5 writs', 'Articles 36–51 DPSP categories', 'Article 51A Duties', 'Citizenship Act basics'], estimatedMinutes: 80, summary: 'The enforceable rights, non-justiciable welfare ideals, constitutional writs, and citizen duties.' },
  { syllabusCode: 'GK-PO-003', slug: 'union-executive-parliament', branch: 'polity', branchLabel: 'Indian Polity & Constitution', title: 'Union Executive & Parliament of India', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-PO-002'], subtopics: ['President & Vice-President', 'PM & Council of Ministers', 'Lok Sabha vs Rajya Sabha', 'Bills, Money Bill & Motions'], estimatedMinutes: 85, summary: 'Presidential powers, collective responsibility, parliamentary procedures, and legislative supremacy.' },
  { syllabusCode: 'GK-PO-004', slug: 'judiciary-state-gov-federalism', branch: 'polity', branchLabel: 'Indian Polity & Constitution', title: 'Judiciary, State Government, Federalism & Panchayati Raj', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-PO-003'], subtopics: ['Supreme Court & High Courts', 'Governor & CM', 'Seventh Schedule lists', '73rd & 74th Amendments'], estimatedMinutes: 75, summary: 'Independent judicial review, state governance, Centre-State balance, and grassroots democracy.' },
  { syllabusCode: 'GK-PO-005', slug: 'emergency-amendments-bodies-schedules', branch: 'polity', branchLabel: 'Indian Polity & Constitution', title: 'Emergency, Amendments, Constitutional Bodies & Schedules', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-PO-004'], subtopics: ['Articles 352/356/360', 'Article 368 & Basic Structure', 'EC, CAG, Finance Comm., UPSC', 'All 12 Schedules'], estimatedMinutes: 75, summary: 'High-frequency CDS Polity tables: constitutional vs statutory bodies, emergencies, and schedules.' },

  // Indian Economy (4)
  { syllabusCode: 'GK-EC-001', slug: 'national-income-inflation', branch: 'economy', branchLabel: 'Indian Economy', title: 'Basic Economics, GDP/GNP, National Income & Inflation', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Micro vs Macro', 'GDP, GNP, NDP, NNP', 'Nominal vs Real GDP', 'CPI/WPI & inflation types'], estimatedMinutes: 65, summary: 'Core macroeconomic indicators, base-year concepts, and causes/effects of rising prices.' },
  { syllabusCode: 'GK-EC-002', slug: 'banking-rbi-monetary-policy', branch: 'economy', branchLabel: 'Indian Economy', title: 'Banking System, RBI & Monetary Policy', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-EC-001'], subtopics: ['RBI functions & MPC', 'Repo, Reverse Repo, CRR, SLR', 'Commercial/RRBs/Payments banks', 'Money supply M1–M3'], estimatedMinutes: 70, summary: 'How the central bank manages liquidity, inflation targeting, and India’s banking architecture.' },
  { syllabusCode: 'GK-EC-003', slug: 'fiscal-policy-budget-tax-gst', branch: 'economy', branchLabel: 'Indian Economy', title: 'Fiscal Policy, Union Budget, Taxation, GST & Public Debt', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-EC-002'], subtopics: ['Revenue vs Capital budget', 'Fiscal/Revenue/Primary deficit', 'Direct vs Indirect tax & GST', 'FRBM & public debt'], estimatedMinutes: 70, summary: 'Government receipts, deficits, GST Council basics, and annual budget literacy.' },
  { syllabusCode: 'GK-EC-004', slug: 'poverty-sectors-trade-schemes', branch: 'economy', branchLabel: 'Indian Economy', title: 'Poverty, Sectors, Balance of Payments, Forex & Planning', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-EC-003'], subtopics: ['Unemployment & poverty concepts', 'Primary/Secondary/Tertiary', 'Current vs Capital Account (BoP)', 'Five-Year Plans, NITI Aayog & flagship ideas'], estimatedMinutes: 70, summary: 'External sector dynamics, structural economic shifts, planning evolution, and welfare frameworks.' },

  // General Science: Physics (3)
  { syllabusCode: 'GK-PH-001', slug: 'physics-mechanics-gravitation', branch: 'physics', branchLabel: 'General Science: Physics', title: 'Units, Motion, Laws of Motion, Energy, Gravitation & Pressure', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['SI units & scalars/vectors', 'Equations of motion', 'Newton’s 3 laws & friction', 'KE/PE, gravity & buoyancy'], estimatedMinutes: 75, summary: 'Classical mechanics concepts frequently tested in everyday-experience CDS science questions.' },
  { syllabusCode: 'GK-PH-002', slug: 'physics-heat-waves-optics', branch: 'physics', branchLabel: 'General Science: Physics', title: 'Heat, Temperature, Waves, Sound & Optics', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-PH-001'], subtopics: ['Conduction/convection/radiation', 'Latent heat & scales', 'Sound waves & Doppler', 'Mirrors, lenses, TIR & eye defects'], estimatedMinutes: 80, summary: 'High-yield CDS Physics: thermodynamics scales, ultrasound, optical instruments, and vision defects.' },
  { syllabusCode: 'GK-PH-003', slug: 'physics-electricity-magnetism-modern', branch: 'physics', branchLabel: 'General Science: Physics', title: 'Electricity, Magnetism, Modern Physics & Everyday Tech', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-PH-001'], subtopics: ['Ohm’s law, series/parallel', 'Heating effect & fuse', 'EM induction & Fleming rules', 'Radioactivity, nuclear fission/fusion'], estimatedMinutes: 75, summary: 'Household circuits, electromagnets, transformers, atomic energy, and practical scientific devices.' },

  // General Science: Chemistry (2)
  { syllabusCode: 'GK-CH-001', slug: 'chemistry-matter-atoms-periodic', branch: 'chemistry', branchLabel: 'General Science: Chemistry', title: 'Matter, Atoms, Periodic Table & Chemical Reactions', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['States & phase changes', 'Atomic models & isotopes', 'Periodic trends', 'Redox, combination & displacement'], estimatedMinutes: 70, summary: 'Building blocks of matter, subatomic structure, periodicity, and everyday reaction types.' },
  { syllabusCode: 'GK-CH-002', slug: 'chemistry-acids-metals-carbon-everyday', branch: 'chemistry', branchLabel: 'General Science: Chemistry', title: 'Acids/Bases/Salts, Metals, Carbon Compounds & Everyday Chemistry', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-CH-001'], subtopics: ['pH scale & common salts', 'Metals/alloys & corrosion', 'Carbon allotropes & polymers', 'Fuels, soaps & environmental chemistry'], estimatedMinutes: 80, summary: 'Baking soda to bleaching powder, rusting, diamond/graphite, hydrocarbons, and clean fuels.' },

  // General Science: Biology (2)
  { syllabusCode: 'GK-BI-001', slug: 'biology-cell-human-systems', branch: 'biology', branchLabel: 'General Science: Biology', title: 'Cell Biology, Nutrition & Human Body Systems', classification: 'official', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Plant vs animal cell organelles', 'Vitamins & minerals', 'Digestion, respiration & circulation', 'Nervous & excretory systems'], estimatedMinutes: 80, summary: 'Core life-science foundations: organelles, deficiency disorders, blood groups, and organ functions.' },
  { syllabusCode: 'GK-BI-002', slug: 'biology-reproduction-genetics-disease', branch: 'biology', branchLabel: 'General Science: Biology', title: 'Reproduction, Genetics, Diseases, Immunity, Plants & Biotech', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-BI-001'], subtopics: ['Mitosis/meiosis & Mendel', 'DNA/RNA basics', 'Bacterial/viral/protozoal diseases', 'Vaccines, plant tissues & biotech basics'], estimatedMinutes: 80, summary: 'Heredity, pathogens, immunity, plant hormones/vascular tissues, and introductory biotechnology.' },

  // Environment & Ecology (2)
  { syllabusCode: 'GK-EN-001', slug: 'ecosystems-biodiversity-conservation', branch: 'environment', branchLabel: 'Environment & Ecology', title: 'Ecosystems, Biodiversity & Protected Areas of India', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['GK-BI-001'], subtopics: ['Trophic levels & 10% law', 'Biodiversity hotspots', 'In-situ vs Ex-situ', 'National parks, sanctuaries & biosphere reserves'], estimatedMinutes: 65, summary: 'Ecological energy flow, India’s 4 biodiversity hotspots, IUCN categories, and conservation zones.' },
  { syllabusCode: 'GK-EN-002', slug: 'climate-pollution-conventions-laws', branch: 'environment', branchLabel: 'Environment & Ecology', title: 'Climate Change, Pollution, Conventions & Indian Laws', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['GK-EN-001'], subtopics: ['Greenhouse effect & ozone', 'Air/water/e-waste pollution', 'Montreal, Kyoto, Paris & Ramsar', 'EPA 1986, WPA 1972 & SDGs'], estimatedMinutes: 65, summary: 'Global climate agreements, pollution metrics, renewable transition, and Indian environmental statutes.' },

  // Defence Awareness (2)
  { syllabusCode: 'GK-DF-001', slug: 'indian-armed-forces-ranks-commands', branch: 'defence', branchLabel: 'Defence Awareness', title: 'Indian Armed Forces: Structure, Commands, Ranks & Academies', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: [], subtopics: ['Army, Navy & IAF commands', 'Equivalent commissioned ranks', 'Training academies (NDA/IMA/INA/AFA/OTA)', 'Gallantry awards'], estimatedMinutes: 70, summary: 'Publicly released structure of India’s Armed Forces, tri-service rank equivalence, and training centres.' },
  { syllabusCode: 'GK-DF-002', slug: 'defence-orgs-exercises-tech-space', branch: 'defence', branchLabel: 'Defence Awareness', title: 'Defence Organisations, Exercises, Indigenous Systems & Space', classification: 'supplementary', status: 'authored', level: 'intermediate', prerequisites: ['GK-DF-001'], subtopics: ['MoD, CDS & IDS', 'DRDO, HAL, BEL & DPSUs', 'Joint bilateral/multilateral exercises', 'Public missile/space categories'], estimatedMinutes: 65, summary: 'Educational, non-operational overview of defence R&D, joint exercises, and strategic space milestones.' },
] as const;

export const CURRENT_AFFAIRS_CATEGORIES = [
  'National Affairs',
  'International Affairs',
  'Defence News',
  'Science & Technology',
  'Space Developments',
  'Economy & Banking',
  'Government Schemes',
  'Reports & Indices',
  'Awards & Honours',
  'Sports',
  'Important Appointments',
  'Summits & Conferences',
  'Environment',
  'Important Days',
  'Books & Authors',
  'Important Personalities',
  'Organisations',
] as const;

export type CurrentAffairsCategory = (typeof CURRENT_AFFAIRS_CATEGORIES)[number];

export interface CurrentAffairsEntry {
  id: string;
  title: string;
  category: CurrentAffairsCategory;
  /** YYYY-MM bucket for rolling 12-month & archive filtering */
  monthKey: string;
  eventDate: string;
  publicationDate?: string;
  sourceName: string;
  sourceUrl: string;
  verificationStatus: 'verified' | 'developing';
  summary: string;
  keyFacts: string[];
  origin: 'official_verified_seed' | 'user_verified_manual';
  quizQuestion?: {
    stem: string;
    options: { A: string; B: string; C: string; D: string };
    correctOption: 'A' | 'B' | 'C' | 'D';
    explanation: string;
  };
}

export function getGkInventoryStats() {
  const totalChapters = GK_CHAPTER_INVENTORY.length;
  const authoredChapters = GK_CHAPTER_INVENTORY.filter((c) => c.status === 'authored').length;
  const officialCount = GK_CHAPTER_INVENTORY.filter((c) => c.classification === 'official').length;
  const totalSubtopics = GK_CHAPTER_INVENTORY.reduce((sum, c) => sum + c.subtopics.length, 0);

  const byBranch = GK_BRANCHES.map((branch) => {
    const items = GK_CHAPTER_INVENTORY.filter((c) => c.branch === branch.id);
    return {
      ...branch,
      totalChapters: items.length,
      authoredChapters: items.filter((c) => c.status === 'authored').length,
      officialChapters: items.filter((c) => c.classification === 'official').length,
    };
  });

  return {
    totalChapters,
    authoredChapters,
    plannedChapters: totalChapters - authoredChapters,
    officialCount,
    supplementaryCount: totalChapters - officialCount,
    totalSubtopics,
    byBranch,
  };
}

/**
 * Deterministic daily index helper so Daily GK Practice rotates consistently
 * by calendar date without fabricating user history.
 */
export function selectDailyGkQuestionIndices(totalPool: number, count: number, dateStr: string): number[] {
  if (totalPool <= 0 || count <= 0) return [];
  const take = Math.min(totalPool, count);
  let hash = 0;
  for (let i = 0; i < dateStr.length; i += 1) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) % 1000003;
  }
  const indices: number[] = [];
  const seen = new Set<number>();
  const step = Math.max(1, Math.floor(totalPool / take));
  let cursor = hash % totalPool;
  while (indices.length < take) {
    if (!seen.has(cursor)) {
      seen.add(cursor);
      indices.push(cursor);
    }
    cursor = (cursor + step) % totalPool;
    if (seen.size === totalPool) break;
  }
  return indices;
}
