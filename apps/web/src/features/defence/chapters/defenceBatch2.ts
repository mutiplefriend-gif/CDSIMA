import { makeDefQ, type DefenceChapterContent } from '../defenceTypes.js';

export const RANKS_INSIGNIA_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-RK-001',
  slug: 'ranks-insignia-officer-or',
  service: 'tri_service',
  serviceLabel: 'Tri-Service Overview',
  title: 'Ranks, Equivalence & Officer vs Other-Rank Distinctions',
  classification: 'official',
  sourceReferences: ['Join Indian Army / Navy / Air Force Rank Tables (mod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Knowing tri-service rank equivalence avoids embarrassing errors in both CDS GK MCQs and SSB interviews (never confuse an Army Captain with a Navy Captain!). This chapter covers commissioned officers, JCOs/SNCOs, and enlisted ranks using accurate text-based insignia cues.',
  part2LearningObjectives: [
    'Match every commissioned officer tier from Lieutenant / Sub Lt / Flying Officer to General / Admiral / Air Chief Marshal.',
    'Distinguish Commissioned Officers, JCOs/equivalents, and NCOs/Other Ranks.',
    'Note honest policy: text descriptions only — no fabricated logos or insignia images.',
  ],
  part3Background:
    'Modern Indian military rank structures standardise command authority across joint operations, ensuring seamless coordination when Army, Navy, and Air Force personnel work together.',
  part4DetailedTheory: [
    'Three broad personnel tiers: (1) Commissioned Officers (hold the Presidential Commission — entered via NDA, CDS, AFCAT, etc.), (2) Junior Commissioned Officers / JCOs (Army: Naib Subedar, Subedar, Subedar Major; Navy: CPO/MCPO; IAF: Junior WO / WO / MWO), and (3) Non-Commissioned Officers & Other Ranks (NCOs/ORs — e.g., Havildar, Naik, Sepoy; Petty Officer, Seaman; Sergeant, Corporal, Aircraftsman).',
    'Classic Army shoulder insignia cues: Lieutenant (2 stars), Captain (3 stars), Major (Ashoka Lion emblem), Lt Col (emblem + 1 star), Colonel (emblem + 2 stars), Brigadier (emblem + 3 stars in triangle), Major General (1 star + crossed baton/sword), Lt Gen (emblem + crossed baton/sword), General (emblem + 1 star + crossed baton/sword).',
  ],
  part5Terminology: [
    { term: 'Presidential Commission', definition: 'Official commission granted by the President of India appointing an officer into the Armed Forces.' },
    { term: 'JCO', definition: 'Junior Commissioned Officer — respected veteran leadership layer uniquely vital in the Indian Army.' },
  ],
  part6OrganizationStructure: ['Interactive Rank Comparison Tool is linked directly at /defence/ranks for quick side-by-side lookup.'],
  part7ImportantFacts: [
    { fact: 'Major = Lt Cdr = Sqn Ldr', context: 'Common mid-tier equivalence tested heavily in CDS.' },
    { fact: 'Colonel = Navy Captain = Group Captain', context: 'Biggest beginner trap in Indian Armed Forces rank tables.' },
  ],
  part8ComparisonTables: [
    {
      title: 'High-Frequency Rank Equivalence Traps',
      headers: ['Army', 'Navy', 'Air Force'],
      rows: [
        ['Captain (Junior)', 'Lieutenant', 'Flight Lieutenant'],
        ['Colonel (Senior)', 'Captain', 'Group Captain'],
        ['Brigadier (1-star)', 'Commodore', 'Air Commodore'],
        ['General (4-star)', 'Admiral', 'Air Chief Marshal'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Entry Officer to Service Chief Ladder (Army)',
    items: [
      { marker: 'Company Grade', detail: 'Lieutenant (2 stars) → Captain (3 stars).' },
      { marker: 'Field Grade', detail: 'Major (Emblem) → Lt Col (Emblem+1) → Colonel (Emblem+2).' },
      { marker: 'General Officers', detail: 'Brigadier (1★) → Maj Gen (2★) → Lt Gen (3★) → General (4★).' },
    ],
  },
  part10IndianContext: 'Upon commissioning at IMA Dehradun (Antim Pag), cadets start as Lieutenants in the Indian Army.',
  part11InternationalContext: 'Follows Commonwealth joint-rank equivalence conventions used in UN peacekeeping forces.',
  part12CdsRelevance: 'Recurring CDS GK question and guaranteed SSB interview basic knowledge check.',
  part13BeginnerPractice: [
    makeDefQ('da6-b1', 'DEF-RK-001', 'tri_service', 'beginner', 'What is the very first commissioned officer rank granted upon graduating from IMA Dehradun?', ['Captain', 'Lieutenant', 'Major', 'Subedar'], 'B', 'Freshly commissioned Army officers begin as Lieutenants.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da6-i1', 'DEF-RK-001', 'tri_service', 'intermediate', 'Which IAF rank equals an Indian Navy "Lieutenant Commander"?', ['Flight Lieutenant', 'Squadron Leader', 'Wing Commander', 'Group Captain'], 'B', 'Army Major = Navy Lt Cdr = IAF Squadron Leader.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da6-a1', 'DEF-RK-001', 'tri_service', 'advanced', 'What shoulder insignia denotes a MAJOR in the Indian Army?', ['2 stars', '3 stars', 'National Emblem (Ashoka Lion)', 'Emblem + 2 stars'], 'C', 'Major wears the Ashoka Lion emblem alone.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da6-c1', 'DEF-RK-001', 'tri_service', 'cds_level', 'An Indian Navy "Commodore" holds a rank equivalent to which Army officer?', ['Colonel', 'Brigadier', 'Major General', 'Lieutenant General'], 'B', '1-star tier: Brigadier = Commodore = Air Commodore.'),
    makeDefQ('da6-c2', 'DEF-RK-001', 'tri_service', 'cds_level', 'Which rank represents a senior JCO (Junior Commissioned Officer) in the Indian Army?', ['Havildar', 'Subedar Major', 'Lieutenant', 'Lance Naik'], 'B', 'Subedar Major is the senior-most JCO rank in a unit.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Thinking Navy "Lieutenant" equals Army "Lieutenant".', correction: 'Navy Lieutenant equals Army Captain! Entry Navy rank is Sub Lieutenant.' },
  ],
  part19ChapterTest: [
    makeDefQ('da6-t1', 'DEF-RK-001', 'tri_service', 'beginner', 'A 3-star Army officer holds the rank of:', ['Major General', 'Lieutenant General', 'Brigadier', 'General'], 'B', '1★ Brig, 2★ Maj Gen, 3★ Lt Gen, 4★ General.'),
    makeDefQ('da6-t2', 'DEF-RK-001', 'tri_service', 'intermediate', 'Which Navy rank equals an Army "Captain"?', ['Sub Lieutenant', 'Lieutenant', 'Commander', 'Captain'], 'B', 'Navy Lieutenant = Army Captain = IAF Flight Lieutenant.'),
    makeDefQ('da6-t3', 'DEF-RK-001', 'tri_service', 'intermediate', 'The entry commissioned rank in the Indian Air Force is:', ['Pilot Officer', 'Flying Officer', 'Flight Lieutenant', 'Squadron Leader'], 'B', 'Flying Officer is the initial active commissioned rank in IAF.'),
    makeDefQ('da6-t4', 'DEF-RK-001', 'tri_service', 'cds_level', 'Which Army rank bears the Ashoka Emblem plus TWO stars?', ['Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier'], 'C', 'Colonel = Emblem + 2 stars; Brigadier = Emblem + 3 stars.'),
    makeDefQ('da6-t5', 'DEF-RK-001', 'tri_service', 'cds_level', 'The IAF equivalent of an Army "Major General" is:', ['Air Commodore', 'Air Vice Marshal', 'Air Marshal', 'Group Captain'], 'B', '2-star tier: Maj Gen = Rear Admiral = Air Vice Marshal.'),
  ],
  part20RevisionAndNext: {
    notes: ['Navy Captain = Army Colonel; Navy Lieutenant = Army Captain.', 'Entry ranks: Lt (Army), Sub Lt (Navy), Flying Officer (IAF).', 'Stars: 1★ Brig, 2★ Maj Gen, 3★ Lt Gen, 4★ Gen.'],
    nextTitle: 'Defence Training Institutions: NDA to NDC & DSSC',
    nextSlug: 'defence-training-institutions',
    reason: 'Connects rank ladders directly to India’s officer academies and career colleges.',
  },
};

export const TRAINING_INSTITUTIONS_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-IN-001',
  slug: 'defence-training-institutions',
  service: 'tri_service',
  serviceLabel: 'Tri-Service Overview',
  title: 'Defence Training Institutions: NDA to NDC & DSSC',
  classification: 'official',
  sourceReferences: ['Join Indian Army / UPSC CDS Notices (upsc.gov.in, joinindianarmy.nic.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'India operates a world-class progression of pre-commissioning academies (NDA, IMA, INA, AFA, OTA) and mid-to-senior career institutions (DSSC Wellington, NDC New Delhi). Knowing every academy’s location and CDS entry route is essential.',
  part2LearningObjectives: [
    'Match each pre-commissioning academy with its city, commission type, and CDS relevance.',
    'Differentiate mid-career/senior institutions (DSSC, NDC) from pre-commissioning academies.',
  ],
  part3Background:
    'IMA opened at Dehradun in 1932 to train Indian officers domestically; post-Independence joint training expanded through NDA (Khadakwasla), INA (Ezhimala), AFA (Dundigal), and OTA (Chennai/Gaya).',
  part4DetailedTheory: [
    'Four CDS-entry academies: IMA Dehradun (PC, Army men), INA Ezhimala (PC, Navy), AFA Dundigal/Hyderabad (PC, IAF), and OTA Chennai (SSC, Army men & women). Note: NDA Khadakwasla takes Class 12 candidates (not CDS); OTA Gaya trains TES/SCO entries.',
    'Higher command & strategic institutions include Defence Services Staff College (DSSC, Wellington, TN — mid-career tri-service staff) and National Defence College (NDC, New Delhi — apex national-security course).',
  ],
  part5Terminology: [
    { term: 'PC vs SSC', definition: 'Permanent Commission (full career up to retirement) vs Short Service Commission (initial fixed tenure, eligible for extension/PC).' },
    { term: 'Antim Pag', definition: 'Final symbolic step across Chetwode Hall at IMA commissioning cadets as Army officers.' },
  ],
  part6OrganizationStructure: ['Interactive filterable table available at /defence/institutions.'],
  part7ImportantFacts: [
    { fact: 'Chetwode Credo (IMA)', context: '"The safety, honour and welfare of your country come first..." inscribed in Chetwode Hall.' },
    { fact: 'DSSC Location', context: 'Wellington (Nilgiri Hills, Tamil Nadu).' },
  ],
  part8ComparisonTables: [
    {
      title: 'CDS Pre-Commissioning Academies',
      headers: ['Academy', 'Location', 'Service & Commission'],
      rows: [
        ['IMA', 'Dehradun (UK)', 'Army — Permanent Commission (Men)'],
        ['INA', 'Ezhimala (KL)', 'Navy — Permanent Commission (Men)'],
        ['AFA', 'Dundigal, Hyderabad (TS)', 'Air Force — Permanent Commission'],
        ['OTA (Chennai)', 'Chennai (TN)', 'Army — Short Service Commission (Men & Women)'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Typical Officer Training Journey',
    items: [
      { marker: 'Stage 1', detail: 'Pre-commission: IMA / INA / AFA / OTA (after CDS + SSB + Medical).' },
      { marker: 'Stage 2', detail: 'Arm/branch specialist courses (e.g., Infantry School Mhow, Art School Devlali).' },
      { marker: 'Stage 3', detail: 'Mid-career tri-service command: DSSC Wellington.' },
      { marker: 'Stage 4', detail: 'Apex strategic studies: NDC New Delhi.' },
    ],
  },
  part10IndianContext: 'IMA Dehradun has also trained thousands of friendly foreign cadets since Independence.',
  part11InternationalContext: 'DSSC Wellington and NDC regularly host senior officers from allied democracies worldwide.',
  part12CdsRelevance: 'Directly tested in CDS GK & SSB ("Why IMA over OTA? Tell us about Chetwode Hall.").',
  part13BeginnerPractice: [
    makeDefQ('da7-b1', 'DEF-IN-001', 'tri_service', 'beginner', 'Where is the National Defence Academy (NDA) located?', ['Dehradun', 'Khadakwasla, Pune', 'Ezhimala', 'Wellington'], 'B', 'NDA is located at Khadakwasla near Pune, Maharashtra.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da7-i1', 'DEF-IN-001', 'tri_service', 'intermediate', 'Where is the Defence Services Staff College (DSSC) situated?', ['New Delhi', 'Wellington (Tamil Nadu)', 'Shimla', 'Mhow'], 'B', 'DSSC operates at Wellington in the Nilgiri Hills, Tamil Nadu.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da7-a1', 'DEF-IN-001', 'tri_service', 'advanced', 'Which CDS academy awards Short Service Commission (SSC) to both men and women graduates?', ['IMA Dehradun', 'INA Ezhimala', 'OTA Chennai', 'AFA Dundigal'], 'C', 'OTA Chennai trains SSC officers (men and women).'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da7-c1', 'DEF-IN-001', 'tri_service', 'cds_level', 'Which academy is located at Dundigal near Hyderabad?', ['INA', 'AFA', 'IMA', 'OTA Gaya'], 'B', 'Air Force Academy (AFA) sits at Dundigal, Hyderabad.'),
    makeDefQ('da7-c2', 'DEF-IN-001', 'tri_service', 'cds_level', 'The apex strategic national-security institution in New Delhi for senior officers is:', ['DSSC', 'NDC (National Defence College)', 'NDA', 'ARTRAC'], 'B', 'NDC New Delhi runs the flagship apex strategic leadership course.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Confusing NDA (post-Class 12) with CDS (graduate entry).', correction: 'CDS graduates join IMA, INA, AFA, or OTA Chennai.' },
  ],
  part19ChapterTest: [
    makeDefQ('da7-t1', 'DEF-IN-001', 'tri_service', 'beginner', 'IMA was established at Dehradun in which year?', ['1922', '1932', '1947', '1954'], 'B', 'IMA opened in October 1932.'),
    makeDefQ('da7-t2', 'DEF-IN-001', 'tri_service', 'intermediate', 'INA is located in which state?', ['Tamil Nadu', 'Kerala (Ezhimala)', 'Goa', 'Andhra Pradesh'], 'B', 'Ezhimala, Kannur district, Kerala.'),
    makeDefQ('da7-t3', 'DEF-IN-001', 'tri_service', 'intermediate', 'OTA Gaya is primarily associated with which entry scheme (not CDS)?', ['CDS OTA', 'TES / SCO entries', 'AFA flying', 'AFCAT'], 'B', 'CDS OTA candidates train at OTA Chennai.'),
    makeDefQ('da7-t4', 'DEF-IN-001', 'tri_service', 'cds_level', 'The iconic final commissioning step at IMA is known as:', ['Antim Pag', 'Vijay Stambh', 'Surya Namaskar', 'Saluting Base'], 'A', 'Stepping across Antim Pag in front of Chetwode Hall completes cadet training.'),
    makeDefQ('da7-t5', 'DEF-IN-001', 'tri_service', 'cds_level', 'Which establishment trains officers jointly from India and friendly nations at mid-career staff level?', ['DSSC Wellington', 'INS Chilka', 'NDA', 'IMA'], 'A', 'DSSC Wellington conducts tri-service mid-career staff training.'),
  ],
  part20RevisionAndNext: {
    notes: ['CDS academies: IMA (Dehradun), INA (Ezhimala), AFA (Dundigal), OTA (Chennai).', 'Career: DSSC (Wellington), NDC (New Delhi).'],
    nextTitle: 'MoD, DMA, DRDO & Defence Public Sector Undertakings',
    nextSlug: 'defence-organisations-dpsus',
    reason: 'Explores the scientific and industrial backbone supplying India’s forces.',
  },
};

export const DEFENCE_ORGS_DPSUS_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-OG-001',
  slug: 'defence-organisations-dpsus',
  service: 'organisations',
  serviceLabel: 'Defence Organisations',
  title: 'MoD, DMA, DRDO & Defence Public Sector Undertakings',
  classification: 'official',
  sourceReferences: ['DRDO (drdo.gov.in)', 'DDP / MoD (ddpmod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Modern defence capability rests on R&D and domestic industry. This chapter maps DRDO alongside major Defence Public Sector Undertakings (DPSUs): HAL, BEL, BDL, MDL, GRSE, and Cochin Shipyard.',
  part2LearningObjectives: [
    'Match each major DPSU with its headquarters and flagship product domain.',
    'Explain how DRDO (R&D) hands designs over to DPSUs and private industry for manufacturing.',
  ],
  part3Background:
    'Founded in 1958, DRDO unified earlier defence laboratories to cut import dependence. Over decades, DPSUs evolved into specialist aerospace, electronics, missile, and shipbuilding hubs.',
  part4DetailedTheory: [
    'DRDO (HQ New Delhi, est. 1958) handles defence research across missiles, aeronautics, naval systems, radar/electronics, life sciences, and materials.',
    'Major DPSUs & Shipyards: HAL (Bengaluru — aircraft/helicopters like Tejas, Dhruv, LCH), BEL (Bengaluru — radars, avionics, EVMs), BDL (Hyderabad — guided missiles), Mazagon Dock Shipbuilders / MDL (Mumbai — destroyers & submarines), Garden Reach Shipbuilders / GRSE (Kolkata — warships/patrol craft), BEML (Bengaluru — heavy vehicles), Goa Shipyard (GSL). Note: Cochin Shipyard Limited (Kochi, built INS Vikrant) operates under Ministry of Ports, Shipping & Waterways.',
  ],
  part5Terminology: [
    { term: 'DPSU', definition: 'Defence Public Sector Undertaking — government-owned strategic manufacturing corporation under DDP/MoD.' },
    { term: 'Indigenisation', definition: 'Designing, developing, and manufacturing defence systems domestically to strengthen strategic autonomy.' },
  ],
  part6OrganizationStructure: ['DDR&D (DRDO R&D) → Design & Testing → DDP (DPSUs + Private Sector) → Armed Forces induction.'],
  part7ImportantFacts: [
    { fact: 'Cochin Shipyard nuance', context: 'CSL built INS Vikrant yet sits administratively under Ministry of Ports, Shipping & Waterways.' },
    { fact: 'DRDO Motto', context: '"Balasya Mulam Vigyanam" (Strength’s Origin is in Knowledge).' },
  ],
  part8ComparisonTables: [
    {
      title: 'Major Defence Manufacturing Enterprises',
      headers: ['Organisation', 'HQ', 'Core Product Domain'],
      rows: [
        ['HAL', 'Bengaluru', 'Fighter aircraft, trainers, helicopters'],
        ['BEL', 'Bengaluru', 'Radars, comms, electronic systems, EVMs'],
        ['BDL', 'Hyderabad', 'Guided missiles & torpedoes'],
        ['MDL', 'Mumbai', 'Warships, destroyers & submarines'],
        ['GRSE', 'Kolkata', 'Frigates, corvettes & patrol vessels'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Lab-to-Fleet Public Lifecycle',
    items: [
      { marker: '1. Requirement', detail: 'Services identify capability need.' },
      { marker: '2. R&D', detail: 'DRDO / industry designs and validates prototype.' },
      { marker: '3. Production', detail: 'DPSUs (HAL/BEL/BDL/MDL) or private partners manufacture.' },
    ],
  },
  part10IndianContext: 'Domestic defence manufacturing lowers supply-chain vulnerability during crises and boosts skilled engineering jobs.',
  part11InternationalContext: 'Mirrors global defence industrial bases combining state labs with competitive aerospace primes.',
  part12CdsRelevance: 'Classic CDS matching MCQ: PSU acronym ↔ headquarters ↔ product.',
  part13BeginnerPractice: [
    makeDefQ('da8-b1', 'DEF-OG-001', 'organisations', 'beginner', 'Where is Bharat Dynamics Limited (BDL), maker of guided missiles, headquartered?', ['Bengaluru', 'Hyderabad', 'Mumbai', 'Kolkata'], 'B', 'BDL is headquartered in Hyderabad, Telangana.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da8-i1', 'DEF-OG-001', 'organisations', 'intermediate', 'Which enterprise constructed INS Vikrant, India’s first indigenous aircraft carrier?', ['MDL Mumbai', 'GRSE Kolkata', 'Cochin Shipyard Limited (CSL)', 'HAL Bengaluru'], 'C', 'CSL (Kochi) built INS Vikrant.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da8-a1', 'DEF-OG-001', 'organisations', 'advanced', 'Which Defence PSU builds India’s naval radars, tactical communication suites, and EVMs?', ['BEL (Bharat Electronics Limited)', 'BDL', 'BEML', 'MIDHANI'], 'A', 'BEL (Bengaluru) manufactures defence electronics and co-produces EVMs.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da8-c1', 'DEF-OG-001', 'organisations', 'cds_level', 'Which shipyard in Mumbai is famed for constructing Kalvari-class submarines and stealth destroyers?', ['GRSE', 'Mazagon Dock Shipbuilders (MDL)', 'HAL', 'BEL'], 'B', 'MDL Mumbai is India’s premier submarine and destroyer builder.'),
    makeDefQ('da8-c2', 'DEF-OG-001', 'organisations', 'cds_level', 'Which DPSU primarily supplies heavy defence trucks, earthmovers, and metro coaches?', ['BEML', 'BDL', 'GSL', 'MIDHANI'], 'A', 'BEML (Bengaluru) builds heavy vehicles, rail/metro coaches, and mining equipment.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Mixing up BDL (Hyderabad — missiles) with BEL (Bengaluru — electronics).', correction: 'D = Dynamics/missiles (Hyderabad); E = Electronics (Bengaluru).' },
  ],
  part19ChapterTest: [
    makeDefQ('da8-t1', 'DEF-OG-001', 'organisations', 'beginner', 'DRDO is headquartered in:', ['Bengaluru', 'New Delhi', 'Hyderabad', 'Pune'], 'B', 'DRDO HQ sits in New Delhi.'),
    makeDefQ('da8-t2', 'DEF-OG-001', 'organisations', 'intermediate', 'Garden Reach Shipbuilders & Engineers (GRSE) is located in:', ['Mumbai', 'Kolkata', 'Kochi', 'Visakhapatnam'], 'B', 'GRSE is based in Kolkata, West Bengal.'),
    makeDefQ('da8-t3', 'DEF-OG-001', 'organisations', 'intermediate', 'HAL (Bengaluru) primarily manufactures:', ['Submarines', 'Aircraft & helicopters', 'Heavy artillery shells', 'Naval torpedoes'], 'B', 'Hindustan Aeronautics Limited builds aircraft and helicopters.'),
    makeDefQ('da8-t4', 'DEF-OG-001', 'organisations', 'cds_level', 'Which PSU produces specialised titanium, superalloys, and high-grade steels for defence/space?', ['MIDHANI (Hyderabad)', 'GRSE', 'BEL', 'CSL'], 'A', 'Mishra Dhatu Nigam (MIDHANI) produces strategic alloys in Hyderabad.'),
    makeDefQ('da8-t5', 'DEF-OG-001', 'organisations', 'cds_level', 'DRDO operates administratively under which MoD department?', ['DESW', 'DDR&D', 'DDP', 'DMA'], 'B', 'Department of Defence Research and Development (DDR&D).'),
  ],
  part20RevisionAndNext: {
    notes: ['HAL/BEL/BEML (Bengaluru); BDL/MIDHANI (Hyderabad); MDL (Mumbai); GRSE (Kolkata); CSL (Kochi).'],
    nextTitle: 'Defence Exercises, Technology Fundamentals & Space-Defence',
    nextSlug: 'joint-military-exercises-tech',
    reason: 'Connects indigenous systems to public exercises, radar/EW basics, and space awareness.',
  },
};

export const EXERCISES_TECH_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-EX-001',
  slug: 'joint-military-exercises-tech',
  service: 'organisations',
  serviceLabel: 'Defence Organisations',
  title: 'Defence Exercises, Technology Fundamentals & Space-Defence',
  classification: 'supplementary',
  sourceReferences: ['PIB (pib.gov.in)', 'ISRO (isro.gov.in)', 'DRDO Public Educational Material'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'A strictly public, educational, non-operational guide to how modern defence technologies work conceptually (radar, sonar, unmanned aerial vehicles, electronic-spectrum awareness, space navigation like NavIC) alongside major recurring joint exercises.',
  part2LearningObjectives: [
    'Distinguish bilateral vs multilateral exercises (directory available at /defence/exercises).',
    'Explain broad working principles of RADAR, SONAR, satellite navigation (NavIC), and UAVs.',
    'Respect strict public-safety scope: zero classified or actionable military details.',
  ],
  part3Background:
    'Technology shapes modern deterrence, maritime domain awareness, and disaster response. Simultaneously, recurring exercises build mutual trust across Indo-Pacific and global partners.',
  part4DetailedTheory: [
    'RADAR emits radio waves and measures reflected echo timing to estimate range/bearing; SONAR uses acoustic waves underwater because radio waves attenuate rapidly in seawater. Electronic Warfare (conceptually) covers safe public awareness of how forces protect communications and sense electromagnetic spectrum congestion.',
    'Space & Defence awareness: India’s NavIC (Navigation with Indian Constellation — regional IRNSS network) provides indigenous positioning, navigation, and timing across India and surrounding regions. Unmanned systems (UAVs/drones) serve widely in mapping, border surveillance, agriculture, and disaster relief.',
    'Cross-link Phase 9 chapter GK-DF-002 for IGMDP (P-A-T-N-A) and BrahMos basics — never duplicated here.',
  ],
  part5Terminology: [
    { term: 'NavIC', definition: 'Navigation with Indian Constellation — India’s regional satellite navigation system operated by ISRO.' },
    { term: 'UAV', definition: 'Unmanned Aerial Vehicle — remotely piloted or autonomous aircraft used in reconnaissance, mapping, and HADR.' },
  ],
  part6OrganizationStructure: ['Interactive Exercise Directory sits at /defence/exercises (explicitly advising PIB checks for latest edition dates).'],
  part7ImportantFacts: [
    { fact: 'Radio vs Acoustic in Water', context: 'Saltwater absorbs radio waves rapidly — submarines rely on acoustic SONAR.' },
    { fact: 'No Fabricated Exercise Dates', context: 'Always verify edition number, host venue, and dates on pib.gov.in.' },
  ],
  part8ComparisonTables: [
    {
      title: 'Public Sensing Technologies Compared',
      headers: ['System', 'Wave Type', 'Primary Medium'],
      rows: [
        ['RADAR', 'Electromagnetic (radio/microwave)', 'Air / Space'],
        ['SONAR', 'Acoustic (sound)', 'Underwater'],
        ['NavIC / GPS', 'Satellite radio timing signals', 'Space → Ground/Air/Sea'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Broad Technology Domains in Public Defence Discourse',
    items: [
      { marker: 'Sensing', detail: 'RADAR, SONAR, Earth-observation satellites.' },
      { marker: 'Navigation', detail: 'NavIC regional positioning constellation.' },
      { marker: 'Autonomy', detail: 'UAVs/drones for mapping, surveillance & disaster aid.' },
    ],
  },
  part10IndianContext: 'ISRO–defence synergy supports weather forecasting, maritime safety, communications, and regional positioning.',
  part11InternationalContext: 'Joint exercises (Malabar, Yudh Abhyas, Garuda/Varuna/Shakti) focus heavily on interoperability and HADR.',
  part12CdsRelevance: 'Bridges Physics (waves/EM) with Defence current affairs and SSB lecturette topics.',
  part13BeginnerPractice: [
    makeDefQ('da9-b1', 'DEF-EX-001', 'organisations', 'beginner', 'Why do submarines use SONAR instead of RADAR for underwater detection?', ['Radio waves attenuate quickly in seawater', 'Sound cannot travel in water', 'Radar only detects wooden objects', 'Sonar works in vacuum'], 'A', 'Acoustic waves propagate far better underwater than high-frequency radio waves.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da9-i1', 'DEF-EX-001', 'organisations', 'intermediate', 'What is the popular name of India’s indigenous regional satellite navigation system?', ['NavIC', 'Bhuvan', 'Aryabhata', 'Gaganyaan'], 'A', 'NavIC (Navigation with Indian Constellation) is operated by ISRO.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da9-a1', 'DEF-EX-001', 'organisations', 'advanced', 'Exercise "Dharma Guardian" is conducted bilaterally between the armies of India and:', ['Australia', 'Japan', 'UK', 'France'], 'B', 'Dharma Guardian = India–Japan bilateral army exercise.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da9-c1', 'DEF-EX-001', 'organisations', 'cds_level', 'Which statement accurately contrasts a bilateral exercise with a multilateral exercise?', ['Bilateral involves two nations; multilateral involves three or more nations.', 'Bilateral is naval only.', 'Multilateral is domestic only.', 'Both always exclude India.'], 'A', 'Example: Yudh Abhyas (bilateral India–US) vs Malabar (multilateral Quad).'),
    makeDefQ('da9-c2', 'DEF-EX-001', 'organisations', 'cds_level', 'In space technology, Earth-observation satellites primarily contribute to national awareness through:', ['Imaging terrain, weather, and coastal activity', 'Launching torpedoes', 'Replacing submarines', 'Mining asteroids'], 'A', 'Public Earth-observation supports mapping, cyclone tracking, agriculture, and disaster relief.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Confusing NavIC (navigation) with Gaganyaan (human spaceflight).', correction: 'NavIC = satellite navigation; Gaganyaan = crewed spaceflight programme.' },
  ],
  part19ChapterTest: [
    makeDefQ('da9-t1', 'DEF-EX-001', 'organisations', 'beginner', 'What does "UAV" stand for?', ['Universal Air Vessel', 'Unmanned Aerial Vehicle', 'Underwater Acoustic Vehicle', 'United Aviation Wing'], 'B', 'Remotely piloted or autonomous aircraft.'),
    makeDefQ('da9-t2', 'DEF-EX-001', 'organisations', 'intermediate', 'RADAR relies on which category of waves?', ['Sound waves', 'Electromagnetic (radio) waves', 'Seismic P-waves', 'Water ripples'], 'B', 'Radio Detection and Ranging uses electromagnetic echoes.'),
    makeDefQ('da9-t3', 'DEF-EX-001', 'organisations', 'intermediate', 'Exercise "Mitra Shakti" pairs India with:', ['Nepal', 'Sri Lanka', 'Bangladesh', 'Myanmar'], 'B', 'Mitra Shakti = India–Sri Lanka; Surya Kiran = India–Nepal.'),
    makeDefQ('da9-t4', 'DEF-EX-001', 'organisations', 'cds_level', 'Which Indian agency operates the NavIC regional navigation satellite network?', ['DRDO', 'ISRO', 'HAL', 'BEL'], 'B', 'ISRO manages NavIC satellites and ground stations.'),
    makeDefQ('da9-t5', 'DEF-EX-001', 'organisations', 'cds_level', 'To verify the exact host city and dates of the latest edition of Exercise Malabar, which primary source should a cadet consult?', ['Press Information Bureau (pib.gov.in)', 'Unverified social posts', 'Old textbooks only', 'Anonymous forums'], 'A', 'Always cite official PIB / MoD releases for time-sensitive exercise editions.'),
  ],
  part20RevisionAndNext: {
    notes: ['RADAR = EM in air; SONAR = sound underwater; NavIC = ISRO regional navigation.', 'Dharma Guardian = Japan; Mitra Shakti = Sri Lanka; verify latest dates via PIB.'],
    nextTitle: 'Defence Policy, Atmanirbhar Bharat, Peacekeeping & Alliances',
    nextSlug: 'defence-policy-international',
    reason: 'Completes the Defence Knowledge Academy with policy, exports, and international security.',
  },
};

export const DEFENCE_POLICY_INTL_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-PL-001',
  slug: 'defence-policy-international',
  service: 'policy_international',
  serviceLabel: 'Policy & International',
  title: 'Defence Policy, Atmanirbhar Bharat, Peacekeeping & Alliances',
  classification: 'supplementary',
  sourceReferences: ['UN Peacekeeping (peacekeeping.un.org)', 'MoD / DDP Public Releases (mod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Future officers must grasp the broader strategic picture: India’s drive toward defence self-reliance (Atmanirbhar Bharat), public defence-export policy context, UN Peacekeeping principles, and major global security groupings such as NATO and the Quad.',
  part2LearningObjectives: [
    'Summarise India’s public self-reliance pillars (positive indigenisation lists, defence corridors, exports).',
    'Recall the three core UN Peacekeeping principles and India’s historic Blue Helmet contributions.',
    'Differentiate collective-defence alliances (NATO) from strategic partnerships (Quad).',
  ],
  part3Background:
    'Historically a major arms importer, India has prioritised domestic R&D, public–private manufacturing, and friendly-nation exports while upholding strategic autonomy (avoiding rigid military alliances).',
  part4DetailedTheory: [
    'Public Atmanirbhar policy pillars include Defence Industrial Corridors (Uttar Pradesh & Tamil Nadu), Positive Indigenisation Lists, Startup innovation frameworks (iDEX), and transparent export goals. Note: always check the latest Union Budget / MoD Annual Report for exact annual rupee figures rather than citing outdated static numbers.',
    'UN Peacekeeping rests on 3 core principles: (1) Consent of the parties, (2) Impartiality, and (3) Non-use of force except in self-defence and defence of the mandate. India is one of the largest historical troop contributors.',
    'NATO (North Atlantic Treaty Organization, est. 1949, HQ Brussels, Belgium) is a treaty-based collective-defence alliance (Article 5: attack on one = attack on all). By contrast, the Quad (India, USA, Japan, Australia) is a flexible diplomatic/maritime partnership for a free and open Indo-Pacific — NOT a military alliance.',
  ],
  part5Terminology: [
    { term: 'Strategic Autonomy', definition: 'Maintaining independent foreign and defence decision-making free of binding military bloc obligations.' },
    { term: 'NATO Article 5', definition: 'Collective-defence clause treating an armed attack on one member as an attack on all.' },
  ],
  part6OrganizationStructure: ['Two Defence Industrial Corridors announced publicly: Uttar Pradesh & Tamil Nadu.'],
  part7ImportantFacts: [
    { fact: 'NATO Founding & HQ', context: 'Founded 4 April 1949 (Washington Treaty); HQ in Brussels, Belgium.' },
    { fact: 'Two Defence Corridors', context: 'UP Defence Industrial Corridor & Tamil Nadu Defence Industrial Corridor.' },
  ],
  part8ComparisonTables: [
    {
      title: 'NATO vs Quad',
      headers: ['Feature', 'NATO', 'Quad'],
      rows: [
        ['Nature', 'Binding collective-defence treaty alliance', 'Flexible diplomatic & maritime grouping'],
        ['HQ', 'Brussels, Belgium', 'No permanent HQ'],
        ['India Member?', 'No', 'Yes (with US, Japan, Australia)'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Key International Security Milestones',
    items: [
      { marker: '1945', detail: 'United Nations Charter establishes collective security framework.' },
      { marker: '1949', detail: 'NATO founded (Brussels HQ).' },
      { marker: '2018+', detail: 'India accelerates UP & TN Defence Industrial Corridors & iDEX.' },
    ],
  },
  part10IndianContext: 'Balancing border readiness with strategic autonomy, domestic manufacturing, and HADR goodwill defines India’s modern defence posture.',
  part11InternationalContext: 'India champions a rules-based Indo-Pacific and UN-mandated peacekeeping rather than bloc confrontation.',
  part12CdsRelevance: 'Goldmine for SSB Group Discussions, Lecturette, and Personal Interview questions.',
  part13BeginnerPractice: [
    makeDefQ('da10-b1', 'DEF-PL-001', 'policy_international', 'beginner', 'Where is NATO headquarters located?', ['Paris', 'Geneva', 'Brussels (Belgium)', 'New York'], 'C', 'NATO is headquartered in Brussels, Belgium.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da10-i1', 'DEF-PL-001', 'policy_international', 'intermediate', 'India’s two publicly designated Defence Industrial Corridors are located in:', ['Gujarat and Punjab', 'Uttar Pradesh and Tamil Nadu', 'Kerala and Assam', 'Bihar and Odisha'], 'B', 'UP and Tamil Nadu host India’s two Defence Industrial Corridors.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da10-a1', 'DEF-PL-001', 'policy_international', 'advanced', 'Which principle is NOT one of the three core principles of UN Peacekeeping?', ['Consent of parties', 'Impartiality', 'Non-use of force except self-defence/mandate', 'Unilateral offensive conquest'], 'D', 'UN Peacekeeping strictly avoids offensive conquest and relies on consent, impartiality, and defensive mandate force.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da10-c1', 'DEF-PL-001', 'policy_international', 'cds_level', 'Which statement accurately distinguishes the Quad from NATO?', ['India is a member of NATO.', 'The Quad is a flexible Indo-Pacific partnership rather than a binding collective-defence alliance like NATO.', 'NATO has no headquarters.', 'Quad invokes Article 5 treaty obligations.'], 'B', 'Quad members coordinate on maritime security, HADR, and tech without a mutual-defence treaty.'),
    makeDefQ('da10-c2', 'DEF-PL-001', 'policy_international', 'cds_level', 'In MoD’s innovation ecosystem, the acronym "iDEX" stands for:', ['International Defence Export Exchange', 'Innovations for Defence Excellence', 'Integrated Drone Engineering Unit', 'Indian Defence Electronics Index'], 'B', 'iDEX fosters defence innovation among startups, MSMEs, and innovators.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Calling the Quad an "Asian NATO".', correction: 'India explicitly maintains strategic autonomy; Quad has no Article 5 mutual-defence clause.' },
  ],
  part19ChapterTest: [
    makeDefQ('da10-t1', 'DEF-PL-001', 'policy_international', 'beginner', 'NATO was established in which year?', ['1945', '1949', '1962', '1991'], 'B', 'Signed on 4 April 1949.'),
    makeDefQ('da10-t2', 'DEF-PL-001', 'policy_international', 'intermediate', 'Which treaty clause underpins NATO’s collective defence guarantee?', ['Article 1', 'Article 5', 'Article 315', 'Article 370'], 'B', 'Article 5: an armed attack on one ally is treated as an attack on all.'),
    makeDefQ('da10-t3', 'DEF-PL-001', 'policy_international', 'intermediate', 'Which four nations make up the Quad?', ['India, US, Japan, Australia', 'India, Russia, China, Brazil', 'US, UK, France, Germany', 'India, Nepal, Bhutan, Sri Lanka'], 'A', 'India, USA, Japan, and Australia.'),
    makeDefQ('da10-t4', 'DEF-PL-001', 'policy_international', 'cds_level', 'To obtain exact current-year Indian Defence Budget figures without risking outdated stats, where should aspirants verify?', ['Latest official Union Budget / MoD Annual Report', '2019 blogs', 'Anonymous social posts', 'Guesswork'], 'A', 'Always verify changeable annual fiscal numbers directly from indiabudget.gov.in / mod.gov.in.'),
    makeDefQ('da10-t5', 'DEF-PL-001', 'policy_international', 'cds_level', 'India’s doctrine of choosing independent foreign/defence partnerships without binding military alliances is called:', ['Isolationism', 'Strategic Autonomy', 'Neutrality ban', 'Annexation'], 'B', 'Strategic Autonomy underpins India’s multi-alignment diplomacy.'),
  ],
  part20RevisionAndNext: {
    notes: ['NATO (1949, Brussels, Art. 5) ≠ Quad (India/US/Japan/Australia, non-treaty).', '2 Defence Corridors: UP & TN; iDEX = Innovations for Defence Excellence.', '3 UN Peacekeeping principles: Consent, Impartiality, Self-defence/mandate only.'],
    nextTitle: 'Indian Armed Forces Overview, Civilian Control & MoD',
    nextSlug: 'armed-forces-constitutional-overview',
    reason: 'All 10 dedicated Defence chapters complete! Loop back to review or take the 100-question Defence Quiz.',
  },
};
