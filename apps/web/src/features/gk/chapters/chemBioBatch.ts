import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const CHEM_ATOMS_PERIODIC_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-CH-001',
  slug: 'chemistry-matter-atoms-periodic',
  branch: 'chemistry',
  branchLabel: 'General Science: Chemistry',
  title: 'Matter, Atoms, Periodic Table & Chemical Reactions',
  classification: 'official',
  sourceReferences: ['NCERT Class IX & X Science (Chemistry Chapters)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Chemistry in CDS rewards clear atomic fundamentals: phase changes (sublimation!), subatomic particles (isotopes vs isobars), Modern Periodic Table trends, and everyday reaction types (oxidation/reduction, corrosion, rancidity).',
  part2Prerequisites: ['None required — NCERT foundational chemistry.'],
  part3LearningObjectives: [
    'Contrast physical vs chemical changes and distinguish isotopes, isobars, and isotones.',
    'Recall Modern Periodic Law (atomic number, Moseley) and key trends across periods/groups.',
    'Classify combination, decomposition, displacement, and redox reactions cleanly.',
  ],
  part4Theory: [
    'Phase changes: Solid → Gas directly is SUBLIMATION (camphor, naphthalene, dry ice/solid CO₂). Physical changes (melting ice, dissolving salt) alter form without creating new substances; chemical changes (rusting iron, curdling milk, burning wood) produce new substances.',
    'Atomic structure: Proton (+1, Rutherford/Goldstein), Neutron (0, James Chadwick), Electron (−1, J.J. Thomson). Atomic Number (Z) = protons. Mass Number (A) = protons + neutrons. Isotopes share same Z, different A (e.g., ¹²C, ¹⁴C); Isobars share same A, different Z (⁴⁰Ar, ⁴⁰Ca).',
    'Modern Periodic Table (Henry Moseley, 1913) arranges elements by ATOMIC NUMBER (Z) into 18 Groups and 7 Periods. Moving left-to-right across a period: atomic radius generally shrinks, metallic character falls, electronegativity rises. Redox reactions pair Oxidation (loss of electrons / gain of O) with Reduction (gain of electrons / loss of O).',
  ],
  part5Definitions: [
    { term: 'Isotope vs Isobar', definition: 'Isotope: same atomic number (Z), different mass (A). Isobar: same mass (A), different atomic number (Z).' },
    { term: 'Redox (OIL RIG)', definition: 'Oxidation Is Loss (of electrons); Reduction Is Gain (of electrons).' },
  ],
  part6CoreConcepts: [
    { heading: 'Dry Ice', explanation: 'Solid carbon dioxide (CO₂) — sublimes directly into gas at atmospheric pressure without turning liquid.' },
    { heading: 'Noble Gases (Group 18)', explanation: 'Helium, Neon, Argon, Krypton, Xenon, Radon — full outer shell, chemically inert.' },
  ],
  part7ImportantFacts: [
    { fact: 'Carbon-14 Isotope', context: 'Used in radiocarbon dating of ancient archaeological remains.' },
    { fact: 'Highest Electronegativity', context: 'Fluorine (F) is the most electronegative element in the Periodic Table.' },
  ],
  part8Classifications: [
    {
      title: 'Subatomic Particles Summary',
      headers: ['Particle', 'Charge', 'Discoverer'],
      rows: [
        ['Electron', '−1', 'J.J. Thomson'],
        ['Proton', '+1', 'E. Goldstein / Rutherford (nucleus)'],
        ['Neutron', '0 (neutral)', 'James Chadwick'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Key Chemical Reaction Types',
    items: [
      { marker: 'Combination', detail: 'A + B → AB (e.g., CaO + H₂O → Ca(OH)₂).' },
      { marker: 'Displacement', detail: 'More reactive metal displaces less reactive (Fe + CuSO₄ → FeSO₄ + Cu).' },
      { marker: 'Redox', detail: 'Simultaneous oxidation & reduction (e.g., rusting/combustion).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Identifying isotopes vs isobars',
      prompt: 'Are ⁴⁰₁₈Ar and ⁴⁰₂₀Ca isotopes or isobars?',
      steps: ['Top mass number (A) = 40 for both.', 'Bottom atomic number (Z) = 18 vs 20 (different!).'],
      answer: 'Isobars',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ch1-b1', 'chemistry', 'GK-CH-001', 'States of Matter', 'beginner', 'Direct conversion of a solid into vapour without passing through liquid state is called:', ['Condensation', 'Sublimation', 'Evaporation', 'Freezing'], 'B', 'Camphor, naphthalene, and dry ice sublime directly into gas.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ch1-i1', 'chemistry', 'GK-CH-001', 'Atoms', 'intermediate', 'Who discovered the neutron inside the atomic nucleus?', ['J.J. Thomson', 'James Chadwick', 'Niels Bohr', 'John Dalton'], 'B', 'James Chadwick discovered the neutral neutron in 1932.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ch1-a1', 'chemistry', 'GK-CH-001', 'Periodic Table', 'advanced', 'The Modern Periodic Law arranges elements in increasing order of their:', ['Atomic mass', 'Atomic number (Z)', 'Density', 'Boiling point'], 'B', 'Henry Moseley showed atomic number (protons), not atomic mass, governs periodic properties.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ch1-c1', 'chemistry', 'GK-CH-001', 'Isotopes', 'cds_level', 'Which radioactive isotope is widely used for dating ancient organic archaeological fossils?', ['Cobalt-60', 'Carbon-14', 'Iodine-131', 'Uranium-238'], 'B', 'C-14 dates organic remains; Co-60 treats cancer; I-131 treats thyroid disorders.'),
    makeGkQ('ch1-c2', 'chemistry', 'GK-CH-001', 'Redox', 'cds_level', 'In terms of electron transfer, OXIDATION is defined as:', ['Gain of electrons', 'Loss of electrons', 'Loss of protons', 'Addition of neutrons'], 'B', 'OIL RIG: Oxidation Is Loss of electrons; Reduction Is Gain.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'IsoTOP = Same ProTons', method: 'Iso-Tope has "P" → same Protons (Z). Iso-Bar = same mass (A).', whenToUse: 'Atomic pairs MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Mendeleev’s periodic law (atomic mass) with Modern law (atomic number).', correction: 'Modern Periodic Table uses Atomic Number (Z).' },
  ],
  part18ChapterTest: [
    makeGkQ('ch1-t1', 'chemistry', 'GK-CH-001', 'Dry Ice', 'beginner', '"Dry ice" is chemically:', ['Frozen nitrogen', 'Solid carbon dioxide (CO₂)', 'Frozen oxygen', 'Compressed water'], 'B', 'Solid CO₂ sublimes cleanly without melting into liquid water.'),
    makeGkQ('ch1-t2', 'chemistry', 'GK-CH-001', 'Electronegativity', 'intermediate', 'Which element is the MOST electronegative in the Modern Periodic Table?', ['Oxygen', 'Fluorine', 'Chlorine', 'Sodium'], 'B', 'Fluorine (Group 17, Period 2) tops the Pauling electronegativity scale.'),
    makeGkQ('ch1-t3', 'chemistry', 'GK-CH-001', 'Physical/Chemical', 'intermediate', 'Which of the following is a CHEMICAL change?', ['Melting of wax', 'Boiling of water', 'Rusting of iron', 'Breaking glass'], 'C', 'Rusting creates hydrated iron oxide (a new chemical substance).'),
    makeGkQ('ch1-t4', 'chemistry', 'GK-CH-001', 'Periodic', 'cds_level', 'Moving from left to right across a period, atomic radius generally:', ['Increases', 'Decreases', 'Remains constant', 'Doubles'], 'B', 'Greater nuclear pull draws valence electrons inward across a period.'),
    makeGkQ('ch1-t5', 'chemistry', 'GK-CH-001', 'Noble Gases', 'cds_level', 'Inert noble gases occupy which group of the Modern Periodic Table?', ['Group 1', 'Group 2', 'Group 17', 'Group 18'], 'D', 'Group 18 holds He, Ne, Ar, Kr, Xe, Rn (Group 17 = halogens).'),
  ],
  part19RevisionNotes: [
    'Sublimation = solid→gas (dry ice/solid CO₂, camphor); Chadwick = neutron.',
    'Isotope = same Z (C-14 dating); Isobar = same A; Modern table = Z (Moseley).',
    'OIL RIG: Oxidation Is Loss of electrons; Fluorine = most electronegative.',
  ],
  part20RecommendedNext: { title: 'Acids/Bases/Salts, Metals, Carbon Compounds & Everyday Chemistry', targetSlug: 'chemistry-acids-metals-carbon-everyday', reason: 'Covers the highest-frequency practical salts, alloys, and fuels in CDS.' },
};

export const CHEM_EVERYDAY_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-CH-002',
  slug: 'chemistry-acids-metals-carbon-everyday',
  branch: 'chemistry',
  branchLabel: 'General Science: Chemistry',
  title: 'Acids/Bases/Salts, Metals, Carbon Compounds & Everyday Chemistry',
  classification: 'official',
  sourceReferences: ['NCERT Class X Science (Ch 2, 3, 4)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Almost every CDS paper asks about common chemical names (Baking Soda vs Washing Soda vs Plaster of Paris), alloy compositions (Brass vs Bronze), pH scale everyday values, diamond vs graphite, and fuels (CNG vs LPG).',
  part2Prerequisites: ['Atoms & Periodic Table (GK-CH-001).'],
  part3LearningObjectives: [
    'Recall chemical formulas/uses of Baking Soda, Washing Soda, Bleaching Powder, and Plaster of Paris.',
    'Differentiate key alloys (Brass, Bronze, Stainless Steel, Solder) and galvanisation.',
    'Compare carbon allotropes (diamond, graphite, fullerene) and LPG vs CNG fuels.',
  ],
  part4Theory: [
    'pH scale runs 0–14 (7 = neutral pure water; <7 acidic; >7 basic/alkaline). Tooth decay starts below pH 5.5; human blood stays tightly near pH 7.35–7.45. Everyday acids: lemon (citric), vinegar (acetic), ant sting (formic/methanoic), tamarind (tartaric), curd (lactic).',
    'Alloys improve strength and resist corrosion: Brass (Cu + Zn), Bronze (Cu + Sn), Solder (Pb + Sn), Stainless Steel (Fe + Cr + Ni + C). Galvanisation coats iron/steel with ZINC to prevent rusting.',
    'Carbon shows catenation (forming long chains) and allotropy: Diamond (hardest natural material, insulator, tetrahedral), Graphite (soft, conducts electricity, hexagonal layers), Fullerene (C₆₀). LPG = mainly Butane + Propane; CNG = mainly Methane (CH₄).',
  ],
  part5Definitions: [
    { term: 'Galvanisation', definition: 'Coating iron/steel with a thin protective zinc layer to block rusting.' },
    { term: 'Allotropy', definition: 'Existence of the same chemical element in two or more structurally different forms (diamond & graphite).' },
  ],
  part6CoreConcepts: [
    { heading: 'Amphoteric Oxides', explanation: 'Metal oxides reacting with BOTH acids and bases (e.g., Aluminium oxide Al₂O₃, Zinc oxide ZnO).' },
    { heading: 'Mercury (Hg) & Bromine (Br)', explanation: 'At room temperature, Mercury is the only liquid metal and Bromine is the only liquid non-metal.' },
  ],
  part7ImportantFacts: [
    { fact: 'Baking Soda vs Washing Soda', context: 'Baking = NaHCO₃ (Sodium bicarbonate); Washing = Na₂CO₃·10H₂O (Sodium carbonate).' },
    { fact: 'Plaster of Paris (POP)', context: 'CaSO₄·½H₂O (made by heating Gypsum CaSO₄·2H₂O carefully).' },
    { fact: 'Bleaching Powder', context: 'CaOCl₂ (Calcium oxychloride — disinfects drinking water).' },
  ],
  part8Classifications: [
    {
      title: 'High-Yield Alloys Composition',
      headers: ['Alloy', 'Components'],
      rows: [
        ['Brass', 'Copper + Zinc (Cu + Zn)'],
        ['Bronze', 'Copper + Tin (Cu + Sn)'],
        ['Solder', 'Lead + Tin (Pb + Sn)'],
        ['Stainless Steel', 'Iron + Chromium + Nickel (+ small Carbon)'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Everyday Acid Match-Up',
    items: [
      { marker: 'Vinegar', detail: 'Acetic acid (ethanoic acid).' },
      { marker: 'Lemon / Orange', detail: 'Citric acid.' },
      { marker: 'Ant / Nettle Sting', detail: 'Formic acid (methanoic acid).' },
      { marker: 'Curd / Sour Milk', detail: 'Lactic acid.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Distinguishing Brass from Bronze',
      prompt: 'Which metal combines with Copper to make BRONZE?',
      steps: ['BraSS has no Z-sound confusion: Brass = Cu + Z(inc).', 'BronZe = Cu + Tin (Sn).'],
      answer: 'Tin (Sn)',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ch2-b1', 'chemistry', 'GK-CH-002', 'Acids', 'beginner', 'Which acid is naturally present in vinegar?', ['Citric acid', 'Acetic acid', 'Lactic acid', 'Formic acid'], 'B', 'Vinegar is dilute aqueous acetic acid (CH₃COOH).'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ch2-i1', 'chemistry', 'GK-CH-002', 'Alloys', 'intermediate', 'Brass is an alloy of Copper and:', ['Tin', 'Zinc', 'Nickel', 'Lead'], 'B', 'Brass = Cu + Zn; Bronze = Cu + Sn.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ch2-a1', 'chemistry', 'GK-CH-002', 'Corrosion', 'advanced', 'Galvanisation protects iron from rusting by coating it with a thin layer of:', ['Aluminium', 'Zinc', 'Copper', 'Lead'], 'B', 'Zinc acts as a sacrificial anode protecting iron from oxidation.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ch2-c1', 'chemistry', 'GK-CH-002', 'Salts', 'cds_level', 'Which compound represents the chemical formula of Plaster of Paris?', ['CaSO₄·2H₂O', 'CaSO₄·½H₂O', 'NaHCO₃', 'CaOCl₂'], 'B', 'Calcium sulphate hemihydrate (CaSO₄·½H₂O) is POP; dihydrate is Gypsum.'),
    makeGkQ('ch2-c2', 'chemistry', 'GK-CH-002', 'Carbon', 'cds_level', 'Which allotrope of carbon is a GOOD conductor of electricity?', ['Diamond', 'Graphite', 'Quartz', 'Glass'], 'B', 'Graphite has delocalised π-electrons between hexagonal sheets, allowing conduction.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Baking = Bicarbonate (Bi = B)', method: 'Baking Soda starts with B → NaHCO₃ (Bicarbonate). Washing Soda = Na₂CO₃ (Carbonate).', whenToUse: 'Chemical name MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing CNG (Methane) with LPG (Butane/Propane).', correction: 'CNG = CH₄ (Methane); LPG = mainly Butane & Propane.' },
  ],
  part18ChapterTest: [
    makeGkQ('ch2-t1', 'chemistry', 'GK-CH-002', 'Metals', 'beginner', 'Which metal is liquid at room temperature?', ['Sodium', 'Mercury', 'Iron', 'Magnesium'], 'B', 'Mercury (Hg) is liquid at room temperature; Bromine is the liquid non-metal.'),
    makeGkQ('ch2-t2', 'chemistry', 'GK-CH-002', 'Fuels', 'intermediate', 'The primary constituent of Compressed Natural Gas (CNG) is:', ['Butane', 'Propane', 'Methane', 'Ethanol'], 'C', 'CNG consists predominantly of Methane (CH₄).'),
    makeGkQ('ch2-t3', 'chemistry', 'GK-CH-002', 'pH', 'intermediate', 'A solution with pH 3 is:', ['Strongly acidic', 'Neutral', 'Weakly basic', 'Strongly basic'], 'A', 'pH < 7 is acidic (lower number = stronger acid).'),
    makeGkQ('ch2-t4', 'chemistry', 'GK-CH-002', 'Stings', 'cds_level', 'The stinging pain of an ant bite is caused by injecting:', ['Formic (methanoic) acid', 'Tartaric acid', 'Hydrochloric acid', 'Oxalic acid'], 'A', 'Formic acid irritates skin; mild base like baking soda neutralises it.'),
    makeGkQ('ch2-t5', 'chemistry', 'GK-CH-002', 'Amphoteric', 'cds_level', 'Which metal oxide exhibits AMPHOTERIC behaviour (reacts with both acids and bases)?', ['Sodium oxide', 'Aluminium oxide (Al₂O₃)', 'Calcium oxide', 'Magnesium oxide'], 'B', 'Al₂O₃ and ZnO are classic NCERT amphoteric oxides.'),
  ],
  part19RevisionNotes: [
    'Baking = NaHCO₃; Washing = Na₂CO₃·10H₂O; POP = CaSO₄·½H₂O; Bleaching = CaOCl₂.',
    'Brass (Cu+Zn), Bronze (Cu+Sn), Solder (Pb+Sn), Galvanisation (Zinc).',
    'Graphite conducts electricity; CNG = Methane; LPG = Butane+Propane.',
  ],
  part20RecommendedNext: { title: 'Cell Biology, Nutrition & Human Body Systems', targetSlug: 'biology-cell-human-systems', reason: 'Transitions cleanly to General Science: Biology.' },
};

export const BIO_CELL_SYSTEMS_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-BI-001',
  slug: 'biology-cell-human-systems',
  branch: 'biology',
  branchLabel: 'General Science: Biology',
  title: 'Cell Biology, Nutrition & Human Body Systems',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Fundamental Unit of Life & Class X Life Processes'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Life science in CDS centres directly on cell organelles ("powerhouse", "suicide bags"), vitamin-deficiency diseases, blood components & universal donor/recipient, and human organ systems (digestion, respiration, circulation, nephrons, neurons).',
  part2Prerequisites: ['None required — NCERT foundational Biology.'],
  part3LearningObjectives: [
    'Distinguish plant vs animal cell structures and core organelle functions.',
    'Match Vitamins A, B₁, C, D, E, K with their chemical names and deficiency disorders.',
    'Understand blood components, ABO compatibility, heart chambers, digestion, and nephron filtration.',
  ],
  part4Theory: [
    'Cell organelles: Mitochondria (ATP energy powerhouse — own DNA!), Ribosomes (protein synthesis), Lysosomes (digestive enzymes / "suicide bags"), Nucleus (control centre), Chloroplasts (photosynthesis, plant cells ONLY), Cell wall (cellulose, plant cells ONLY).',
    'Vitamins split into Water-soluble (B-complex, C — not stored long) and Fat-soluble (A, D, E, K — stored in liver/fat). Deficiencies: A (night blindness), B₁ (beriberi), C (scurvy), D (rickets/osteomalacia), K (poor blood clotting).',
    'Human circulatory system has a 4-chambered heart (double circulation). RBCs carry oxygen via iron-rich haemoglobin (no nucleus in mature mammals!); WBCs fight infection; Platelets clot blood. Universal donor = O negative; Universal recipient = AB positive. Nephron is the functional filtration unit of the kidney; Neuron is the unit of the nervous system.',
  ],
  part5Definitions: [
    { term: 'ATP', definition: 'Adenosine Triphosphate — cellular energy currency produced chiefly in mitochondria.' },
    { term: 'Nephron vs Neuron', definition: 'Nephron = kidney filtering unit; Neuron = nervous system impulse cell.' },
  ],
  part6CoreConcepts: [
    { heading: 'Digestion Enzyme Check', explanation: 'Salivary amylase (mouth: starch→maltose); Pepsin (stomach: protein in acidic HCl); Bile (produced by LIVER, stored in GALL BLADDER — emulsifies fats, no enzymes!); Pancreatic enzymes (complete digestion in small intestine).' },
    { heading: 'Endocrine Master Hormones', explanation: 'Insulin (pancreas — lowers blood sugar), Thyroxine (thyroid — iodine needed, deficiency causes goitre), Adrenaline (adrenal — fight-or-flight).' },
  ],
  part7ImportantFacts: [
    { fact: 'Bile Production Site', context: 'Produced by the LIVER (not gall bladder, which only stores it!).' },
    { fact: 'Blood pH & Chambers', context: 'Normal arterial blood pH ≈ 7.35–7.45; human heart has 4 chambers (2 atria, 2 ventricles).' },
    { fact: 'Cerebellum vs Cerebrum', context: 'Cerebrum = thought/memory/voluntary control; Cerebellum = posture & balance.' },
  ],
  part8Classifications: [
    {
      title: 'Essential Vitamins & Deficiency Disorders',
      headers: ['Vitamin', 'Solubility', 'Key Deficiency Disease'],
      rows: [
        ['Vitamin A (Retinol)', 'Fat', 'Night blindness / Xerophthalmia'],
        ['Vitamin B₁ (Thiamine)', 'Water', 'Beriberi'],
        ['Vitamin C (Ascorbic acid)', 'Water', 'Scurvy (bleeding gums)'],
        ['Vitamin D (Calciferol)', 'Fat', 'Rickets (children) / Osteomalacia'],
        ['Vitamin K', 'Fat', 'Delayed blood clotting'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Organelle One-Line Roles',
    items: [
      { marker: 'Mitochondria', detail: 'Powerhouse — produces ATP (has own DNA).' },
      { marker: 'Ribosome', detail: 'Protein factory.' },
      { marker: 'Lysosome', detail: 'Waste disposal / "suicide bag".' },
      { marker: 'Chloroplast', detail: 'Plant-only photosynthesis site (has own DNA).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Fat-soluble vs Water-soluble check',
      prompt: 'Which vitamin group dissolves in WATER: A-D-E-K or B-C?',
      steps: ['K-E-D-A (ADEK) = Fat-soluble.', 'B & C = Water-soluble (flushed in urine, need daily intake).'],
      answer: 'Vitamins B and C',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('bi1-b1', 'biology', 'GK-BI-001', 'Cell', 'beginner', 'Which cell organelle is known as the "powerhouse of the cell"?', ['Ribosome', 'Mitochondria', 'Golgi body', 'Lysosome'], 'B', 'Mitochondria generate ATP via cellular respiration.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('bi1-i1', 'biology', 'GK-BI-001', 'Vitamins', 'intermediate', 'Scurvy (bleeding gums) is caused by the deficiency of:', ['Vitamin A', 'Vitamin B₁', 'Vitamin C', 'Vitamin D'], 'C', 'Vitamin C (ascorbic acid) deficiency leads to scurvy.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('bi1-a1', 'biology', 'GK-BI-001', 'Digestion', 'advanced', 'Bile juice, which emulsifies dietary fats, is secreted by the:', ['Pancreas', 'Gall bladder', 'Liver', 'Stomach wall'], 'C', 'The liver produces bile; the gall bladder merely stores and concentrates it.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('bi1-c1', 'biology', 'GK-BI-001', 'Organelles', 'cds_level', 'Which cell organelle pair contains its OWN DNA independent of the nucleus (in plant cells)?', ['Ribosomes and Lysosomes', 'Mitochondria and Chloroplasts', 'Golgi body and Vacuole', 'Cell wall and Membrane'], 'B', 'Mitochondria and plastids/chloroplasts are semi-autonomous organelles with circular DNA.'),
    makeGkQ('bi1-c2', 'biology', 'GK-BI-001', 'Blood', 'cds_level', 'Which blood group is classically considered the "Universal Donor" for red blood cells?', ['AB+', 'AB−', 'O−', 'O+'], 'C', 'O negative lacks A, B, and Rh antigens on RBCs.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'KEDA = Fat-Soluble', method: 'Only K, E, D, A dissolve in fat; B and C dissolve in water.', whenToUse: 'Nutrition MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Nephron (kidney) with Neuron (brain/nerves).', correction: 'Nephrology = kidneys (nephron); Neurology = nerves (neuron).' },
  ],
  part18ChapterTest: [
    makeGkQ('bi1-t1', 'biology', 'GK-BI-001', 'Kidney', 'beginner', 'The structural and functional filtration unit of the human kidney is the:', ['Neuron', 'Nephron', 'Alveolus', 'Villus'], 'B', 'Each kidney contains roughly a million filtering nephrons.'),
    makeGkQ('bi1-t2', 'biology', 'GK-BI-001', 'Deficiency', 'intermediate', 'Goitre (enlarged thyroid gland) results from dietary deficiency of:', ['Iron', 'Calcium', 'Iodine', 'Sodium'], 'C', 'Iodine is needed to synthesise thyroxine hormone.'),
    makeGkQ('bi1-t3', 'biology', 'GK-BI-001', 'Brain', 'intermediate', 'Which part of the human brain primarily regulates posture, balance, and precision of movement?', ['Cerebrum', 'Cerebellum', 'Medulla', 'Hypothalamus'], 'B', 'Cerebellum coordinates balance and muscular precision.'),
    makeGkQ('bi1-t4', 'biology', 'GK-BI-001', 'Hormone', 'cds_level', 'Which hormone secreted by the pancreas lowers elevated blood glucose levels?', ['Glucagon', 'Insulin', 'Thyroxine', 'Adrenaline'], 'B', 'Beta cells of islets of Langerhans secrete insulin.'),
    makeGkQ('bi1-t5', 'biology', 'GK-BI-001', 'Plant Cell', 'cds_level', 'A plant cell differs from an animal cell because plant cells possess a rigid outer cell wall made chiefly of:', ['Chitin', 'Cellulose', 'Keratin', 'Glycogen'], 'B', 'Cellulose provides rigidity to plant cell walls (fungi use chitin).'),
  ],
  part19RevisionNotes: [
    'Mitochondria (ATP, own DNA), Chloroplast (plants, own DNA), Lysosome (suicide bag).',
    'Fat-soluble: K, E, D, A; Water-soluble: B, C. Liver MAKES bile; Gall bladder stores.',
    'O− donor; AB+ recipient; Nephron (kidney), Neuron (nerve), Cerebellum (balance).',
  ],
  part20RecommendedNext: { title: 'Reproduction, Genetics, Diseases, Immunity, Plants & Biotech', targetSlug: 'biology-reproduction-genetics-disease', reason: 'Completes General Science with heredity, pathogens, and plant tissues.' },
};

export const BIO_GENETICS_DISEASE_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-BI-002',
  slug: 'biology-reproduction-genetics-disease',
  branch: 'biology',
  branchLabel: 'General Science: Biology',
  title: 'Reproduction, Genetics, Diseases, Immunity, Plants & Biotech',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Tissues/Diversity & Class X Heredity/Control'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'This chapter finishes Biology with the highest-yield CDS items: viral vs bacterial vs protozoal diseases (malaria/dengue/TB!), DNA/RNA & Mendel’s genetics, mitosis vs meiosis, plant vascular tissues (xylem vs phloem), and basic biotechnology (vaccines, PCR, GM crops).',
  part2Prerequisites: ['Cell Biology & Human Systems (GK-BI-001).'],
  part3LearningObjectives: [
    'Classify major human diseases by pathogen (virus, bacteria, protozoa, fungus) and vector.',
    'Contrast DNA vs RNA, mitosis vs meiosis, and human sex chromosomes (XX / XY).',
    'Distinguish Xylem vs Phloem, plant hormones, and modern biotechnology basics.',
  ],
  part4Theory: [
    'Genetics: Gregor Mendel ("Father of Genetics") established laws of inheritance using pea plants. Human somatic cells hold 46 chromosomes (23 pairs: 22 autosome pairs + XX female / XY male sex pair). Mitosis makes 2 identical diploid cells (growth/repair); Meiosis makes 4 haploid gametes (reproduction). DNA is double-stranded (A–T, G–C); RNA is usually single-stranded (Uracil replaces Thymine).',
    'Human diseases by pathogen: Bacterial (Tuberculosis, Typhoid, Cholera, Tetanus — treated by antibiotics!), Viral (Polio, Dengue, AIDS/HIV, Measles, Influenza — antibiotics do NOT kill viruses!), Protozoal (Malaria via Plasmodium/female Anopheles mosquito, Kala-azar), Fungal (Ringworm, Athlete’s foot).',
    'Plant tissues: XYLEM transports WATER & minerals upward (unidirectional, mostly dead vessels); PHLOEM transports FOOD (sugars) in BOTH directions (bidirectional, living sieve tubes). Biotechnology basics: Vaccines train adaptive memory immunity; Recombinant insulin & Bt crops transfer useful genes.',
  ],
  part5Definitions: [
    { term: 'Xylem vs Phloem', definition: 'Xylem = water/minerals up (roots→leaves). Phloem = prepared food up & down.' },
    { term: 'Antibiotic', definition: 'Medicine that kills or inhibits BACTERIA — completely ineffective against viral infections.' },
  ],
  part6CoreConcepts: [
    { heading: 'Mosquito Vector Distinction', explanation: 'Female Anopheles = Malaria (protozoa Plasmodium); Aedes aegypti = Dengue & Chikungunya (virus); Female Culex = Filariasis.' },
    { heading: 'Plant Hormones', explanation: 'Auxin (phototropism/elongation), Gibberellin (stem growth), Cytokinin (cell division), Abscisic Acid / ABA (stress / inhibits growth & closes stomata), Ethylene (fruit ripening gas!).' },
  ],
  part7ImportantFacts: [
    { fact: 'Watson & Crick (1953)', context: 'Proposed the double-helix structural model of DNA (building on Rosalind Franklin’s X-ray data).' },
    { fact: 'Edward Jenner (1796)', context: 'Developed the world’s first vaccine (smallpox).' },
    { fact: 'Alexander Fleming (1928)', context: 'Discovered Penicillin (first widely used antibiotic).' },
  ],
  part8Classifications: [
    {
      title: 'Human Diseases by Pathogen Type',
      headers: ['Pathogen', 'Examples', 'Antibiotics Work?'],
      rows: [
        ['Bacteria', 'TB, Typhoid, Cholera, Tetanus', 'Yes'],
        ['Virus', 'HIV/AIDS, Polio, Dengue, Influenza, Measles', 'No (use vaccines/antivirals)'],
        ['Protozoa', 'Malaria, Amoebic dysentery, Kala-azar', 'No (antiprotozoals)'],
        ['Fungi', 'Ringworm, Athlete’s foot', 'No (antifungals)'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Mitosis vs Meiosis Snapshot',
    items: [
      { marker: 'Mitosis', detail: '1 division → 2 genetically identical diploid cells (body growth & repair).' },
      { marker: 'Meiosis', detail: '2 divisions → 4 genetically varied haploid gametes (sexual reproduction).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Matching vector & pathogen',
      prompt: 'Malaria is caused by a ___ and transmitted by ___ mosquito.',
      steps: ['Cause = Plasmodium (protozoan, NOT virus/bacteria!).', 'Vector = female Anopheles mosquito.'],
      answer: 'Protozoan (Plasmodium); female Anopheles',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('bi2-b1', 'biology', 'GK-BI-002', 'Plants', 'beginner', 'Which plant tissue transports WATER and dissolved minerals upward from roots to leaves?', ['Phloem', 'Xylem', 'Epidermis', 'Stomata'], 'B', 'Xylem transports water/minerals; Phloem transports food.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('bi2-i1', 'biology', 'GK-BI-002', 'Diseases', 'intermediate', 'Dengue fever is a viral disease spread by the bite of which mosquito?', ['Female Anopheles', 'Aedes aegypti', 'Tsetse fly', 'Sandfly'], 'B', 'Aedes aegypti transmits dengue and chikungunya.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('bi2-a1', 'biology', 'GK-BI-002', 'Genetics', 'advanced', 'In RNA molecules, which nitrogenous base replaces Thymine (found in DNA)?', ['Adenine', 'Guanine', 'Cytosine', 'Uracil'], 'D', 'DNA pairs A–T, G–C; RNA pairs A–U, G–C.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('bi2-c1', 'biology', 'GK-BI-002', 'Diseases', 'cds_level', 'Why are standard antibiotics ineffective against the common cold or influenza?', ['Viruses lack the bacterial cell walls/machinery targeted by antibiotics.', 'Viruses live only inside bones.', 'Antibiotics freeze blood circulation.', 'Influenza is caused by iron deficiency.'], 'A', 'Common cold and flu are viral; antibiotics specifically disrupt bacterial structures.'),
    makeGkQ('bi2-c2', 'biology', 'GK-BI-002', 'Plant Hormones', 'cds_level', 'Which gaseous plant hormone promotes natural fruit ripening?', ['Auxin', 'Ethylene', 'Abscisic acid', 'Cytokinin'], 'B', 'Ethylene is a gaseous hormone triggering fruit ripening (ABA inhibits growth).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Xy-Wa / Ph-Fo Hook', method: 'Xylem = Water (sounds similar "w"-"x" flow up); Phloem = Food ("Ph" = "F").', whenToUse: 'Plant physiology MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Thinking malaria is a viral or bacterial disease.', correction: 'Malaria is caused by Plasmodium — a PROTOZOAN parasite!' },
  ],
  part18ChapterTest: [
    makeGkQ('bi2-t1', 'biology', 'GK-BI-002', 'Chromosomes', 'beginner', 'How many chromosomes are present in a normal human somatic (body) cell?', ['23', '44', '46', '48'], 'C', '23 pairs = 46 total chromosomes (gametes carry 23).'),
    makeGkQ('bi2-t2', 'biology', 'GK-BI-002', 'History', 'intermediate', 'Who discovered Penicillin in 1928?', ['Louis Pasteur', 'Alexander Fleming', 'Edward Jenner', 'Robert Koch'], 'B', 'Alexander Fleming discovered Penicillin from Penicillium mould.'),
    makeGkQ('bi2-t3', 'biology', 'GK-BI-002', 'Genetics', 'intermediate', 'Who is honoured as the "Father of Genetics"?', ['Charles Darwin', 'Gregor Mendel', 'Carl Linnaeus', 'Watson'], 'B', 'Gregor Mendel deduced inheritance laws through garden-pea crosses.'),
    makeGkQ('bi2-t4', 'biology', 'GK-BI-002', 'Division', 'cds_level', 'Reduction division that halves chromosome count to produce gametes (sperm/egg) is:', ['Mitosis', 'Meiosis', 'Binary fission', 'Budding'], 'B', 'Meiosis produces 4 haploid gametes (n = 23 in humans).'),
    makeGkQ('bi2-t5', 'biology', 'GK-BI-002', 'Diseases', 'cds_level', 'Tuberculosis (TB) is caused by which type of pathogen?', ['Virus', 'Bacterium (Mycobacterium tuberculosis)', 'Protozoan', 'Fungus'], 'B', 'TB is bacterial and preventable in childhood with the BCG vaccine.'),
  ],
  part19RevisionNotes: [
    'Xylem = water up; Phloem = food both ways; Ethylene = ripening gas.',
    'Human = 46 chromosomes (23 pairs); DNA = A–T/G–C; RNA = U replaces T.',
    'Bacteria = TB/Typhoid/Cholera; Virus = Dengue/Polio/HIV; Protozoa = Malaria (Anopheles).',
  ],
  part20RecommendedNext: { title: 'Ecosystems, Biodiversity & Protected Areas of India', targetSlug: 'ecosystems-biodiversity-conservation', reason: 'Extends Biology directly into Environment & Ecology.' },
};
