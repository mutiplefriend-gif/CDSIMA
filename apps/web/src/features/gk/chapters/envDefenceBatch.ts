import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const ECOSYSTEMS_BIODIVERSITY_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-EN-001',
  slug: 'ecosystems-biodiversity-conservation',
  branch: 'environment',
  branchLabel: 'Environment & Ecology',
  title: 'Ecosystems, Biodiversity & Protected Areas of India',
  classification: 'official',
  sourceReferences: ['NCERT Class XII Biology (Ecology Unit)', 'MoEFCC / Wildlife Institute of India (wii.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Ecology bridges Geography and Biology — and UPSC tests it every single cycle: Lindeman’s 10% energy law, upright vs inverted ecological pyramids, India’s 4 global biodiversity hotspots, in-situ vs ex-situ conservation, and famous National Parks.',
  part2Prerequisites: ['Biology basics (GK-BI-001, GK-BI-002).'],
  part3LearningObjectives: [
    'Apply the 10% energy-transfer law across trophic levels and identify pyramid shapes.',
    'Distinguish In-situ (National Park, Sanctuary, Biosphere Reserve) from Ex-situ (Zoo, Seed Bank) conservation.',
    'Locate India’s 4 biodiversity hotspots and iconic flagship protected areas.',
  ],
  part4Theory: [
    'An ecosystem combines biotic (living: producers/autotrophs, consumers, decomposers) and abiotic (soil, air, light, water) factors. Energy flows UNIDIRECTIONALLY via food chains and follows Lindeman’s 10% Law: roughly 10% of energy passes to the next trophic level (~90% lost as heat/metabolism). Hence the Pyramid of Energy is ALWAYS upright!',
    'Bioaccumulation/Biomagnification: persistent toxins (like DDT or mercury) grow MORE concentrated moving UP a food chain, harming apex predators (e.g., eagles/fish-eaters).',
    'India contains 4 global Biodiversity Hotspots: Himalayas, Western Ghats, Indo-Burma, and Sundaland (incl. Nicobar Islands). Conservation divides into In-situ (inside natural habitat: National Parks [strictest], Wildlife Sanctuaries, Biosphere Reserves [core/buffer/transition], Sacred Groves) and Ex-situ (outside habitat: Botanical Gardens, Zoos, Seed/Gene Banks, Cryopreservation).',
  ],
  part5Definitions: [
    { term: 'Biodiversity Hotspot', definition: 'Region with exceptionally high endemic species richness facing severe habitat loss (India hosts 4).' },
    { term: 'Biomagnification', definition: 'Progressive concentration increase of non-degradable pollutants (DDT, Hg) at higher trophic levels.' },
  ],
  part6CoreConcepts: [
    { heading: 'Ecological Pyramids', explanation: 'Energy pyramid = ALWAYS upright. Biomass pyramid = upright on land, can be INVERTED in aquatic oceans (tiny phytoplankton supporting larger fish biomass).' },
    { heading: 'Ecotone & Edge Effect', explanation: 'Ecotone = transition zone between two ecosystems (e.g., mangrove between land & sea), often supporting higher biodiversity ("edge effect").' },
  ],
  part7ImportantFacts: [
    { fact: 'Jim Corbett National Park (Uttarakhand)', context: 'India’s first National Park (est. 1936 as Hailey National Park); Project Tiger launched here (1973).' },
    { fact: 'Nilgiri Biosphere Reserve (1986)', context: 'India’s very first Biosphere Reserve (spans TN, Kerala, Karnataka).' },
    { fact: 'Kaziranga (Assam) / Gir (Gujarat)', context: 'Kaziranga = one-horned rhinoceros; Gir = Asiatic lion; Keibul Lamjao = Sangai brow-antlered deer.' },
  ],
  part8Classifications: [
    {
      title: 'In-situ vs Ex-situ Conservation',
      headers: ['Method', 'Meaning', 'Examples'],
      rows: [
        ['In-situ', 'On-site inside natural habitat', 'National Parks, Sanctuaries, Biosphere Reserves'],
        ['Ex-situ', 'Off-site outside natural habitat', 'Zoos, Botanical Gardens, Seed/Gene Banks'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: '10% Energy Transfer Law (Example)',
    items: [
      { marker: 'Producers (Plants)', detail: '1,000 J energy captured from sunlight.' },
      { marker: 'Primary Consumers', detail: '100 J passed (10%).' },
      { marker: 'Secondary Consumers', detail: '10 J passed (10%).' },
      { marker: 'Apex Predator', detail: '1 J passed (10%) — limits food chain length to 4–5 steps.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Classifying conservation type',
      prompt: 'Is a Cryopreservation Seed Bank In-situ or Ex-situ conservation?',
      steps: ['Seeds are stored outside their natural forest/field habitat in a lab freezer.', 'Off-site = Ex-situ.'],
      answer: 'Ex-situ conservation',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('en1-b1', 'environment', 'GK-EN-001', 'Energy', 'beginner', 'Which ecological pyramid is ALWAYS upright in every ecosystem?', ['Pyramid of Numbers', 'Pyramid of Biomass', 'Pyramid of Energy', 'None of these'], 'C', 'Because energy decreases at every trophic transfer (~10% law), the Pyramid of Energy is never inverted.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('en1-i1', 'environment', 'GK-EN-001', 'Parks', 'intermediate', 'Which National Park is India’s FIRST national park (est. 1936)?', ['Kaziranga', 'Jim Corbett', 'Gir', 'Kanha'], 'B', 'Jim Corbett (Uttarakhand) was founded as Hailey National Park in 1936.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('en1-a1', 'environment', 'GK-EN-001', 'Conservation', 'advanced', 'Which of the following is an example of EX-SITU biodiversity conservation?', ['Biosphere Reserve', 'National Park', 'Seed / Gene Bank', 'Sacred Grove'], 'C', 'Seed banks preserve genetic material outside natural habitats (ex-situ).'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('en1-c1', 'environment', 'GK-EN-001', 'Hotspots', 'cds_level', 'Which set correctly lists the FOUR global Biodiversity Hotspots present in India?', ['Himalayas, Western Ghats, Indo-Burma, Sundaland', 'Thar Desert, Deccan, Himalayas, Gangetic Plains', 'Eastern Ghats, Vindhyas, Satpuras, Aravallis', 'Western Ghats, Thar, Lakshadweep, Ladakh'], 'A', 'India shares 4 internationally recognised hotspots (Sundaland covers the Nicobar Islands).'),
    makeGkQ('en1-c2', 'environment', 'GK-EN-001', 'Reserves', 'cds_level', 'Which was the FIRST Biosphere Reserve established in India (1986)?', ['Sundarbans', 'Nanda Devi', 'Nilgiri', 'Gulf of Mannar'], 'C', 'Nilgiri Biosphere Reserve (TN–KL–KA) was established in 1986.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Species ↔ Park Anchor', method: 'Asiatic Lion=Gir; One-horned Rhino=Kaziranga; Hangul=Dachigam; Sangai=Keibul Lamjao.', whenToUse: 'Wildlife matching MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing the Eastern Ghats with a global Biodiversity Hotspot.', correction: 'The WESTERN Ghats (not Eastern Ghats) is a biodiversity hotspot.' },
  ],
  part18ChapterTest: [
    makeGkQ('en1-t1', 'environment', 'GK-EN-001', '10% Law', 'beginner', 'Under Lindeman’s 10% Law, if plants hold 5,000 J of energy, herbivores receive roughly:', ['50 J', '500 J', '2,500 J', '5,000 J'], 'B', '10% of 5,000 J = 500 J.'),
    makeGkQ('en1-t2', 'environment', 'GK-EN-001', 'Wildlife', 'intermediate', 'Kaziranga National Park (Assam) is globally famous for conserving the:', ['Asiatic lion', 'Greater one-horned rhinoceros', 'Snow leopard', 'Olive Ridley turtle'], 'B', 'Kaziranga holds the majority of the world’s one-horned rhinos.'),
    makeGkQ('en1-t3', 'environment', 'GK-EN-001', 'Toxin', 'intermediate', 'The increasing concentration of DDT at higher trophic levels is termed:', ['Eutrophication', 'Biomagnification', 'Sublimation', 'Afforestation'], 'B', 'Non-degradable toxins magnify up the food chain.'),
    makeGkQ('en1-t4', 'environment', 'GK-EN-001', 'Project Tiger', 'cds_level', 'Project Tiger was launched by India in which year?', ['1965', '1973', '1986', '1992'], 'B', 'Launched in April 1973 at Jim Corbett National Park.'),
    makeGkQ('en1-t5', 'environment', 'GK-EN-001', 'Red List', 'cds_level', 'The authoritative global "Red List of Threatened Species" is published by:', ['WHO', 'IUCN', 'WTO', 'IMF'], 'B', 'International Union for Conservation of Nature (IUCN) maintains the Red List.'),
  ],
  part19RevisionNotes: [
    '10% law → Energy pyramid always upright; DDT buildup = Biomagnification.',
    '4 hotspots: Himalayas, Western Ghats, Indo-Burma, Sundaland. 1st NP = Jim Corbett (1936); 1st BR = Nilgiri (1986).',
    'Project Tiger = 1973; IUCN = Red List.',
  ],
  part20RecommendedNext: { title: 'Climate Change, Pollution, Conventions & Indian Laws', targetSlug: 'climate-pollution-conventions-laws', reason: 'Completes Environment with international treaties and Indian statutes.' },
};

export const CLIMATE_CONVENTIONS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-EN-002',
  slug: 'climate-pollution-conventions-laws',
  branch: 'environment',
  branchLabel: 'Environment & Ecology',
  title: 'Climate Change, Pollution, Conventions & Indian Laws',
  classification: 'official',
  sourceReferences: ['UNFCCC (unfccc.int)', 'MoEFCC Statutes (indiacode.nic.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'UPSC regularly pairs environmental conventions with their exact objective: Montreal = ozone/CFCs (NOT CO₂!), Kyoto & Paris = climate/GHGs, Ramsar = wetlands, Basel = hazardous waste, plus India’s WPA 1972 and EPA 1986.',
  part2Prerequisites: ['Ecosystems & Biodiversity (GK-EN-001).'],
  part3LearningObjectives: [
    'Separate natural greenhouse effect from human-driven global warming and ozone depletion.',
    'Match major global treaties (Ramsar, Montreal, Basel, Kyoto, Paris, CBD) accurately.',
    'Recall India’s core environmental laws and pollution indicators (BOD, AQI, Eutrophication).',
  ],
  part4Theory: [
    'Major greenhouse gases (GHGs): Water vapour, Carbon Dioxide (CO₂), Methane (CH₄), Nitrous Oxide (N₂O), Fluorinated gases (HFCs/SF₆). Note: Ozone depletion (polar hole) is caused by CFCs/halons reacting in the Stratosphere — addressed successfully by the Montreal Protocol (1987)!',
    'Water pollution indicator: Biochemical Oxygen Demand (BOD) — higher BOD means MORE organic pollution and LESS dissolved oxygen for fish! Excess fertiliser runoff (nitrates/phosphates) triggers algal blooms and oxygen depletion called Eutrophication.',
    'India’s cornerstone environmental statutes: Wildlife (Protection) Act, 1972 (created Schedules & protected areas); Water Act, 1974; Air Act, 1981; Environment (Protection) Act, 1986 (umbrella law post-Bhopal gas tragedy); Biological Diversity Act, 2002; National Green Tribunal (NGT) Act, 2010.',
  ],
  part5Definitions: [
    { term: 'BOD (Biochemical Oxygen Demand)', definition: 'Dissolved oxygen required by microbes to decompose organic waste in water (high BOD = heavily polluted water).' },
    { term: 'Eutrophication', definition: 'Nutrient enrichment (N/P runoff) causing dense algal blooms that starve aquatic life of oxygen.' },
  ],
  part6CoreConcepts: [
    { heading: 'Montreal vs Kyoto vs Paris', explanation: 'Montreal (1987) = Ozone-depleting substances (CFCs). Kyoto (1997) = binding GHG cuts for developed nations. Paris (2015) = universal climate agreement aiming well below 2°C (pursuing 1.5°C) via NDCs.' },
    { heading: 'Acid Rain Gases', explanation: 'Sulphur dioxide (SO₂) and Nitrogen oxides (NOₓ) react with atmospheric moisture to form sulphuric and nitric acids.' },
  ],
  part7ImportantFacts: [
    { fact: 'Ramsar Convention (1971, Iran)', context: 'World Wetlands Day = 2 February; promotes wise use of wetlands.' },
    { fact: 'Basel & Stockholm Conventions', context: 'Basel = transboundary hazardous waste; Stockholm = Persistent Organic Pollutants (POPs).' },
    { fact: 'India’s EPA 1986', context: 'Umbrella statute enacted following the 1984 Bhopal gas tragedy (Methyl Isocyanate leak).' },
  ],
  part8Classifications: [
    {
      title: 'International Environmental Conventions',
      headers: ['Convention / Protocol', 'Year', 'Core Subject'],
      rows: [
        ['Ramsar Convention', '1971', 'Conservation of wetlands'],
        ['Montreal Protocol', '1987', 'Phasing out ozone-depleting CFCs'],
        ['Basel Convention', '1989', 'Hazardous waste movement'],
        ['Kyoto Protocol', '1997', 'GHG reduction commitments'],
        ['Paris Agreement', '2015', 'Limit global warming below 2°C (aim 1.5°C)'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'India’s Key Environmental Acts Timeline',
    items: [
      { marker: '1972', detail: 'Wildlife (Protection) Act.' },
      { marker: '1974 / 1981', detail: 'Water Act / Air Act (Pollution Control Boards).' },
      { marker: '1986', detail: 'Environment (Protection) Act (umbrella legislation).' },
      { marker: '2010', detail: 'National Green Tribunal (NGT) Act.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Distinguishing Montreal from Kyoto',
      prompt: 'Which international treaty focuses specifically on healing the STRATOSPHERIC OZONE layer?',
      steps: ['Kyoto/Paris target GHGs & global warming.', 'Montreal Protocol (1987) phases out ozone-destroying CFCs.'],
      answer: 'Montreal Protocol',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('en2-b1', 'environment', 'GK-EN-002', 'Conventions', 'beginner', 'The Montreal Protocol (1987) is associated with protecting the:', ['Wetlands', 'Ozone layer', 'Coral reefs', 'Tropical glaciers'], 'B', 'Montreal Protocol phased out CFCs and other ozone-depleting substances.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('en2-i1', 'environment', 'GK-EN-002', 'Acid Rain', 'intermediate', 'Acid rain is caused chiefly by atmospheric emissions of:', ['CO₂ and CH₄', 'SO₂ and NOₓ', 'O₂ and N₂', 'Ar and He'], 'B', 'Sulphur dioxide and nitrogen oxides react with water forming H₂SO₄ and HNO₃.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('en2-a1', 'environment', 'GK-EN-002', 'Water', 'advanced', 'A VERY HIGH Biochemical Oxygen Demand (BOD) value in a river sample indicates:', ['Pure drinking water', 'Severe organic pollution', 'High dissolved oxygen', 'Zero microbes'], 'B', 'More organic waste requires more dissolved oxygen for microbial breakdown → higher BOD.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('en2-c1', 'environment', 'GK-EN-002', 'Laws', 'cds_level', 'Which landmark umbrella environmental statute was enacted in India in 1986 in the aftermath of the Bhopal gas tragedy?', ['Wildlife Protection Act', 'Environment (Protection) Act, 1986', 'Forest Rights Act', 'Air Act'], 'B', 'EPA 1986 empowers the Central Government to coordinate nationwide pollution control.'),
    makeGkQ('en2-c2', 'environment', 'GK-EN-002', 'Conventions', 'cds_level', 'The Ramsar Convention (1971) deals specifically with the conservation of:', ['Desert wildlife', 'Wetlands of international importance', 'Outer space debris', 'Migratory whales'], 'B', 'Adopted in Ramsar, Iran (2 Feb 1971 — World Wetlands Day).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'One-Word Treaty Tagging', method: 'Ramsar=Wetlands; Montreal=Ozone; Basel=Waste; Kyoto/Paris=Climate; Stockholm=POPs.', whenToUse: 'Matching MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling Oxygen (O₂) or Nitrogen (N₂) greenhouse gases.', correction: 'O₂ and N₂ are transparent to outgoing IR radiation — NOT greenhouse gases.' },
  ],
  part18ChapterTest: [
    makeGkQ('en2-t1', 'environment', 'GK-EN-002', 'Days', 'beginner', 'World Wetlands Day is observed every year on:', ['2 February', '22 April', '5 June', '16 September'], 'A', '2 Feb = Wetlands; 22 Apr = Earth Day; 5 Jun = Environment Day; 16 Sep = Ozone Day.'),
    makeGkQ('en2-t2', 'environment', 'GK-EN-002', 'Pollution', 'intermediate', 'Over-enrichment of lakes with nitrates/phosphates leading to algal blooms is called:', ['Eutrophication', 'Desalination', 'Calcination', 'Sublimation'], 'A', 'Eutrophication depletes dissolved oxygen killing fish.'),
    makeGkQ('en2-t3', 'environment', 'GK-EN-002', 'Bhopal', 'intermediate', 'Which toxic gas leaked during the 1984 Bhopal gas tragedy?', ['Carbon monoxide', 'Methyl isocyanate (MIC)', 'Chlorine', 'Ammonia'], 'B', 'MIC leaked from the Union Carbide plant in December 1984.'),
    makeGkQ('en2-t4', 'environment', 'GK-EN-002', 'Paris', 'cds_level', 'The Paris Agreement (2015) aims to hold global temperature rise well below:', ['0.5°C', '2°C (pursuing 1.5°C) above pre-industrial levels', '5°C', '10°C'], 'B', 'Countries submit Nationally Determined Contributions (NDCs) to meet this target.'),
    makeGkQ('en2-t5', 'environment', 'GK-EN-002', 'Law', 'cds_level', 'The Wildlife (Protection) Act of India was enacted in:', ['1952', '1972', '1986', '2002'], 'B', 'WPA 1972 forms the legal backbone for National Parks and Wildlife Sanctuaries.'),
  ],
  part19RevisionNotes: [
    'Ramsar=Wetlands (2 Feb), Montreal=Ozone (16 Sep), Basel=Waste, Kyoto/Paris=Climate.',
    'High BOD = dirty water; Acid rain = SO₂ + NOₓ; Eutrophication = nutrient algal bloom.',
    'India Acts: WPA 1972, Water 1974, Air 1981, EPA 1986, NGT 2010.',
  ],
  part20RecommendedNext: { title: 'Indian Armed Forces: Structure, Commands, Ranks & Academies', targetSlug: 'indian-armed-forces-ranks-commands', reason: 'Enters Defence Awareness — directly relevant to CDS, SSB, and IMA!' },
};

export const ARMED_FORCES_RANKS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-DF-001',
  slug: 'indian-armed-forces-ranks-commands',
  branch: 'defence',
  branchLabel: 'Defence Awareness',
  title: 'Indian Armed Forces: Structure, Commands, Ranks & Academies',
  classification: 'official',
  sourceReferences: ['Join Indian Army (joinindianarmy.nic.in)', 'Ministry of Defence (mod.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Every future IMA Gentleman Cadet must know the public organisational structure of India’s Armed Forces cold — the Supreme Commander, Chief of Defence Staff (CDS), all operational commands, tri-service rank equivalence, major training academies, and gallantry awards.',
  part2Prerequisites: ['None required — essential for both CDS GK and SSB interviews!'],
  part3LearningObjectives: [
    'Identify Army (7 commands), Navy (3 commands), and IAF (7 commands) headquarters.',
    'Match equivalent commissioned officer ranks across Army, Navy, and Air Force.',
    'Differentiate wartime vs peacetime gallantry awards and major officer-training academies.',
  ],
  part4Theory: [
    'The President of India is the Supreme Commander of the Armed Forces. Civil-military coordination sits under the Ministry of Defence (MoD), supported by the Chief of Defence Staff (CDS — permanent chair of the Chiefs of Staff Committee & head of Department of Military Affairs).',
    'Tri-Service Commands (public info): Indian Army has 7 commands (6 operational: Northern–Udhampur, Western–Chandimandir, South-Western–Jaipur, Southern–Pune, Eastern–Kolkata, Central–Lucknow + 1 ARTRAC–Shimla). Indian Navy has 3 commands (Western–Mumbai, Eastern–Visakhapatnam, Southern–Kochi). IAF has 7 commands (5 operational + Maintenance–Nagpur + Training–Bengaluru). India’s sole tri-service theatre command is Andaman & Nicobar Command (Sri Vijaya Puram / Port Blair).',
    'Gallantry Awards split into Wartime (Param Vir Chakra, Maha Vir Chakra, Vir Chakra) and Peacetime (Ashoka Chakra, Kirti Chakra, Shaurya Chakra). Major Officer Academies: NDA (Khadakwasla, Pune), IMA (Dehradun — "Valour and Wisdom"), INA (Ezhimala, Kerala), AFA (Dundigal, Hyderabad), OTA (Chennai & Gaya).',
  ],
  part5Definitions: [
    { term: 'IMA Motto', definition: '"Veerta aur Vivek" (Valour and Wisdom) — established 1932 in Dehradun.' },
    { term: 'Five-Star Ranks', definition: 'Honorary lifetime ranks: Field Marshal (Army), Admiral of the Fleet (Navy), Marshal of the Air Force (IAF).' },
  ],
  part6CoreConcepts: [
    { heading: 'Service Days', explanation: 'Army Day: 15 January (KM Cariappa took over 1949) | Air Force Day: 8 October | Navy Day: 4 December | Armed Forces Flag Day: 7 December.' },
    { heading: 'Wartime vs Peacetime Gallantry', explanation: 'Wartime order: PVC > MVC > VrC. Peacetime order: Ashoka Chakra > Kirti Chakra > Shaurya Chakra.' },
  ],
  part7ImportantFacts: [
    { fact: 'First Field Marshal of India', context: 'Field Marshal Sam Manekshaw (also KM Cariappa became Field Marshal in 1986).' },
    { fact: 'Only Marshal of the Indian Air Force', context: 'Arjan Singh.' },
    { fact: 'Tri-Service Command', context: 'Andaman & Nicobar Command (HQ: Sri Vijaya Puram / Port Blair).' },
  ],
  part8Classifications: [
    {
      title: 'Commissioned Officer Rank Equivalence (Selected Tiers)',
      headers: ['Indian Army', 'Indian Navy', 'Indian Air Force'],
      rows: [
        ['Lieutenant', 'Sub Lieutenant', 'Flying Officer'],
        ['Captain', 'Lieutenant', 'Flight Lieutenant'],
        ['Major', 'Lieutenant Commander', 'Squadron Leader'],
        ['Lieutenant Colonel', 'Commander', 'Wing Commander'],
        ['Colonel', 'Captain', 'Group Captain'],
        ['Brigadier', 'Commodore', 'Air Commodore'],
        ['Major General', 'Rear Admiral', 'Air Vice Marshal'],
        ['Lieutenant General', 'Vice Admiral', 'Air Marshal'],
        ['General', 'Admiral', 'Air Chief Marshal'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Indian Army Commands & Headquarters',
    items: [
      { marker: 'Northern / Western', detail: 'Udhampur (J&K) / Chandimandir (Haryana).' },
      { marker: 'Central / Eastern', detail: 'Lucknow (UP) / Kolkata (WB).' },
      { marker: 'Southern / South-Western', detail: 'Pune (MH) / Jaipur (RJ).' },
      { marker: 'Training (ARTRAC)', detail: 'Shimla (Himachal Pradesh).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Matching Army & Air Force ranks',
      prompt: 'Which Indian Air Force rank is equivalent to an Army "Major"?',
      steps: ['Lt = Flying Officer; Capt = Flight Lieutenant; Major = Squadron Leader.'],
      answer: 'Squadron Leader',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('df1-b1', 'defence', 'GK-DF-001', 'Structure', 'beginner', 'Who is the Supreme Commander of the Indian Armed Forces?', ['Prime Minister', 'Defence Minister', 'President of India', 'Chief of Defence Staff'], 'C', 'Article 53(2) vests supreme command of the Defence Forces in the President.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('df1-i1', 'defence', 'GK-DF-001', 'Ranks', 'intermediate', 'Which Indian Navy rank is equivalent to a "Colonel" in the Indian Army?', ['Commander', 'Captain', 'Commodore', 'Rear Admiral'], 'B', 'Army Colonel = Navy Captain = IAF Group Captain.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('df1-a1', 'defence', 'GK-DF-001', 'Academies', 'advanced', 'The Indian Naval Academy (INA) is located at:', ['Kochi', 'Ezhimala (Kerala)', 'Visakhapatnam', 'Lonavala'], 'B', 'INA is located at Ezhimala, Kannur district, Kerala.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('df1-c1', 'defence', 'GK-DF-001', 'Gallantry', 'cds_level', 'Which is India’s HIGHEST peacetime gallantry award?', ['Param Vir Chakra', 'Ashoka Chakra', 'Kirti Chakra', 'Vir Chakra'], 'B', 'Ashoka Chakra leads peacetime awards; Param Vir Chakra leads wartime awards.'),
    makeGkQ('df1-c2', 'defence', 'GK-DF-001', 'Commands', 'cds_level', 'Where is the headquarters of the Indian Army’s Training Command (ARTRAC)?', ['Dehradun', 'Shimla', 'Pune', 'Mhow'], 'B', 'ARTRAC HQ is in Shimla (Himachal Pradesh); IMA is in Dehradun.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Check Navy "Captain" Trap', method: 'Army Captain (junior) ≠ Navy Captain (senior, equals Army Colonel!).', whenToUse: 'Rank equivalence MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Mixing up Army Day (15 Jan), IAF Day (8 Oct), and Navy Day (4 Dec).', correction: 'Chronological calendar: Jan 15 Army → Oct 8 IAF → Dec 4 Navy.' },
  ],
  part18ChapterTest: [
    makeGkQ('df1-t1', 'defence', 'GK-DF-001', 'Motto', 'beginner', 'The official motto of the Indian Military Academy (IMA), Dehradun is:', ['Service Before Self', 'Valour and Wisdom', 'Touch the Sky with Glory', 'May the Lord of Water be Auspicious'], 'B', 'IMA motto: Veerta aur Vivek (Valour and Wisdom).'),
    makeGkQ('df1-t2', 'defence', 'GK-DF-001', 'Days', 'intermediate', 'Indian Navy Day is celebrated annually on:', ['15 January', '8 October', '4 December', '26 July'], 'C', '4 Dec commemorates Operation Trident (1971).'),
    makeGkQ('df1-t3', 'defence', 'GK-DF-001', 'Commands', 'intermediate', 'How many total commands does the Indian Navy maintain?', ['2', '3', '5', '7'], 'B', 'Western (Mumbai), Eastern (Visakhapatnam), and Southern (Kochi).'),
    makeGkQ('df1-t4', 'defence', 'GK-DF-001', 'Ranks', 'cds_level', 'An Army "Lieutenant Colonel" corresponds to which rank in the Indian Air Force?', ['Squadron Leader', 'Wing Commander', 'Group Captain', 'Air Commodore'], 'B', 'Army Lt Col = Navy Commander = IAF Wing Commander.'),
    makeGkQ('df1-t5', 'defence', 'GK-DF-001', 'Five-Star', 'cds_level', 'Who became the FIRST Indian officer promoted to the five-star rank of Field Marshal?', ['K.M. Cariappa', 'Sam Manekshaw', 'Arjan Singh', 'S.H.F.J. Maneck'], 'B', 'Field Marshal Sam Manekshaw received the rank in January 1973.'),
  ],
  part19RevisionNotes: [
    'Army 7 cmds (ARTRAC Shimla); Navy 3 (Mumbai/Vizag/Kochi); IAF 7; Tri-service = A&N.',
    'Days: 15 Jan Army, 8 Oct IAF, 4 Dec Navy. Wartime PVC; Peacetime Ashoka Chakra.',
    'Trap: Army Captain ≠ Navy Captain (= Army Colonel = IAF Group Captain).',
  ],
  part20RecommendedNext: { title: 'Defence Organisations, Exercises, Indigenous Systems & Space', targetSlug: 'defence-orgs-exercises-tech-space', reason: 'Completes GK with DRDO, DPSUs, joint exercises, and space awareness.' },
};

export const DEFENCE_ORGS_TECH_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-DF-002',
  slug: 'defence-orgs-exercises-tech-space',
  branch: 'defence',
  branchLabel: 'Defence Awareness',
  title: 'Defence Organisations, Exercises, Indigenous Systems & Space',
  classification: 'supplementary',
  sourceReferences: ['DRDO (drdo.gov.in)', 'ISRO (isro.gov.in)', 'MoD / PIB Public Releases'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'This educational, strictly public/non-operational chapter covers India’s defence R&D institutions (DRDO, HAL, BEL), major bilateral/multilateral military exercises, public categories of indigenous platforms, and ISRO’s landmark milestones.',
  part2Prerequisites: ['Indian Armed Forces Structure (GK-DF-001).'],
  part3LearningObjectives: [
    'Identify roles and headquarters of DRDO, HAL, BEL, and ISRO.',
    'Match major recurring Indian bilateral/multilateral military exercises with partner nations.',
    'Classify well-known public indigenous systems (Prithvi, Agni, BrahMos, Tejas, Vikrant, Arihant) strictly by broad category.',
  ],
  part4Theory: [
    'India’s defence innovation rests on DRDO (est. 1958, HQ New Delhi, motto "Balasya Mulam Vigyanam"), alongside public-sector enterprises such as HAL (Bengaluru — aircraft/helicopters), BEL (Bengaluru — radars/avionics), BDL (Hyderabad — missiles), MDL (Mumbai — warships/submarines), and GRSE (Kolkata).',
    'Joint exercises build interoperability and defence diplomacy: Yudh Abhyas & Malabar (USA; Malabar is Quad: India, US, Japan, Australia), Shakti / Varuna / Garuda (France), Indra (Russia), Surya Kiran (Nepal), Mitra Shakti (Sri Lanka), Dharma Guardian (Japan).',
    'Publicly released indigenous categories (educational overview only): Tejas (Light Combat Aircraft), Arjun (Main Battle Tank), INS Vikrant (indigenous aircraft carrier), INS Arihant (nuclear-powered ballistic missile submarine class), BrahMos (joint India–Russia supersonic cruise missile), and DRDO’s Integrated Guided Missile Development Programme (IGMDP: Prithvi, Agni, Trishul, Nag, Akash — led historically by Dr. A.P.J. Abdul Kalam).',
  ],
  part5Definitions: [
    { term: 'IGMDP', definition: 'Integrated Guided Missile Development Programme (1983) creating 5 broad missile categories: P-A-T-N-A.' },
    { term: 'Ballistic vs Cruise Missile', definition: 'Ballistic follows a high arc powered initially then free-falls under gravity; Cruise flies low and powered continuously inside the atmosphere.' },
  ],
  part6CoreConcepts: [
    { heading: 'France Exercise Trio', explanation: 'Shakti (Army), Varuna (Navy), Garuda (Air Force) — all bilateral exercises between India and France.' },
    { heading: 'ISRO Landmarks', explanation: 'Est. 1969 (HQ Bengaluru); Aryabhata (1975, first Indian satellite); Chandrayaan-1 (water-ice detection, 2008); Mangalyaan (Mars orbit, 2013–14); Chandrayaan-3 (south-polar soft landing, Aug 2023).' },
  ],
  part7ImportantFacts: [
    { fact: 'DRDO Motto & Founding', context: 'Founded 1958; "Balasya Mulam Vigyanam" (Strength’s Origin is in Knowledge).' },
    { fact: 'BrahMos Name', context: 'Derived from two rivers: Brahmaputra (India) + Moskva (Russia).' },
    { fact: 'Public Safety Policy', context: 'This module presents only publicly released, educational, non-operational awareness facts.' },
  ],
  part8Classifications: [
    {
      title: 'Selected Public Joint Military Exercises',
      headers: ['Exercise', 'Partner Nation(s)', 'Service'],
      rows: [
        ['Yudh Abhyas', 'USA', 'Army'],
        ['Malabar', 'Quad (India, US, Japan, Australia)', 'Navy'],
        ['Shakti / Varuna / Garuda', 'France', 'Army / Navy / Air Force'],
        ['Surya Kiran', 'Nepal', 'Army'],
        ['Indra', 'Russia', 'Tri-service'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'IGMDP Five Missiles (P-A-T-N-A)',
    items: [
      { marker: 'Prithvi', detail: 'Surface-to-surface short-range ballistic category.' },
      { marker: 'Agni', detail: 'Surface-to-surface medium/long-range ballistic category.' },
      { marker: 'Trishul', detail: 'Short-range surface-to-air category.' },
      { marker: 'Nag', detail: 'Anti-tank guided category.' },
      { marker: 'Akash', detail: 'Medium-range surface-to-air category.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Matching country to exercise',
      prompt: 'India and France conduct naval exercise ___ together.',
      steps: ['Shakti = Army, Varuna = Navy (god of waters), Garuda = Air Force (bird).'],
      answer: 'Varuna',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('df2-b1', 'defence', 'GK-DF-002', 'Organisations', 'beginner', 'Where is the headquarters of ISRO located?', ['New Delhi', 'Bengaluru', 'Hyderabad', 'Mumbai'], 'B', 'ISRO (est. 1969) is headquartered in Bengaluru, Karnataka.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('df2-i1', 'defence', 'GK-DF-002', 'Exercises', 'intermediate', 'Exercise "Surya Kiran" is a joint military exercise between India and:', ['Sri Lanka', 'Nepal', 'Japan', 'France'], 'B', 'Surya Kiran = India–Nepal; Mitra Shakti = India–Sri Lanka.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('df2-a1', 'defence', 'GK-DF-002', 'IGMDP', 'advanced', 'In Dr. Kalam’s IGMDP "P-A-T-N-A" missile group, "Nag" belongs to which broad category?', ['Surface-to-air', 'Anti-tank guided missile', 'Submarine cruise', 'Air-to-air'], 'B', 'Nag is India’s anti-tank guided missile category.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('df2-c1', 'defence', 'GK-DF-002', 'Missiles', 'cds_level', 'The name "BrahMos" comes from combining the names of which two rivers?', ['Brahmaputra and Moskva', 'Brahmani and Moscow', 'Beas and Moselle', 'Brahmaputra and Mekong'], 'A', 'Brahmaputra (India) + Moskva (Russia) reflects the Indo-Russian joint venture.'),
    makeGkQ('df2-c2', 'defence', 'GK-DF-002', 'Space', 'cds_level', 'Chandrayaan-3 achieved India’s historic soft landing near which lunar region in August 2023?', ['Lunar North Pole', 'Lunar South Polar region', 'Sea of Tranquillity (Equator)', 'Far-side Mare'], 'B', 'India became the first nation to achieve a soft landing near the lunar south pole.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Varuna = Water = Navy', method: 'Use mythic element clues for India–France exercises (Shakti=Army, Varuna=Navy, Garuda=Air Force).', whenToUse: 'Joint exercise MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling BrahMos a ballistic missile.', correction: 'BrahMos is a supersonic CRUISE missile (low powered flight), not ballistic.' },
  ],
  part18ChapterTest: [
    makeGkQ('df2-t1', 'defence', 'GK-DF-002', 'DRDO', 'beginner', 'DRDO was established in which year?', ['1947', '1958', '1969', '1983'], 'B', 'DRDO was formed in 1958; ISRO in 1969.'),
    makeGkQ('df2-t2', 'defence', 'GK-DF-002', 'Platforms', 'intermediate', 'INS Vikrant (commissioned 2022) is India’s first indigenously built:', ['Aircraft carrier', 'Nuclear submarine', 'Transport aircraft', 'Main battle tank'], 'A', 'INS Vikrant was built by Cochin Shipyard Limited as India’s first indigenous carrier.'),
    makeGkQ('df2-t3', 'defence', 'GK-DF-002', 'Exercises', 'intermediate', 'Exercise "Malabar" is a multilateral naval exercise associated with which group?', ['NATO', 'Quad (India, US, Japan, Australia)', 'SAARC', 'OPEC'], 'B', 'Malabar brings together the four Quad navies.'),
    makeGkQ('df2-t4', 'defence', 'GK-DF-002', 'Satellite', 'cds_level', 'What was India’s FIRST artificial satellite launched in 1975?', ['Rohini', 'Aryabhata', 'Bhaskara', 'INSAT-1A'], 'B', 'Aryabhata was launched on 19 April 1975.'),
    makeGkQ('df2-t5', 'defence', 'GK-DF-002', 'DPSU', 'cds_level', 'Which Indian Defence PSU builds the indigenous Light Combat Aircraft "Tejas"?', ['HAL (Hindustan Aeronautics Limited)', 'BEL', 'GRSE', 'MDL'], 'A', 'HAL (Bengaluru) manufactures LCA Tejas.'),
  ],
  part19RevisionNotes: [
    'DRDO (1958, Delhi), ISRO (1969, Bengaluru), HAL/BEL (Bengaluru).',
    'France trio: Shakti (Army), Varuna (Navy), Garuda (IAF); Malabar = Quad; Surya Kiran = Nepal.',
    'P-A-T-N-A (IGMDP); BrahMos = cruise (Brahmaputra+Moskva); Chandrayaan-3 = lunar south pole.',
  ],
  part20RecommendedNext: { title: 'Indus Valley Civilization & Vedic Period', targetSlug: 'indus-valley-and-vedic', reason: 'All 36 GK chapters completed! Return to History or take the full-length 120-Q / 100-Q GK Mock Test.' },
};
