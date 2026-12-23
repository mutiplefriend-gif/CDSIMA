import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const PHYSICS_MECHANICS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PH-001',
  slug: 'physics-mechanics-gravitation',
  branch: 'physics',
  branchLabel: 'General Science: Physics',
  title: 'Units, Motion, Laws of Motion, Energy, Gravitation & Pressure',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Science (Ch 8–11)', 'NCERT Class XI Physics Concepts'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'General Science accounts for roughly a quarter of the entire CDS GK paper — mostly straight from NCERT Class IX–X! This chapter builds your rock-solid foundation in SI units, Newton’s three laws, work/energy, gravitation, mass vs weight, and buoyancy.',
  part2Prerequisites: ['None required — basic school arithmetic helps for simple formulas.'],
  part3LearningObjectives: [
    'Distinguish scalar vs vector quantities and match key physical quantities to their SI units.',
    'Apply Newton’s 3 Laws of Motion and conservation of momentum to everyday defence/sports examples.',
    'Contrast mass vs weight, kinetic vs potential energy, and Archimedes’ principle/Pascal’s law.',
  ],
  part4Theory: [
    'Scalars carry magnitude only (distance, speed, mass, energy, time, temperature). Vectors carry magnitude AND direction (displacement, velocity, acceleration, force, momentum, weight). SI units: force = Newton (N), work/energy = Joule (J), power = Watt (W = J/s), pressure = Pascal (Pa = N/m²).',
    'Newton’s Laws: 1st (Inertia — passengers lurch forward when a bus brakes suddenly); 2nd (F = ma — rate of change of momentum); 3rd (Action–Reaction — equal and opposite forces on TWO different bodies, e.g., rocket propulsion & gun recoil!).',
    'Gravitation (F = G·m₁m₂/r²): Mass (kg) is constant everywhere; Weight (W = mg, in Newtons) changes with gravity (~1/6th on the Moon!). Buoyancy follows Archimedes’ Principle (upthrust = weight of fluid displaced), while Pascal’s Law underlies hydraulic brakes/lifts.',
  ],
  part5Definitions: [
    { term: '1 Horsepower (hp)', definition: 'Practical mechanical power unit equal to 746 Watts.' },
    { term: 'Escape Velocity (Earth)', definition: 'Minimum launch speed needed to escape Earth’s gravity without further propulsion (~11.2 km/s).' },
  ],
  part6CoreConcepts: [
    { heading: 'Work = Zero Cases', explanation: 'W = F·s·cos θ. Work is ZERO when displacement is zero (pushing a wall) OR force is perpendicular to motion (coolie carrying load horizontally, planet orbiting Sun).' },
    { heading: 'Pressure = Force / Area', explanation: 'Sharp knives cut easily because tiny contact area creates huge pressure; wide tractor tyres sink less because larger area lowers pressure.' },
  ],
  part7ImportantFacts: [
    { fact: 'Light-Year & Parsec', context: 'Both measure ASTRONOMICAL DISTANCE, NOT time! (1 light-year ≈ 9.46 × 10¹⁵ m).' },
    { fact: 'Barometer Sudden Drop', context: 'Signals an approaching storm; slow rise signals fair clear weather.' },
    { fact: 'Value of g at Earth’s Centre', context: 'Zero (weight becomes zero at the exact centre, though mass stays unchanged).' },
  ],
  part8Classifications: [
    {
      title: 'SI Units Quick Reference',
      headers: ['Quantity', 'SI Unit', 'Type'],
      rows: [
        ['Force', 'Newton (N)', 'Vector'],
        ['Work / Energy', 'Joule (J)', 'Scalar'],
        ['Power', 'Watt (W = J/s)', 'Scalar'],
        ['Pressure', 'Pascal (Pa = N/m²)', 'Scalar'],
        ['Momentum', 'kg·m/s', 'Vector'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Everyday Applications of Core Laws',
    items: [
      { marker: 'Newton’s 1st (Inertia)', detail: 'Beating a carpet removes dust; seatbelts catch forward motion.' },
      { marker: 'Newton’s 2nd (Impulse)', detail: 'Cricketer pulls hands back while catching to increase time & cut peak force.' },
      { marker: 'Newton’s 3rd (Action–Reaction)', detail: 'Rocket exhaust thrust & rifle recoil.' },
      { marker: 'Archimedes’ Principle', detail: 'Steel ships float via hollow displaced-water volume; submarines adjust ballast.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Comparing weight on Moon vs Earth',
      prompt: 'An object weighs 60 N on Earth. What are its mass (~g=10) and weight on the Moon?',
      steps: ['Mass on Earth = W/g = 60/10 = 6 kg (mass stays 6 kg everywhere!).', 'Moon gravity ≈ 1/6th → Moon weight = 60/6 = 10 N.'],
      answer: 'Mass = 6 kg; Moon weight = 10 N',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ph1-b1', 'physics', 'GK-PH-001', 'Units', 'beginner', '"Light-year" is a unit used to measure:', ['Time', 'Astronomical distance', 'Speed of sound', 'Luminous intensity'], 'B', 'A light-year is the distance light travels in vacuum in one Julian year (~9.46 trillion km).'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ph1-i1', 'physics', 'GK-PH-001', 'Newton Laws', 'intermediate', 'Recoil of a rifle after firing a bullet directly illustrates:', ['Newton’s First Law', 'Newton’s Third Law / Conservation of Momentum', 'Pascal’s Law', 'Hooke’s Law'], 'B', 'Forward momentum of the bullet equals backward recoil momentum of the rifle.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ph1-a1', 'physics', 'GK-PH-001', 'Energy', 'advanced', 'If the velocity of a moving body is doubled (mass constant), its Kinetic Energy becomes:', ['Double', 'Four times', 'Half', 'Unchanged'], 'B', 'KE = ½mv² → doubling v multiplies v² by 4.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ph1-c1', 'physics', 'GK-PH-001', 'Pressure', 'cds_level', 'Hydraulic brakes in heavy vehicles operate on the principle of:', ['Archimedes’ Principle', 'Pascal’s Law', 'Bernoulli’s Principle', 'Ohm’s Law'], 'B', 'Pascal’s Law states pressure applied to an enclosed incompressible fluid transmits equally in all directions.'),
    makeGkQ('ph1-c2', 'physics', 'GK-PH-001', 'Gravitation', 'cds_level', 'At the exact geometric centre of the Earth, the weight of a 10 kg steel block would be:', ['100 N', 'Zero', '98 N', 'Infinite'], 'B', 'At Earth’s centre g = 0, so Weight = mg = 0 (mass remains 10 kg).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Square-Power Check', method: 'KE scales with v²; Gravitational force scales with 1/r² (doubling distance quarters force!).', whenToUse: 'Proportional physics MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling "light-year" a unit of time or thinking mass changes on the Moon.', correction: 'Light-year = distance; Mass stays constant everywhere.' },
  ],
  part18ChapterTest: [
    makeGkQ('ph1-t1', 'physics', 'GK-PH-001', 'SI Units', 'beginner', 'The SI unit of Pressure is:', ['Newton', 'Joule', 'Pascal', 'Watt'], 'C', '1 Pascal = 1 N/m².'),
    makeGkQ('ph1-t2', 'physics', 'GK-PH-001', 'Power', 'intermediate', 'One mechanical Horsepower (hp) equals approximately:', ['500 Watts', '746 Watts', '1000 Watts', '1200 Watts'], 'B', '1 hp ≈ 746 W.'),
    makeGkQ('ph1-t3', 'physics', 'GK-PH-001', 'Gravity', 'intermediate', 'What is the approximate escape velocity from Earth’s surface?', ['1.6 km/s', '7.9 km/s', '11.2 km/s', '30 km/s'], 'C', 'Escape velocity ≈ 11.2 km/s (~7.9 km/s is low-Earth orbital speed).'),
    makeGkQ('ph1-t4', 'physics', 'GK-PH-001', 'Work', 'cds_level', 'A satellite completes a circular orbit around Earth. The net work done by Earth’s gravitational force is:', ['Positive and huge', 'Negative', 'Zero', 'Dependent on colour'], 'C', 'Gravity acts radially inward (perpendicular to tangential velocity → cos 90° = 0 → W = 0).'),
    makeGkQ('ph1-t5', 'physics', 'GK-PH-001', 'Weather', 'cds_level', 'A sudden sharp drop in atmospheric barometer reading typically warns of:', ['Dry calm weather', 'An approaching storm', 'Immediate snowfall only', 'Instrument warming'], 'B', 'Rapid low-pressure drop indicates strong storm/cyclone approach.'),
  ],
  part19RevisionNotes: [
    'Light-year = distance; 1 hp = 746 W; Escape velocity = 11.2 km/s; KE = ½mv².',
    'Mass constant; Weight = mg (0 at Earth’s centre, 1/6 on Moon).',
    'Pascal = hydraulic brakes; Archimedes = buoyancy; Newton 3rd = recoil/rockets.',
  ],
  part20RecommendedNext: { title: 'Heat, Temperature, Waves, Sound & Optics', targetSlug: 'physics-heat-waves-optics', reason: 'Covers mirror/lens optics and eye defects — CDS Science favourites!' },
};

export const PHYSICS_OPTICS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PH-002',
  slug: 'physics-heat-waves-optics',
  branch: 'physics',
  branchLabel: 'General Science: Physics',
  title: 'Heat, Temperature, Waves, Sound & Optics',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Sound & Class X Light — Reflection and Refraction'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'If there is one Physics chapter that repeats relentlessly in CDS, it is Optics & Sound: mirrors/lenses, Total Internal Reflection (mirages, optical fibres, sparkling diamonds), myopia vs hypermetropia, scattering (why sky is blue), and ultrasound/SONAR.',
  part2Prerequisites: ['Mechanics & SI Units (GK-PH-001).'],
  part3LearningObjectives: [
    'Convert between Celsius, Fahrenheit, and Kelvin scales (noting −40° equality) and contrast conduction/convection/radiation.',
    'Distinguish transverse (light) vs longitudinal (sound) waves and ultrasound applications.',
    'Match mirrors, lenses, optical phenomena (TIR, scattering, refraction), and eye defects accurately.',
  ],
  part4Theory: [
    'Temperature conversion: C/5 = (F − 32)/9, and K = C + 273.15 (notice −40°C = −40°F!). Heat transfers via Conduction (solids), Convection (fluids — sea/land breeze), and Radiation (vacuum — sunlight reaching Earth). Water has anomalous maximum density at 4°C (allowing aquatic life to survive under frozen lakes).',
    'Sound is a MECHANICAL LONGITUDINAL wave needing a medium (cannot travel in vacuum!). Speed order: Solids > Liquids > Gases (steel > water > air). Human audible range: 20 Hz to 20,000 Hz (>20 kHz = Ultrasound used in SONAR, medical scans, kidney-stone breaking).',
    'Light is an electromagnetic TRANSVERSE wave (speed in vacuum ≈ 3 × 10⁸ m/s). Concave mirrors (shaving, dental, headlights, solar furnaces) vs Convex mirrors (rear-view vehicle mirrors — wide field, upright diminished image). Total Internal Reflection (TIR, denser→rarer above critical angle) powers optical fibres, desert mirages, and diamond sparkle. Scattering explains blue sky & red sunsets (Rayleigh scattering: shorter blue scatters most!). Eye defects: Myopia (nearsighted → CONCAVE lens), Hypermetropia (farsighted → CONVEX lens).',
  ],
  part5Definitions: [
    { term: 'Total Internal Reflection (TIR)', definition: 'Complete reflection inside a denser medium when angle of incidence exceeds critical angle toward a rarer medium.' },
    { term: 'SONAR', definition: 'Sound Navigation And Ranging — uses ultrasonic echoes to measure underwater depth and locate submarines.' },
  ],
  part6CoreConcepts: [
    { heading: 'Optical Phenomena Match-Up', explanation: 'Scattering = blue sky / red sunset. Refraction = twinkling stars / bent stick in water. Dispersion = rainbow spectrum (violet bends most, red least). TIR = optical fibre, mirage, diamond brilliance.' },
    { heading: 'Dioptre (Lens Power)', explanation: 'P = 1 / f (in metres). Convex = +ve power; Concave = −ve power.' },
  ],
  part7ImportantFacts: [
    { fact: '−40° Equality', context: 'Celsius and Fahrenheit thermometers read identical values at −40°.' },
    { fact: 'Maximum Density of Water', context: 'Occurs at 4°C (ice is less dense than liquid water, so it floats!).' },
    { fact: 'Astigmatism & Presbyopia', context: 'Astigmatism → Cylindrical lens; Presbyopia (age-related) → Bifocal lens.' },
  ],
  part8Classifications: [
    {
      title: 'Vision Defects & Corrective Lenses',
      headers: ['Defect', 'Problem', 'Corrective Lens'],
      rows: [
        ['Myopia', 'Far objects blurry (image in front of retina)', 'Concave (− power)'],
        ['Hypermetropia', 'Near objects blurry (image behind retina)', 'Convex (+ power)'],
        ['Presbyopia', 'Age-related loss of accommodation', 'Bifocal'],
        ['Astigmatism', 'Uneven corneal curvature', 'Cylindrical'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Everyday Mirrors & Lenses Cheat-Sheet',
    items: [
      { marker: 'Concave Mirror', detail: 'Headlights, dentists, shaving mirrors, solar cookers.' },
      { marker: 'Convex Mirror', detail: 'Vehicle rear-view / side mirrors (always virtual, erect, diminished, wide view).' },
      { marker: 'Sound Waves', detail: 'Longitudinal mechanical; fastest in solids; zero in vacuum.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Lens power calculation',
      prompt: 'What is the power of a convex lens of focal length +50 cm?',
      steps: ['Convert to metres: f = +0.5 m.', 'P = 1 / 0.5 = +2 D (Dioptres).'],
      answer: '+2 D',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ph2-b1', 'physics', 'GK-PH-002', 'Optics', 'beginner', 'Which mirror is used as a rear-view mirror in vehicles?', ['Plane mirror', 'Concave mirror', 'Convex mirror', 'Cylindrical mirror'], 'C', 'Convex mirrors always form erect, diminished images providing a wide field of view.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ph2-i1', 'physics', 'GK-PH-002', 'Heat', 'intermediate', 'Water reaches its maximum density at:', ['0°C', '4°C', '10°C', '100°C'], 'B', 'Anomalous expansion gives water maximum density at 4°C.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ph2-a1', 'physics', 'GK-PH-002', 'TIR', 'advanced', 'Optical fibres transmit data over long distances using:', ['Dispersion', 'Total Internal Reflection (TIR)', 'Polarisation', 'Diffraction'], 'B', 'Light pulses bounce repeatedly along the glass core via TIR with minimal signal loss.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ph2-c1', 'physics', 'GK-PH-002', 'Sound', 'cds_level', 'In which medium does sound travel the FASTEST at normal conditions?', ['Vacuum', 'Air', 'Water', 'Steel'], 'D', 'Sound needs particle elasticity; it cannot travel in vacuum and moves fastest in rigid solids like steel.'),
    makeGkQ('ph2-c2', 'physics', 'GK-PH-002', 'Eye Defects', 'cds_level', 'A person who can read nearby text clearly but struggles with distant signboards suffers from ___ and needs a ___ lens.', ['Hypermetropia ... convex', 'Myopia ... concave', 'Astigmatism ... concave', 'Cataract ... cylindrical'], 'B', 'Myopia (nearsightedness) focuses distant light before the retina; diverging concave lens corrects it.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'My-Co / Hy-Cx Hook', method: 'Myopia → Concave (−); Hypermetropia → Convex (+).', whenToUse: 'Optics & eye MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Blaming blue sky on reflection of oceans.', correction: 'The sky looks blue due to Rayleigh scattering of shorter blue wavelengths by air molecules.' },
  ],
  part18ChapterTest: [
    makeGkQ('ph2-t1', 'physics', 'GK-PH-002', 'Temperature', 'beginner', 'At what temperature do Celsius and Fahrenheit scales read the exact same value?', ['0°', '−40°', '32°', '−273°'], 'B', 'C/5 = (F−32)/9 gives C = F = −40.'),
    makeGkQ('ph2-t2', 'physics', 'GK-PH-002', 'Heat Transfer', 'intermediate', 'Heat from the Sun reaches Earth primarily by:', ['Conduction', 'Convection', 'Radiation', 'Sublimation'], 'C', 'Only electromagnetic radiation traverses the vacuum of space.'),
    makeGkQ('ph2-t3', 'physics', 'GK-PH-002', 'Scattering', 'intermediate', 'The blue colour of the clear daytime sky is caused by:', ['Refraction', 'Dispersion', 'Scattering of light', 'Total internal reflection'], 'C', 'Shorter blue wavelengths scatter far more strongly than red in the atmosphere.'),
    makeGkQ('ph2-t4', 'physics', 'GK-PH-002', 'Hearing', 'cds_level', 'Sound waves above 20,000 Hz used in SONAR are termed:', ['Infrasonic', 'Audible', 'Ultrasonic', 'Supersonic'], 'C', 'Below 20 Hz = infrasonic; 20–20k Hz = audible; >20 kHz = ultrasonic.'),
    makeGkQ('ph2-t5', 'physics', 'GK-PH-002', 'Optics', 'cds_level', 'Which colour of visible light bends the MOST when passing through a glass prism?', ['Red', 'Yellow', 'Green', 'Violet'], 'D', 'Violet has the shortest visible wavelength and highest refractive index in glass.'),
  ],
  part19RevisionNotes: [
    '−40°C = −40°F; max water density = 4°C; Radiation crosses vacuum.',
    'Sound: longitudinal, 0 in vacuum, fastest in solids, >20 kHz = ultrasound (SONAR).',
    'TIR (fibres/mirage), Scattering (blue sky), Myopia→Concave, Hypermetropia→Convex.',
  ],
  part20RecommendedNext: { title: 'Electricity, Magnetism, Modern Physics & Everyday Tech', targetSlug: 'physics-electricity-magnetism-modern', reason: 'Completes Physics with circuits, transformers, and nuclear science.' },
};

export const PHYSICS_ELECTRICITY_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PH-003',
  slug: 'physics-electricity-magnetism-modern',
  branch: 'physics',
  branchLabel: 'General Science: Physics',
  title: 'Electricity, Magnetism, Modern Physics & Everyday Tech',
  classification: 'official',
  sourceReferences: ['NCERT Class X Electricity & Magnetic Effects', 'NCERT Class XII Modern Physics Basics'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Everyday electrical engineering and modern nuclear physics show up constantly in CDS: why household appliances are wired in parallel, how a fuse protects circuits, AC vs DC transformers, nuclear fission (reactors) vs fusion (Sun), and X-rays/microwaves.',
  part2Prerequisites: ['Mechanics & Waves (GK-PH-001, GK-PH-002).'],
  part3LearningObjectives: [
    'Apply Ohm’s Law (V = IR), series vs parallel resistor rules, and commercial electricity unit (1 kWh).',
    'Explain safety fuses, transformers (AC only!), and Fleming’s Left/Right Hand Rules.',
    'Distinguish nuclear fission vs fusion and recall EM spectrum ordering.',
  ],
  part4Theory: [
    'Ohm’s Law: V = IR (Resistance R in Ohms Ω, Power P = VI = I²R). Series wiring increases total resistance (R = R₁ + R₂) and shares current; Parallel wiring lowers resistance (1/R = 1/R₁ + 1/R₂) and keeps voltage constant — which is why all household wiring is PARALLEL! 1 unit of electricity = 1 kWh = 3.6 × 10⁶ Joules.',
    'A fuse wire (low melting point, high resistance — tin/lead alloy) connects in SERIES with the live wire to melt and break unsafe surges. AC (Alternating Current, 50 Hz / ~220 V in India) travels efficiently over long grids because transformers step AC voltage up/down (transformers do NOT work on steady DC!).',
    'Electromagnetic spectrum (longest wavelength → shortest): Radio → Microwave → Infrared → Visible → Ultraviolet → X-ray → Gamma ray. Nuclear Fission splits heavy nuclei (Uranium-235 in reactors); Nuclear Fusion merges light hydrogen isotopes into helium (powers the Sun and stars!).',
  ],
  part5Definitions: [
    { term: '1 kWh (Commercial Unit)', definition: 'Energy consumed by a 1,000 W appliance running for 1 hour = 3.6 × 10⁶ Joules.' },
    { term: 'Transformer', definition: 'Electromagnetic induction device that steps AC voltage up or down (works on AC only).' },
  ],
  part6CoreConcepts: [
    { heading: 'Ammeter vs Voltmeter', explanation: 'Ammeter measures current (connected in SERIES, low resistance). Voltmeter measures potential difference (connected in PARALLEL, high resistance).' },
    { heading: 'Fleming’s Hand Rules', explanation: 'Left-Hand Rule = Electric Motor (force on current-carrying conductor). Right-Hand Rule = Generator (induced current direction).' },
  ],
  part7ImportantFacts: [
    { fact: 'Filament & Heater Metals', context: 'Bulb filament = Tungsten (very high melting point); Heater coil = Nichrome (high resistivity, resists oxidation).' },
    { fact: 'Indian Household Supply', context: '220 V AC at 50 Hz frequency.' },
    { fact: 'Radioactivity Discovery', context: 'Henri Becquerel discovered radioactivity; Marie & Pierre Curie isolated Polonium/Radium.' },
  ],
  part8Classifications: [
    {
      title: 'Nuclear Fission vs Nuclear Fusion',
      headers: ['Feature', 'Fission', 'Fusion'],
      rows: [
        ['Process', 'Heavy nucleus splits into lighter ones', 'Light nuclei combine into heavier nucleus'],
        ['Fuel / Example', 'Uranium-235 (power reactors)', 'Deuterium/Tritium → Helium (Sun/stars)'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'EM Spectrum (Increasing Frequency & Energy →)',
    items: [
      { marker: 'Radio & Microwave', detail: 'Longest wavelength; broadcasts, radar, ovens.' },
      { marker: 'Infrared & Visible', detail: 'Remote controls, thermal imaging, human vision.' },
      { marker: 'UV, X-ray & Gamma', detail: 'Shortest wavelength, highest energy; medical imaging & sterilisation.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Calculating commercial electricity units',
      prompt: 'A 1,000 W heater runs for 3 hours daily. How many units (kWh) does it consume per day?',
      steps: ['1,000 W = 1 kW.', 'Energy = 1 kW × 3 h = 3 kWh (3 units).'],
      answer: '3 units',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ph3-b1', 'physics', 'GK-PH-003', 'Units', 'beginner', 'The SI unit of electrical resistance is:', ['Ampere', 'Volt', 'Ohm', 'Coulomb'], 'C', 'Resistance = Ohm (Ω); Current = Ampere; Voltage = Volt; Charge = Coulomb.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ph3-i1', 'physics', 'GK-PH-003', 'Safety', 'intermediate', 'An electric fuse wire should possess:', ['High melting point & low resistance', 'Low melting point & high resistance', 'Zero resistance', 'Insulating plastic core'], 'B', 'High resistance generates heat quickly on surge; low melting point breaks the circuit safely.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ph3-a1', 'physics', 'GK-PH-003', 'AC/DC', 'advanced', 'A step-up transformer works strictly on:', ['Direct Current (DC) only', 'Alternating Current (AC)', 'Static charge', 'Permanent batteries'], 'B', 'Transformers require a changing magnetic flux produced by AC.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ph3-c1', 'physics', 'GK-PH-003', 'Nuclear', 'cds_level', 'The immense energy radiating from the Sun and stars is produced primarily by:', ['Nuclear fission of uranium', 'Nuclear fusion of hydrogen into helium', 'Chemical combustion of coal', 'Radioactive decay of lead'], 'B', 'Extreme core temperature/pressure enables hydrogen nuclei to fuse into helium.'),
    makeGkQ('ph3-c2', 'physics', 'GK-PH-003', 'EM Waves', 'cds_level', 'Which of the following electromagnetic waves has the SHORTEST wavelength (and highest photon energy)?', ['Radio waves', 'Infrared rays', 'X-rays', 'Gamma rays'], 'D', 'Gamma rays carry the shortest wavelength and highest frequency/energy.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Motor = Left, Generator = Right', method: 'Fleming Left-Hand = Motor (electricity→motion); Right-Hand = Generator (motion→electricity).', whenToUse: 'Electromagnetism MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Wiring an ammeter in parallel or saying household sockets are in series.', correction: 'Households = parallel; Ammeter = series; Voltmeter = parallel.' },
  ],
  part18ChapterTest: [
    makeGkQ('ph3-t1', 'physics', 'GK-PH-003', 'Energy Unit', 'beginner', 'One commercial unit (1 kWh) equals how many Joules?', ['3.6 × 10³ J', '3.6 × 10⁶ J', '1000 J', '746 J'], 'B', '1,000 W × 3,600 s = 3.6 × 10⁶ Joules.'),
    makeGkQ('ph3-t2', 'physics', 'GK-PH-003', 'Materials', 'intermediate', 'Which metal is used for traditional incandescent light-bulb filaments?', ['Copper', 'Tungsten', 'Lead', 'Silver'], 'B', 'Tungsten has an extraordinarily high melting point (~3,422°C).'),
    makeGkQ('ph3-t3', 'physics', 'GK-PH-003', 'Meters', 'intermediate', 'To measure voltage across a resistor, a voltmeter must be connected in:', ['Series', 'Parallel', 'Diagonal earth', 'Open loop'], 'B', 'Voltmeter connects in parallel; ammeter connects in series.'),
    makeGkQ('ph3-t4', 'physics', 'GK-PH-003', 'India AC', 'cds_level', 'Standard domestic AC mains supply in India operates at:', ['110 V, 60 Hz', '220 V, 50 Hz', '440 V, 25 Hz', '12 V, 50 Hz'], 'B', 'India uses 220–230 V, 50 Hz alternating current.'),
    makeGkQ('ph3-t5', 'physics', 'GK-PH-003', 'Reactor', 'cds_level', 'In a nuclear fission reactor, control rods (like boron or cadmium) are used mainly to:', ['Accelerate neutrons', 'Absorb excess neutrons to regulate chain reaction rate', 'Generate steam directly', 'Insulate the building'], 'B', 'Control rods soak up neutrons to keep the chain reaction steady and safe.'),
  ],
  part19RevisionNotes: [
    'V = IR; Household = parallel; Ammeter = series, Voltmeter = parallel; 1 kWh = 3.6 × 10⁶ J.',
    'Fuse = low MP + high R (in series with live wire); Transformers = AC only; India = 220 V, 50 Hz.',
    'Sun = Fusion; Reactor = Fission; Gamma = shortest EM wavelength.',
  ],
  part20RecommendedNext: { title: 'Matter, Atoms, Periodic Table & Chemical Reactions', targetSlug: 'chemistry-matter-atoms-periodic', reason: 'Transitions smoothly into General Science: Chemistry.' },
};
