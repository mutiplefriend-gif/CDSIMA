import { makeDefQ, type DefenceChapterContent } from '../defenceTypes.js';

export const ARMED_FORCES_OVERVIEW_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-AF-001',
  slug: 'armed-forces-constitutional-overview',
  service: 'tri_service',
  serviceLabel: 'Tri-Service Overview',
  title: 'Indian Armed Forces Overview, Civilian Control & MoD',
  classification: 'official',
  sourceReferences: ['Constitution of India Art. 53(2) (indiacode.nic.in)', 'Ministry of Defence (mod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'India’s Armed Forces stand firmly under democratic civilian oversight — a hallmark of the Republic. This foundational chapter maps the constitutional chain of command linking the President, Union Cabinet, Ministry of Defence (MoD), Chief of Defence Staff (CDS), and all three services plus the Indian Coast Guard.',
  part2LearningObjectives: [
    'Explain Article 53(2) Supreme Command and how civilian control operates practically.',
    'Differentiate the five departments inside the Ministry of Defence (MoD).',
    'Clarify roles of Army, Navy, IAF, and Coast Guard without confusing CAPFs.',
  ],
  part3Background:
    'Upon Independence in 1947, India consciously institutionalised apolitical professionalism inside the military under elected parliamentary authority, preventing military intervention while ensuring unified strategic defence.',
  part4DetailedTheory: [
    'Under Article 53(2), Supreme Command of the Defence Forces vests in the President of India, exercised in accordance with law on the aid and advice of the Union Council of Ministers (led by the Prime Minister and Defence Minister). Parliament holds Union List control over Defence (Seventh Schedule, Entry 1).',
    'The Ministry of Defence houses five departments: (1) Department of Defence (DoD), (2) Department of Military Affairs (DMA — headed by the CDS!), (3) Department of Defence Production (DDP — DPSUs & exports), (4) Department of Defence Research & Development (DDR&D — DRDO), and (5) Department of Ex-Servicemen Welfare (DESW).',
    'Important distinction: Central Armed Police Forces (CRPF, BSF, CISF, ITBP, SSB) operate under the Ministry of Home Affairs (MHA), whereas the Army, Navy, IAF, and Coast Guard operate under the Ministry of Defence (MoD).',
  ],
  part5Terminology: [
    { term: 'Civilian Control', definition: 'Constitutional principle ensuring elected representatives set defence policy while uniformed chiefs advise and execute.' },
    { term: 'Jointness / Theaterisation', definition: 'Integrating Army, Navy, and Air Force planning, logistics, and operations under unified structures.' },
  ],
  part6OrganizationStructure: [
    'President of India (Supreme Commander) → Cabinet Committee on Security (CCS) → Raksha Mantri (MoD).',
    'Five MoD Departments: DoD, DMA (CDS), DDP, DDR&D (DRDO), DESW.',
    'Three Services (Army/Navy/IAF) + Indian Coast Guard (armed force under Coast Guard Act 1978, MoD).',
  ],
  part7ImportantFacts: [
    { fact: 'Entry 1, Union List (Seventh Schedule)', context: 'Assigns Defence of India exclusively to the Union Parliament.' },
    { fact: 'First CDS of India', context: 'General Bipin Rawat assumed office as India’s first Chief of Defence Staff on 1 January 2020.' },
  ],
  part8ComparisonTables: [
    {
      title: 'MoD Forces vs MHA CAPFs',
      headers: ['Ministry', 'Forces', 'Primary Domain'],
      rows: [
        ['Ministry of Defence (MoD)', 'Army, Navy, IAF, Coast Guard', 'External defence & maritime sovereignty'],
        ['Ministry of Home Affairs (MHA)', 'BSF, CRPF, CISF, ITBP, SSB', 'Border policing, internal security, PSU guarding'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Post-Independence Command Evolution',
    items: [
      { marker: '1950', detail: 'Constitution places Supreme Command under the President (Art. 53(2)).' },
      { marker: '1978', detail: 'Coast Guard Act establishes Indian Coast Guard under MoD.' },
      { marker: '2019–2020', detail: 'Department of Military Affairs (DMA) & post of Chief of Defence Staff created.' },
    ],
  },
  part10IndianContext: 'Civil–military harmony has sustained India’s territorial integrity through major wars, counter-insurgency, and global HADR missions without disrupting democratic institutions.',
  part11InternationalContext: 'Mirrors established democracies where Defence Ministries supervise professional uniformed chiefs (e.g., UK MoD, US DoD).',
  part12CdsRelevance: 'High-priority topic for both CDS GK Polity/Defence items and SSB Personal Interview ("How does civilian control work?").',
  part13BeginnerPractice: [
    makeDefQ('da1-b1', 'DEF-AF-001', 'tri_service', 'beginner', 'Under which Constitutional Article is the President designated Supreme Commander of the Defence Forces?', ['Article 32', 'Article 53(2)', 'Article 280', 'Article 352'], 'B', 'Article 53(2) vests supreme command of the Defence Forces in the President of India.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da1-i1', 'DEF-AF-001', 'tri_service', 'intermediate', 'Which Ministry administers the Central Armed Police Forces such as BSF, CRPF, and CISF?', ['Ministry of Defence', 'Ministry of Home Affairs', 'Ministry of External Affairs', 'Ministry of Finance'], 'B', 'CAPFs come under MHA, while Army, Navy, IAF, and Coast Guard come under MoD.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da1-a1', 'DEF-AF-001', 'tri_service', 'advanced', 'Who heads the Department of Military Affairs (DMA) inside the Ministry of Defence?', ['Defence Secretary', 'Chief of Defence Staff (CDS)', 'Home Secretary', 'National Security Advisor'], 'B', 'The Chief of Defence Staff (CDS) serves as Secretary of the DMA.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da1-c1', 'DEF-AF-001', 'tri_service', 'cds_level', 'Who chairs the Cabinet Committee on Security (CCS), the apex decision body on India’s national defence?', ['President of India', 'Prime Minister of India', 'Chief of Army Staff', 'Attorney General'], 'B', 'The Prime Minister chairs CCS alongside Defence, Home, Finance, and External Affairs Ministers.'),
    makeDefQ('da1-c2', 'DEF-AF-001', 'tri_service', 'cds_level', 'Which MoD department oversees Defence Public Sector Undertakings (DPSUs) like HAL and BEL?', ['Department of Military Affairs (DMA)', 'Department of Defence Production (DDP)', 'DESW', 'Department of Space'], 'B', 'DDP handles defence manufacturing, DPSUs, and export facilitation.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Placing BSF or CRPF under the Ministry of Defence.', correction: 'They are CAPFs under the Ministry of Home Affairs (MHA).' },
  ],
  part19ChapterTest: [
    makeDefQ('da1-t1', 'DEF-AF-001', 'tri_service', 'beginner', 'Defence of India falls under which Seventh Schedule list?', ['Union List', 'State List', 'Concurrent List', 'Residuary only'], 'A', 'Entry 1 of the Union List grants Parliament exclusive legislative authority over Defence.'),
    makeDefQ('da1-t2', 'DEF-AF-001', 'tri_service', 'intermediate', 'How many departments operate under the Ministry of Defence (post-DMA creation)?', ['Three', 'Four', 'Five', 'Seven'], 'C', 'DoD, DMA, DDP, DDR&D, and DESW.'),
    makeDefQ('da1-t3', 'DEF-AF-001', 'tri_service', 'intermediate', 'Who was India’s first Chief of Defence Staff (CDS)?', ['Field Marshal Sam Manekshaw', 'General Bipin Rawat', 'General K.M. Cariappa', 'Admiral Karambir Singh'], 'B', 'Gen Bipin Rawat took office as the first CDS on 1 January 2020.'),
    makeDefQ('da1-t4', 'DEF-AF-001', 'tri_service', 'cds_level', 'Which MoD department is dedicated specifically to pension, resettlement, and welfare of veterans?', ['DDP', 'DESW', 'DMA', 'DDR&D'], 'B', 'Department of Ex-Servicemen Welfare (DESW).'),
    makeDefQ('da1-t5', 'DEF-AF-001', 'tri_service', 'cds_level', 'Which force among the following is administered by MoD rather than MHA?', ['ITBP', 'CISF', 'Indian Coast Guard', 'SSB'], 'C', 'Indian Coast Guard operates under the Ministry of Defence.'),
  ],
  part20RevisionAndNext: {
    notes: ['Art. 53(2) = President Supreme Commander; CCS chaired by PM.', '5 MoD Depts: DoD, DMA (CDS), DDP, DDR&D (DRDO), DESW.', 'CAPFs (BSF/CRPF/ITBP/CISF/SSB) = MHA; Coast Guard = MoD.'],
    nextTitle: 'Indian Army: Organisation, Arms, Services & Regiments',
    nextSlug: 'indian-army-deep-dive',
    reason: 'Extends tri-service overview directly into the Indian Army (IMA pathway).',
  },
};

export const INDIAN_ARMY_DEEP_DIVE_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-AR-001',
  slug: 'indian-army-deep-dive',
  service: 'army',
  serviceLabel: 'Indian Army',
  title: 'Indian Army: Organisation, Arms, Services & Regiments',
  classification: 'official',
  sourceReferences: ['Join Indian Army (joinindianarmy.nic.in)', 'Ministry of Defence (mod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'The Indian Army is the land-based component of India’s Armed Forces — renowned for high-altitude endurance, disaster response, UN peacekeeping, and centuries-old regimental camaraderie. Notice how "Combat Arms", "Combat Support Arms", and "Services" work together seamlessly.',
  part2LearningObjectives: [
    'Distinguish Combat Arms, Combat Support Arms, and Supporting Services accurately.',
    'Recognise public formations hierarchy (Section → Platoon → Company → Battalion → Brigade → Division → Corps → Command).',
    'Recall iconic regiments, mottos, and Indian Army’s UN peacekeeping legacy.',
  ],
  part3Background:
    'Rooted in Indian martial history and formally organised under Indian leadership on 15 January 1949 (when General K.M. Cariappa became Commander-in-Chief), the Army operates across deserts, plains, jungles, and glaciated peaks.',
  part4DetailedTheory: [
    'The Army divides into three broad functional pillars: (1) Combat Arms (Infantry, Armoured Corps, Mechanised Infantry — close directly with terrain/threats), (2) Combat Support Arms (Regiment of Artillery, Corps of Engineers, Corps of Signals, Army Air Defence, Army Aviation Corps), and (3) Services (ASC supplies, AOC ordnance, AMC medical, EME engineering repair, RVC, AEC, CMP, JAG).',
    'Public formation ladder (smallest → largest): Section (small squad) → Platoon → Company (Major/Capt) → Battalion / Regiment (Col) → Brigade (Brigadier) → Division (Major General) → Corps (Lieutenant General) → Command (Army Commander, Lt Gen).',
    'Regimental spirit unites soldiers with shared heritage and battle honours (e.g., Gorkha Rifles, Sikh Regiment, Rajputana Rifles, Dogra, Maratha Light Infantry, Madras, Jat, Punjab, Garhwal Rifles, Kumaon, Assam, Bihar, Naga, Parachute Regiment).',
  ],
  part5Terminology: [
    { term: 'Combat Support Arms', definition: 'Specialist arms (Artillery, Engineers, Signals, Air Defence, Aviation) enabling and multiplying Combat Arms.' },
    { term: 'Esprit de Corps', definition: 'Shared pride, loyalty, and camaraderie inside a unit or regiment.' },
  ],
  part6OrganizationStructure: [
    'Chief of the Army Staff (COAS, 4-star General) at Army HQ, New Delhi.',
    '7 Commands: 6 operational + ARTRAC (Shimla).',
    'Note: Cross-link Phase 9 chapter GK-DF-001 for the command HQ table.',
  ],
  part7ImportantFacts: [
    { fact: 'Army Motto', context: '"Service Before Self" (Seva Paramo Dharma).' },
    { fact: 'Army Day (15 January)', context: 'Marks 15 Jan 1949 when Gen K.M. Cariappa took over as first Indian Commander-in-Chief.' },
    { fact: 'Oldest Infantry Regiment', context: 'Madras Regiment traces heritage back to the 1750s (one of the oldest surviving regiments).' },
  ],
  part8ComparisonTables: [
    {
      title: 'Indian Army: Combat Arms vs Support vs Services',
      headers: ['Pillar', 'Core Role', 'Examples'],
      rows: [
        ['Combat Arms', 'Direct ground manoeuvre', 'Infantry, Armoured Corps, Mechanised Infantry'],
        ['Combat Support Arms', 'Fire support, mobility, comms', 'Artillery, Engineers, Signals, Air Defence, Aviation'],
        ['Services', 'Logistics, health, repair, law', 'ASC, AOC, AMC, EME, JAG, CMP'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Standard Army Formation Rank Ladder',
    items: [
      { marker: 'Battalion / Regt', detail: 'Commanded by Colonel.' },
      { marker: 'Brigade', detail: 'Commanded by Brigadier (1-star).' },
      { marker: 'Division', detail: 'Commanded by Major General (2-star).' },
      { marker: 'Corps / Command', detail: 'Commanded by Lieutenant General (3-star).' },
    ],
  },
  part10IndianContext: 'Indian Army units regularly perform critical HADR missions (floods, earthquakes, landslides) alongside border defence.',
  part11InternationalContext: 'India is historically among the largest troop-contributing nations to United Nations Peacekeeping missions (Blue Helmets).',
  part12CdsRelevance: 'Directly tested in SSB Personal Interview ("Which arm or service would you prefer and why?").',
  part13BeginnerPractice: [
    makeDefQ('da2-b1', 'DEF-AR-001', 'army', 'beginner', 'What is the official motto of the Indian Army?', ['Valour and Wisdom', 'Service Before Self', 'Touch the Sky with Glory', 'Always Ready'], 'B', 'Service Before Self (Seva Paramo Dharma) is the Indian Army motto.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da2-i1', 'DEF-AR-001', 'army', 'intermediate', 'Which officer rank typically commands an Indian Army BRIGADE?', ['Colonel', 'Brigadier', 'Major General', 'Lieutenant General'], 'B', 'Brigadier commands a Brigade; Colonel = Battalion; Maj Gen = Division; Lt Gen = Corps/Command.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da2-a1', 'DEF-AR-001', 'army', 'advanced', 'Which of the following belongs to Combat SUPPORT Arms rather than Services?', ['Army Service Corps (ASC)', 'Corps of Signals', 'Army Medical Corps (AMC)', 'Army Ordnance Corps (AOC)'], 'B', 'Signals, Artillery, Engineers, Air Defence, and Aviation are Combat Support Arms.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da2-c1', 'DEF-AR-001', 'army', 'cds_level', 'Who became the first Indian Commander-in-Chief of the Indian Army on 15 January 1949?', ['General Sam Manekshaw', 'General K.M. Cariappa', 'General Rajendrasinhji', 'General Thimayya'], 'B', '15 January is celebrated every year as Army Day in honour of Gen K.M. Cariappa.'),
    makeDefQ('da2-c2', 'DEF-AR-001', 'army', 'cds_level', 'In the Indian Army, which specialist branch handles legal advice and court-martial jurisprudence?', ['CMP', 'JAG (Judge Advocate General)', 'RVC', 'AEC'], 'B', 'JAG Branch is the legal arm of the Indian Army.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Assuming ASC or AMC are Combat Arms.', correction: 'They are indispensable Services providing logistics and medical care.' },
  ],
  part19ChapterTest: [
    makeDefQ('da2-t1', 'DEF-AR-001', 'army', 'beginner', 'Indian Army Day is observed on:', ['15 January', '4 December', '8 October', '7 December'], 'A', '15 January commemorates Gen K.M. Cariappa taking command in 1949.'),
    makeDefQ('da2-t2', 'DEF-AR-001', 'army', 'intermediate', 'An Indian Army Division is typically commanded by a:', ['Brigadier', 'Major General', 'Colonel', 'Lieutenant Colonel'], 'B', 'Major General (2-star) commands a Division.'),
    makeDefQ('da2-t3', 'DEF-AR-001', 'army', 'intermediate', 'What does the acronym "EME" stand for in Indian Army Services?', ['Electrical and Mechanical Engineers', 'Eastern Military Establishment', 'Emergency Medical Engineers', 'Electronic Missile Equipment'], 'A', 'Corps of EME maintains and repairs Army vehicles, weapons, and equipment.'),
    makeDefQ('da2-t4', 'DEF-AR-001', 'army', 'cds_level', 'Which Army corps provides combat engineering, bridging, and mobility support?', ['Corps of Engineers (Sappers)', 'ASC', 'RVC', 'JAG'], 'A', 'Madras, Bengal, and Bombay Sappers comprise the Corps of Engineers.'),
    makeDefQ('da2-t5', 'DEF-AR-001', 'army', 'cds_level', 'Global peacekeepers serving under the UN mandate wear helmets popularly coloured:', ['Olive green', 'Sky blue', 'White with black stripe', 'Saffron'], 'B', 'UN Peacekeepers are globally recognised as "Blue Helmets".'),
  ],
  part20RevisionAndNext: {
    notes: ['Motto: Service Before Self; Army Day: 15 Jan (Gen K.M. Cariappa 1949).', 'Battalion (Col) → Brigade (Brig) → Division (Maj Gen) → Corps/Cmd (Lt Gen).', '3 Pillars: Combat Arms, Combat Support Arms, Services.'],
    nextTitle: 'Indian Navy: Commands, Fleet Categories & Maritime Roles',
    nextSlug: 'indian-navy-deep-dive',
    reason: 'Moves from land forces to maritime power and blue-water roles.',
  },
};

export const INDIAN_NAVY_DEEP_DIVE_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-NV-001',
  slug: 'indian-navy-deep-dive',
  service: 'navy',
  serviceLabel: 'Indian Navy',
  title: 'Indian Navy: Commands, Fleet Categories & Maritime Roles',
  classification: 'official',
  sourceReferences: ['Indian Navy Official Portal (indiannavy.nic.in)', 'Ministry of Defence (mod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Safeguarding India’s ~7,500+ km coastline, island territories, EEZ, and vital Indian Ocean sea lanes of communication (SLOCs), the Indian Navy operates as a balanced three-dimensional blue-water force (surface, sub-surface, and naval aviation).',
  part2LearningObjectives: [
    'Describe India’s three Naval Commands and key naval bases/training establishments.',
    'Classify broad naval vessel categories (aircraft carriers, destroyers, frigates, corvettes, submarines).',
    'Explain blue-water vs brown-water navy concepts and HADR/anti-piracy roles.',
  ],
  part3Background:
    'Drawing inspiration from maritime traditions including Chola fleets and Chhatrapati Shivaji Maharaj’s naval forts, the modern Indian Navy guards trade corridors across the Indian Ocean Region (IOR).',
  part4DetailedTheory: [
    'Three Commands under Chief of the Naval Staff (CNS, 4-star Admiral): Western Naval Command (Mumbai — Arabian Sea), Eastern Naval Command (Visakhapatnam — Bay of Bengal), and Southern Naval Command (Kochi — primary Training Command).',
    'Broad public vessel categories: Aircraft Carriers (floating airbases, e.g., INS Vikrant & INS Vikramaditya), Destroyers (large multi-role warships), Frigates (escort/anti-submarine/general warships), Corvettes & Offshore Patrol Vessels (coastal/regional patrol), Amphibious/Landing Ships (HADR & transport), and Submarines (conventional diesel-electric & nuclear-powered).',
    'Key public roles: military deterrence, SLOC & anti-piracy protection, hydrographic surveys, marine diplomacy, and humanitarian evacuation/relief (e.g., Operation Samudra Setu / SAGAR vision).',
  ],
  part5Terminology: [
    { term: 'Blue-Water Navy', definition: 'Maritime force capable of sustained operations far across open oceans away from home shores.' },
    { term: 'SLOCs', definition: 'Sea Lines of Communication — primary maritime trade and energy shipping lanes.' },
  ],
  part6OrganizationStructure: [
    'Navy HQ (New Delhi) → Western (Mumbai), Eastern (Visakhapatnam), Southern Training (Kochi).',
    'Officer training: INA Ezhimala (Kerala). Technical/specialist schools include INS Shivaji (Lonavala), INS Valsura (Jamnagar), INS Chilka (sailors, Odisha).',
  ],
  part7ImportantFacts: [
    { fact: 'Navy Motto', context: '"Sham No Varunah" (May the Lord of Water be auspicious unto us).' },
    { fact: 'Navy Day (4 December)', context: 'Honours Operation Trident conducted during the 1971 War.' },
    { fact: 'INS Chilka (Odisha)', context: 'Primary ab-initio training establishment for Indian Navy sailors (Agniveers).' },
  ],
  part8ComparisonTables: [
    {
      title: 'Broad Naval Surface Vessel Categories',
      headers: ['Category', 'General Size / Role'],
      rows: [
        ['Aircraft Carrier', 'Largest capital ship deploying naval aircraft'],
        ['Destroyer', 'Fast heavy multi-role air/surface/sub-surface escort'],
        ['Frigate', 'Medium versatile escort warship'],
        ['Corvette / OPV', 'Compact nimble coastal/regional patrol vessel'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'Key Public Indian Navy Milestones',
    items: [
      { marker: '1971 (4 Dec)', detail: 'Operation Trident — celebrated annually as Navy Day.' },
      { marker: '2009', detail: 'Indian Naval Academy inaugurated at Ezhimala, Kerala.' },
      { marker: '2022', detail: 'Commissioning of INS Vikrant, India’s first indigenously built aircraft carrier.' },
    ],
  },
  part10IndianContext: 'Over 90% of India’s external trade by volume moves by sea, making Indian Ocean security vital to national prosperity.',
  part11InternationalContext: 'Active in anti-piracy patrols near the Gulf of Aden, IONS (Indian Ocean Naval Symposium), and Malabar multilateral exercises.',
  part12CdsRelevance: 'Important for CDS INA aspirants, GK maritime facts, and SSB current-affairs questions on the Indo-Pacific.',
  part13BeginnerPractice: [
    makeDefQ('da3-b1', 'DEF-NV-001', 'navy', 'beginner', 'Where is the Training Command (Southern Naval Command) of the Indian Navy headquartered?', ['Mumbai', 'Visakhapatnam', 'Kochi', 'Karwar'], 'C', 'Southern Naval Command at Kochi is the Navy’s Training Command.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da3-i1', 'DEF-NV-001', 'navy', 'intermediate', 'Indian Navy Day (4 December) specifically commemorates:', ['Launch of INS Vikrant', 'Operation Trident (1971)', 'Opening of INA Ezhimala', 'Signing of Shimla Agreement'], 'B', 'Operation Trident took place on the night of 4–5 Dec 1971.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da3-a1', 'DEF-NV-001', 'navy', 'advanced', 'Which establishment serves as the Indian Navy’s Electrical Engineering training school?', ['INS Chilka', 'INS Valsura (Jamnagar)', 'INS Shivaji (Lonavala)', 'INS Satavahana'], 'B', 'INS Valsura = Electrical; INS Shivaji = Marine Engineering; INS Chilka = Sailors.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da3-c1', 'DEF-NV-001', 'navy', 'cds_level', 'A navy capable of operating independently across deep open oceans worldwide is termed a:', ['Green-water navy', 'Blue-water navy', 'Brown-water navy', 'Riverine guard'], 'B', 'Blue-water forces sustain global open-ocean deployments far from coastal waters.'),
    makeDefQ('da3-c2', 'DEF-NV-001', 'navy', 'cds_level', 'The Indian Navy’s motto "Sham No Varunah" invokes the ancient Vedic deity of:', ['Fire', 'Wind', 'Water / Oceans', 'Dawn'], 'C', 'Varuna represents the cosmic waters and oceans.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Confusing Southern Naval Command (Kochi) with Western (Mumbai).', correction: 'West = Mumbai; East = Visakhapatnam; South (Training) = Kochi.' },
  ],
  part19ChapterTest: [
    makeDefQ('da3-t1', 'DEF-NV-001', 'navy', 'beginner', 'Who heads the Indian Navy as its 4-star professional chief?', ['Admiral (CNS)', 'Vice Admiral', 'Rear Admiral', 'Commodore'], 'A', 'Chief of the Naval Staff holds the rank of Admiral.'),
    makeDefQ('da3-t2', 'DEF-NV-001', 'navy', 'intermediate', 'Which is India’s first indigenously built aircraft carrier?', ['INS Arihant', 'INS Vikrant (IAC-1)', 'INS Shivalik', 'INS Delhi'], 'B', 'INS Vikrant was constructed by Cochin Shipyard Limited.'),
    makeDefQ('da3-t3', 'DEF-NV-001', 'navy', 'intermediate', 'INS Chilka (Odisha) is chiefly known as the training centre for:', ['Submarine officers', 'Navy sailors / Agniveers', 'Fighter pilots', 'Army cadets'], 'B', 'Initial basic training for sailors takes place at INS Chilka.'),
    makeDefQ('da3-t4', 'DEF-NV-001', 'navy', 'cds_level', 'What does the acronym "SLOC" stand for in maritime strategy?', ['Sea Level Observation Centre', 'Sea Lines of Communication', 'Submarine Launch Operation Command', 'Southern Littoral Ocean Corps'], 'B', 'Primary maritime trade and supply routes.'),
    makeDefQ('da3-t5', 'DEF-NV-001', 'navy', 'cds_level', 'Between a Destroyer, Frigate, and Corvette, which is typically the LARGEST surface combatant?', ['Corvette', 'Frigate', 'Destroyer', 'Fast patrol boat'], 'C', 'Typical surface displacement order: Carrier > Destroyer > Frigate > Corvette.'),
  ],
  part20RevisionAndNext: {
    notes: ['Navy Motto: Sham No Varunah; Day: 4 Dec (Op Trident).', 'Commands: West (Mumbai), East (Vizag), South/Training (Kochi).', 'Size: Carrier > Destroyer > Frigate > Corvette.'],
    nextTitle: 'Indian Air Force: Commands, Air Power & Modernisation',
    nextSlug: 'indian-air-force-deep-dive',
    reason: 'Completes the three core military services with air-power fundamentals.',
  },
};

export const IAF_DEEP_DIVE_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-AF-002',
  slug: 'indian-air-force-deep-dive',
  service: 'air_force',
  serviceLabel: 'Indian Air Force',
  title: 'Indian Air Force: Commands, Air Power & Modernisation',
  classification: 'official',
  sourceReferences: ['Indian Air Force (indianairforce.nic.in)', 'Ministry of Defence (mod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Established on 8 October 1932, the Indian Air Force defends national airspace, provides decisive rapid mobility, supports Army and Navy operations, and conducts high-altitude HADR rescues from Siachen to overseas evacuations.',
  part2LearningObjectives: [
    'List all 7 IAF Commands (5 operational + 2 functional) and their HQ cities.',
    'Categorise core air-power roles: combat, airlift/transport, surveillance/AEW&C, refuelling, and rotary-wing.',
    'Understand public modernisation themes (indigenous Tejas, net-centric readiness, aerospace awareness).',
  ],
  part3Background:
    'Formed as the Royal Indian Air Force in 1932 and renamed Indian Air Force in 1950, the IAF motto "Nabha Sparsham Deeptam" ("Touch the Sky with Glory") derives from Chapter 11 of the Bhagavad Gita.',
  part4DetailedTheory: [
    'Seven Commands under Chief of the Air Staff (CAS, 4-star Air Chief Marshal): 5 Operational — Western (New Delhi), South-Western (Gandhinagar), Eastern (Shillong), Central (Prayagraj), Southern (Thiruvananthapuram) — plus 2 Functional — Maintenance Command (Nagpur) and Training Command (Bengaluru).',
    'Public aircraft roles: Multirole/Fighter (air defence & strike), Strategic/Tactical Transport (rapid troop/relief airlift), Air-to-Air Refuelling (extending range), Airborne Early Warning & Control (AEW&C — flying radar eyes), Helicopters (high-altitude logistics, casualty evacuation, search & rescue).',
    'Public modernisation focus centres on domestic design & manufacture (HAL Tejas, LCH Prachand), upgraded air-defence sensor integration, and expanding airlift/rotary resilience.',
  ],
  part5Terminology: [
    { term: 'AEW&C', definition: 'Airborne Early Warning and Control — aircraft equipped with long-range radar providing elevated airspace surveillance.' },
    { term: 'CASEVAC / HADR', definition: 'Casualty Evacuation / Humanitarian Assistance and Disaster Relief — vital peacetime airlift roles.' },
  ],
  part6OrganizationStructure: [
    'Air HQ (Vayu Bhawan, New Delhi) → 5 Operational + 2 Functional Commands → Wings/Stations → Squadrons.',
  ],
  part7ImportantFacts: [
    { fact: 'IAF Motto', context: '"Nabha Sparsham Deeptam" (Touch the Sky with Glory) — Bhagavad Gita.' },
    { fact: 'Air Force Day (8 October)', context: 'Marks the founding of IAF on 8 October 1932.' },
    { fact: 'Only Marshal of the IAF', context: 'Marshal of the Air Force Arjan Singh (five-star honorary rank).' },
  ],
  part8ComparisonTables: [
    {
      title: 'IAF 7 Commands & Headquarters',
      headers: ['Command', 'Type', 'Headquarters'],
      rows: [
        ['Western Air Command', 'Operational', 'New Delhi'],
        ['South-Western Air Command', 'Operational', 'Gandhinagar (GJ)'],
        ['Eastern Air Command', 'Operational', 'Shillong (ML)'],
        ['Central Air Command', 'Operational', 'Prayagraj (UP)'],
        ['Southern Air Command', 'Operational', 'Thiruvananthapuram (KL)'],
        ['Maintenance Command', 'Functional', 'Nagpur (MH)'],
        ['Training Command', 'Functional', 'Bengaluru (KA)'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'IAF Key Public Milestones',
    items: [
      { marker: '8 Oct 1932', detail: 'Indian Air Force officially established.' },
      { marker: '2002', detail: 'Arjan Singh promoted to Marshal of the Air Force (only IAF 5-star officer).' },
      { marker: '2016+', detail: 'Indigenous LCA Tejas inducted into operational squadron service.' },
    ],
  },
  part10IndianContext: 'IAF’s global airlift capability repeatedly supports citizens in crises worldwide alongside high-altitude Siachen/Ladakh supply lifelines.',
  part11InternationalContext: 'Participates in public bilateral/multilateral air exercises (e.g., Garuda with France) promoting flight-safety & interoperability.',
  part12CdsRelevance: 'Key for CDS AFA candidates, Defence GK questions on command HQs, and SSB interviews.',
  part13BeginnerPractice: [
    makeDefQ('da4-b1', 'DEF-AF-002', 'air_force', 'beginner', 'Indian Air Force Day is celebrated annually on:', ['15 January', '8 October', '4 December', '1 February'], 'B', 'IAF was founded on 8 October 1932.'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da4-i1', 'DEF-AF-002', 'air_force', 'intermediate', 'Where is the Training Command of the Indian Air Force located?', ['Hyderabad', 'Bengaluru', 'Nagpur', 'Shillong'], 'B', 'Training = Bengaluru; Maintenance = Nagpur; AFA = Dundigal, Hyderabad.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da4-a1', 'DEF-AF-002', 'air_force', 'advanced', 'Where is the headquarters of the IAF’s Maintenance Command?', ['Nagpur', 'Gandhinagar', 'Prayagraj', 'Pune'], 'A', 'Maintenance Command HQ is at Nagpur, Maharashtra.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da4-c1', 'DEF-AF-002', 'air_force', 'cds_level', 'Who is the ONLY officer in Indian Air Force history to hold the five-star rank of Marshal of the Air Force?', ['Subroto Mukherjee', 'Arjan Singh', 'P.C. Lal', 'B.S. Dhanoa'], 'B', 'Marshal of the Air Force Arjan Singh was honoured in 2002.'),
    makeDefQ('da4-c2', 'DEF-AF-002', 'air_force', 'cds_level', 'The Indian Air Force motto "Nabha Sparsham Deeptam" is drawn from which classical text?', ['Arthashastra', 'Bhagavad Gita', 'Rigveda', 'Mundaka Upanishad'], 'B', 'Taken from Chapter 11 of the Bhagavad Gita.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Confusing Air Force Academy (Hyderabad) with Training Command HQ (Bengaluru).', correction: 'Academy = Dundigal, Hyderabad; Training Command HQ = Bengaluru.' },
  ],
  part19ChapterTest: [
    makeDefQ('da4-t1', 'DEF-AF-002', 'air_force', 'beginner', 'How many total commands (operational + functional) does the IAF have?', ['5', '6', '7', '9'], 'C', '5 operational + 2 functional = 7 commands.'),
    makeDefQ('da4-t2', 'DEF-AF-002', 'air_force', 'intermediate', 'Where is the Eastern Air Command headquartered?', ['Guwahati', 'Shillong', 'Kolkata', 'Tezpur'], 'B', 'Eastern Air Command is headquartered at Shillong, Meghalaya.'),
    makeDefQ('da4-t3', 'DEF-AF-002', 'air_force', 'intermediate', 'Which functional command oversees Central Air operations from Uttar Pradesh?', ['Central Air Command, Prayagraj', 'Western Air Command, Delhi', 'Southern, Kochi', 'Training, Pune'], 'A', 'Central Air Command HQ sits at Prayagraj (UP).'),
    makeDefQ('da4-t4', 'DEF-AF-002', 'air_force', 'cds_level', 'What does the acronym "AEW&C" signify in modern air-power terminology?', ['Airspace Energy Wing', 'Airborne Early Warning and Control', 'Automated Engine Wing & Crew', 'Aerial Evacuation & Cargo'], 'B', 'Flying radar surveillance and command coordination platform.'),
    makeDefQ('da4-t5', 'DEF-AF-002', 'air_force', 'cds_level', 'LCH "Prachand" is an indigenously developed Indian:', ['Transport jet', 'Light Combat Helicopter', 'Naval frigate', 'Radar station'], 'B', 'Designed by HAL for high-altitude rotary combat/support.'),
  ],
  part20RevisionAndNext: {
    notes: ['IAF founded 8 Oct 1932; Motto from Bhagavad Gita; 5-star: Arjan Singh.', '7 Commands: West (Delhi), SW (Gandhinagar), East (Shillong), Central (Prayagraj), South (TVM), Maint (Nagpur), Train (Bengaluru).'],
    nextTitle: 'Indian Coast Guard: Coastal Security, SAR & Environment',
    nextSlug: 'indian-coast-guard',
    reason: 'Adds India’s fourth maritime armed force protecting coastal waters and EEZ.',
  },
};

export const COAST_GUARD_CHAPTER: DefenceChapterContent = {
  syllabusCode: 'DEF-CG-001',
  slug: 'indian-coast-guard',
  service: 'coast_guard',
  serviceLabel: 'Indian Coast Guard',
  title: 'Indian Coast Guard: Coastal Security, SAR & Environment',
  classification: 'official',
  sourceReferences: ['Indian Coast Guard (indiancoastguard.gov.in)', 'Coast Guard Act, 1978'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Often overshadowed by the Army, Navy, and Air Force, the Indian Coast Guard (ICG) is a full statutory Armed Force under the Ministry of Defence protecting India’s maritime zones, fishermen safety, anti-smuggling enforcement, and marine ecology.',
  part2LearningObjectives: [
    'Recall ICG’s founding date (1 Feb 1977), Coast Guard Act (1978), and motto ("Vayam Rakshamah").',
    'List core peacetime maritime duties: SAR, oil-spill response, anti-poaching, coastal security.',
    'Explain how ICG works alongside the Indian Navy and coastal state marine police.',
  ],
  part3Background:
    'Following recommendations of the Rustamji Committee to curb smuggling and protect offshore assets/EEZ, the ICG was inaugurated on 1 February 1977 and formalised via the Coast Guard Act, 1978.',
  part4DetailedTheory: [
    'ICG’s mandate covers India’s Maritime Zones (Territorial Waters, Contiguous Zone, and Exclusive Economic Zone — EEZ up to 200 nautical miles!). Core roles: Search & Rescue (SAR), protection of fishermen and offshore installations, preventing marine pollution/oil spills, countering smuggling/piracy/poaching, and supporting the Navy during wartime.',
    'Headquartered at New Delhi under the Director General Indian Coast Guard (DGICG), ICG operates across 5 regional headquarters (West–Mumbai, East–Chennai, North-East–Kolkata, North-West–Gandhinagar, Andaman & Nicobar–Sri Vijaya Puram).',
    'Entry routes include Assistant Commandant (distinct from CDS, though sharing defence-awareness relevance).',
  ],
  part5Terminology: [
    { term: 'EEZ (200 nm)', definition: 'Exclusive Economic Zone where coastal states hold sovereign rights for marine resources up to 200 nautical miles.' },
    { term: 'Vayam Rakshamah', definition: 'Sanskrit motto of the Indian Coast Guard meaning "We Protect".' },
  ],
  part6OrganizationStructure: ['ICG HQ (New Delhi) → 5 Regions (West, East, NE, NW, A&N) → Districts & Stations → Patrol Vessels & Air Enclaves.'],
  part7ImportantFacts: [
    { fact: 'Coast Guard Day', context: '1 February every year (interim founded 1 Feb 1977).' },
    { fact: 'Statutory Act', context: 'Coast Guard Act, 1978 (under Ministry of Defence).' },
    { fact: 'Oil-Spill Nodal Agency', context: 'ICG coordinates national response to marine oil spills.' },
  ],
  part8ComparisonTables: [
    {
      title: 'Indian Navy vs Indian Coast Guard',
      headers: ['Dimension', 'Indian Navy', 'Indian Coast Guard'],
      rows: [
        ['Primary Focus', 'High-seas warfighting & deterrence', 'Peacetime maritime law, SAR, ecology, coastal safety'],
        ['Statutory Basis', 'Navy Act, 1957', 'Coast Guard Act, 1978'],
        ['Head Title', 'Chief of the Naval Staff (Admiral)', 'Director General ICG'],
      ],
    },
  ],
  part9TimelineOrDiagram: {
    title: 'ICG Milestones',
    items: [
      { marker: '1 Feb 1977', detail: 'Interim Indian Coast Guard inaugurated.' },
      { marker: '1978', detail: 'Parliament passes the Coast Guard Act, 1978.' },
      { marker: '2008+', detail: 'Expanded coastal security architecture post-26/11 alongside Navy & State Marine Police.' },
    ],
  },
  part10IndianContext: 'Protects millions of coastal fishers and offshore energy rigs along India’s Arabian Sea and Bay of Bengal shelves.',
  part11InternationalContext: 'Collaborates in regional maritime SAR and anti-pollution drills with Indo-Pacific coast guards.',
  part12CdsRelevance: 'Frequently tested in Defence GK ("Which Act established ICG?" / "What is its motto?") and SSB interviews.',
  part13BeginnerPractice: [
    makeDefQ('da5-b1', 'DEF-CG-001', 'coast_guard', 'beginner', 'What is the official motto of the Indian Coast Guard?', ['Service Before Self', 'Vayam Rakshamah (We Protect)', 'Sham No Varunah', 'Valour and Wisdom'], 'B', 'Vayam Rakshamah means "We Protect".'),
  ],
  part14IntermediatePractice: [
    makeDefQ('da5-i1', 'DEF-CG-001', 'coast_guard', 'intermediate', 'Indian Coast Guard operates under which Union Ministry?', ['Ministry of Shipping', 'Ministry of Home Affairs', 'Ministry of Defence', 'Ministry of Environment'], 'C', 'ICG is an armed force under the Ministry of Defence.'),
  ],
  part15AdvancedPractice: [
    makeDefQ('da5-a1', 'DEF-CG-001', 'coast_guard', 'advanced', 'How far seaward from the baseline does a country’s Exclusive Economic Zone (EEZ) generally extend under UNCLOS?', ['12 nautical miles', '24 nautical miles', '200 nautical miles', '500 nautical miles'], 'C', '12 nm = Territorial Sea; 24 nm = Contiguous Zone; 200 nm = EEZ.'),
  ],
  part16CdsLevelPractice: [
    makeDefQ('da5-c1', 'DEF-CG-001', 'coast_guard', 'cds_level', 'Which committee recommended creating the Indian Coast Guard in the 1970s?', ['Kargil Review Committee', 'Rustamji Committee', 'Sarkaria Commission', 'Swaran Singh Committee'], 'B', 'The Rustamji Committee recommended a dedicated coastal-protection force leading to the 1978 Act.'),
    makeDefQ('da5-c2', 'DEF-CG-001', 'coast_guard', 'cds_level', 'Which agency acts as India’s national coordinating authority for marine oil-spill response?', ['ISRO', 'Indian Coast Guard', 'DRDO', 'Border Roads Organisation'], 'B', 'ICG leads marine environmental protection and oil-spill containment.'),
  ],
  part17VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part18CommonMistakes: [
    { mistake: 'Calling Coast Guard a police force under MHA.', correction: 'It is a statutory Armed Force under MoD (Coast Guard Act, 1978).' },
  ],
  part19ChapterTest: [
    makeDefQ('da5-t1', 'DEF-CG-001', 'coast_guard', 'beginner', 'Indian Coast Guard Day is observed on:', ['1 February', '15 January', '8 October', '4 December'], 'A', 'Founded 1 February 1977.'),
    makeDefQ('da5-t2', 'DEF-CG-001', 'coast_guard', 'intermediate', 'The Coast Guard Act was passed by Parliament in:', ['1957', '1971', '1978', '1999'], 'C', 'Coast Guard Act, 1978.'),
    makeDefQ('da5-t3', 'DEF-CG-001', 'coast_guard', 'intermediate', 'Territorial waters of a coastal nation extend up to:', ['12 nautical miles', '50 nautical miles', '200 nautical miles', '100 km'], 'A', 'UNCLOS sets Territorial Sea at 12 nm.'),
    makeDefQ('da5-t4', 'DEF-CG-001', 'coast_guard', 'cds_level', 'How many regional headquarters oversee Indian Coast Guard operations?', ['3', '5', '7', '10'], 'B', 'West (Mumbai), East (Chennai), NE (Kolkata), NW (Gandhinagar), and A&N (Sri Vijaya Puram).'),
    makeDefQ('da5-t5', 'DEF-CG-001', 'coast_guard', 'cds_level', 'What does "SAR" stand for in Coast Guard operations?', ['Strategic Air Reserve', 'Search and Rescue', 'Surface Acoustic Radar', 'Shoreline Artillery Regiment'], 'B', 'Maritime Search and Rescue is a primary ICG mandate.'),
  ],
  part20RevisionAndNext: {
    notes: ['ICG: 1 Feb 1977, Act 1978 (Rustamji Committee), MoD, motto "Vayam Rakshamah".', 'EEZ = 200 nm; Territorial = 12 nm; oil-spill nodal agency.'],
    nextTitle: 'Ranks, Equivalence & Officer vs Other-Rank Distinctions',
    nextSlug: 'ranks-insignia-officer-or',
    reason: 'Clarifies exact tri-service rank titles and officer vs enlisted tiers.',
  },
};
