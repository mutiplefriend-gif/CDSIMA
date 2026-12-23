import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const SULTANATE_MUGHALS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IH-004',
  slug: 'delhi-sultanate-mughals',
  branch: 'indian_history',
  branchLabel: 'Indian History',
  title: 'Delhi Sultanate, Mughal Empire & Medieval Administration',
  classification: 'official',
  sourceReferences: ['NCERT Class VII Our Pasts II', 'NCERT Class XII Themes in Indian History Part II'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Spanning 1206–1707 CE, the Delhi Sultanate and Mughal Empire introduced distinctive administrative systems (Iqta, market controls, Mansabdari, Jagirdari), revenue reforms, and iconic Indo-Islamic architecture that shaped medieval India.',
  part2Prerequisites: ['Gupta & Post-Gupta India (GK-IH-003).'],
  part3LearningObjectives: [
    'Sequence the 5 Delhi Sultanate dynasties and recall major reforms of Alauddin Khalji and Muhammad bin Tughlaq.',
    'Master the major Mughal battles (Panipat I/II, Khanwa, Haldighati) and Akbar’s administrative framework.',
    'Compare Iqta, Mansabdari, and Zabti revenue systems clearly.',
  ],
  part4Theory: [
    'The Delhi Sultanate (1206–1526) comprised five dynasties: Slave/Mamluk (Qutb-ud-din Aibak, Iltutmish, Razia, Balban), Khalji (Alauddin Khalji’s market price controls & standing army), Tughlaq (MBT’s token currency & Daulatabad move; Firoz Shah’s canals), Sayyid, and Lodi (Ibrahim Lodi defeated in 1526).',
    'Babur founded the Mughal Empire after the First Battle of Panipat (1526). Sher Shah Suri (brief Sur interregnum, 1540–1555) issued the silver Rupiya and strengthened the Grand Trunk Road. Akbar (1556–1605) built a durable empire via Din-i-Ilahi / Sulh-i-Kul tolerance, Zabti/Dahsala revenue (Todar Mal), and the Mansabdari ranking system (Zat = personal rank, Sawar = cavalry quota).',
    'Jahangir fostered Mughal painting; Shah Jahan ushered in peak marble architecture (Taj Mahal, Red Fort, Jama Masjid); Aurangzeb expanded territory to its widest extent while facing prolonged Deccan, Maratha, Sikh, and Rajput resistance.',
  ],
  part5Definitions: [
    { term: 'Iqta System', definition: 'Sultanate revenue assignment given to officers (Muqtis/Iqtadars) in lieu of cash salary to maintain troops.' },
    { term: 'Mansabdari', definition: 'Akbar’s dual civil-military grading system using Zat (rank/salary) and Sawar (cavalrymen to maintain).' },
    { term: 'Sulh-i-Kul', definition: 'Akbar’s principle of "universal peace" and impartial harmony across religions.' },
  ],
  part6CoreConcepts: [
    { heading: 'Alauddin Khalji vs MBT', explanation: 'Alauddin: successful strict market controls (Diwan-i-Riyasat), horse branding (Dagh), soldier roll (Chehra). MBT: bold experiments (token copper currency, Doab tax, capital shift) that stumbled in execution.' },
    { heading: 'Key Battles Timeline', explanation: '1526 First Panipat (Babur vs Ibrahim Lodi); 1527 Khanwa (Babur vs Rana Sanga); 1556 Second Panipat (Akbar/Bairam Khan vs Hemu); 1576 Haldighati (Mughals vs Maharana Pratap).' },
  ],
  part7ImportantFacts: [
    { fact: 'Qutb Minar', context: 'Begun by Qutb-ud-din Aibak, completed by Iltutmish (later repaired by Firoz Shah Tughlaq).' },
    { fact: 'Ibn Battuta', context: 'Moroccan traveller who visited India during Muhammad bin Tughlaq’s reign and wrote Rihla.' },
    { fact: 'Zabt / Dahsala System', context: 'Developed by Akbar’s finance minister Raja Todar Mal based on 10-year crop average.' },
    { fact: 'Grand Trunk Road & Rupiya', context: 'Standardised by Sher Shah Suri (who defeated Humayun at Chausa 1539 & Kannauj 1540).' },
  ],
  part8Classifications: [
    {
      title: 'Five Dynasties of the Delhi Sultanate (Order: S-K-T-S-L)',
      headers: ['Dynasty', 'Period', 'Founder / Key Ruler'],
      rows: [
        ['Slave (Mamluk)', '1206–1290', 'Qutb-ud-din Aibak / Iltutmish / Balban'],
        ['Khalji', '1290–1320', 'Jalaluddin / Alauddin Khalji'],
        ['Tughlaq', '1320–1414', 'Ghiyasuddin / MBT / Firoz Shah'],
        ['Sayyid', '1414–1451', 'Khizr Khan'],
        ['Lodi', '1451–1526', 'Bahlul Lodi / Sikandar / Ibrahim Lodi'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Sultanate & Mughal Core Chronology',
    items: [
      { marker: '1206 CE', detail: 'Delhi Sultanate established under Qutb-ud-din Aibak.' },
      { marker: '1398 CE', detail: 'Timur invades Delhi during Tughlaq rule.' },
      { marker: '1526 CE', detail: 'First Battle of Panipat — Babur founds Mughal Empire.' },
      { marker: '1540–1555 CE', detail: 'Sur Dynasty (Sher Shah Suri); Humayun exiled then returns.' },
      { marker: '1556–1605 CE', detail: 'Akbar consolidates Mughal Empire (Panipat II, Mansabdari, Ibadat Khana).' },
      { marker: '1707 CE', detail: 'Death of Aurangzeb marks onset of Mughal decline.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Zat vs Sawar in Mansabdari',
      prompt: 'In Akbar’s Mansabdari system, what did the "Sawar" rank indicate?',
      steps: ['Zat = personal status and salary grade.', 'Sawar = number of mounted cavalrymen (horsemen) required to maintain.'],
      answer: 'Number of cavalrymen to maintain',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ih4-b1', 'indian_history', 'GK-IH-004', 'Panipat', 'beginner', 'The First Battle of Panipat (1526) was fought between Babur and:', ['Rana Sanga', 'Ibrahim Lodi', 'Hemu', 'Sher Shah Suri'], 'B', 'Babur defeated Ibrahim Lodi using artillery/tulughma tactics in 1526.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ih4-i1', 'indian_history', 'GK-IH-004', 'Travellers', 'intermediate', 'The Moroccan traveller Ibn Battuta arrived in India during the reign of:', ['Alauddin Khalji', 'Muhammad bin Tughlaq', 'Balban', 'Akbar'], 'B', 'MBT appointed Ibn Battuta Qazi of Delhi; he recorded his travels in "Rihla".'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ih4-a1', 'indian_history', 'GK-IH-004', 'Sultanate Reforms', 'advanced', 'Who introduced the practices of "Dagh" (branding of horses) and "Chehra" (descriptive roll of soldiers)?', ['Balban', 'Alauddin Khalji', 'Firoz Shah Tughlaq', 'Sikandar Lodi'], 'B', 'Alauddin Khalji instituted Dagh and Chehra to prevent fraud in his permanent standing army.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ih4-c1', 'indian_history', 'GK-IH-004', 'Akbar Revenue', 'cds_level', 'Under Akbar’s "Dahsala" (Zabti) revenue system designed by Todar Mal, land tax was calculated using:', ['A flat tax regardless of crop yield', 'Average produce and prices over the preceding 10 years', 'Voluntary tribute by zamindars', 'Silver weight of village livestock'], 'B', 'Dahsala averaged 10-year crop yields and prices, collecting roughly one-third as the state’s share in cash.'),
    makeGkQ('ih4-c2', 'indian_history', 'GK-IH-004', 'Sufi / Bhakti / Architecture', 'cds_level', 'Pietra dura (inlaid semi-precious stones in marble) reached its zenith in India during the reign of:', ['Babur', 'Akbar', 'Shah Jahan', 'Aurangzeb'], 'C', 'Shah Jahan perfected white-marble pietra dura inlay (Taj Mahal, Diwan-i-Khas).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Dynasty Order Hook: S-K-T-S-L', method: 'Slave → Khalji → Tughlaq → Sayyid → Lodi (1206 → 1526).', whenToUse: 'Chronological arrangement MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Crediting Akbar with introducing the silver "Rupiya".', correction: 'Sher Shah Suri first standardised the silver Rupiya (178 grains); Mughals adopted it.' },
  ],
  part18ChapterTest: [
    makeGkQ('ih4-t1', 'indian_history', 'GK-IH-004', 'Sultanate', 'beginner', 'Who was the only female Sultan to sit on the throne of Delhi?', ['Chand Bibi', 'Razia Sultan', 'Nur Jahan', 'Rani Durgavati'], 'B', 'Razia Sultan (daughter of Iltutmish) ruled from 1236 to 1240 CE.'),
    makeGkQ('ih4-t2', 'indian_history', 'GK-IH-004', 'Mughals', 'intermediate', 'The Second Battle of Panipat (1556) pitted Akbar’s forces against:', ['Rana Sanga', 'Hemu', 'Ibrahim Lodi', 'Ahmad Shah Abdali'], 'B', 'Bairam Khan led Mughal forces to defeat Hemu in 1556.'),
    makeGkQ('ih4-t3', 'indian_history', 'GK-IH-004', 'Administration', 'intermediate', 'Who initiated the policy of "Blood and Iron" and introduced Sijda & Paibos at the Delhi court?', ['Iltutmish', 'Balban', 'Alauddin Khalji', 'Bahlul Lodi'], 'B', 'Ghiyasuddin Balban asserted absolute royal prestige through Sijda and Paibos.'),
    makeGkQ('ih4-t4', 'indian_history', 'GK-IH-004', 'Literature', 'cds_level', 'Abul Fazl authored which celebrated chronicle of Akbar’s reign?', ['Baburnama', 'Akbarnama (including Ain-i-Akbari)', 'Tuzuk-i-Jahangiri', 'Humayunama'], 'B', 'Abul Fazl wrote Akbarnama (whose third volume is Ain-i-Akbari).'),
    makeGkQ('ih4-t5', 'indian_history', 'GK-IH-004', 'Sur Dynasty', 'cds_level', 'Sher Shah Suri defeated Humayun decisively in the Battles of:', ['Panipat and Khanwa', 'Chausa (1539) and Kannauj/Bilgram (1540)', 'Haldighati and Talikota', 'Samugarh and Dharmat'], 'B', 'Sher Shah’s wins at Chausa and Kannauj forced Humayun into 15 years of exile.'),
  ],
  part19RevisionNotes: [
    'Sultanate order: S-K-T-S-L (1206–1526).',
    'Alauddin = Dagh/Chehra + market control; MBT = token currency + Ibn Battuta.',
    'Akbar = Mansabdari (Zat/Sawar), Dahsala (Todar Mal), Sulh-i-Kul; Sher Shah = Rupiya & GT Road.',
  ],
  part20RecommendedNext: { title: 'Bhakti & Sufi Movements, Vijayanagara & Marathas', targetSlug: 'bhakti-sufi-marathas', reason: 'Covers devotional harmony and the major Deccan and Maratha powers.' },
};

export const BHAKTI_MARATHAS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IH-005',
  slug: 'bhakti-sufi-marathas',
  branch: 'indian_history',
  branchLabel: 'Indian History',
  title: 'Bhakti & Sufi Movements, Vijayanagara & Marathas',
  classification: 'official',
  sourceReferences: ['NCERT Class VII Our Pasts II', 'NCERT Class XII Themes in Indian History Part II'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'While empires fought for territory, Bhakti saints and Sufi mystics reshaped Indian society through devotion, regional languages, and opposition to rigid caste barriers. Simultaneously, Vijayanagara dominated the South and Chhatrapati Shivaji Maharaj built the Maratha Swarajya.',
  part2Prerequisites: ['Delhi Sultanate & Mughal Empire (GK-IH-004).'],
  part3LearningObjectives: [
    'Distinguish Nirguna vs Saguna Bhakti saints and major Sufi Silsilas (Chishti, Suhrawardi).',
    'Recall Vijayanagara’s four dynasties, Krishnadevaraya, and Battle of Talikota (1565).',
    'Understand Shivaji’s Ashtapradhan council and Chauth/Sardeshmukhi revenue terms.',
  ],
  part4Theory: [
    'Bhakti originated in South India with Tamil Alvars (Vaishnava) and Nayanars (Shaiva), then spread northward. Nirguna saints (Kabir, Guru Nanak, Ravidas) worshipped a formless God; Saguna saints (Tulsidas, Surdas, Mirabai, Chaitanya Mahaprabhu) practised devotion to a personal deity. Sufi orders stressed inner purity and love of God; the Chishti order (Moinuddin Chishti at Ajmer, Nizamuddin Auliya at Delhi) engaged warmly with common people.',
    'The Vijayanagara Empire (founded 1336 by Harihara I and Bukka I on the Tungabhadra) reached its peak under Krishnadevaraya (Tuluva dynasty, author of Amuktamalyada), before suffering defeat in the Battle of Talikota (1565) by the combined Deccan Sultanates.',
    'Chhatrapati Shivaji Maharaj (crowned at Raigad in 1674) built a nimble hill-fort state with a strong navy and an eight-minister council called Ashtapradhan (headed by the Peshwa). Maratha revenue outside Swarajya relied on Chauth (1/4th) and Sardeshmukhi (additional 1/10th).',
  ],
  part5Definitions: [
    { term: 'Nirguna vs Saguna', definition: 'Nirguna = formless divine (Kabir, Nanak); Saguna = divine with form/attributes (Mirabai, Tulsidas).' },
    { term: 'Chauth & Sardeshmukhi', definition: 'Maratha levies: Chauth = 25% of land revenue from neighbouring regions; Sardeshmukhi = extra 10%.' },
  ],
  part6CoreConcepts: [
    { heading: 'Vijayanagara Dynasties (Order)', explanation: 'Sangama → Saluva → Tuluva (Krishnadevaraya) → Aravidu.' },
    { heading: 'Ashtapradhan Ministers', explanation: 'Peshwa (PM/general admin), Amatya (finance), Senapati (army), Sachiv (correspondence), Sumant (foreign affairs), Nyayadhish (justice), Panditrao (charity/religion), Mantri/Waqianavis (records).' },
  ],
  part7ImportantFacts: [
    { fact: 'Krishnadevaraya (1509–1529)', context: 'Supported the Ashtadiggajas (8 Telugu poets) and wrote Amuktamalyada.' },
    { fact: 'Battle of Talikota (1565)', context: 'Weakened Vijayanagara against Bijapur, Golconda, Ahmadnagar, and Bidar.' },
    { fact: 'Treaty of Purandar (1665)', context: 'Signed between Shivaji and Raja Jai Singh (representing Aurangzeb).' },
    { fact: 'Third Battle of Panipat (1761)', context: 'Marathas defeated by Ahmad Shah Abdali.' },
  ],
  part8Classifications: [
    {
      title: 'Major Bhakti Saints & Traditions',
      headers: ['Saint', 'Stream', 'Region / Key Contribution'],
      rows: [
        ['Alvars / Nayanars', 'Early South Bhakti', 'Tamil Nadu (Vaishnava / Shaiva hymns)'],
        ['Kabir', 'Nirguna', 'Varanasi; rejected ritualism & caste division'],
        ['Guru Nanak', 'Nirguna', 'Punjab; founded Sikhism (Ik Onkar, Langar)'],
        ['Mirabai', 'Saguna', 'Rajasthan; Krishna devotion'],
        ['Chaitanya Mahaprabhu', 'Saguna', 'Bengal; Sankirtana movement'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Key Medieval Regional & Devotional Milestones',
    items: [
      { marker: '1336 CE', detail: 'Vijayanagara founded by Harihara I and Bukka I.' },
      { marker: '1509–1529 CE', detail: 'Golden reign of Krishnadevaraya.' },
      { marker: '1565 CE', detail: 'Battle of Talikota weakens Vijayanagara.' },
      { marker: '1674 CE', detail: 'Coronation of Chhatrapati Shivaji Maharaj at Raigad.' },
      { marker: '1761 CE', detail: 'Third Battle of Panipat (Marathas vs Ahmad Shah Abdali).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Identifying Maratha tax percentages',
      prompt: 'What percentage of revenue did "Chauth" represent?',
      steps: ['"Chauth" literally means one-fourth.', '1/4 = 25% of land revenue (Sardeshmukhi was an extra 10%).'],
      answer: '25%',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ih5-b1', 'indian_history', 'GK-IH-005', 'Bhakti', 'beginner', 'In early Tamil Bhakti, the Nayanars were devotees of:', ['Vishnu', 'Shiva', 'Buddha', 'Surya'], 'B', 'Nayanars = Shiva devotees; Alvars = Vishnu devotees.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ih5-i1', 'indian_history', 'GK-IH-005', 'Vijayanagara', 'intermediate', 'Krishnadevaraya belonged to which dynasty of Vijayanagara?', ['Sangama', 'Saluva', 'Tuluva', 'Aravidu'], 'C', 'Krishnadevaraya was the greatest ruler of the Tuluva dynasty.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ih5-a1', 'indian_history', 'GK-IH-005', 'Marathas', 'advanced', 'In Shivaji’s Ashtapradhan council, who headed foreign affairs?', ['Peshwa', 'Amatya', 'Sumant (Dabir)', 'Panditrao'], 'C', 'Sumant (also called Dabir) handled foreign relations and diplomacy.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ih5-c1', 'indian_history', 'GK-IH-005', 'Vijayanagara', 'cds_level', 'Which European traveller visited Vijayanagara during Krishnadevaraya’s reign and praised Hampi’s prosperity?', ['Marco Polo', 'Domingo Paes', 'William Hawkins', 'Thomas Roe'], 'B', 'Portuguese traveller Domingo Paes left a vivid account of Krishnadevaraya and Vijayanagara.'),
    makeGkQ('ih5-c2', 'indian_history', 'GK-IH-005', 'Sufism', 'cds_level', 'Which Sufi order in India was most closely associated with Khwaja Moinuddin Chishti of Ajmer?', ['Naqshbandi', 'Chishti', 'Qadiri', 'Suhrawardi'], 'B', 'Khwaja Moinuddin Chishti established the Chishti Silsila at Ajmer.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Alvar vs Nayanar Hook', method: 'Nayanar has "N" like third eye / Neelakantha (Shiva); Alvar = Vishnu.', whenToUse: 'Bhakti matching MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Ashtadiggajas (Krishnadevaraya’s 8 poets) with Ashtapradhan (Shivaji’s 8 ministers).', correction: 'Diggajas = Telugu poets at Vijayanagara; Pradhan = ministers of Shivaji.' },
  ],
  part18ChapterTest: [
    makeGkQ('ih5-t1', 'indian_history', 'GK-IH-005', 'Vijayanagara', 'beginner', 'Hampi, the ruined capital of Vijayanagara, lies beside which river?', ['Krishna', 'Tungabhadra', 'Kaveri', 'Godavari'], 'B', 'Hampi lies along the southern bank of the Tungabhadra river in Karnataka.'),
    makeGkQ('ih5-t2', 'indian_history', 'GK-IH-005', 'Marathas', 'intermediate', 'Where was Chhatrapati Shivaji Maharaj formally crowned in 1674?', ['Pune', 'Raigad', 'Satara', 'Torna'], 'B', 'Shivaji’s coronation took place at Raigad Fort in 1674.'),
    makeGkQ('ih5-t3', 'indian_history', 'GK-IH-005', 'Bhakti', 'intermediate', 'Which saint represents the NIRGUNA Bhakti tradition?', ['Mirabai', 'Tulsidas', 'Kabir', 'Surdas'], 'C', 'Kabir preached devotion to a formless divine (Nirguna).'),
    makeGkQ('ih5-t4', 'indian_history', 'GK-IH-005', 'Marathas', 'cds_level', 'The Treaty of Purandar (1665) was signed between Shivaji and:', ['Mirza Raja Jai Singh', 'Shaista Khan', 'Afzal Khan', 'Murshid Quli Khan'], 'A', 'Raja Jai Singh represented Aurangzeb in the 1665 Treaty of Purandar.'),
    makeGkQ('ih5-t5', 'indian_history', 'GK-IH-005', 'Vijayanagara', 'cds_level', 'The Battle of Talikota (1565) also known as Rakshasa-Tangadi was fought against:', ['The Mughals', 'Combined Deccan Sultanates', 'The Marathas', 'The Portuguese'], 'B', 'Bijapur, Golconda, Ahmadnagar, and Bidar allied against Vijayanagara in 1565.'),
  ],
  part19RevisionNotes: [
    'Alvars (Vishnu), Nayanars (Shiva); Nirguna (Kabir, Nanak) vs Saguna (Mira, Tulsidas, Chaitanya).',
    'Vijayanagara: 1336 (Harihara/Bukka), Tuluva = Krishnadevaraya, 1565 Talikota.',
    'Shivaji: Raigad 1674, Ashtapradhan (ministers) ≠ Ashtadiggajas (poets). Chauth = 25%.',
  ],
  part20RecommendedNext: { title: 'Modern India & Freedom Struggle (1757–1947)', targetSlug: 'modern-india-freedom-struggle', reason: 'Enters the single highest-weightage chapter in CDS History.' },
};

export const MODERN_INDIA_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IH-006',
  slug: 'modern-india-freedom-struggle',
  branch: 'indian_history',
  branchLabel: 'Indian History',
  title: 'Modern India & Freedom Struggle (1757–1947)',
  classification: 'official',
  sourceReferences: ['NCERT Class VIII Our Pasts III', 'NCERT Class XII Themes in Indian History Part III'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Modern Indian History carries the heaviest History weightage in CDS. You must master British expansion, 1857 Revolt, socio-religious reforms, Indian National Congress sessions, revolutionary streams, Gandhian mass movements, constitutional Acts, and the path to Independence (1947).',
  part2Prerequisites: ['Bhakti, Sufi & Marathas (GK-IH-005).'],
  part3LearningObjectives: [
    'Trace key landmarks from Plassey (1757) and Buxar (1764) to 1857 Revolt.',
    'Connect major socio-religious reformers (Raja Ram Mohan Roy, Dayananda, Vivekananda, Phule) to their organisations.',
    'Sequence every major national movement (1905–1947), INC pact, and British constitutional Act accurately.',
  ],
  part4Theory: [
    'The Battle of Plassey (1757) gave the East India Company political leverage in Bengal; Buxar (1764) won Diwani rights (1765). Policies like Subsidiary Alliance (Wellesley) and Doctrine of Lapse (Dalhousie) expanded British control, culminating in the Revolt of 1857 (Mangal Pandey, Meerut, Bahadur Shah II, Rani Lakshmibai, Nana Saheb, Kunwar Singh) and transfer of rule to the Crown (1858 Act).',
    'The 19th-century renaissance founded Brahmo Samaj (1828, Raja Ram Mohan Roy), Arya Samaj (1875, Dayananda Saraswati), Satyashodhak Samaj (1873, Jyotirao Phule), and Ramakrishna Mission (1897, Swami Vivekananda). The INC was founded in 1885 (A.O. Hume, first president W.C. Bonnerjee).',
    'From 1905 (Partition of Bengal / Swadeshi) and 1907 (Surat Split) through 1916 (Lucknow Pact), Mahatma Gandhi reshaped the struggle with Champaran (1917), Kheda/Ahmedabad (1918), Non-Cooperation (1920–22, halted after Chauri Chaura), Civil Disobedience / Dandi March (1930), and Quit India (1942, "Do or Die"). Parallel streams included revolutionaries (HSRA, Bhagat Singh, Azad) and Subhas Chandra Bose’s INA (Azad Hind). The Cabinet Mission (1946) and Mountbatten Plan led to the Indian Independence Act (1947).',
  ],
  part5Definitions: [
    { term: 'Subsidiary Alliance', definition: 'Wellesley’s policy placing British troops inside Indian princely states at the ruler’s expense.' },
    { term: 'Doctrine of Lapse', definition: 'Dalhousie’s annexation policy seizing princely states without a natural male heir (Satara, Jhansi, Nagpur).' },
    { term: 'Dyarchy', definition: 'Dual government dividing subjects into Reserved and Transferred lists (introduced in provinces by 1919 Act).' },
  ],
  part6CoreConcepts: [
    { heading: 'Gandhian Chronology (C-A-K → N-C-Q)', explanation: 'Champaran (1917, indigo) → Ahmedabad Mill Strike (1918) → Kheda (1918, crop failure) → Non-Cooperation (1920) → Civil Disobedience (1930) → Quit India (1942).' },
    { heading: 'Key Constitutional Acts', explanation: '1909 (Morley-Minto: separate electorates), 1919 (Montagu-Chelmsford: provincial dyarchy), 1935 (Provincial autonomy + Federal blueprint), 1947 (Independence & Partition).' },
  ],
  part7ImportantFacts: [
    { fact: 'Lahore INC Session (1929)', context: 'Presided over by Jawaharlal Nehru; declared Purna Swaraj (26 Jan 1930 celebrated as Independence Day).' },
    { fact: 'Poona Pact (1932)', context: 'Agreement between Gandhi and Dr. B.R. Ambedkar reserving seats for Depressed Classes in joint electorates.' },
    { fact: 'Vernacular Press Act (1878)', context: 'Passed by Lord Lytton; later repealed by Lord Ripon.' },
    { fact: 'Cripps Mission (1942) vs Cabinet Mission (1946)', context: 'Cripps offered Dominion Status post-WWII; Cabinet Mission shaped the Constituent Assembly.' },
  ],
  part8Classifications: [
    {
      title: 'Major Socio-Religious Reform Organisations',
      headers: ['Organisation', 'Year', 'Founder'],
      rows: [
        ['Brahmo Samaj', '1828', 'Raja Ram Mohan Roy'],
        ['Satyashodhak Samaj', '1873', 'Jyotirao Phule'],
        ['Arya Samaj', '1875', 'Swami Dayananda Saraswati'],
        ['Aligarh Movement', '1875 (MAO College)', 'Sir Syed Ahmad Khan'],
        ['Ramakrishna Mission', '1897', 'Swami Vivekananda'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Freedom Struggle High-Yield Chronology (1857–1947)',
    items: [
      { marker: '1857', detail: 'First major Revolt against East India Company; 1858 Crown takes over.' },
      { marker: '1885', detail: 'Indian National Congress founded in Bombay (72 delegates).' },
      { marker: '1905 / 1907', detail: 'Bengal Partition & Swadeshi / Surat Split (Moderates vs Extremists).' },
      { marker: '1919', detail: 'Rowlatt Act, Jallianwala Bagh massacre, Montagu-Chelmsford Act.' },
      { marker: '1920–1922', detail: 'Non-Cooperation Movement; suspended after Chauri Chaura (Feb 1922).' },
      { marker: '1930–1931', detail: 'Dandi March (Civil Disobedience), First/Second Round Table, Gandhi-Irwin Pact.' },
      { marker: '1942', detail: 'Cripps Mission & Quit India Movement (8 August 1942).' },
      { marker: '1946–1947', detail: 'Cabinet Mission, RIN Mutiny, Mountbatten Plan & Independence (15 Aug 1947).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Ordering Gandhian movements',
      prompt: 'Arrange chronologically: Kheda, Champaran, Non-Cooperation, Dandi March.',
      steps: ['Champaran (1917) → Kheda (1918) → Non-Cooperation (1920) → Dandi March (1930).'],
      answer: 'Champaran → Kheda → Non-Cooperation → Dandi March',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ih6-b1', 'indian_history', 'GK-IH-006', 'INC', 'beginner', 'Who was the first President of the Indian National Congress (1885)?', ['A.O. Hume', 'W.C. Bonnerjee', 'Dadabhai Naoroji', 'Badruddin Tyabji'], 'B', 'Womesh Chandra Bonnerjee presided over the inaugural 1885 Bombay session; A.O. Hume was the founder/secretary.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ih6-i1', 'indian_history', 'GK-IH-006', 'Reforms', 'intermediate', 'Who founded the Satyashodhak Samaj in 1873?', ['M.G. Ranade', 'Jyotirao Phule', 'Swami Vivekananda', 'Dayananda Saraswati'], 'B', 'Jyotirao Phule founded Satyashodhak Samaj in Pune to challenge caste oppression.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ih6-a1', 'indian_history', 'GK-IH-006', 'Constitutional Acts', 'advanced', 'Which Act introduced separate electorates for Muslims for the first time?', ['Indian Councils Act, 1892', 'Morley-Minto Reforms, 1909', 'Montagu-Chelmsford Reforms, 1919', 'Government of India Act, 1935'], 'B', 'The Indian Councils Act of 1909 (Morley-Minto) introduced communal/separate electorates.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ih6-c1', 'indian_history', 'GK-IH-006', 'Freedom Struggle', 'cds_level', 'Why did Mahatma Gandhi withdraw the Non-Cooperation Movement in February 1922?', ['Signing of the Gandhi-Irwin Pact', 'Violent clash and burning of a police station at Chauri Chaura', 'Outbreak of World War II', 'Announcement of the Cabinet Mission'], 'B', 'Gandhi halted the movement after the Chauri Chaura violence in Gorakhpur district violated Ahimsa.'),
    makeGkQ('ih6-c2', 'indian_history', 'GK-IH-006', 'INC Sessions', 'cds_level', 'During which INC session was the "Purna Swaraj" resolution formally adopted?', ['Calcutta 1928', 'Lahore 1929', 'Karachi 1931', 'Haripura 1938'], 'B', 'Lahore 1929 (president Jawaharlal Nehru) adopted Purna Swaraj (Complete Independence).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Group Viceroys With Landmark Events', method: 'Curzon (1905 Bengal Partition), Chelmsford (1919 Rowlatt/Jallianwala), Irwin (1930–31 Dandi/Pact), Linlithgow (1942 Quit India), Mountbatten (1947).', whenToUse: 'CDS chronology and matching questions.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing provincial dyarchy (1919) with provincial autonomy (1935).', correction: '1919 introduced dyarchy in provinces; 1935 abolished it in provinces and granted autonomy.' },
  ],
  part18ChapterTest: [
    makeGkQ('ih6-t1', 'indian_history', 'GK-IH-006', 'British Expansion', 'beginner', 'The Battle of Plassey was fought in which year?', ['1757', '1764', '1857', '1707'], 'A', 'Plassey was fought in 1757; Buxar followed in 1764.'),
    makeGkQ('ih6-t2', 'indian_history', 'GK-IH-006', 'Revolt 1857', 'intermediate', 'Who led the Revolt of 1857 in Bihar (Jagdishpur)?', ['Nana Saheb', 'Kunwar Singh', 'Begum Hazrat Mahal', 'Tantia Tope'], 'B', 'Kunwar Singh led resistance in Bihar; Begum Hazrat Mahal in Lucknow.'),
    makeGkQ('ih6-t3', 'indian_history', 'GK-IH-006', 'Pacts', 'intermediate', 'The Poona Pact (1932) was signed between Mahatma Gandhi and:', ['Muhammad Ali Jinnah', 'Dr. B.R. Ambedkar', 'Lord Irwin', 'Subhas Chandra Bose'], 'B', 'It replaced separate electorates for Depressed Classes with reserved seats in joint electorates.'),
    makeGkQ('ih6-t4', 'indian_history', 'GK-IH-006', 'Policies', 'cds_level', 'Which was the FIRST princely state annexed under Lord Dalhousie’s Doctrine of Lapse?', ['Jhansi', 'Satara', 'Nagpur', 'Awadh'], 'B', 'Satara (1848) was first under Doctrine of Lapse. Awadh (1856) was annexed on misgovernance.'),
    makeGkQ('ih6-t5', 'indian_history', 'GK-IH-006', 'Revolutionaries', 'cds_level', 'Who among the following founded the "Forward Bloc" in 1939?', ['Bhagat Singh', 'Subhas Chandra Bose', 'Lala Hardayal', 'Rash Behari Bose'], 'B', 'Subhas Chandra Bose formed the Forward Bloc in 1939 after resigning as INC president.'),
  ],
  part19RevisionNotes: [
    'Plassey 1757, Buxar 1764, Revolt 1857, INC 1885, Swadeshi 1905, Surat Split 1907, Lucknow Pact 1916.',
    'Gandhi: Champaran 1917, Ahmedabad/Kheda 1918, NCM 1920–22, CDM 1930, Quit India 1942.',
    '1909 separate electorates; 1919 provincial dyarchy; 1935 provincial autonomy; 1946 Cabinet Mission.',
  ],
  part20RecommendedNext: { title: 'Ancient Civilizations, Renaissance & Industrial Revolution', targetSlug: 'world-civilizations-renaissance-industrial', reason: 'Completes the transition from Indian History to supplementary World History context.' },
};
