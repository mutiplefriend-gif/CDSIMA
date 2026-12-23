import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const EARTH_TECTONICS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-WG-001',
  slug: 'earth-latlong-interior-tectonics',
  branch: 'world_geography',
  branchLabel: 'World & Physical Geography',
  title: 'Earth, Latitude/Longitude, Interior, Earthquakes & Volcanoes',
  classification: 'official',
  sourceReferences: ['NCERT Class XI Fundamentals of Physical Geography'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Understanding Earth as a rotating, tilted planet explains seasons, day/night length, world time zones (15° = 1 hour), rock cycles, and why earthquakes cluster along the Pacific "Ring of Fire".',
  part2Prerequisites: ['None required — foundational physical geography.'],
  part3LearningObjectives: [
    'Calculate local time differences using longitude (1° = 4 minutes; east = ahead, west = behind).',
    'Connect Earth’s 23.5° axial tilt with solstices and equinoxes.',
    'Compare Earth’s interior layers, seismic waves (P vs S), rock types, and plate boundaries.',
  ],
  part4Theory: [
    'Earth rotates west-to-east once every ~24 hours (creating day/night & Coriolis deflection) and revolves around the Sun every 365.25 days at a 23.5° axial tilt (creating seasons). Equinoxes (21 March, 23 September) give equal day and night worldwide; Summer Solstice (21 June) puts the Sun overhead at Tropic of Cancer; Winter Solstice (22 December) puts it at Tropic of Capricorn.',
    'Longitudes measure east/west from Greenwich Prime Meridian (0°). Every 15° equals 1 hour (1° = 4 minutes). The International Date Line roughly follows 180° longitude: crossing eastward loses a calendar day (repeats a day), crossing westward advances a day.',
    'Earth’s interior splits into Crust (SIAL/SIMA — brittle outer shell), Mantle (semi-solid asthenosphere), and Core (outer liquid iron-nickel, inner solid iron-nickel). P-waves (primary/longitudinal) travel through BOTH solids and liquids; S-waves (secondary/transverse) travel ONLY through solids — proving the outer core is liquid! Three rock families: Igneous (solidified magma: granite, basalt), Sedimentary (layered fossils: limestone, sandstone), Metamorphic (heat/pressure altered: marble, slate, gneiss).',
  ],
  part5Definitions: [
    { term: 'Focus vs Epicentre', definition: 'Focus (hypocentre) = exact point underground where rupture begins; Epicentre = point directly above on Earth’s surface.' },
    { term: 'Mohorovičić Discontinuity', definition: 'Boundary separating Earth’s Crust from the underlying Mantle.' },
  ],
  part6CoreConcepts: [
    { heading: 'Time-Zone Math Rule', explanation: 'East adds time, West subtracts time (E-G-A: East Gain Add; W-L-S: West Lose Subtract). 1° longitude = 4 minutes.' },
    { heading: 'Plate Boundaries', explanation: 'Divergent (plates pull apart → mid-ocean ridges), Convergent (collide → fold mountains/subduction/Ring of Fire), Transform (slide past → earthquakes like San Andreas).' },
  ],
  part7ImportantFacts: [
    { fact: 'S-Wave Shadow Zone', context: 'Because S-waves cannot pass through liquids, they reveal Earth’s liquid outer core.' },
    { fact: 'Richter vs Mercalli Scale', context: 'Richter/Moment Magnitude measures seismic energy; Mercalli measures observed surface intensity/damage.' },
    { fact: 'Ring of Fire', context: 'Pacific basin margin hosting ~75% of the world’s active volcanoes and frequent earthquakes.' },
  ],
  part8Classifications: [
    {
      title: 'Three Major Rock Families',
      headers: ['Rock Type', 'Formation', 'Examples'],
      rows: [
        ['Igneous', 'Cooling/solidification of magma or lava', 'Granite (intrusive), Basalt (extrusive)'],
        ['Sedimentary', 'Compacted sediments (may hold fossils)', 'Sandstone, Limestone, Coal'],
        ['Metamorphic', 'Altered by intense heat & pressure', 'Marble (from limestone), Slate (from shale), Quartzite'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Earth’s Concentric Layers & Discontinuities',
    items: [
      { marker: 'Crust (0–35 km avg)', detail: 'Continental (SIAL/granite) & Oceanic (SIMA/basalt).' },
      { marker: 'Moho Discontinuity', detail: 'Boundary between Crust and Mantle.' },
      { marker: 'Mantle (to 2,900 km)', detail: 'Contains ductile Asthenosphere driving plate tectonics.' },
      { marker: 'Gutenberg Discontinuity', detail: 'Boundary between Mantle and liquid Outer Core.' },
      { marker: 'Core (to 6,371 km)', detail: 'Liquid outer iron-nickel (magnetic field) + solid inner core.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Computing longitude time difference',
      prompt: 'If it is 12:00 noon at Greenwich (0°), what is the local time at 82°30′E?',
      steps: ['82.5° × 4 min/degree = 330 minutes = 5 hours 30 minutes.', 'East → ADD time: 12:00 + 5:30 = 5:30 PM.'],
      answer: '5:30 PM',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('wg1-b1', 'world_geography', 'GK-WG-001', 'Time Zones', 'beginner', 'How many minutes does Earth take to rotate through 1° of longitude?', ['1 minute', '4 minutes', '15 minutes', '60 minutes'], 'B', '360° in 24 hours (1,440 min) → 1° = 4 minutes; 15° = 1 hour.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('wg1-i1', 'world_geography', 'GK-WG-001', 'Rocks', 'intermediate', 'Marble is a metamorphic rock formed under heat and pressure from:', ['Granite', 'Limestone', 'Basalt', 'Shale'], 'B', 'Limestone → Marble; Shale → Slate; Sandstone → Quartzite.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('wg1-a1', 'world_geography', 'GK-WG-001', 'Earth Interior', 'advanced', 'Which discontinuity separates Earth’s Crust from the Mantle?', ['Gutenberg', 'Mohorovičić (Moho)', 'Lehmann', 'Conrad'], 'B', 'Moho = Crust/Mantle; Gutenberg = Mantle/Outer Core; Lehmann = Outer/Inner Core.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('wg1-c1', 'world_geography', 'GK-WG-001', 'Seismology', 'cds_level', 'Which seismic wave property proved that Earth’s outer core is in a LIQUID state?', ['P-waves stop completely inside solids.', 'S-waves cannot travel through liquid layers.', 'Surface waves reflect off clouds.', 'P-waves accelerate inside gases.'], 'B', 'S-waves (transverse shear waves) vanish in the liquid outer core, creating a broad S-wave shadow zone.'),
    makeGkQ('wg1-c2', 'world_geography', 'GK-WG-001', 'Solstices', 'cds_level', 'On 21 June (Summer Solstice), the Sun shines vertically overhead at midday over the:', ['Equator', 'Tropic of Cancer (23.5°N)', 'Tropic of Capricorn (23.5°S)', 'Arctic Circle'], 'B', 'On 21 June the Northern Hemisphere tilts maximally toward the Sun (longest day in India).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'E-G-A Time Check', method: 'East Gain Add (0° → 82.5°E = +5:30). West Lose Subtract.', whenToUse: 'All longitude/time MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing earthquake Focus with Epicentre.', correction: 'Focus = underground origin; Epicentre = surface point directly above.' },
  ],
  part18ChapterTest: [
    makeGkQ('wg1-t1', 'world_geography', 'GK-WG-001', 'Equinox', 'beginner', 'Equal day and night occur across the globe on:', ['21 June & 22 December', '21 March & 23 September', '1 January & 1 July', '15 August & 26 January'], 'B', 'Vernal (21 Mar) and Autumnal (23 Sep) equinoxes place the Sun overhead at the Equator.'),
    makeGkQ('wg1-t2', 'world_geography', 'GK-WG-001', 'Rocks', 'intermediate', 'Which rock family most commonly preserves FOSSILS?', ['Igneous', 'Sedimentary', 'Metamorphic', 'Basaltic'], 'B', 'Layered deposition in sedimentary rocks traps organic remains without extreme melting.'),
    makeGkQ('wg1-t3', 'world_geography', 'GK-WG-001', 'Earthquakes', 'intermediate', 'The Pacific "Ring of Fire" is chiefly associated with:', ['Deserts', 'Active volcanoes and earthquakes along convergent plates', 'Coral reefs only', 'Glacial fjords'], 'B', 'Subduction zones ring the Pacific basin, driving intense seismicity and volcanism.'),
    makeGkQ('wg1-t4', 'world_geography', 'GK-WG-001', 'Scales', 'cds_level', 'Which scale measures the observable surface damage/intensity of an earthquake rather than released energy?', ['Richter scale', 'Mercalli scale', 'Beaufort scale', 'Kelvin scale'], 'B', 'Modified Mercalli (I–XII) measures intensity/damage; Beaufort measures wind speed.'),
    makeGkQ('wg1-t5', 'world_geography', 'GK-WG-001', 'Tectonics', 'cds_level', 'The Himalayan mountains were formed primarily by which type of plate boundary?', ['Divergent oceanic boundary', 'Continent–continent convergent boundary', 'Transform fault', 'Hotspot plume'], 'B', 'Collision of the Indian and Eurasian continental plates uplifted the young fold Himalayas.'),
  ],
  part19RevisionNotes: [
    '1° longitude = 4 min; East adds, West subtracts. Equinox = 21 Mar & 23 Sep.',
    'Moho (Crust/Mantle), Gutenberg (Mantle/Core); S-waves prove liquid outer core.',
    'Limestone→Marble, Shale→Slate; Himalayas = continent–continent convergence.',
  ],
  part20RecommendedNext: { title: 'Atmosphere, Weather, Pressure Belts, Winds & Ocean Currents', targetSlug: 'atmosphere-weather-winds-currents', reason: 'Explains global air and sea circulation driving climate worldwide.' },
};

export const ATMOSPHERE_CURRENTS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-WG-002',
  slug: 'atmosphere-weather-winds-currents',
  branch: 'world_geography',
  branchLabel: 'World & Physical Geography',
  title: 'Atmosphere, Weather, Pressure Belts, Winds & Ocean Currents',
  classification: 'official',
  sourceReferences: ['NCERT Class XI Fundamentals of Physical Geography'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Almost all weather phenomena happen inside the bottom-most Troposphere (~8–18 km). Above it sits the protective Ozone layer (Stratosphere), planetary wind belts steered by the Coriolis force, and warm/cold ocean currents that turn Europe mild and Namibia desert.',
  part2Prerequisites: ['Earth & Tectonics (GK-WG-001).'],
  part3LearningObjectives: [
    'Sequence all 5 atmospheric layers with temperature behaviour and practical features.',
    'Apply Coriolis deflection (Right in NH, Left in SH) to planetary winds and cyclones.',
    'Separate major warm vs cold ocean currents and link cold currents to coastal deserts.',
  ],
  part4Theory: [
    'Atmospheric composition: ~78% Nitrogen, ~21% Oxygen, ~0.93% Argon, ~0.04% CO₂. Layers bottom-to-top: Troposphere (weather, temperature drops ~6.5°C/km = Normal Lapse Rate), Stratosphere (ozone layer absorbs UV, steady jet flight), Mesosphere (coldest layer, meteors burn up), Thermosphere/Ionosphere (reflects radio waves, auroras), Exosphere.',
    'Planetary winds blow from High to Low pressure and curve RIGHT in the Northern Hemisphere and LEFT in the Southern Hemisphere due to the Coriolis force (zero at the Equator — which is why tropical cyclones do NOT form right on the Equator!).',
    'Warm ocean currents (Gulf Stream, Kuroshio, Brazil, Agulhas) bring warmth and moisture; cold ocean currents (Labrador, Humboldt/Peru, Benguela, Canary, California) cool overlying air, suppressing rain and helping create western coastal deserts (Atacama, Namib, Sahara margins). Where warm and cold currents meet (e.g., Gulf Stream + Labrador near Newfoundland), dense fog forms along rich fishing grounds!',
  ],
  part5Definitions: [
    { term: 'Normal Lapse Rate', definition: 'Drop in temperature with altitude inside the Troposphere (~6.5°C per 1,000 m).' },
    { term: 'Coriolis Force', definition: 'Apparent deflection caused by Earth’s rotation: right in NH, left in SH; zero at Equator.' },
  ],
  part6CoreConcepts: [
    { heading: 'Local Winds Watchlist', explanation: 'Warm: Chinook (Rockies "snow-eater"), Foehn (Alps), Loo (India), Sirocco (Sahara→Med). Cold: Mistral (Rhône valley/France), Bora (Adriatic).' },
    { heading: 'Cyclone Rotation Direction', explanation: 'NH cyclone = anticlockwise inward; SH cyclone = clockwise inward (anticyclones reverse both).' },
  ],
  part7ImportantFacts: [
    { fact: 'No Cyclones at Equator', context: 'Coriolis force equals zero at 0° latitude, preventing rotational spin-up.' },
    { fact: 'Grand Banks (Newfoundland)', context: 'Rich fishery created where warm Gulf Stream meets cold Labrador Current.' },
    { fact: 'Sargasso Sea (North Atlantic)', context: 'Unique ocean region bounded by swirling currents with NO land boundaries.' },
  ],
  part8Classifications: [
    {
      title: 'Key Warm vs Cold Ocean Currents',
      headers: ['Ocean', 'Warm Currents', 'Cold Currents'],
      rows: [
        ['Atlantic', 'Gulf Stream, Brazil, North Atlantic Drift', 'Labrador, Canary, Benguela, Falkland'],
        ['Pacific', 'Kuroshio, East Australian', 'Oyashio, California, Humboldt (Peru)'],
        ['Indian', 'Agulhas, Mozambique', 'West Australian'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Layers of Earth’s Atmosphere (Bottom → Top)',
    items: [
      { marker: '1. Troposphere', detail: 'Clouds, rain, storms; temp falls with height (~6.5°C/km).' },
      { marker: '2. Stratosphere', detail: 'Ozone layer absorbs UV; temp rises with height.' },
      { marker: '3. Mesosphere', detail: 'Coldest layer; most meteors burn here.' },
      { marker: '4. Thermosphere / Ionosphere', detail: 'Auroras & radio-wave reflection.' },
      { marker: '5. Exosphere', detail: 'Thin outermost transition into space.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Explaining western coastal deserts',
      prompt: 'Which cold ocean current runs along Peru/Chile helping keep the Atacama Desert ultra-arid?',
      steps: ['Humboldt (Peru) Current flows north along South America’s west coast.', 'Cold water chills air, blocking convection and rain.'],
      answer: 'Humboldt (Peru) Current',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('wg2-b1', 'world_geography', 'GK-WG-002', 'Atmosphere', 'beginner', 'The protective ozone layer is located primarily in which atmospheric layer?', ['Troposphere', 'Stratosphere', 'Mesosphere', 'Exosphere'], 'B', 'Stratospheric ozone absorbs harmful solar ultraviolet (UV) radiation.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('wg2-i1', 'world_geography', 'GK-WG-002', 'Currents', 'intermediate', 'Which of the following is a COLD ocean current?', ['Gulf Stream', 'Kuroshio', 'Labrador', 'Agulhas'], 'C', 'The Labrador Current carries icy Arctic water south past Canada.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('wg2-a1', 'world_geography', 'GK-WG-002', 'Winds', 'advanced', 'The warm dry downslope wind nicknamed the "snow-eater" along the eastern Rockies is the:', ['Mistral', 'Chinook', 'Bora', 'Harmattan'], 'B', 'Chinook warms rapidly by adiabatic compression descending the Rockies.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('wg2-c1', 'world_geography', 'GK-WG-002', 'Cyclones', 'cds_level', 'Why do tropical cyclones rarely form right at the Equator (0° latitude)?', ['Ocean water is too cold.', 'Coriolis force is zero at the Equator.', 'Gravity vanishes.', 'Air pressure is always 1050 hPa.'], 'B', 'Without Coriolis deflection, air converges straight inward rather than spinning into a cyclone.'),
    makeGkQ('wg2-c2', 'world_geography', 'GK-WG-002', 'Atmosphere', 'cds_level', 'In which atmospheric layer are radio waves reflected back to Earth enabling long-distance communication?', ['Troposphere', 'Ionosphere (part of Thermosphere)', 'Mesosphere', 'Stratopause'], 'B', 'Electrically charged ions in the Ionosphere reflect AM/shortwave radio signals.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Layer Mnemonic: T-S-M-T-E', method: 'Troposphere → Stratosphere → Mesosphere → Thermosphere → Exosphere ("The Smart Man Takes Exams").', whenToUse: 'Altitude ordering MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling "good ozone" (stratosphere) and "bad ozone" (ground-level smog) the same hazard.', correction: 'Stratospheric ozone shields UV; tropospheric ozone is a harmful pollutant.' },
  ],
  part18ChapterTest: [
    makeGkQ('wg2-t1', 'world_geography', 'GK-WG-002', 'Gases', 'beginner', 'Which gas makes up roughly 78% of Earth’s dry atmosphere?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Argon'], 'B', 'Dry air: ~78% N₂, ~21% O₂, ~0.93% Ar, ~0.04% CO₂.'),
    makeGkQ('wg2-t2', 'world_geography', 'GK-WG-002', 'Winds', 'intermediate', 'In the Northern Hemisphere, planetary winds deflect toward their:', ['Left', 'Right', 'Directly upward', 'Always due east'], 'B', 'Coriolis force deflects moving air right in NH and left in SH.'),
    makeGkQ('wg2-t3', 'world_geography', 'GK-WG-002', 'Atmosphere', 'intermediate', 'Which layer is the COLDEST layer of Earth’s atmosphere?', ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'], 'C', 'Mesosphere temperatures plunge near −90°C to −100°C.'),
    makeGkQ('wg2-t4', 'world_geography', 'GK-WG-002', 'Currents', 'cds_level', 'Which cold current contributes directly to the aridity of the Atacama Desert in South America?', ['Brazil Current', 'Humboldt (Peru) Current', 'Gulf Stream', 'Mozambique Current'], 'B', 'Humboldt/Peru current chills South America’s Pacific margin, suppressing rain.'),
    makeGkQ('wg2-t5', 'world_geography', 'GK-WG-002', 'Cyclones', 'cds_level', 'Tropical cyclones spin in which direction in the Northern Hemisphere?', ['Clockwise', 'Anticlockwise', 'Strictly straight lines', 'Alternating hourly'], 'B', 'Low-pressure inflow deflected right creates anticlockwise rotation in NH.'),
  ],
  part19RevisionNotes: [
    'T-S-M-T-E: weather (Troposphere), ozone (Stratosphere), coldest/meteors (Mesosphere), radio/auroras (Ionosphere).',
    'Coriolis: Right in NH, Left in SH, zero at Equator (no equatorial cyclones).',
    'Cold currents = coastal deserts (Humboldt→Atacama, Benguela→Namib); warm+cold = fog & fisheries.',
  ],
  part20RecommendedNext: { title: 'Continents, Oceans, Landforms, Capitals & Map Reading', targetSlug: 'continents-oceans-landforms-maps', reason: 'Completes Geography with strategic straits, landforms, and topographic map literacy.' },
};

export const LANDFORMS_MAPS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-WG-003',
  slug: 'continents-oceans-landforms-maps',
  branch: 'world_geography',
  branchLabel: 'World & Physical Geography',
  title: 'Continents, Oceans, Landforms, Capitals & Map Reading',
  classification: 'official',
  sourceReferences: ['NCERT Class VI–XI Geography', 'Topographic Map Reading Conventions'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Defence officers read maps, straits, and chokepoints constantly — both in CDS Geography and later in IMA tactics. This chapter covers strategic maritime straits, major mountain/desert/grassland belts, and topographic contour reading.',
  part2Prerequisites: ['Earth & Atmosphere (GK-WG-001, GK-WG-002).'],
  part3LearningObjectives: [
    'Locate key strategic straits and canals (Malacca, Hormuz, Bab-el-Mandeb, Suez, Panama, Gibraltar).',
    'Classify fold, block, and volcanic mountains plus major temperate grasslands (Steppes, Prairies, Pampas).',
    'Interpret map scale, Representative Fraction (RF), and contour-line spacing.',
  ],
  part4Theory: [
    'Seven continents (size order): Asia, Africa, North America, South America, Antarctica, Europe, Australia. Five oceans (size order): Pacific, Atlantic, Indian, Southern, Arctic. Deepest point: Mariana Trench (Challenger Deep, Pacific).',
    'Strategic maritime chokepoints link global sea lanes: Strait of Gibraltar (Mediterranean–Atlantic), Suez Canal (Mediterranean–Red Sea), Bab-el-Mandeb (Red Sea–Gulf of Aden), Strait of Hormuz (Persian Gulf–Gulf of Oman), Strait of Malacca (Indian Ocean–South China Sea), Panama Canal (Atlantic–Pacific).',
    'Map reading fundamentals: Representative Fraction (RF) expresses map distance : ground distance (e.g., 1:50,000 means 1 cm on map = 500 m on ground). Contour lines join points of equal elevation: closely spaced contours = STEEP slope; widely spaced contours = GENTLE slope; V-shaped contours pointing uphill indicate a valley/stream.',
  ],
  part5Definitions: [
    { term: 'Contour Line', definition: 'Imaginary line on a map connecting points of equal height above mean sea level.' },
    { term: 'Strait vs Isthmus', definition: 'Strait = narrow water channel linking two seas; Isthmus = narrow land strip linking two landmasses (e.g., Isthmus of Panama).' },
  ],
  part6CoreConcepts: [
    { heading: 'Temperate Grasslands Map', explanation: 'Prairies (North America), Pampas (Argentina/South America), Steppes (Eurasia), Veld (South Africa), Downs (Australia), Savanna (tropical Africa).' },
    { heading: 'Fold vs Block Mountains', explanation: 'Young fold: Himalayas, Alps, Andes, Rockies. Block mountains (horsts): Vosges, Black Forest, Sierra Nevada, Satpura.' },
  ],
  part7ImportantFacts: [
    { fact: 'Tropic of Cancer, Equator & Capricorn', context: 'Africa is the ONLY continent crossed by all three major latitudes.' },
    { fact: 'Andes (South America)', context: 'Longest continental mountain range on Earth.' },
    { fact: '1:50,000 Survey Map Scale', context: '1 cm represents 50,000 cm = 500 m (2 cm = 1 km).' },
  ],
  part8Classifications: [
    {
      title: 'Key Global Maritime Straits & Canals',
      headers: ['Chokepoint', 'Connects'],
      rows: [
        ['Strait of Malacca', 'Andaman Sea (Indian Ocean) ↔ South China Sea'],
        ['Strait of Hormuz', 'Persian Gulf ↔ Gulf of Oman'],
        ['Suez Canal', 'Mediterranean Sea ↔ Red Sea'],
        ['Strait of Gibraltar', 'Atlantic Ocean ↔ Mediterranean Sea'],
        ['Panama Canal', 'Caribbean Sea (Atlantic) ↔ Pacific Ocean'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'map_guide',
    title: 'Reading Topographic Contours Fast',
    items: [
      { marker: 'Packed Close', detail: 'Steep cliff or escarpment.' },
      { marker: 'Spaced Wide', detail: 'Gentle, gradual slope.' },
      { marker: 'Concentric Rings (Higher Inside)', detail: 'Hilltop / knoll.' },
      { marker: 'Isobar / Isohyet / Isotherm', detail: 'Lines of equal Pressure / Rainfall / Temperature.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Map scale conversion',
      prompt: 'On a 1:50,000 map, what ground distance equals 4 cm?',
      steps: ['1 cm = 50,000 cm = 500 m = 0.5 km.', '4 cm = 4 × 0.5 km = 2 km.'],
      answer: '2 km',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('wg3-b1', 'world_geography', 'GK-WG-003', 'Continents', 'beginner', 'Which is the ONLY continent crossed by the Equator, Tropic of Cancer, AND Tropic of Capricorn?', ['Asia', 'Africa', 'South America', 'Australia'], 'B', 'Africa uniquely spans all three major latitude lines.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('wg3-i1', 'world_geography', 'GK-WG-003', 'Straits', 'intermediate', 'Which waterway links the Mediterranean Sea directly to the Red Sea?', ['Panama Canal', 'Suez Canal', 'Strait of Hormuz', 'Bering Strait'], 'B', 'The Suez Canal (Egypt) connects the Mediterranean and Red Seas.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('wg3-a1', 'world_geography', 'GK-WG-003', 'Grasslands', 'advanced', 'The temperate grasslands of South Africa are called:', ['Pampas', 'Prairies', 'Veld', 'Downs'], 'C', 'Veld = South Africa; Downs = Australia; Pampas = Argentina; Prairies = North America.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('wg3-c1', 'world_geography', 'GK-WG-003', 'Maps', 'cds_level', 'On a topographic map, closely packed contour lines indicate:', ['A flat marshland', 'A steep slope', 'A deep ocean trench only', 'Zero elevation'], 'B', 'Tight contour spacing means elevation changes sharply over a short horizontal distance (steep slope).'),
    makeGkQ('wg3-c2', 'world_geography', 'GK-WG-003', 'Chokepoints', 'cds_level', 'Which strategic strait separates Spain (Europe) from Morocco (Africa)?', ['Strait of Malacca', 'Strait of Gibraltar', 'Strait of Dover', 'Bosphorus'], 'B', 'Gibraltar links the Atlantic Ocean and Mediterranean Sea between Spain and Morocco.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Iso-Prefix Quick Table', method: 'Isobar = pressure; Isotherm = temperature; Isohyet = rainfall; Isohaline = salinity.', whenToUse: 'Climate & map terminology MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Isohyet (rainfall) with Isobar (pressure).', correction: '"Bar" = barometer (pressure); "Hyet" = rainfall.' },
  ],
  part18ChapterTest: [
    makeGkQ('wg3-t1', 'world_geography', 'GK-WG-003', 'Oceans', 'beginner', 'The Mariana Trench (deepest known oceanic trench) lies in which ocean?', ['Atlantic', 'Indian', 'Pacific', 'Arctic'], 'C', 'Challenger Deep in the Mariana Trench sits in the western Pacific Ocean.'),
    makeGkQ('wg3-t2', 'world_geography', 'GK-WG-003', 'Mountains', 'intermediate', 'Which is the longest continental mountain range in the world?', ['Himalayas', 'Andes', 'Rockies', 'Alps'], 'B', 'The Andes run ~7,000 km along South America’s western coast.'),
    makeGkQ('wg3-t3', 'world_geography', 'GK-WG-003', 'Grasslands', 'intermediate', 'The temperate grasslands of Argentina are called:', ['Steppes', 'Pampas', 'Savanna', 'Taiga'], 'B', 'Pampas = fertile temperate plains of Argentina/Uruguay.'),
    makeGkQ('wg3-t4', 'world_geography', 'GK-WG-003', 'Straits', 'cds_level', 'The Strait of Hormuz connects the Persian Gulf with the:', ['Red Sea', 'Gulf of Oman', 'Black Sea', 'South China Sea'], 'B', 'Hormuz is the critical global energy transit chokepoint leading to the Gulf of Oman.'),
    makeGkQ('wg3-t5', 'world_geography', 'GK-WG-003', 'Maps', 'cds_level', 'Lines connecting places receiving equal amounts of rainfall are called:', ['Isobars', 'Isohyets', 'Isotherms', 'Isohalines'], 'B', 'Isohyets = equal rainfall; Isobars = equal pressure.'),
  ],
  part19RevisionNotes: [
    'Africa = only continent crossed by Cancer, Equator & Capricorn; Andes = longest range.',
    'Malacca, Hormuz, Bab-el-Mandeb, Suez, Gibraltar, Panama.',
    'Contours close = steep; Isobar/Isotherm/Isohyet/Isohaline; 1:50,000 → 2 cm = 1 km.',
  ],
  part20RecommendedNext: { title: 'Historical Background, Constituent Assembly & Preamble', targetSlug: 'constitution-history-preamble', reason: 'Begins Indian Polity & Constitution — a core high-accuracy CDS section.' },
};
