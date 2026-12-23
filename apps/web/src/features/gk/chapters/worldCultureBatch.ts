import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const WORLD_CIVILIZATIONS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-WH-001',
  slug: 'world-civilizations-renaissance-industrial',
  branch: 'world_history_culture',
  branchLabel: 'World History & Culture',
  title: 'Ancient Civilizations, Renaissance & Industrial Revolution',
  classification: 'supplementary',
  sourceReferences: ['NCERT Class IX & XI World History Themes (Supplementary Context)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'While Indian History is the official core, understanding ancient world civilisations (Mesopotamia, Egypt, Greece, Rome), Europe’s Renaissance, and the Industrial Revolution explains how modern science, democracy, and global trade evolved.',
  part2Prerequisites: ['None required — introductory World History overview.'],
  part3LearningObjectives: [
    'Identify signature contributions of Mesopotamian, Egyptian, Greek, and Roman civilisations.',
    'Explain how Renaissance humanism and the printing press sparked scientific inquiry.',
    'Trace how the Industrial Revolution began in Britain and transformed society.',
  ],
  part4Theory: [
    'Bronze-Age river civilisations developed early writing, law, and geometry: Mesopotamia (Tigris–Euphrates; Cuneiform script; Hammurabi’s Code), Egypt (Nile; Hieroglyphics; pyramids), Greece (city-states Athens/Sparta; democracy, Socrates/Plato/Aristotle), and Rome (Republic/Empire, codified Roman law, roads/aqueducts).',
    'The Renaissance (14th–17th centuries, originating in Italy) revived classical learning and championed humanism, realism in art (Leonardo da Vinci, Michelangelo), and experimental astronomy (Copernicus, Galileo). Gutenberg’s movable-type printing press accelerated knowledge spread.',
    'The Industrial Revolution began in mid-18th-century Britain thanks to coal/iron deposits, colonial markets, capital, and inventions (spinning jenny, James Watt’s steam engine, railways). It drove urbanisation, factory labour, and eventually labour-rights movements.',
  ],
  part5Definitions: [
    { term: 'Humanism', definition: 'Renaissance outlook emphasising human reason, observation, and dignity alongside classical texts.' },
    { term: 'Cuneiform', definition: 'Wedge-shaped clay-tablet script developed in ancient Mesopotamia (Sumer).' },
  ],
  part6CoreConcepts: [
    { heading: 'Printing Press Multiplier', explanation: 'Gutenberg’s printing press lowered book costs drastically, turning isolated ideas into continent-wide movements (Scientific Revolution & Reformation).' },
    { heading: 'Why Britain Industrialised First', explanation: 'Accessible coal/iron, stable maritime geography, patent law protection, agricultural surplus, and global trade networks.' },
  ],
  part7ImportantFacts: [
    { fact: 'Hammurabi’s Code', context: 'Among the earliest surviving written legal codes (Babylon, Mesopotamia).' },
    { fact: 'James Watt (1769 patent)', context: 'Improved steam engine powering mills, pumps, and early locomotives.' },
    { fact: 'Mona Lisa & The Last Supper', context: 'Masterpieces of Renaissance polymath Leonardo da Vinci.' },
  ],
  part8Classifications: [
    {
      title: 'Major Ancient Civilisations',
      headers: ['Civilisation', 'River / Region', 'Key Script / Legacy'],
      rows: [
        ['Mesopotamia', 'Tigris & Euphrates', 'Cuneiform, wheel, Hammurabi’s Code'],
        ['Egypt', 'Nile', 'Hieroglyphics, pyramids, solar calendar'],
        ['Greece', 'Aegean / Balkans', 'Direct democracy (Athens), philosophy, Olympics'],
        ['Rome', 'Tiber / Mediterranean', 'Republic/Senate, Roman law, aqueducts'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'From River Valleys to Steam Power',
    items: [
      { marker: 'c. 3200 BCE', detail: 'Early Cuneiform & Hieroglyphic writing emerge.' },
      { marker: 'c. 5th c. BCE', detail: 'Classical Athens democracy & Greek philosophy.' },
      { marker: '14th–16th c. CE', detail: 'Italian Renaissance & Gutenberg printing press (~1440).' },
      { marker: 'c. 1760–1840 CE', detail: 'First Industrial Revolution centred in Britain.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Linking script to civilisation',
      prompt: 'Which ancient script used wedge-shaped marks pressed into wet clay?',
      steps: ['Egypt = Hieroglyphics (papyrus/stone).', 'Mesopotamia/Sumer = Cuneiform (clay tablets).'],
      answer: 'Cuneiform',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('wh1-b1', 'world_history_culture', 'GK-WH-001', 'Civilizations', 'beginner', 'Ancient Mesopotamian civilisation flourished between which two rivers?', ['Nile & Congo', 'Tigris & Euphrates', 'Indus & Ganga', 'Danube & Rhine'], 'B', 'Mesopotamia literally means "land between two rivers" (Tigris and Euphrates).'),
  ],
  part12IntermediatePractice: [
    makeGkQ('wh1-i1', 'world_history_culture', 'GK-WH-001', 'Renaissance', 'intermediate', 'In which European country did the Renaissance first emerge?', ['England', 'France', 'Italy', 'Spain'], 'C', 'Wealthy Italian city-states such as Florence, Venice, and Rome spearheaded the Renaissance.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('wh1-a1', 'world_history_culture', 'GK-WH-001', 'Inventions', 'advanced', 'Who is credited with inventing Europe’s movable-type printing press in the 15th century?', ['Galileo Galilei', 'Johannes Gutenberg', 'James Watt', 'Isaac Newton'], 'B', 'Johannes Gutenberg introduced mechanical movable-type printing around 1440 in Germany.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('wh1-c1', 'world_history_culture', 'GK-WH-001', 'Industrialisation', 'cds_level', 'Which sector led the earliest phase of the Industrial Revolution in 18th-century Britain?', ['Information technology', 'Cotton textiles', 'Aircraft manufacturing', 'Petrochemicals'], 'B', 'Mechanised spinning and weaving in cotton textiles led the First Industrial Revolution.'),
    makeGkQ('wh1-c2', 'world_history_culture', 'GK-WH-001', 'History', 'cds_level', 'Which scholar proposed the heliocentric model placing the Sun rather than Earth near the centre?', ['Ptolemy', 'Nicolaus Copernicus', 'Aristotle', 'Herodotus'], 'B', 'Copernicus challenged the geocentric Ptolemaic system in 1543.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Note Supplementary Label', method: 'Prioritise Indian History first; study World History summaries cleanly for broad context & elimination.', whenToUse: 'Study planning for CDS GK.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Ptolemy (geocentric) with Copernicus (heliocentric).', correction: 'Copernicus = Sun-centred; Galileo confirmed it with telescope observations.' },
  ],
  part18ChapterTest: [
    makeGkQ('wh1-t1', 'world_history_culture', 'GK-WH-001', 'Egypt', 'beginner', 'Ancient Egypt developed along which river?', ['Tigris', 'Nile', 'Yellow River', 'Amazon'], 'B', 'Herodotus called Egypt the "gift of the Nile".'),
    makeGkQ('wh1-t2', 'world_history_culture', 'GK-WH-001', 'Mesopotamia', 'intermediate', 'Hammurabi’s Code originated in:', ['Babylon (Mesopotamia)', 'Sparta', 'Carthage', 'Persia'], 'A', 'Babylonian King Hammurabi codified early written laws.'),
    makeGkQ('wh1-t3', 'world_history_culture', 'GK-WH-001', 'Renaissance', 'intermediate', 'Who painted the ceiling of the Sistine Chapel?', ['Raphael', 'Michelangelo', 'Botticelli', 'Rembrandt'], 'B', 'Michelangelo painted the iconic Sistine Chapel ceiling in Vatican City.'),
    makeGkQ('wh1-t4', 'world_history_culture', 'GK-WH-001', 'Industrial', 'cds_level', 'The Industrial Revolution began primarily in:', ['Russia', 'Great Britain', 'Japan', 'Italy'], 'B', 'Britain pioneered steam power, mechanised textiles, and iron smelting in the 1700s.'),
    makeGkQ('wh1-t5', 'world_history_culture', 'GK-WH-001', 'Greece', 'cds_level', 'Which ancient Greek philosopher was Plato’s teacher?', ['Aristotle', 'Socrates', 'Euclid', 'Archimedes'], 'B', 'Lineage: Socrates taught Plato, and Plato taught Aristotle (who tutored Alexander).'),
  ],
  part19RevisionNotes: [
    'Mesopotamia (Cuneiform), Egypt (Hieroglyphics), Athens (democracy), Rome (law).',
    'Italian Renaissance → printing press (Gutenberg) → heliocentric model (Copernicus).',
    'Industrial Revolution started in Britain via cotton textiles + steam engine (Watt).',
  ],
  part20RecommendedNext: { title: 'World Revolutions, World Wars & United Nations', targetSlug: 'modern-world-revolutions-wars-un', reason: 'Connects Enlightenment ideas to modern constitutional republics and the UN.' },
};

export const WORLD_WARS_UN_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-WH-002',
  slug: 'modern-world-revolutions-wars-un',
  branch: 'world_history_culture',
  branchLabel: 'World History & Culture',
  title: 'World Revolutions, World Wars & United Nations',
  classification: 'supplementary',
  sourceReferences: ['UN Official Charter Portal (un.org)', 'NCERT Class IX India & Contemporary World I (Supplementary)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Democratic principles in modern constitutions — including India’s Preamble words "Liberty, Equality, and Fraternity" — trace directly to the American, French, and Russian Revolutions, while today’s global diplomacy runs through the United Nations born after World War II.',
  part2Prerequisites: ['Ancient Civilizations & Renaissance (GK-WH-001).'],
  part3LearningObjectives: [
    'Recall dates, slogans, and outcomes of the American, French, and Russian Revolutions.',
    'Summarise broad causes and turning points of WWI (1914–18) and WWII (1939–45).',
    'Identify all 6 principal UN organs, headquarters, and key specialised agencies.',
  ],
  part4Theory: [
    'American Revolution (1775–1783) proclaimed "No taxation without representation" and produced a written constitutional republic. French Revolution (1789, storming of the Bastille) ended absolute monarchy under the ideals Liberty, Equality, and Fraternity (adopted into India’s Preamble!). Russian Revolution (1917, Bolsheviks under Lenin) ended Tsarist rule and founded the Soviet Union.',
    'World War I (1914–1918) erupted after the assassination of Archduke Franz Ferdinand amid alliances, militarism, and imperialism, ending with the Treaty of Versailles (1919) and the League of Nations. World War II (1939–1945) followed totalitarian expansion and failure of appeasement, ending with Allied victory in 1945 and the creation of the United Nations (24 October 1945).',
    'The UN has 6 principal organs: General Assembly (New York), Security Council (New York — 5 permanent veto members: US, UK, France, Russia, China + 10 elected), ECOSOC, Trusteeship Council (suspended), International Court of Justice (The Hague, Netherlands), and Secretariat (New York).',
  ],
  part5Definitions: [
    { term: 'Veto Power (UNSC)', definition: 'Right of each of the 5 permanent Security Council members to block any substantive resolution.' },
    { term: 'Treaty of Versailles (1919)', definition: 'Post-WWI peace treaty imposing heavy terms on Germany and establishing the League of Nations.' },
  ],
  part6CoreConcepts: [
    { heading: 'ICJ Location Trap', explanation: 'Five of the six principal UN organs sit in New York; ONLY the International Court of Justice (ICJ) sits in The Hague, Netherlands.' },
    { heading: 'League of Nations vs UN', explanation: 'The League lacked enforcement capacity and major-power participation; the UN added stronger collective-security architecture and specialised agencies (WHO, UNESCO, ILO, UNICEF).' },
  ],
  part7ImportantFacts: [
    { fact: '24 October 1945', context: 'Observed annually as United Nations Day (UN Charter entered into force).' },
    { fact: 'Storming of the Bastille', context: '14 July 1789 — landmark start of the French Revolution.' },
    { fact: 'WHO / ILO / UNESCO HQ', context: 'WHO & ILO: Geneva (Switzerland); UNESCO: Paris (France); IMF & World Bank: Washington, D.C.' },
  ],
  part8Classifications: [
    {
      title: 'Key UN Specialised Agencies & Headquarters',
      headers: ['Agency', 'Focus', 'Headquarters'],
      rows: [
        ['WHO', 'Global Public Health', 'Geneva, Switzerland'],
        ['ILO', 'Labour Standards', 'Geneva, Switzerland'],
        ['UNESCO', 'Education, Science, Culture', 'Paris, France'],
        ['FAO', 'Food & Agriculture', 'Rome, Italy'],
        ['IMF / World Bank', 'Monetary / Development Finance', 'Washington, D.C., USA'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Revolutions, World Wars & UN Timeline',
    items: [
      { marker: '1776', detail: 'American Declaration of Independence.' },
      { marker: '1789', detail: 'French Revolution begins (Declaration of Rights of Man).' },
      { marker: '1917', detail: 'Russian Revolution (Bolshevik overthrow of Tsar).' },
      { marker: '1914–1918', detail: 'World War I; Treaty of Versailles (1919).' },
      { marker: '1939–1945', detail: 'World War II; UN founded 24 October 1945.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Spotting the non-permanent UNSC nuance',
      prompt: 'Which country is NOT one of the 5 permanent members (P5) of the UN Security Council: France, China, Germany, or Russia?',
      steps: ['P5 = US, UK, France, Russia, China.', 'Germany is not a permanent member.'],
      answer: 'Germany',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('wh2-b1', 'world_history_culture', 'GK-WH-002', 'UN', 'beginner', 'United Nations Day is celebrated every year on:', ['15 August', '24 October', '10 December', '1 May'], 'B', 'The UN Charter came into force on 24 October 1945.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('wh2-i1', 'world_history_culture', 'GK-WH-002', 'UN Organs', 'intermediate', 'Where is the headquarters of the International Court of Justice (ICJ)?', ['New York', 'Geneva', 'The Hague', 'Paris'], 'C', 'ICJ is housed in the Peace Palace in The Hague, Netherlands.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('wh2-a1', 'world_history_culture', 'GK-WH-002', 'Revolutions', 'advanced', 'The ideals "Liberty, Equality, and Fraternity" in the Indian Preamble were inspired by the:', ['American Revolution', 'French Revolution', 'Russian Revolution', 'Glorious Revolution'], 'B', 'The 1789 French Revolution championed Liberté, Égalité, Fraternité.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('wh2-c1', 'world_history_culture', 'GK-WH-002', 'UN Agencies', 'cds_level', 'Which UN agency has its headquarters in Rome, Italy?', ['UNESCO', 'WHO', 'FAO', 'ILO'], 'C', 'Food and Agriculture Organization (FAO) is headquartered in Rome.'),
    makeGkQ('wh2-c2', 'world_history_culture', 'GK-WH-002', 'World Wars', 'cds_level', 'Which event immediately triggered the outbreak of World War I in 1914?', ['German invasion of Poland', 'Assassination of Archduke Franz Ferdinand at Sarajevo', 'Attack on Pearl Harbor', 'Sinking of the Lusitania'], 'B', 'The June 1914 Sarajevo assassination ignited Europe’s alliance system (Poland 1939 triggered WWII).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Group UN HQs by City', method: 'Geneva = WHO, ILO, WTO, WMO; Paris = UNESCO; Rome = FAO; Vienna = IAEA; The Hague = ICJ.', whenToUse: 'Static GK organisation MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Mixing up WWI trigger (Sarajevo 1914) with WWII trigger (Poland 1939).', correction: '1914 = Archduke Franz Ferdinand; 1939 = invasion of Poland.' },
  ],
  part18ChapterTest: [
    makeGkQ('wh2-t1', 'world_history_culture', 'GK-WH-002', 'French Rev', 'beginner', 'The storming of the Bastille prison happened in:', ['1776', '1789', '1815', '1917'], 'B', '14 July 1789 sparked the French Revolution.'),
    makeGkQ('wh2-t2', 'world_history_culture', 'GK-WH-002', 'UNSC', 'intermediate', 'How many non-permanent members are elected to the UN Security Council?', ['5', '10', '12', '15'], 'B', '15 total members = 5 permanent + 10 elected for 2-year terms.'),
    makeGkQ('wh2-t3', 'world_history_culture', 'GK-WH-002', 'Agencies', 'intermediate', 'UNESCO is headquartered in:', ['Geneva', 'Paris', 'Rome', 'Vienna'], 'B', 'UNESCO is based in Paris, France.'),
    makeGkQ('wh2-t4', 'world_history_culture', 'GK-WH-002', 'Russian Rev', 'cds_level', 'The October Revolution of 1917 in Russia was led by:', ['Woodrow Wilson', 'Vladimir Lenin', 'Otto von Bismarck', 'Giuseppe Garibaldi'], 'B', 'Lenin led the Bolshevik Party in the October 1917 revolution.'),
    makeGkQ('wh2-t5', 'world_history_culture', 'GK-WH-002', 'WWI', 'cds_level', 'Which peace treaty formally ended the state of war between Germany and the Allies after WWI?', ['Treaty of Westphalia', 'Treaty of Versailles', 'Treaty of Ghent', 'Treaty of Tordesillas'], 'B', 'The 1919 Treaty of Versailles concluded WWI with Germany.'),
  ],
  part19RevisionNotes: [
    'American (1776), French (1789: Liberty/Equality/Fraternity), Russian (1917: Lenin).',
    'WWI (1914–18, Versailles 1919); WWII (1939–45, UN 24 Oct 1945).',
    'UN HQs: New York (5 organs), The Hague (ICJ), Geneva (WHO/ILO), Paris (UNESCO), Rome (FAO).',
  ],
  part20RecommendedNext: { title: 'Indian Art, Architecture, Classical Dances & UNESCO Heritage', targetSlug: 'indian-art-architecture-unesco', reason: 'Returns to high-yield official Indian culture and heritage.' },
};

export const INDIAN_CULTURE_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-WH-003',
  slug: 'indian-art-architecture-unesco',
  branch: 'world_history_culture',
  branchLabel: 'World History & Culture',
  title: 'Indian Art, Architecture, Classical Dances & UNESCO Heritage',
  classification: 'official',
  sourceReferences: ['NCERT Class XI Fine Arts (An Introduction to Indian Art)', 'UNESCO World Heritage Centre (whc.unesco.org)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Indian Art & Culture is a favourite CDS scoring pocket: temple architecture (Nagara, Dravida, Vesara), 8 classical dances recognised by Sangeet Natak Akademi, Hindustani vs Carnatic music, regional paintings, and iconic UNESCO heritage sites.',
  part2Prerequisites: ['Gupta & South Indian Kingdoms (GK-IH-003).'],
  part3LearningObjectives: [
    'Distinguish Nagara (curvilinear shikhara), Dravida (stepped vimana + gopuram), and Vesara temple styles.',
    'Match all 8 Sangeet Natak Akademi classical dances with their home states.',
    'Recall key cave art sites, traditional painting schools, and early UNESCO heritage landmarks.',
  ],
  part4Theory: [
    'Hindu temple architecture broadly follows three regional styles: Nagara in North India (curvilinear spire / Shikhara, raised platform, no outer boundary wall, e.g., Khajuraho, Konark), Dravida in South India (enclosed compound, tall gateway Gopuram, stepped pyramidal Vimana, e.g., Brihadeeswara), and Vesara in the Deccan blending both (e.g., Hoysala temples).',
    'Buddhist rock-cut architecture evolved into Chaityas (prayer halls with stupas) and Viharas (monasteries), exemplified at Ajanta (fresco paintings, Buddhist themes) and Ellora (Buddhist, Hindu, and Jain caves including monolithic Kailasa temple).',
    'India’s 8 Sangeet Natak Akademi classical dance forms span Bharatnatyam (TN), Kathak (North India), Kathakali (Kerala), Mohiniyattam (Kerala), Kuchipudi (Andhra), Odissi (Odisha), Manipuri (Manipur), and Sattriya (Assam). Classical music divides into Hindustani (North, improvisational, gharanas) and Carnatic (South, fixed kritis, Trinity).',
  ],
  part5Definitions: [
    { term: 'Gopuram vs Vimana', definition: 'Gopuram = towering gateway at the compound entrance; Vimana = stepped tower directly above the sanctum (garbhagriha).' },
    { term: 'Chaitya vs Vihara', definition: 'Chaitya = Buddhist prayer/assembly hall; Vihara = residential monastery for monks.' },
  ],
  part6CoreConcepts: [
    { heading: 'Gandhara vs Mathura Sculpture', explanation: 'Gandhara (NW, Greco-Roman influence, grey schist, realistic wavy hair/drapery); Mathura (indigenous red sandstone, spiritual/smiling posture across Buddhist, Jain, Hindu icons).' },
    { heading: 'Notable Traditional Paintings', explanation: 'Madhubani (Bihar), Warli (Maharashtra), Pattachitra (Odisha/Bengal), Kalamkari (Andhra/Telangana), Kangra/Pahari (Himachal).' },
  ],
  part7ImportantFacts: [
    { fact: 'Ellora Cave 16 (Kailasa Temple)', context: 'World-renowned monolithic temple carved top-down by Rashtrakuta King Krishna I.' },
    { fact: 'First Indian Sites on UNESCO List (1983)', context: 'Ajanta Caves, Ellora Caves, Agra Fort, and Taj Mahal.' },
    { fact: 'Konark Sun Temple ("Black Pagoda")', context: 'Built by Narasimhadeva I (Eastern Ganga dynasty, Odisha) shaped as a giant chariot.' },
  ],
  part8Classifications: [
    {
      title: 'All 8 Classical Dances Recognised by Sangeet Natak Akademi',
      headers: ['Dance Form', 'Origin State / Region'],
      rows: [
        ['Bharatanatyam', 'Tamil Nadu'],
        ['Kathak', 'North India (Uttar Pradesh)'],
        ['Kathakali', 'Kerala'],
        ['Mohiniyattam', 'Kerala'],
        ['Kuchipudi', 'Andhra Pradesh'],
        ['Odissi', 'Odisha'],
        ['Manipuri', 'Manipur'],
        ['Sattriya', 'Assam (introduced by Srimanta Sankardev)'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'North vs South Temple Architecture Quick Map',
    items: [
      { marker: 'Nagara (North)', detail: 'Curvilinear Shikhara, usually no huge compound wall or gopuram (Khajuraho, Konark).' },
      { marker: 'Dravida (South)', detail: 'Compound wall, lofty Gopuram gateways, stepped Vimana (Thanjavur, Madurai).' },
      { marker: 'Vesara (Deccan)', detail: 'Hybrid plan combining Nagara & Dravida features (Halebidu, Belur).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Identifying cave site religious mix',
      prompt: 'Which cave complex houses Buddhist, Hindu, AND Jain rock-cut monuments together?',
      steps: ['Ajanta = purely Buddhist.', 'Ellora = Buddhist (1–12), Hindu (13–29, incl. Kailasa), and Jain (30–34).'],
      answer: 'Ellora Caves',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('wh3-b1', 'world_history_culture', 'GK-WH-003', 'Classical Dances', 'beginner', 'Sattriya classical dance belongs to which Indian state?', ['Manipur', 'Assam', 'Odisha', 'Kerala'], 'B', 'Sattriya originated in Assam’s Vaishnava monasteries (Satras) under Srimanta Sankardev.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('wh3-i1', 'world_history_culture', 'GK-WH-003', 'Architecture', 'intermediate', 'The towering entrance gateway typical of South Indian Dravida temples is called a:', ['Mandapa', 'Gopuram', 'Garbhagriha', 'Harmika'], 'B', 'Gopuram = entrance tower; Garbhagriha = inner sanctum; Mandapa = pillared hall.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('wh3-a1', 'world_history_culture', 'GK-WH-003', 'Paintings', 'advanced', 'Warli folk painting traditionally originates from:', ['Bihar', 'Maharashtra', 'Odisha', 'Rajasthan'], 'B', 'Warli tribal art uses white rice-paste geometric motifs in Maharashtra.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('wh3-c1', 'world_history_culture', 'GK-WH-003', 'Sculpture', 'cds_level', 'Which ancient school of Buddhist sculpture blended Greco-Roman artistic realism using grey schist stone?', ['Mathura', 'Gandhara', 'Amaravati', 'Sarnath'], 'B', 'Gandhara art in the northwest reflected Hellenistic/Greco-Roman influences.'),
    makeGkQ('wh3-c2', 'world_history_culture', 'GK-WH-003', 'UNESCO', 'cds_level', 'The monolithic Kailasa Temple (Cave 16) at Ellora was built under which dynasty?', ['Pallavas', 'Rashtrakutas', 'Guptas', 'Chandellas'], 'B', 'Rashtrakuta King Krishna I commissioned the rock-cut Kailasa Temple in the 8th century CE.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Group Dances Geographically', method: 'Kerala has TWO (Kathakali, Mohiniyattam); Northeast has TWO (Manipuri, Sattriya).', whenToUse: 'State-matching MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Chaitya (prayer hall) with Vihara (monk residence).', correction: 'Chaitya = worship/stupa hall; Vihara = living quarters.' },
  ],
  part18ChapterTest: [
    makeGkQ('wh3-t1', 'world_history_culture', 'GK-WH-003', 'Dances', 'beginner', 'Kuchipudi classical dance originated in:', ['Tamil Nadu', 'Andhra Pradesh', 'Karnataka', 'Odisha'], 'B', 'Kuchipudi takes its name from a village in Andhra Pradesh.'),
    makeGkQ('wh3-t2', 'world_history_culture', 'GK-WH-003', 'Architecture', 'intermediate', 'Which temple is famed as the "Black Pagoda"?', ['Lingaraja Temple', 'Konark Sun Temple', 'Brihadeeswara Temple', 'Meenakshi Temple'], 'B', 'Konark Sun Temple in Odisha was nicknamed the Black Pagoda by sailors.'),
    makeGkQ('wh3-t3', 'world_history_culture', 'GK-WH-003', 'Paintings', 'intermediate', 'Madhubani (Mithila) folk painting comes from:', ['Gujarat', 'Bihar', 'Assam', 'Kerala'], 'B', 'Madhubani painting is rooted in Bihar’s Mithila region.'),
    makeGkQ('wh3-t4', 'world_history_culture', 'GK-WH-003', 'Caves', 'cds_level', 'Which cave site features famous Buddhist mural paintings depicting Jataka tales?', ['Ajanta', 'Bhimbetka', 'Elephanta', 'Barabar'], 'A', 'Ajanta (Maharashtra) preserves exquisite Buddhist murals illustrating Jataka stories.'),
    makeGkQ('wh3-t5', 'world_history_culture', 'GK-WH-003', 'UNESCO', 'cds_level', 'Which group of sites were among the very first in India inscribed on the UNESCO World Heritage List (1983)?', ['Taj Mahal, Agra Fort, Ajanta & Ellora', 'Hampi, Konark & Kaziranga', 'Dholavira & Ramappa', 'Jaipur City & Nalanda'], 'A', 'All four (Taj Mahal, Agra Fort, Ajanta, Ellora) entered the list in 1983.'),
  ],
  part19RevisionNotes: [
    'Nagara (North, curvilinear shikhara), Dravida (South, gopuram + vimana), Vesara (Deccan hybrid).',
    'Ajanta (Buddhist murals); Ellora (Buddhist + Hindu + Jain, Kailasa by Rashtrakutas).',
    '8 classical dances: Bharatanatyam, Kathak, Kathakali, Mohiniyattam, Kuchipudi, Odissi, Manipuri, Sattriya.',
  ],
  part20RecommendedNext: { title: 'Physical Geography of India: Himalayas, Plains & Peninsula', targetSlug: 'india-physiography-himalayas-peninsula', reason: 'Transitions into Indian Geography — another top CDS scoring branch.' },
};
