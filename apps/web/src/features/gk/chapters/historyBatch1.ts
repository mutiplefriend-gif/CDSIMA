import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const INDUS_VEDIC_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IH-001',
  slug: 'indus-valley-and-vedic',
  branch: 'indian_history',
  branchLabel: 'Indian History',
  title: 'Indus Valley Civilization & Vedic Period',
  classification: 'official',
  sourceReferences: ['NCERT Class VI Our Pasts I', 'NCERT Class XII Themes in Indian History Part I'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Indian civilisation begins with two contrasting foundations: the urban, trade-oriented Indus Valley Civilization (Harappan culture, c. 2600–1900 BCE mature phase) and the rural, pastoral Vedic Age (c. 1500–600 BCE) that produced the Vedas, Varna framework, and early philosophies.',
  part2Prerequisites: ['None required — start from basic BCE/CE timeline reading.'],
  part3LearningObjectives: [
    'Match key Harappan sites (Harappa, Mohenjo-daro, Lothal, Dholavira, Kalibangan) with their rivers and finds.',
    'Recognise core features of Harappan urban planning, seals, trade, and script status.',
    'Contrast Early Vedic (Rigvedic) and Later Vedic society, economy, polity, and religion.',
  ],
  part4Theory: [
    'Harappan cities followed a remarkable grid street plan with burnt-brick houses, covered drainage, and a two-part layout (raised Citadel in the west, Lower Town in the east). Dholavira uniquely had a three-tier town plan and stone water reservoirs. The Harappan script is pictographic, written mostly right-to-left (boustrophedon on longer seals), and remains undeciphered.',
    'Harappans mastered bronze metallurgy (copper + tin), cotton textiles, and maritime trade with Mesopotamia (called "Meluhha" in Mesopotamian records). Iron and horses were NOT standard features of mature Harappan urban life.',
    'The Rigvedic Age (c. 1500–1000 BCE) centred on the Sapta Sindhu (Punjab/northwest) with pastoral cattle wealth, egalitarian assemblies (Sabha, Samiti), and nature deities (Indra, Agni, Varuna). In the Later Vedic Age (c. 1000–600 BCE), iron tools helped clear the Ganga–Yamuna doab, shifting society to settled agriculture, hereditary kingship, rigid Varna, and rituals centred on Prajapati, Vishnu, and Shiva.',
  ],
  part5Definitions: [
    { term: 'Citadel', definition: 'Elevated western platform in Harappan cities holding public structures like the Great Bath or granaries.', hindiTip: 'ऊँचा पश्चिमी भाग (दुर्ग) जहाँ सार्वजनिक भवन होते थे।' },
    { term: 'Boustrophedon', definition: 'Writing direction alternating right-to-left and left-to-right across successive lines.' },
    { term: 'Sabha & Samiti', definition: 'Early Vedic tribal assemblies — Sabha (smaller council of elders) and Samiti (broader assembly).' },
  ],
  part6CoreConcepts: [
    { heading: 'Urban Harappan vs Rural Vedic', explanation: 'Harappans: burnt-brick cities, trade, drainage, mother goddess/Pashupati-like seals, bronze. Vedic: wooden/mud settlements, pastoral-to-agrarian shift, hymns, iron in Later Vedic phase.' },
    { heading: 'Four Vedas & Their Roles', explanation: 'Rigveda (hymns of praise; Gayatri Mantra in Mandala III), Samaveda (musical chants), Yajurveda (sacrificial prose/formulas), Atharvaveda (spells, medicine & folk wisdom).' },
  ],
  part7ImportantFacts: [
    { fact: 'Great Bath & Dancing Girl (bronze)', context: 'Found at Mohenjo-daro (Indus river, Sindh).' },
    { fact: 'Lothal Dockyard (Gujarat, Bhogava river)', context: 'Proves mature Harappan maritime trade; also yielded rice husk and fire altars.' },
    { fact: 'Dholavira (Gujarat, Rann of Kutch)', context: 'UNESCO World Heritage site famed for giant signboard inscription and water harvesting.' },
    { fact: 'Satyameva Jayate', context: 'India’s national motto comes from the Mundaka Upanishad.' },
  ],
  part8Classifications: [
    {
      title: 'Key Harappan Sites & Archaeological Finds',
      headers: ['Site', 'River', 'Present Location', 'Signature Finds'],
      rows: [
        ['Harappa', 'Ravi', 'Punjab (Pakistan)', 'Granaries, coffin burial, sandstone torso'],
        ['Mohenjo-daro', 'Indus', 'Sindh (Pakistan)', 'Great Bath, Great Granary, bronze Dancing Girl, Pashupati seal'],
        ['Lothal', 'Bhogava', 'Gujarat', 'Dockyard, bead-making, fire altars'],
        ['Kalibangan', 'Ghaggar', 'Rajasthan', 'Ploughed field, fire altars, mud-brick houses'],
        ['Dholavira', 'Luni basin', 'Gujarat', '3-part city, stone reservoirs, 10-sign inscription'],
      ],
    },
    {
      title: 'Early Vedic vs Later Vedic',
      headers: ['Aspect', 'Rigvedic (1500–1000 BCE)', 'Later Vedic (1000–600 BCE)'],
      rows: [
        ['Region', 'Sapta Sindhu', 'Ganga–Yamuna Doab'],
        ['Economy', 'Pastoral (cattle = wealth)', 'Settled agriculture + Iron'],
        ['Varna', 'Flexible, occupation-based', 'Rigid, birth-based'],
        ['Chief Deities', 'Indra, Agni, Varuna', 'Prajapati, Vishnu, Rudra'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Early Indian Timeline (Harappan to Later Vedic)',
    items: [
      { marker: 'c. 2600–1900 BCE', detail: 'Mature Harappan urban phase (Indus Valley Civilization).' },
      { marker: 'c. 1900–1300 BCE', detail: 'Late Harappan decline and regionalisation.' },
      { marker: 'c. 1500–1000 BCE', detail: 'Early Vedic / Rigvedic period (composition of Rigveda).' },
      { marker: 'c. 1000–600 BCE', detail: 'Later Vedic period (iron use, Upanishads, Janapadas).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Identifying a Harappan metal misconception',
      prompt: 'Which metal was UNKNOWN to mature Harappan people: Copper, Tin, Gold, or Iron?',
      steps: ['Harappan age = Bronze Age (Copper + Tin).', 'Gold and silver were used for ornaments.', 'Iron appears clearly in India later (c. 1000 BCE onward).'],
      answer: 'Iron',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ih1-b1', 'indian_history', 'GK-IH-001', 'IVC Sites', 'beginner', 'Which Harappan site is famous for its dockyard?', ['Harappa', 'Lothal', 'Kalibangan', 'Banawali'], 'B', 'Lothal in Gujarat (on the Bhogava river) featured a brick-built tidal dockyard.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ih1-i1', 'indian_history', 'GK-IH-001', 'Vedas', 'intermediate', 'The motto "Satyameva Jayate" is taken from which ancient text?', ['Rigveda', 'Kathopanishad', 'Mundaka Upanishad', 'Yajurveda'], 'C', 'Mundaka Upanishad contains "Satyameva Jayate" (Truth alone triumphs).'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ih1-a1', 'indian_history', 'GK-IH-001', 'IVC Planning', 'advanced', 'Which Harappan city was uniquely divided into THREE parts (Citadel, Middle Town, Lower Town) instead of two?', ['Mohenjo-daro', 'Dholavira', 'Chanhudaro', 'Ropar'], 'B', 'Dholavira in Rann of Kutch had a unique three-part layout and advanced water reservoirs.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ih1-c1', 'indian_history', 'GK-IH-001', 'Harappan Economy', 'cds_level', 'Which statement about the Indus Valley Civilization is NOT correct?', ['People worshipped natural/fertility symbols.', 'They maintained trade contacts with Mesopotamia.', 'Iron ploughshares were widely used by Harappan farmers.', 'Their script remains undeciphered.'], 'C', 'Mature Harappans belonged to the Bronze Age and did not use iron ploughshares (Kalibangan shows wooden-ploughed furrows).'),
    makeGkQ('ih1-c2', 'indian_history', 'GK-IH-001', 'Vedic Polity', 'cds_level', 'In Rigvedic India, the term "Gavishti" literally meant:', ['Search for cows (often synonymous with battle)', 'Tax on iron tools', 'Assembly of village priests', 'Maritime expedition'], 'A', 'Because cattle were the main wealth measure, "Gavishti" (search for cows) also came to mean battle/conflict.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Eliminate Iron & Horses for IVC', method: 'Reject any statement claiming widespread iron tools, temples, or cavalry warfare in mature Harappa.', whenToUse: 'CDS statement-based IVC MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Kalibangan (Rajasthan) with Lothal (Gujarat).', correction: 'Lothal = dockyard (Gujarat coast); Kalibangan = ploughed field & black bangles (Rajasthan).' },
  ],
  part18ChapterTest: [
    makeGkQ('ih1-t1', 'indian_history', 'GK-IH-001', 'IVC Rivers', 'beginner', 'Mohenjo-daro is located on the banks of which river?', ['Ravi', 'Indus', 'Sutlej', 'Ghaggar'], 'B', 'Mohenjo-daro lies on the Indus river; Harappa lies on the Ravi.'),
    makeGkQ('ih1-t2', 'indian_history', 'GK-IH-001', 'Vedas', 'intermediate', 'Which Veda is primarily associated with melodies and chants?', ['Rigveda', 'Samaveda', 'Yajurveda', 'Atharvaveda'], 'B', 'Samaveda is the Veda of musical chants and melodies.'),
    makeGkQ('ih1-t3', 'indian_history', 'GK-IH-001', 'IVC Trade', 'intermediate', 'Mesopotamian texts referred to the Indus region as:', ['Magan', 'Dilmun', 'Meluhha', 'Kamboja'], 'C', 'Dilmun = Bahrain, Magan = Oman, Meluhha = Indus Valley.'),
    makeGkQ('ih1-t4', 'indian_history', 'GK-IH-001', 'Later Vedic', 'cds_level', 'The Gayatri Mantra is addressed to deity Savitri in which Mandala of the Rigveda?', ['Mandala I', 'Mandala III', 'Mandala VII', 'Mandala X'], 'B', 'Mandala III (composed by sage Vishwamitra) contains the Gayatri Mantra.'),
    makeGkQ('ih1-t5', 'indian_history', 'GK-IH-001', 'IVC Finds', 'cds_level', 'Which Harappan site lacked a Citadel entirely?', ['Harappa', 'Mohenjo-daro', 'Chanhudaro', 'Lothal'], 'C', 'Chanhudaro (industrial bead-making centre in Sindh) is the only major Harappan site without a citadel.'),
  ],
  part19RevisionNotes: [
    'Harappa (Ravi), Mohenjo-daro (Indus), Lothal (Bhogava, dockyard), Dholavira (3-part, reservoirs), Kalibangan (ploughed field).',
    'No iron, no deciphered script, no major stone temples in mature IVC.',
    'Rigveda = Mandala III (Gayatri), Mandala X (Purusha Sukta); Mundaka Upanishad = Satyameva Jayate.',
  ],
  part20RecommendedNext: { title: 'Buddhism, Jainism, Mahajanapadas & Mauryan Empire', targetSlug: 'buddhism-jainism-mauryas', reason: 'Continues chronologically into India’s 6th-century BCE philosophical boom and first empire.' },
};

export const BUDDHISM_MAURYAS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IH-002',
  slug: 'buddhism-jainism-mauryas',
  branch: 'indian_history',
  branchLabel: 'Indian History',
  title: 'Buddhism, Jainism, Mahajanapadas & Mauryan Empire',
  classification: 'official',
  sourceReferences: ['NCERT Class VI Our Pasts I', 'NCERT Class XII Themes in Indian History Part I'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'The 6th century BCE witnessed a second urbanisation in the Ganga valley, producing two major heterodox philosophies (Jainism and Buddhism), 16 Mahajanapadas dominated by Magadha, and India’s first pan-subcontinental empire — the Mauryas.',
  part2Prerequisites: ['Indus Valley Civilization & Vedic Period (GK-IH-001).'],
  part3LearningObjectives: [
    'Compare Jain and Buddhist core doctrines, sects, and councils accurately.',
    'Explain why Magadha emerged strongest among the 16 Mahajanapadas.',
    'Master Mauryan administration, Arthashastra, Megasthenes’ Indica, and Ashokan edicts.',
  ],
  part4Theory: [
    'Jainism counts 24 Tirthankaras (1st: Rishabhanatha, 23rd: Parshvanatha, 24th: Vardhamana Mahavira). It teaches Triratnas (Right Faith, Right Knowledge, Right Conduct) and Five Vows (Ahimsa, Satya, Asteya, Aparigraha, plus Brahmacharya added by Mahavira). Later it split into Digambara (sky-clad) and Shwetambara (white-clad).',
    'Gautama Buddha (Siddhartha, born at Lumbini; Enlightenment at Bodh Gaya; First Sermon at Sarnath; Mahaparinirvana at Kushinagar) taught the Four Noble Truths and the Eightfold Path (Middle Way). Four Buddhist Councils shaped the Sangha and led to Hinayana/Mahayana divisions.',
    'Chandragupta Maurya founded the Mauryan Empire (c. 321 BCE) with Chanakya (Kautilya, author of Arthashastra). Bindusara followed, and Ashoka transformed imperial policy after the Kalinga War (261 BCE) into Dhamma, inscribed in Prakrit (mostly Brahmi script; Kharosthi in NW; Greek/Aramaic in Afghanistan).',
  ],
  part5Definitions: [
    { term: 'Dhamma (Ashoka)', definition: 'Ethical civic code stressing non-violence, religious tolerance, respect for elders, and humane treatment.', hindiTip: 'धम्म कोई अलग धर्म नहीं, बल्कि नैतिक और सहिष्णु आचार संहिता थी।' },
    { term: 'Mahajanapada', definition: 'One of 16 large territorial states/republics in northern India around 600 BCE.' },
    { term: 'Dharmachakrapravartana', definition: 'Buddha’s first sermon ("Turning of the Wheel of Law") at Sarnath.' },
  ],
  part6CoreConcepts: [
    { heading: 'Why Magadha Won', explanation: 'Rich iron ore (Jharkhand), fertile Gangetic plains, strategic hill-ringed capitals (Rajagriha then Pataliputra on rivers), war elephants, and ambitious rulers (Bimbisara, Ajatashatru, Mahapadma Nanda).' },
    { heading: 'Saptanga Theory (Arthashastra)', explanation: 'Kautilya defined 7 limbs of a state: Swami (king), Amatya (ministers), Janapada (territory/people), Durga (fort), Kosha (treasury), Danda (army), Mitra (ally).' },
  ],
  part7ImportantFacts: [
    { fact: 'James Prinsep (1837)', context: 'Deciphered Brahmi and Kharosthi scripts on Ashokan edicts.' },
    { fact: 'Maski & Gujarra edicts', context: 'Explicitly name Ashoka (unlike most edicts using "Devanampiya Piyadassi").' },
    { fact: 'Megasthenes’ Indica', context: 'Greek ambassador at Chandragupta’s court describing Pataliputra’s 6 municipal committees.' },
    { fact: 'Thirteenth Major Rock Edict', context: 'Records the horrors and remorse of the Kalinga War (261 BCE).' },
  ],
  part8Classifications: [
    {
      title: 'Four Buddhist Councils',
      headers: ['Council', 'Place', 'Patron', 'Key Outcome'],
      rows: [
        ['1st (483 BCE)', 'Rajagriha', 'Ajatashatru', 'Sutta & Vinaya Pitaka compiled'],
        ['2nd (383 BCE)', 'Vaishali', 'Kalashoka', 'Sthaviravadins vs Mahasanghikas split'],
        ['3rd (250 BCE)', 'Pataliputra', 'Ashoka', 'Abhidhamma Pitaka; missionaries sent abroad'],
        ['4th (1st c. CE)', 'Kundalvana (Kashmir)', 'Kanishka', 'Hinayana & Mahayana division'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Key Events from Mahavira/Buddha to Mauryan Decline',
    items: [
      { marker: 'c. 563–483 BCE', detail: 'Traditional lifetime of Gautama Buddha.' },
      { marker: '326 BCE', detail: 'Alexander’s Battle of Hydaspes against Porus.' },
      { marker: '321 BCE', detail: 'Chandragupta Maurya establishes the Mauryan Empire.' },
      { marker: '261 BCE', detail: 'Kalinga War — Ashoka adopts Dhamma.' },
      { marker: '185 BCE', detail: 'Last Mauryan ruler Brihadratha overthrown by Pushyamitra Shunga.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Matching Buddhist site with life event',
      prompt: 'Where did Buddha deliver his first sermon?',
      steps: ['Birth = Lumbini; Enlightenment = Bodh Gaya.', 'First sermon = Sarnath (Deer Park, near Varanasi).', 'Death = Kushinagar.'],
      answer: 'Sarnath',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ih2-b1', 'indian_history', 'GK-IH-002', 'Jainism', 'beginner', 'Who was the 24th and last Tirthankara of Jainism?', ['Rishabhanatha', 'Parshvanatha', 'Vardhamana Mahavira', 'Bhadrabahu'], 'C', 'Vardhamana Mahavira was the 24th Tirthankara; Parshvanatha was the 23rd.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ih2-i1', 'indian_history', 'GK-IH-002', 'Ashokan Edicts', 'intermediate', 'Which Major Rock Edict of Ashoka describes the Kalinga War?', ['Rock Edict I', 'Rock Edict VII', 'Rock Edict XIII', 'Rock Edict XIV'], 'C', 'Major Rock Edict XIII expresses remorse over Kalinga casualties and champions Dhamma-vijaya.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ih2-a1', 'indian_history', 'GK-IH-002', 'Buddhist Councils', 'advanced', 'The split between Hinayana and Mahayana Buddhism crystallised during which Buddhist Council?', ['First', 'Second', 'Third', 'Fourth'], 'D', 'The Fourth Council in Kashmir under Kushana ruler Kanishka marked the formal Hinayana/Mahayana split.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ih2-c1', 'indian_history', 'GK-IH-002', 'Ashokan Scripts', 'cds_level', 'Most Ashokan inscriptions across India are written in which language and script?', ['Sanskrit / Devanagari', 'Prakrit / Brahmi', 'Pali / Kharosthi', 'Tamil / Grantha'], 'B', 'Most Ashokan edicts used Prakrit language in Brahmi script; northwest used Kharosthi and Afghanistan used Greek/Aramaic.'),
    makeGkQ('ih2-c2', 'indian_history', 'GK-IH-002', 'Mauryan Administration', 'cds_level', 'In Mauryan governance, "Dhamma Mahamattas" were appointed by Ashoka to:', ['Collect land tax from peasants', 'Spread Dhamma and look after welfare of all sects', 'Command border cavalry regiments', 'Audit foreign sea trade'], 'B', 'Rock Edict V records the creation of Dhamma Mahamattas for moral welfare and inter-sect harmony.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Buddhist Council Mnemonic (R-V-P-K)', method: 'Places: Rajagriha → Vaishali → Pataliputra → Kundalvana. Patrons: A-K-A-K (Ajatashatru, Kalashoka, Ashoka, Kanishka).', whenToUse: 'Sequence and matching questions.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Jain Triratnas with Buddhist Three Jewels.', correction: 'Jain = Right Faith, Knowledge, Conduct. Buddhist = Buddha, Dhamma, Sangha.' },
  ],
  part18ChapterTest: [
    makeGkQ('ih2-t1', 'indian_history', 'GK-IH-002', 'Buddhism', 'beginner', 'Gautama Buddha attained enlightenment at:', ['Lumbini', 'Bodh Gaya', 'Sarnath', 'Kushinagar'], 'B', 'Buddha attained Bodhi beneath the Bodhi tree at Bodh Gaya.'),
    makeGkQ('ih2-t2', 'indian_history', 'GK-IH-002', 'Mauryas', 'intermediate', 'Who authored "Arthashastra"?', ['Megasthenes', 'Vishakhadatta', 'Kautilya (Chanakya)', 'Banabhatta'], 'C', 'Kautilya authored Arthashastra, the classical treatise on statecraft.'),
    makeGkQ('ih2-t3', 'indian_history', 'GK-IH-002', 'Epigraphy', 'intermediate', 'Who first deciphered the Brahmi script of Ashokan edicts in 1837?', ['Alexander Cunningham', 'James Prinsep', 'John Marshall', 'Max Müller'], 'B', 'James Prinsep deciphered Brahmi and Kharosthi in 1837.'),
    makeGkQ('ih2-t4', 'indian_history', 'GK-IH-002', 'Jainism', 'cds_level', 'Which vow among the five Jain Mahavratas was added by Mahavira?', ['Ahimsa', 'Satya', 'Asteya', 'Brahmacharya'], 'D', 'Parshvanatha taught four vows; Mahavira added the fifth vow, Brahmacharya (celibacy).'),
    makeGkQ('ih2-t5', 'indian_history', 'GK-IH-002', 'Mahajanapadas', 'cds_level', 'Which of the following Mahajanapadas was a Gana-Sangha (republic) rather than a monarchy?', ['Magadha', 'Kosala', 'Vajji', 'Avanti'], 'C', 'Vajji (capital Vaishali) and Malla were prominent oligarchic republics.'),
  ],
  part19RevisionNotes: [
    'Councils: R-V-P-K | A-K-A-K. Third under Ashoka; Fourth under Kanishka.',
    'Rock Edict XIII = Kalinga War; Maski/Gujarra = name "Ashoka"; Prinsep (1837) deciphered Brahmi.',
    'Buddhist 3 Jewels ≠ Jain Triratnas.',
  ],
  part20RecommendedNext: { title: 'Gupta Empire, Post-Gupta India & South Indian Kingdoms', targetSlug: 'gupta-post-gupta-south', reason: 'Explores India’s classical age and southern temple/maritime kingdoms.' },
};

export const GUPTA_SOUTH_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IH-003',
  slug: 'gupta-post-gupta-south',
  branch: 'indian_history',
  branchLabel: 'Indian History',
  title: 'Gupta Empire, Post-Gupta India & South Indian Kingdoms',
  classification: 'official',
  sourceReferences: ['NCERT Class VI Our Pasts I', 'NCERT Class XI Ancient India / Themes I'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'The Gupta Age (c. 320–550 CE) produced landmark achievements in mathematics, astronomy, Sanskrit literature, and sculpture. Meanwhile, South India flourished under the Sangam kingdoms (Chera, Chola, Pandya), Pallavas, Chalukyas, and later the Imperial Cholas.',
  part2Prerequisites: ['Buddhism, Jainism & Mauryan Empire (GK-IH-002).'],
  part3LearningObjectives: [
    'Match Gupta rulers (Chandragupta I, Samudragupta, Chandragupta II, Skandagupta) with key inscriptions and travellers.',
    'Recall major cultural, scientific, and literary landmarks of Gupta & Harshavardhana periods.',
    'Distinguish Sangam Age kingdoms, Pallavas, Chalukyas, Rashtrakutas, and Imperial Chola local governance.',
  ],
  part4Theory: [
    'Samudragupta’s conquests are immortalised in the Prayaga Prashasti (Allahabad Pillar inscription) composed by Harishena. Chandragupta II (Vikramaditya) defeated the Western Shakas and hosted Chinese pilgrim Fa-Hien. Kumaragupta founded Nalanda University; Skandagupta repelled early Huna invasions.',
    'Gupta science featured Aryabhata (Earth’s rotation, zero/place-value framework, pi approximation), Varahamihira (Brihat Samhita), and iron-smelting mastery visible in the rust-resistant Mehrauli Iron Pillar.',
    'Harshavardhana (capital Kannauj, c. 606–647 CE) was chronicled by Banabhatta (Harshacharita) and visited by Xuanzang (Hiuen Tsang), before being halted at the Narmada by Pulakeshin II (Chalukya). Far south, the Imperial Cholas (Rajaraja I, Rajendra I) built Brihadeeswara Temple, operated powerful navies across Southeast Asia, and ran celebrated village self-governance (Ur and Sabha, recorded in Uttaramerur inscriptions).',
  ],
  part5Definitions: [
    { term: 'Prashasti', definition: 'Eulogy inscription composed by a court poet praising a king’s lineage and military deeds.' },
    { term: 'Ur & Sabha (Chola)', definition: 'Village assemblies — Ur (common villagers) and Sabha (Brahmin landholders using lottery elections / Kudavolai).' },
  ],
  part6CoreConcepts: [
    { heading: 'Gupta Golden Age Nuance', explanation: 'Tremendous advances in Sanskrit literature (Kalidasa), astronomy, and temple building; yet urban trade declined slightly and land grants (agrahara) grew, initiating feudal tendencies.' },
    { heading: 'Three Sangam Kingdoms', explanation: 'Chera (Bow emblem, Kerala coast), Chola (Tiger emblem, Kaveri delta), Pandya (Fish emblem, Madurai).' },
  ],
  part7ImportantFacts: [
    { fact: 'Prayaga Prashasti', context: 'Composed by Harishena in Sanskrit praising Samudragupta.' },
    { fact: 'Uttaramerur Inscription', context: 'Details Chola village committee election rules (Kudavolai system).' },
    { fact: 'Aihole Inscription (Ravikirti)', context: 'Celebrates Pulakeshin II’s victory over Harshavardhana.' },
    { fact: 'Nalanda University', context: 'Founded during Kumaragupta I’s reign; flourished under Harsha and Palas.' },
  ],
  part8Classifications: [
    {
      title: 'Chinese Pilgrims to India',
      headers: ['Traveller', 'Reign / Period', 'Key Contribution'],
      rows: [
        ['Fa-Hien', 'Chandragupta II (early 5th c. CE)', 'Described prosperous Gupta society & Buddhist sites'],
        ['Xuanzang (Hiuen Tsang)', 'Harshavardhana (7th c. CE)', 'Studied at Nalanda; wrote Si-Yu-Ki'],
        ['I-Tsing', 'Late 7th c. CE', 'Recorded monastic discipline & Nalanda life'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Classical & Early Medieval Dynastic Sequence',
    items: [
      { marker: '319–320 CE', detail: 'Gupta Era begins under Chandragupta I.' },
      { marker: 'c. 335–375 CE', detail: 'Samudragupta’s conquests (Prayaga Prashasti).' },
      { marker: '606–647 CE', detail: 'Harshavardhana rules North India from Kannauj.' },
      { marker: '985–1044 CE', detail: 'Peak Imperial Cholas: Rajaraja I & Rajendra I.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Matching inscription and king',
      prompt: 'Which Chalukya king stopped Harshavardhana’s southward advance?',
      steps: ['Harsha marched south to the Narmada river.', 'Pulakeshin II (Badami Chalukya) defeated him — recorded in Aihole inscription by Ravikirti.'],
      answer: 'Pulakeshin II',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ih3-b1', 'indian_history', 'GK-IH-003', 'Gupta Era', 'beginner', 'Who composed the Prayaga Prashasti (Allahabad Pillar inscription) describing Samudragupta?', ['Kalidasa', 'Harishena', 'Banabhatta', 'Ravikirti'], 'B', 'Harishena was Samudragupta’s court poet and minister.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ih3-i1', 'indian_history', 'GK-IH-003', 'Cholas', 'intermediate', 'The famous Brihadeeswara Temple at Thanjavur was built by:', ['Rajendra I', 'Rajaraja I', 'Narasimhavarman I', 'Pulakeshin II'], 'B', 'Rajaraja I completed the Brihadeeswara (Rajarajeshvara) temple around 1010 CE.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ih3-a1', 'indian_history', 'GK-IH-003', 'Sangam', 'advanced', 'What were the respective royal emblems of the Cheras, Cholas, and Pandyas?', ['Bow, Tiger, Fish', 'Fish, Bow, Tiger', 'Tiger, Fish, Lion', 'Lion, Bow, Bull'], 'A', 'Chera = Bow, Chola = Tiger, Pandya = Fish (carp).'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ih3-c1', 'indian_history', 'GK-IH-003', 'Chola Governance', 'cds_level', 'The Uttaramerur inscription from Parantaka I’s reign is chiefly celebrated for detailing:', ['Naval trade with Srivijaya', 'Village self-governance and committee elections', 'Land tax rates in silver coins', 'Buddhist monastic curricula'], 'B', 'Uttaramerur details eligibility, disqualifications, and lottery (Kudavolai) election of village Sabha committees.'),
    makeGkQ('ih3-c2', 'indian_history', 'GK-IH-003', 'Post-Gupta', 'cds_level', 'Who wrote "Harshacharita", the biography of Harshavardhana?', ['Xuanzang', 'Banabhatta', 'Kalhana', 'Dandin'], 'B', 'Banabhatta authored Harshacharita and Kadambari.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Inscription → Poet → King Triad', method: 'Link Prayaga→Harishena→Samudragupta and Aihole→Ravikirti→Pulakeshin II.', whenToUse: 'Matching MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Mixing up Fa-Hien (Chandragupta II) and Xuanzang (Harshavardhana).', correction: 'F comes before X chronologically → Fa-Hien = Gupta, Xuanzang = Harsha.' },
  ],
  part18ChapterTest: [
    makeGkQ('ih3-t1', 'indian_history', 'GK-IH-003', 'Education', 'beginner', 'Ancient Nalanda University was originally founded during the reign of:', ['Samudragupta', 'Kumaragupta I', 'Harshavardhana', 'Ashoka'], 'B', 'Kumaragupta I founded Nalanda in modern Bihar.'),
    makeGkQ('ih3-t2', 'indian_history', 'GK-IH-003', 'Gupta Science', 'intermediate', 'Who authored "Brihat Samhita"?', ['Aryabhata', 'Varahamihira', 'Sushruta', 'Charaka'], 'B', 'Varahamihira authored the encyclopaedic Brihat Samhita.'),
    makeGkQ('ih3-t3', 'indian_history', 'GK-IH-003', 'Cholas', 'intermediate', 'Which Chola ruler assumed the title "Gangaikonda" after leading an expedition to the Ganga?', ['Rajaraja I', 'Rajendra I', 'Kulottunga I', 'Karikala'], 'B', 'Rajendra I built Gangaikonda Cholapuram to commemorate his northern campaign.'),
    makeGkQ('ih3-t4', 'indian_history', 'GK-IH-003', 'Pallavas', 'cds_level', 'The rock-cut Shore and Rathas temples of Mahabalipuram (Mamallapuram) are associated with:', ['Pallavas', 'Guptas', 'Rashtrakutas', 'Kakatiyas'], 'A', 'Pallava kings (notably Narasimhavarman I "Mamalla") built Mamallapuram monuments.'),
    makeGkQ('ih3-t5', 'indian_history', 'GK-IH-003', 'Literature', 'cds_level', 'Which play by Kalidasa narrates the love story of King Dushyanta and Shakuntala?', ['Meghaduta', 'Raghuvamsha', 'Abhijnanashakuntalam', 'Mudrarakshasa'], 'C', 'Abhijnanashakuntalam is Kalidasa’s most celebrated Sanskrit drama (Mudrarakshasa is by Vishakhadatta).'),
  ],
  part19RevisionNotes: [
    'Fa-Hien → Chandragupta II; Xuanzang → Harshavardhana.',
    'Prayaga Prashasti (Harishena/Samudragupta); Aihole (Ravikirti/Pulakeshin II); Uttaramerur (Chola local governance).',
    'Chera=Bow, Chola=Tiger, Pandya=Fish.',
  ],
  part20RecommendedNext: { title: 'Delhi Sultanate, Mughal Empire & Medieval Administration', targetSlug: 'delhi-sultanate-mughals', reason: 'Moves into the medieval imperial systems shaping North India.' },
};
