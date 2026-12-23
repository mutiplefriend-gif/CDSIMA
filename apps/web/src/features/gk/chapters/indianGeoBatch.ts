import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const INDIA_PHYSIOGRAPHY_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IG-001',
  slug: 'india-physiography-himalayas-peninsula',
  branch: 'indian_geography',
  branchLabel: 'Indian Geography',
  title: 'Physical Geography of India: Himalayas, Plains & Peninsula',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Contemporary India I', 'NCERT Class XI India: Physical Environment'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Physical geography of India is directly visual — picture India as 6 crisp physiographic units: Himalayas, Northern Plains, Peninsular Plateau, Indian Desert, Coastal Plains, and Islands. Nearly every river, monsoon, and agriculture question depends on knowing this map mentally.',
  part2Prerequisites: ['None required — keep a political/physical map of India handy while revising.'],
  part3LearningObjectives: [
    'Recall India’s exact latitudinal/longitudinal extent, Standard Meridian (82°30′E), and Tropic of Cancer states.',
    'Compare the three parallel Himalayan ranges (Himadri, Himachal, Shiwalik) and key mountain passes.',
    'Differentiate Western vs Eastern Ghats, Eastern vs Western coastal plains, and Lakshadweep vs Andaman–Nicobar islands.',
  ],
  part4Theory: [
    'Mainland India stretches 8°4′N to 37°6′N and 68°7′E to 97°25′E (~3,214 km N–S, ~2,933 km E–W). Indian Standard Time (IST = UTC+5:30) follows 82°30′E passing near Mirzapur (UP). The Tropic of Cancer (23°30′N) crosses 8 states: Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura, Mizoram.',
    'The young fold Himalayas have three longitudinal belts: Greater Himalaya (Himadri — snow-clad, Mt. Everest/Kanchenjunga), Lesser Himalaya (Himachal — hill stations, Pir Panjal, Dhauladhar), and Outer Himalaya (Shiwalik — unconsolidated gravel, Duns like Dehradun). Major passes include Zoji La, Banihal, Shipki La, Nathu La, and Bomdi La.',
    'The Peninsular Plateau is an ancient, stable Gondwana block split into Central Highlands and Deccan Plateau. The Western Ghats (Sahyadri) are continuous and higher (highest peak: Anamudi, 2,695 m in Kerala), while the Eastern Ghats are discontinuous and lower (dissected by east-flowing rivers). Andaman & Nicobar islands are volcanic/tectonic peaks (Barren Island = active volcano), whereas Lakshadweep islands are coral atolls.',
  ],
  part5Definitions: [
    { term: 'Dun', definition: 'Longitudinal flat valley lying between the Lesser Himalaya (Himachal) and Shiwalik ranges (e.g., Dehradun).' },
    { term: 'Bhabar & Terai', definition: 'Bhabar: porous pebble belt where Himalayan streams sink. Terai: marshy belt south of Bhabar where streams re-emerge.' },
    { term: 'Atoll', definition: 'Ring-shaped coral reef island enclosing a shallow lagoon (characteristic of Lakshadweep).' },
  ],
  part6CoreConcepts: [
    { heading: 'Old Block vs Young Fold', explanation: 'Aravallis = oldest residual fold mountains (highest peak Guru Shikhar); Himalayas = young active fold mountains; Satpura/Vindhya = block mountains with rift valleys (Narmada & Tapi).' },
    { heading: 'Ten Degree Channel & Palk Strait', explanation: '10° Channel separates Little Andaman from Car Nicobar; 9° Channel separates Minicoy from Lakshadweep; Palk Strait & Gulf of Mannar separate India and Sri Lanka.' },
  ],
  part7ImportantFacts: [
    { fact: 'IST Meridian (82°30′E)', context: 'Crosses 5 states: UP, MP, Chhattisgarh, Odisha, Andhra Pradesh.' },
    { fact: 'Longest Land Border of India', context: 'With Bangladesh (~4,096 km), followed by China, Pakistan, Nepal, Myanmar, Bhutan, Afghanistan.' },
    { fact: 'Barren Island (Andaman Sea)', context: 'India’s only confirmed active volcano.' },
  ],
  part8Classifications: [
    {
      title: 'Western Ghats vs Eastern Ghats',
      headers: ['Feature', 'Western Ghats', 'Eastern Ghats'],
      rows: [
        ['Continuity', 'Continuous (crossed via Thal/Bhor/Pal Ghats)', 'Discontinuous (cut by Mahanadi, Godavari, Krishna, Kaveri)'],
        ['Average Elevation', 'Higher (900–1,600 m)', 'Lower (~600 m)'],
        ['Highest Peak', 'Anamudi (2,695 m, Kerala)', 'Jindhagada / Arma Konda (AP)'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'map_guide',
    title: 'North-to-South Himalayan Ranges & Passes',
    items: [
      { marker: 'Trans-Himalaya', detail: 'Karakoram, Ladakh & Zaskar ranges (north of Indus suture).' },
      { marker: 'Greater (Himadri)', detail: 'Kanchenjunga, Nanda Devi, Kamet; Zoji La & Nathu La passes.' },
      { marker: 'Lesser (Himachal)', detail: 'Pir Panjal, Dhauladhar, Mahabharat; Banihal & Rohtang passes.' },
      { marker: 'Shiwalik (Outer)', detail: 'Youngest foothill belt; separated from Himachal by Duns (Dehradun).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'States crossed by Tropic of Cancer',
      prompt: 'Which of these states is NOT crossed by the Tropic of Cancer: Tripura, Mizoram, Manipur, or Jharkhand?',
      steps: ['West-to-East 8 states: GJ, RJ, MP, CG, JH, WB, TR, MZ.', 'Manipur lies NORTH of the Tropic of Cancer.'],
      answer: 'Manipur',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ig1-b1', 'indian_geography', 'GK-IG-001', 'Extent', 'beginner', 'Indian Standard Time (IST) is based on which meridian?', ['75°30′E', '82°30′E', '90°00′E', '68°7′E'], 'B', '82°30′E passes near Mirzapur (UP) and puts IST at UTC + 5:30.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ig1-i1', 'indian_geography', 'GK-IG-001', 'Islands', 'intermediate', 'Which water body separates Andaman Islands from Nicobar Islands?', ['Nine Degree Channel', 'Ten Degree Channel', 'Duncan Passage', 'Palk Strait'], 'B', 'Ten Degree Channel (10°N) lies between Little Andaman and Car Nicobar.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ig1-a1', 'indian_geography', 'GK-IG-001', 'Peaks', 'advanced', 'What is the highest peak of the Peninsular Plateau (and Western Ghats)?', ['Doda Betta', 'Anamudi', 'Mahendragiri', 'Guru Shikhar'], 'B', 'Anamudi (2,695 m in Anaimalai Hills, Kerala) is highest; Doda Betta (2,637 m) leads Nilgiris.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ig1-c1', 'indian_geography', 'GK-IG-001', 'Plains', 'cds_level', 'In the Northern Plains, the narrow porous pebble belt parallel to the Shiwalik foothills where streams disappear underground is called:', ['Bhangar', 'Khadar', 'Bhabar', 'Terai'], 'C', 'Streams vanish in coarse Bhabar pebbles and re-emerge in swampy Terai immediately south.'),
    makeGkQ('ig1-c2', 'indian_geography', 'GK-IG-001', 'Passes', 'cds_level', 'Match pass to state/UT: Nathu La is located in:', ['Himachal Pradesh', 'Uttarakhand', 'Sikkim', 'Arunachal Pradesh'], 'C', 'Nathu La and Jelep La connect Sikkim with Tibet.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Tropic of Cancer 8-State Trick', method: 'West→East order: GJ–RJ–MP–CG–JH–WB–TR–MZ (never Manipur or Odisha!).', whenToUse: 'Indian map MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Khadar (new fertile flood-plain alluvium) with Bhangar (old terrace alluvium with kankar).', correction: 'Khadar = newer & renewed yearly; Bhangar = older elevated terrace.' },
  ],
  part18ChapterTest: [
    makeGkQ('ig1-t1', 'indian_geography', 'GK-IG-001', 'Borders', 'beginner', 'India shares its longest international land border with:', ['China', 'Pakistan', 'Bangladesh', 'Nepal'], 'C', 'India–Bangladesh border is ~4,096 km long.'),
    makeGkQ('ig1-t2', 'indian_geography', 'GK-IG-001', 'Volcano', 'intermediate', 'India’s only active volcano is situated on:', ['Minicoy Island', 'Barren Island', 'Narcondam Island', 'Pamban Island'], 'B', 'Barren Island in the Andaman Sea is India’s only active volcano.'),
    makeGkQ('ig1-t3', 'indian_geography', 'GK-IG-001', 'Islands', 'intermediate', 'The Lakshadweep islands are primarily of which geological origin?', ['Volcanic cones', 'Coral atolls', 'Glacial moraines', 'Fold mountains'], 'B', 'Lakshadweep islands are formed by coral reefs/atolls.'),
    makeGkQ('ig1-t4', 'indian_geography', 'GK-IG-001', 'Mountains', 'cds_level', 'Which mountain range is the oldest residual fold mountain chain in India?', ['Himalayas', 'Aravalli Range', 'Shiwaliks', 'Purvanchal'], 'B', 'The Aravallis (Rajasthan/Haryana/Gujarat) date back to Precambrian times.'),
    makeGkQ('ig1-t5', 'indian_geography', 'GK-IG-001', 'Ghats', 'cds_level', 'The Nilgiri Hills form the meeting knot of the:', ['Vindhyas and Satpuras', 'Western Ghats and Eastern Ghats', 'Aravallis and Himalayas', 'Karakoram and Ladakh'], 'B', 'Western and Eastern Ghats converge at the Nilgiri Hills (Tamil Nadu–Kerala–Karnataka border).'),
  ],
  part19RevisionNotes: [
    'Tropic of Cancer: 8 states (GJ, RJ, MP, CG, JH, WB, TR, MZ); IST 82°30′E: 5 states (UP, MP, CG, OD, AP).',
    '10° Channel = Andaman/Nicobar; Barren Island = active volcano; Lakshadweep = coral.',
    'Western Ghats continuous/higher (Anamudi); Eastern Ghats broken/lower.',
  ],
  part20RecommendedNext: { title: 'Indian Drainage Systems, Rivers, Lakes & Wetlands', targetSlug: 'india-rivers-lakes-wetlands', reason: 'Builds directly onto the physiographic map just learned.' },
};

export const INDIA_RIVERS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IG-002',
  slug: 'india-rivers-lakes-wetlands',
  branch: 'indian_geography',
  branchLabel: 'Indian Geography',
  title: 'Indian Drainage Systems, Rivers, Lakes & Wetlands',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Contemporary India I', 'NCERT Class XI India: Physical Environment'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'CDS loves river tributaries, east- vs west-flowing deltas/estuaries, Panch Prayag confluences, and iconic lakes (Chilika, Loktak, Wular, Sambhar). Mastering drainage patterns unlocks both Geography and Environment questions.',
  part2Prerequisites: ['Physical Geography of India (GK-IG-001).'],
  part3LearningObjectives: [
    'Compare perennial Himalayan rivers (Indus, Ganga, Brahmaputra) with seasonal Peninsular rivers.',
    'Distinguish east-flowing delta-forming rivers from west-flowing estuary-forming rift-valley rivers.',
    'Identify key lakes, multipurpose projects, and signature wetland types.',
  ],
  part4Theory: [
    'Himalayan rivers (antecedent & perennial — fed by snowmelt + rain) form three major systems: Indus (Jhelum, Chenab, Ravi, Beas, Sutlej — Indus Waters Treaty 1960), Ganga (Alaknanda + Bhagirathi meet at Devprayag; tributaries Yamuna, Ghaghara, Gandak, Kosi, Son), and Brahmaputra (called Yarlung Tsangpo in Tibet, Dihang in Arunachal, Jamuna in Bangladesh).',
    'Peninsular rivers divide cleanly: East-flowing rivers (Mahanadi, Godavari ["Dakshin Ganga"], Krishna, Kaveri) drain into the Bay of Bengal forming wide fertile DELTAS. West-flowing major rivers Narmada and Tapi flow through tectonic rift valleys into the Arabian Sea forming ESTUARIES (no large delta!).',
    'Major Indian lakes span tectonic (Wular Lake, J&K — largest freshwater lake), lagoon/brackish (Chilika, Odisha; Pulicat, AP–TN), salt inland (Sambhar, Rajasthan), and floating-phumdi freshwater (Loktak Lake, Manipur — home to Keibul Lamjao, world’s only floating national park).',
  ],
  part5Definitions: [
    { term: 'Delta vs Estuary', definition: 'Delta: triangular alluvial sediment fan at river mouth (Bay of Bengal). Estuary: deep funnel-shaped tidal mouth with little sediment deposit (Arabian Sea).' },
    { term: 'Rift Valley', definition: 'Sunken trough formed between parallel faults where Narmada and Tapi flow westward.' },
  ],
  part6CoreConcepts: [
    { heading: 'Indus Waters Treaty (1960)', explanation: 'Western rivers (Indus, Jhelum, Chenab) primarily allocated to Pakistan; Eastern rivers (Ravi, Beas, Sutlej) allocated to India.' },
    { heading: 'Panch Prayag (Alaknanda Confluences)', explanation: 'Vishnuprayag (+Dhauliganga), Nandaprayag (+Nandakini), Karnaprayag (+Pindar), Rudraprayag (+Mandakini), Devprayag (+Bhagirathi → forms Ganga).' },
  ],
  part7ImportantFacts: [
    { fact: 'Godavari ("Dakshin Ganga")', context: 'Longest Peninsular river (origin: Trimbakeshwar, Maharashtra).' },
    { fact: 'Narmada Origin', context: 'Amarkantak Plateau (MP); flows between Vindhya and Satpura ranges.' },
    { fact: 'Majuli Island (Assam)', context: 'One of the world’s largest inhabited river islands, located in the Brahmaputra.' },
    { fact: 'Luni River (Rajasthan)', context: 'Inland drainage river disappearing into the Rann of Kutch without reaching the sea.' },
  ],
  part8Classifications: [
    {
      title: 'East-Flowing vs West-Flowing Peninsular Rivers',
      headers: ['Direction', 'Examples', 'Mouth Feature', 'Sea'],
      rows: [
        ['East-flowing', 'Mahanadi, Godavari, Krishna, Kaveri', 'Large Deltas', 'Bay of Bengal'],
        ['West-flowing (Rift)', 'Narmada, Tapi (plus Mahi, Sabarmati)', 'Estuaries', 'Arabian Sea'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'map_guide',
    title: 'North-to-South Indus Tributary Sequence',
    items: [
      { marker: '1. Indus', detail: 'Origin near Bokhar Chu glacier (Tibet).' },
      { marker: '2. Jhelum', detail: 'Verinag spring; flows through Wular Lake.' },
      { marker: '3. Chenab', detail: 'Largest tributary of Indus (Chandra + Bhaga).' },
      { marker: '4. Ravi & Beas', detail: 'Rohtang Pass region; Beas stays entirely in India.' },
      { marker: '5. Sutlej', detail: 'Rakshastal (Tibet); enters India via Shipki La.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Spotting the right-bank Ganga tributary',
      prompt: 'Which is a RIGHT-bank tributary of the Ganga: Gomti, Gandak, Kosi, or Son?',
      steps: ['Himalayan left-bank: Ramganga, Gomti, Ghaghara, Gandak, Kosi.', 'Peninsular right-bank: Yamuna, Son, Damodar (via Hooghly).'],
      answer: 'Son',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ig2-b1', 'indian_geography', 'GK-IG-002', 'Confluence', 'beginner', 'The Bhagirathi and Alaknanda meet to form the Ganga at:', ['Rudraprayag', 'Devprayag', 'Karnaprayag', 'Haridwar'], 'B', 'At Devprayag (Uttarakhand), Alaknanda merges with Bhagirathi to become the Ganga.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ig2-i1', 'indian_geography', 'GK-IG-002', 'Lakes', 'intermediate', 'Loktak Lake, famed for its floating phumdis and Keibul Lamjao National Park, is in:', ['Assam', 'Manipur', 'Meghalaya', 'Sikkim'], 'B', 'Loktak Lake is the largest freshwater lake in Northeast India, located in Manipur.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ig2-a1', 'indian_geography', 'GK-IG-002', 'Rift Rivers', 'advanced', 'Which river flows westward through a rift valley between the Vindhya and Satpura ranges?', ['Godavari', 'Mahanadi', 'Narmada', 'Kaveri'], 'C', 'Narmada originates at Amarkantak and flows westward through a rift valley into the Gulf of Khambhat.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ig2-c1', 'indian_geography', 'GK-IG-002', 'Tributaries', 'cds_level', 'Which tributary of the Indus flows ENTIRELY within Indian territory?', ['Sutlej', 'Ravi', 'Beas', 'Chenab'], 'C', 'The Beas joins the Sutlej at Harike inside Punjab — unlike the others, it does not cross into Pakistan independently.'),
    makeGkQ('ig2-c2', 'indian_geography', 'GK-IG-002', 'Ramsar / Lakes', 'cds_level', 'Which was the FIRST Indian wetland designated under the Ramsar Convention (1981)?', ['Wular Lake', 'Chilika Lake (alongside Keoladeo)', 'Sambhar Lake', 'Vembanad Lake'], 'B', 'Chilika Lake (Odisha) and Keoladeo National Park (Rajasthan) were India’s first Ramsar sites in 1981.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Narmada–Tapi Estuary Rule', method: 'East = Bay of Bengal = Delta; West (Narmada/Tapi) = Arabian Sea = Estuary.', whenToUse: 'Drainage contrast MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling Kaveri or Krishna "Dakshin Ganga".', correction: 'Godavari is universally called Dakshin Ganga / Vridha Ganga.' },
  ],
  part18ChapterTest: [
    makeGkQ('ig2-t1', 'indian_geography', 'GK-IG-002', 'Longest River', 'beginner', 'Which is the longest Peninsular river of India?', ['Krishna', 'Godavari', 'Mahanadi', 'Kaveri'], 'B', 'Godavari (~1,465 km) is the longest Peninsular river.'),
    makeGkQ('ig2-t2', 'indian_geography', 'GK-IG-002', 'River Names', 'intermediate', 'In Tibet, the Brahmaputra river is known as:', ['Dihang', 'Yarlung Tsangpo', 'Jamuna', 'Padma'], 'B', 'Tsangpo (Tibet) → Dihang (Arunachal) → Brahmaputra (Assam) → Jamuna (Bangladesh).'),
    makeGkQ('ig2-t3', 'indian_geography', 'GK-IG-002', 'Lakes', 'intermediate', 'Which is the largest brackish-water coastal lagoon lake in India?', ['Dal Lake', 'Chilika Lake', 'Loktak Lake', 'Bhimtal'], 'B', 'Chilika Lake in Odisha is India’s largest coastal lagoon.'),
    makeGkQ('ig2-t4', 'indian_geography', 'GK-IG-002', 'Tropic of Cancer', 'cds_level', 'Which Indian river uniquely crosses the Tropic of Cancer TWICE?', ['Luni', 'Mahi', 'Tapi', 'Chambal'], 'B', 'The Mahi River (MP → Rajasthan → Gujarat) cuts the Tropic of Cancer twice.'),
    makeGkQ('ig2-t5', 'indian_geography', 'GK-IG-002', 'Lakes', 'cds_level', 'Wular Lake in Jammu & Kashmir is primarily formed by:', ['Tectonic activity along the Jhelum', 'Volcanic crater collapse', 'Coral growth', 'Coastal sandbar'], 'A', 'Wular Lake is one of Asia’s largest freshwater tectonic lakes, fed by the Jhelum.'),
  ],
  part19RevisionNotes: [
    'Devprayag = Alaknanda + Bhagirathi; Godavari = Dakshin Ganga; Mahi crosses Tropic of Cancer twice.',
    'Narmada & Tapi = rift valleys + estuaries; Beas stays inside India.',
    'Chilika (lagoon, 1st Ramsar 1981), Wular (tectonic), Loktak (floating phumdis), Sambhar (salt).',
  ],
  part20RecommendedNext: { title: 'Indian Climate, Monsoon Mechanism & Soils', targetSlug: 'india-climate-monsoon-soils', reason: 'Explains the seasonal rainfall and soil diversity shaping Indian agriculture.' },
};

export const INDIA_CLIMATE_SOILS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IG-003',
  slug: 'india-climate-monsoon-soils',
  branch: 'indian_geography',
  branchLabel: 'Indian Geography',
  title: 'Indian Climate, Monsoon Mechanism & Soils',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Contemporary India I', 'NCERT Class XI India: Physical Environment'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'India’s Tropical Monsoon climate governs everything from sowing calendars to military logistics. Understanding why the Tamil Nadu coast stays wet in winter, how El Niño alters rainfall, and what defines Black (Regur) vs Laterite soil guarantees steady CDS marks.',
  part2Prerequisites: ['Physical Geography of India (GK-IG-001).'],
  part3LearningObjectives: [
    'Explain differential heating, ITCZ shift, SW Monsoon onset (Arabian Sea vs Bay of Bengal branches), and retreating NE Monsoon.',
    'Relate El Niño, La Niña, IOD, and Western Disturbances to Indian rainfall anomalies.',
    'Match ICAR’s major Indian soil types with parent material, colour, fertility, and flagship crops.',
  ],
  part4Theory: [
    'In summer, intense heating creates low pressure over NW India and pulls the Inter-Tropical Convergence Zone (ITCZ) northward. Moist SE trade winds cross the Equator, deflect right under the Coriolis force, and strike Kerala around 1 June as the South-West Monsoon — splitting into the Arabian Sea branch (heavy rain on windward Western Ghats) and Bay of Bengal branch (Assam/Meghalaya → Ganga plains).',
    'Between October and December, winds reverse into the North-East (retreating) Monsoon, picking up moisture from the Bay of Bengal and delivering heavy winter rainfall to the Coromandel Coast (Tamil Nadu). Meanwhile, extra-tropical Western Disturbances from the Mediterranean bring winter rain/snow to NW India — vital for Rabi wheat!',
    'India’s four largest soil orders: Alluvial (most widespread, fertile Khadar/Bhangar, rice/wheat/sugarcane), Black/Regur (Deccan basalt, self-ploughing clay, moisture-retentive, ideal for cotton), Red & Yellow (iron oxide colour, crystalline rocks), and Laterite (intense tropical leaching, acidic, tea/coffee/cashew).',
  ],
  part5Definitions: [
    { term: 'ITCZ', definition: 'Inter-Tropical Convergence Zone — low-pressure belt near the Equator where trade winds converge.' },
    { term: 'Rain-Shadow Area', definition: 'Dry leeward slope behind mountains (e.g., Deccan plateau east of Western Ghats) receiving scanty rainfall.' },
    { term: 'Leaching', definition: 'Washing downward of soluble nutrients by heavy tropical rain, creating nutrient-poor Laterite soil.' },
  ],
  part6CoreConcepts: [
    { heading: 'El Niño vs La Niña', explanation: 'El Niño = abnormal warming of central/east Pacific waters → typically weakens Indian SW monsoon. La Niña = abnormal cooling → often strengthens SW monsoon.' },
    { heading: 'Western Disturbances', explanation: 'Cyclonic storms originating over the Mediterranean Sea, steered by subtropical westerly jet streams into Punjab/Haryana/UP in winter.' },
  ],
  part7ImportantFacts: [
    { fact: 'Mawsynram (Meghalaya)', context: 'Wettest place on Earth (funnelling orographic effect in Khasi Hills).' },
    { fact: 'Black Soil ("Regur")', context: 'Swells when wet and cracks when dry ("self-ploughing"); rich in lime, iron, magnesia; ideal for cotton.' },
    { fact: 'Mango Showers & Kalbaisakhi', context: 'Pre-monsoon thunderstorms: Mango Showers (Kerala/Karnataka), Kalbaisakhi/Nor’westers (Bengal/Assam).' },
  ],
  part8Classifications: [
    {
      title: 'Major Indian Soil Types (ICAR Summary)',
      headers: ['Soil Type', 'Formation / Key Trait', 'Flagship Crops'],
      rows: [
        ['Alluvial', 'River silt (Northern Plains & Deltas); most fertile', 'Wheat, rice, sugarcane'],
        ['Black (Regur)', 'Deccan basalt lava; high moisture retention', 'Cotton, soybean'],
        ['Red & Yellow', 'Iron-rich crystalline rocks; porous', 'Millets, pulses, groundnut'],
        ['Laterite', 'Intense leaching under high heat & rain', 'Tea, coffee, cashew, rubber'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Annual Indian Rainfall Cycle',
    items: [
      { marker: 'Mar–May', detail: 'Pre-monsoon heat builds low pressure; Loo, Kalbaisakhi, Mango Showers.' },
      { marker: 'Jun–Sep', detail: 'SW Monsoon (~75% of annual Indian rainfall); windward heavy rain.' },
      { marker: 'Oct–Dec', detail: 'Retreating / NE Monsoon drives winter rains over Tamil Nadu (Coromandel).' },
      { marker: 'Dec–Feb', detail: 'Western Disturbances bring vital winter showers to NW Rabi wheat.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Explaining Tamil Nadu’s winter rainfall',
      prompt: 'Why does Chennai get more rain in October–December than June–September?',
      steps: ['During SW monsoon, Tamil Nadu sits parallel to the Bay of Bengal branch and in the rain-shadow of the Western Ghats.', 'In Oct–Dec, NE trade winds pick up Bay of Bengal moisture and strike the Coromandel coast directly.'],
      answer: 'Retreating (NE) Monsoon picking up moisture over Bay of Bengal',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ig3-b1', 'indian_geography', 'GK-IG-003', 'Soils', 'beginner', 'Which Indian soil is famously known as "Regur" or cotton soil?', ['Alluvial soil', 'Black soil', 'Laterite soil', 'Arid soil'], 'B', 'Black soil derived from Deccan volcanic basalt retains moisture and is ideal for cotton.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ig3-i1', 'indian_geography', 'GK-IG-003', 'Monsoon', 'intermediate', 'The Coromandel Coast (Tamil Nadu) receives the bulk of its annual rainfall from:', ['Arabian Sea branch of SW Monsoon', 'North-East (Retreating) Monsoon', 'Loo winds', 'Chinook winds'], 'B', 'NE monsoon winds cross the warm Bay of Bengal and drop heavy rain along Tamil Nadu.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ig3-a1', 'indian_geography', 'GK-IG-003', 'Soils', 'advanced', 'Laterite soils develop mainly under conditions of:', ['Low rainfall and extreme cold', 'High temperature and heavy rainfall causing intense leaching', 'River delta siltation', 'Wind-blown desert sand'], 'B', 'Heavy tropical rains leach out silica and lime, leaving iron/aluminium oxides.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ig3-c1', 'indian_geography', 'GK-IG-003', 'Weather Systems', 'cds_level', 'Winter rainfall in Punjab and Haryana ("Mahawat"), beneficial for Rabi wheat, is brought by:', ['Western Disturbances from the Mediterranean region', 'Tropical cyclones from the Arabian Sea', 'SW Monsoon onset', 'SE Trade Winds'], 'A', 'Subtropical westerly jets steer Mediterranean Western Disturbances across NW India in winter.'),
    makeGkQ('ig3-c2', 'indian_geography', 'GK-IG-003', 'ENSO', 'cds_level', 'An abnormal warming of central and eastern equatorial Pacific sea-surface temperatures associated with weaker Indian monsoons is called:', ['La Niña', 'El Niño', 'Coriolis Effect', 'Polar Vortex'], 'B', 'El Niño disrupts Walker circulation and frequently correlates with below-normal SW monsoon rain.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Contrast SW vs NE Monsoon Map', method: 'SW = summer, almost all of India EXCEPT TN coast. NE = post-monsoon/winter, peak rain in TN coast.', whenToUse: 'Climate & rainfall MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Thinking Red soil is poor because it lacks iron.', correction: 'Red soil gets its red colour FROM iron oxide; it mainly lacks nitrogen, phosphorus, and humus.' },
  ],
  part18ChapterTest: [
    makeGkQ('ig3-t1', 'indian_geography', 'GK-IG-003', 'Soils', 'beginner', 'Which is the most widespread and fertile soil group in India?', ['Laterite', 'Alluvial', 'Black', 'Peaty'], 'B', 'Alluvial soil covers ~40%+ of India’s land area across the Northern Plains and coastal deltas.'),
    makeGkQ('ig3-t2', 'indian_geography', 'GK-IG-003', 'Pre-Monsoon', 'intermediate', 'Violent pre-monsoon evening thunderstorms in West Bengal and Assam are locally called:', ['Loo', 'Kalbaisakhi (Nor’westers)', 'Mango Showers', 'Mistral'], 'B', 'Kalbaisakhi occurs in April–May aiding jute/tea/rice.'),
    makeGkQ('ig3-t3', 'indian_geography', 'GK-IG-003', 'Rain', 'intermediate', 'Mawsynram, receiving the highest average annual rainfall in India, sits in which hill range?', ['Garo Hills', 'Khasi Hills', 'Mizo Hills', 'Nilgiri Hills'], 'B', 'East Khasi Hills of Meghalaya funnel moist Bay of Bengal winds upward.'),
    makeGkQ('ig3-t4', 'indian_geography', 'GK-IG-003', 'Black Soil', 'cds_level', 'Why is Black (Regur) soil called "self-ploughing"?', ['It never dries out', 'Deep cracks open in dry summer allowing natural aeration', 'Earthworms turn it into gravel', 'It lies only on hill slopes'], 'B', 'Clayey montmorillonite minerals swell when wet and develop wide aeration cracks when dry.'),
    makeGkQ('ig3-t5', 'indian_geography', 'GK-IG-003', 'Vegetation', 'cds_level', 'Mangrove forests like the Sundarbans are classified as:', ['Alpine vegetation', 'Tidal / Littoral forests', 'Tropical thorn forests', 'Temperate conifers'], 'B', 'Mangroves thrive in saline tidal estuaries (Sundari trees give Sundarbans its name).'),
  ],
  part19RevisionNotes: [
    'SW Monsoon (Jun–Sep, ITCZ north shift); NE Monsoon (Oct–Dec, Tamil Nadu rain); Western Disturbances (winter wheat).',
    'El Niño warms Pacific (often weaker monsoon); La Niña cools Pacific.',
    'Alluvial (most widespread), Black/Regur (cotton, self-ploughing), Laterite (leached, tea/coffee).',
  ],
  part20RecommendedNext: { title: 'Agriculture, Minerals, Industries, Transport, Census & Disasters', targetSlug: 'india-agriculture-minerals-infra-pop', reason: 'Completes Indian Geography with economic and demographic concepts.' },
};

export const INDIA_ECON_GEO_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-IG-004',
  slug: 'india-agriculture-minerals-infra-pop',
  branch: 'indian_geography',
  branchLabel: 'Indian Geography',
  title: 'Agriculture, Minerals, Industries, Transport, Census & Disasters',
  classification: 'official',
  sourceReferences: ['NCERT Class X Contemporary India II', 'Census of India Static Definitions (censusindia.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Rounding out Indian Geography, this chapter brings together Kharif/Rabi/Zaid crop seasons, key mineral belts (Chota Nagpur Plateau), iron/steel & port locations, fundamental Census terms (sex ratio, literacy, density), and natural hazard zones.',
  part2Prerequisites: ['Indian Climate & Soils (GK-IG-003).'],
  part3LearningObjectives: [
    'Classify major crops into Kharif, Rabi, and Zaid seasons accurately.',
    'Locate key coal, iron ore, petroleum, and major port hubs on India’s map.',
    'Define standard Census concepts and distinguish natural disaster types (NDMA overview).',
  ],
  part4Theory: [
    'India’s three cropping seasons: Kharif (sown June–July with SW monsoon, harvested Sep–Oct: rice, maize, cotton, jowar, bajra, soybean), Rabi (sown Oct–Dec, harvested Mar–Apr: wheat, barley, mustard, gram, peas), and Zaid (short summer season: watermelon, cucumber, fodder).',
    'The Chota Nagpur Plateau (Jharkhand–Odisha–WB–Chhattisgarh belt) is India’s mineral heartland, hosting rich Gondwana coal (Jharia, Raniganj, Bokaro) and iron ore (Mayurbhanj, Bailadila, Kudremukh). Oldest oilfield: Digboi (Assam); major offshore field: Mumbai High.',
    'Major ports split along two coasts: West Coast (Kandla/Deendayal tidal port, Mumbai, JNPT, Mormugao, New Mangalore, Kochi) and East Coast (Kolkata riverine, Paradip, Visakhapatnam deepest landlocked, Chennai artificial, Ennore, Tuticorin). Census concepts: Literacy rate counts population aged 7+; Sex ratio = females per 1,000 males; Population density = persons per sq km.',
  ],
  part5Definitions: [
    { term: 'Golden Quadrilateral', definition: 'Express highway network linking Delhi, Mumbai, Chennai, and Kolkata.' },
    { term: 'Sex Ratio (India)', definition: 'Number of females per 1,000 males in a population.' },
    { term: 'Literacy Rate (India)', definition: 'Percentage of population aged 7 years and above able to read and write with understanding in any language.' },
  ],
  part6CoreConcepts: [
    { heading: 'Green Revolution', explanation: '1960s shift using HYV seeds, irrigation, fertilisers, and mechanisation (M.S. Swaminathan in India), initially transforming wheat/rice in Punjab, Haryana, and Western UP.' },
    { heading: 'Disaster Management Act (2005)', explanation: 'Created NDMA (chaired by Prime Minister), SDMAs (Chief Ministers), DDMAs (District Collectors), and NDRF for rapid response.' },
  ],
  part7ImportantFacts: [
    { fact: 'Digboi (Assam)', context: 'Oldest operating oil refinery/oilfield in India (and Asia).' },
    { fact: 'Kandla (Deendayal Port, Gujarat)', context: 'Major tidal port developed after Partition on the Gulf of Kutch.' },
    { fact: 'Visakhapatnam Port (AP)', context: 'India’s deepest natural landlocked port.' },
    { fact: 'Note on Census Data', context: 'Always verify the latest official published Census release on censusindia.gov.in rather than assuming outdated projections.' },
  ],
  part8Classifications: [
    {
      title: 'Indian Cropping Seasons',
      headers: ['Season', 'Sowing → Harvest', 'Major Crops'],
      rows: [
        ['Kharif', 'June–July → Sep–Oct', 'Rice, maize, cotton, groundnut, soybean'],
        ['Rabi', 'Oct–Dec → Mar–Apr', 'Wheat, barley, mustard, gram, peas'],
        ['Zaid', 'Mar → June (short summer)', 'Watermelon, muskmelon, cucumber'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Key Mineral & Energy Centres',
    items: [
      { marker: 'Coal (Gondwana)', detail: 'Jharia (Jharkhand), Raniganj (WB), Singrauli (MP/UP), Talcher (Odisha).' },
      { marker: 'Iron Ore', detail: 'Bailadila (Chhattisgarh), Kudremukh (Karnataka), Mayurbhanj (Odisha).' },
      { marker: 'Petroleum', detail: 'Digboi/Naharkatiya (Assam), Ankleshwar (Gujarat), Mumbai High (offshore).' },
      { marker: 'Copper', detail: 'Khetri (Rajasthan), Malanjkhand (MP), Singhbhum (Jharkhand).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Distinguishing Rabi from Kharif crops',
      prompt: 'Identify the odd one out: Wheat, Mustard, Gram, Cotton.',
      steps: ['Wheat, mustard, and gram are winter Rabi crops.', 'Cotton is a monsoon Kharif crop.'],
      answer: 'Cotton',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ig4-b1', 'indian_geography', 'GK-IG-004', 'Crops', 'beginner', 'Which of the following is a classic RABI crop in India?', ['Rice', 'Wheat', 'Cotton', 'Jowar'], 'B', 'Wheat is sown in autumn/winter and harvested in spring (Rabi).'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ig4-i1', 'indian_geography', 'GK-IG-004', 'Energy', 'intermediate', 'Which is the oldest oilfield / refinery region in India?', ['Mumbai High', 'Ankleshwar', 'Digboi', 'Barmer'], 'C', 'Digboi (Assam) began oil production in the late 19th century.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ig4-a1', 'indian_geography', 'GK-IG-004', 'Census', 'advanced', 'In the Indian Census, literacy rate is calculated for persons aged:', ['5 years and above', '7 years and above', '10 years and above', '18 years and above'], 'B', 'Since 1991, India calculates effective literacy for population aged 7 and above.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ig4-c1', 'indian_geography', 'GK-IG-004', 'Ports', 'cds_level', 'Which port on India’s east coast is famed as a deep natural landlocked harbour protected by Dolphin’s Nose hill?', ['Chennai', 'Kolkata', 'Visakhapatnam', 'Tuticorin'], 'C', 'Visakhapatnam (AP) is protected naturally by the Dolphin’s Nose promontory.'),
    makeGkQ('ig4-c2', 'indian_geography', 'GK-IG-004', 'Disasters', 'cds_level', 'Under the Disaster Management Act, 2005, who serves as the ex-officio Chairperson of NDMA?', ['Home Minister', 'Defence Minister', 'Prime Minister of India', 'Cabinet Secretary'], 'C', 'The Prime Minister chairs the National Disaster Management Authority (NDMA).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Khetri = Copper, Jharia = Coal', method: 'Pair rare minerals directly with state anchors (Khetri–RJ copper; Panna–MP diamond; Kolar/Hutti–KA gold).', whenToUse: 'Mineral matching MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Kolkata (riverine port on Hooghly) with Chennai (artificial sea port).', correction: 'Kolkata/Haldia = riverine; Chennai = artificial; Kandla = tidal.' },
  ],
  part18ChapterTest: [
    makeGkQ('ig4-t1', 'indian_geography', 'GK-IG-004', 'Minerals', 'beginner', 'Khetri mines in Rajasthan are famous for:', ['Iron ore', 'Copper', 'Coal', 'Bauxite'], 'B', 'Khetri has long been India’s signature copper-mining centre.'),
    makeGkQ('ig4-t2', 'indian_geography', 'GK-IG-004', 'Agriculture', 'intermediate', 'Who is widely regarded as the "Father of the Green Revolution in India"?', ['Verghese Kurien', 'M.S. Swaminathan', 'Norman Borlaug', 'Vikram Sarabhai'], 'B', 'M.S. Swaminathan led India’s Green Revolution; Verghese Kurien led the White Revolution (dairy).'),
    makeGkQ('ig4-t3', 'indian_geography', 'GK-IG-004', 'Transport', 'intermediate', 'The Golden Quadrilateral highway connects Delhi, Mumbai, Kolkata, and:', ['Hyderabad', 'Chennai', 'Bengaluru', 'Ahmedabad'], 'B', 'The Golden Quadrilateral links India’s four metro corners: Delhi, Mumbai, Chennai, Kolkata.'),
    makeGkQ('ig4-t4', 'indian_geography', 'GK-IG-004', 'Census', 'cds_level', 'In India, the official Sex Ratio is expressed as:', ['Males per 100 females', 'Females per 1,000 males', 'Females per 100 males', 'Children per 1,000 adults'], 'B', 'Standard Indian Census metric: females per 1,000 males.'),
    makeGkQ('ig4-t5', 'indian_geography', 'GK-IG-004', 'Minerals', 'cds_level', 'The mineral-rich "Ruhr of India" nickname applies to which plateau region?', ['Malwa Plateau', 'Chota Nagpur Plateau', 'Deccan Trap', 'Ladakh Plateau'], 'B', 'Chota Nagpur Plateau holds India’s densest concentration of coal, iron ore, and mica.'),
  ],
  part19RevisionNotes: [
    'Kharif = monsoon (rice/cotton); Rabi = winter (wheat/mustard); Zaid = summer (melons).',
    'Digboi (oldest oil), Jharia/Raniganj (coal), Khetri (copper), Chota Nagpur (mineral heartland).',
    'NDMA chair = PM; Literacy = age 7+; Sex ratio = females / 1,000 males.',
  ],
  part20RecommendedNext: { title: 'Earth, Latitude/Longitude, Interior, Earthquakes & Volcanoes', targetSlug: 'earth-latlong-interior-tectonics', reason: 'Shifts cleanly from Indian Geography to World & Physical Geography.' },
};
