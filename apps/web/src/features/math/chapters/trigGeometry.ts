import type { MathChapterContent } from '../mathTypes.js';

export const TRIG_IDENTITIES_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-TR-003',
  slug: 'trig-identities',
  branch: 'trigonometry',
  branchLabel: 'Trigonometry',
  title: 'Trigonometric Identities & Complementary Angles',
  classification: 'official',
  sourceReferences: ['NCERT Class X Mathematics (Ch. 8)', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',

  part1Introduction:
    'Trigonometric identities are high-return marks in CDS Elementary Mathematics. Knowing the three Pythagorean identities, reciprocal pairs, and complementary angle shifts lets you solve most simplification and elimination questions in under 30 seconds.',
  part2Prerequisites: [
    'Right-triangle definitions of sin, cos, tan, cot, sec, cosec.',
    'Standard values at 0°, 30°, 45°, 60°, 90° and algebraic identity (a² − b²).',
  ],
  part3LearningObjectives: [
    'Apply sin²θ + cos²θ = 1, sec²θ − tan²θ = 1, and cosec²θ − cot²θ = 1 fluently.',
    'Use reciprocal identities sec θ + tan θ = 1 / (sec θ − tan θ).',
    'Simplify complementary products such as tan 1° · tan 2° · ... · tan 89°.',
    'Eliminate θ cleanly from parametric expressions.',
  ],
  part4Theory: [
    'An identity holds for every angle θ where both sides are defined—unlike a conditional equation which holds only for specific values of θ.',
    'From a right triangle with hypotenuse h, perpendicular p, and base b, Pythagoras gives p² + b² = h². Dividing by h², b², and p² produces the three fundamental Pythagorean identities.',
    'Because the acute angles of a right triangle sum to 90°, every ratio of θ equals the co-ratio of (90° − θ): sin(90° − θ) = cos θ, tan(90° − θ) = cot θ, sec(90° − θ) = cosec θ.',
  ],
  part5Definitions: [
    { term: 'Identity', definition: 'An equation valid for all permissible values of the angle θ.' },
    { term: 'Complementary Angles', definition: 'Two angles whose sum equals 90°.' },
    { term: 'Co-ratios', definition: 'Pairs (sin, cos), (tan, cot), (sec, cosec) linked by 90° − θ.' },
  ],
  part6Concepts: [
    {
      heading: 'Conjugate Reciprocal Pair',
      explanation: 'Since sec²θ − tan²θ = (sec θ − tan θ)(sec θ + tan θ) = 1, if sec θ + tan θ = k (k ≠ 0), then sec θ − tan θ = 1/k. Adding gives sec θ = (k + 1/k)/2.',
    },
    {
      heading: 'Complementary Chain Cancellation',
      explanation: 'If A + B = 90°, then tan A · tan B = 1, cot A · cot B = 1, and sin²A + sin²B = 1.',
    },
  ],
  part7Formulas: [
    { label: 'Fundamental Identity 1', expression: 'sin²θ + cos²θ = 1' },
    { label: 'Fundamental Identity 2', expression: '1 + tan²θ = sec²θ  ⇔  sec²θ − tan²θ = 1', condition: 'θ ≠ 90° + n·180°' },
    { label: 'Fundamental Identity 3', expression: '1 + cot²θ = cosec²θ  ⇔  cosec²θ − cot²θ = 1', condition: 'θ ≠ n·180°' },
    { label: 'Complementary Pairs', expression: 'sin(90° − θ) = cos θ,  tan(90° − θ) = cot θ,  sec(90° − θ) = cosec θ' },
    { label: 'Reciprocal Relation', expression: 'sec θ + tan θ = k  ⇒  sec θ − tan θ = 1/k', condition: 'k ≠ 0' },
  ],
  part8Derivations: [
    {
      title: 'Deriving sec²θ − tan²θ = 1',
      steps: [
        'Start with sin²θ + cos²θ = 1.',
        'Divide both sides by cos²θ (assuming cos θ ≠ 0): tan²θ + 1 = sec²θ.',
        'Rearrange: sec²θ − tan²θ = 1.',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Finding sec θ from sec θ + tan θ',
      problem: 'If sec θ + tan θ = 5 (0° < θ < 90°), find sin θ.',
      steps: [
        'sec θ − tan θ = 1/5.',
        'Add: 2 sec θ = 5 + 1/5 = 26/5 ⇒ sec θ = 13/5 ⇒ cos θ = 5/13.',
        'By Pythagoras (5-12-13): sin θ = 12/13.',
      ],
      answer: '12/13',
    },
    {
      title: 'Complementary sum of squares',
      problem: 'Evaluate sin²10° + sin²20° + sin²70° + sin²80°.',
      steps: [
        'Pair (10°, 80°) and (20°, 70°): sin²80° = cos²10° and sin²70° = cos²20°.',
        '(sin²10° + cos²10°) + (sin²20° + cos²20°) = 1 + 1 = 2.',
      ],
      answer: '2',
    },
  ],
  part10BasicQuestions: [
    {
      id: 'tr-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'What is the value of 9 sec²θ − 9 tan²θ?',
      options: { A: '0', B: '1', C: '9', D: '−9' },
      correctOption: 'C',
      explanation: '9(sec²θ − tan²θ) = 9(1) = 9.',
      estimatedSeconds: 15,
    },
  ],
  part11IntermediateQuestions: [
    {
      id: 'tr-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Evaluate tan 15° · tan 25° · tan 45° · tan 65° · tan 75°.',
      options: { A: '0', B: '1', C: '√3', D: '1/√3' },
      correctOption: 'B',
      explanation: 'tan 15°·tan 75° = 1, tan 25°·tan 65° = 1, tan 45° = 1 ⇒ Product = 1.',
      estimatedSeconds: 25,
    },
  ],
  part12AdvancedQuestions: [
    {
      id: 'tr-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'If sin θ + cos θ = √2 cos θ (0° < θ < 90°), find cot θ.',
      options: { A: '√2 − 1', B: '√2 + 1', C: '1', D: '√2' },
      correctOption: 'B',
      explanation: 'sin θ = (√2 − 1)cos θ ⇒ tan θ = √2 − 1 ⇒ cot θ = 1/(√2 − 1) = √2 + 1.',
      estimatedSeconds: 40,
    },
  ],
  part13CdsLevelQuestions: [
    {
      id: 'tr-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'What is the value of sin⁴θ − cos⁴θ + 2 cos²θ?',
      options: { A: '0', B: '1', C: '2', D: 'sin²θ' },
      correctOption: 'B',
      explanation: 'sin⁴θ − cos⁴θ = (sin²θ − cos²θ)(sin²θ + cos²θ) = sin²θ − cos²θ. Adding 2cos²θ gives sin²θ + cos²θ = 1.',
      estimatedSeconds: 40,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Angle Substitution Check (MCQs)',
      method: 'For identity simplification MCQs, test θ = 45° (or θ = 30° if 45° makes two options equal) to eliminate wrong options rapidly.',
      validityCondition: 'Only valid for unconditional identities; avoid angles causing division by zero.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Writing √(1 − sin²θ) = cos θ without checking quadrant sign.',
      correction: 'Strictly √(1 − sin²θ) = |cos θ|; equals +cos θ only in Quadrants I & IV.',
    },
  ],
  part17PracticeExercises: [
    'Prove: (sec θ − tan θ)² = (1 − sin θ) / (1 + sin θ).',
    'Evaluate cos²5° + cos²10° + ... + cos²85°.',
  ],
  part18ChapterTest: [
    {
      id: 'tr-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'If sin θ = 3/5 and θ is acute, what is sec θ?',
      options: { A: '4/5', B: '5/4', C: '5/3', D: '3/4' },
      correctOption: 'B',
      explanation: 'cos θ = 4/5 ⇒ sec θ = 5/4.',
      estimatedSeconds: 20,
    },
    {
      id: 'tr-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'What is sin(90° − θ) · cos θ + cos(90° − θ) · sin θ?',
      options: { A: '0', B: '1', C: '2', D: 'sin 2θ' },
      correctOption: 'B',
      explanation: 'Becomes cos²θ + sin²θ = 1.',
      estimatedSeconds: 20,
    },
    {
      id: 'tr-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'If cosec θ + cot θ = 3 (acute θ), find cosec θ.',
      options: { A: '5/3', B: '4/3', C: '3/5', D: '2' },
      correctOption: 'A',
      explanation: 'cosec θ − cot θ = 1/3. Adding gives 2 cosec θ = 10/3 ⇒ cosec θ = 5/3.',
      estimatedSeconds: 30,
    },
    {
      id: 'tr-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Evaluate: tan 1° · tan 2° · ... · tan 89°.',
      options: { A: '0', B: '1', C: '−1', D: 'Undefined' },
      correctOption: 'B',
      explanation: '44 complementary pairs multiply to 1 each, times tan 45° = 1 ⇒ 1.',
      estimatedSeconds: 25,
    },
    {
      id: 'tr-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'If sin θ + cosec θ = 2 (acute θ), what is sin⁷θ + cosec⁷θ?',
      options: { A: '2', B: '14', C: '128', D: '1' },
      correctOption: 'A',
      explanation: 'sin θ + 1/sin θ = 2 ⇒ (sin θ − 1)² = 0 ⇒ sin θ = 1. Thus 1⁷ + 1⁷ = 2.',
      estimatedSeconds: 30,
    },
  ],
  part19RevisionNotes: [
    'sin²θ + cos²θ = 1; sec²θ − tan²θ = 1; cosec²θ − cot²θ = 1.',
    'If A + B = 90°: tan A · tan B = 1, sin²A + sin²B = 1.',
    'If sin θ + cosec θ = 2 (acute), sin θ = 1.',
  ],
  part20RecommendedNext: {
    title: 'Triangles: Congruence, Similarity & Pythagoras',
    targetSlug: 'triangles-congruence-similarity',
    reason: 'Connects right-triangle trigonometry directly to similarity ratios and Pythagoras theorems.',
  },
};

export const TRIANGLES_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-GE-002',
  slug: 'triangles-congruence-similarity',
  branch: 'geometry',
  branchLabel: 'Geometry',
  title: 'Triangles: Congruence, Similarity & Pythagoras',
  classification: 'official',
  sourceReferences: ['NCERT Class IX & X Mathematics', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',

  part1Introduction:
    'Triangles carry the highest weightage inside CDS Geometry. Similarity area ratios, the Basic Proportionality Theorem (Thales), Pythagoras triples, and triangle centres (centroid, incentre, circumcentre, orthocentre) appear in nearly every CDS paper.',
  part2Prerequisites: [
    'Parallel lines & transversal angle rules.',
    'Basic ratio and proportion.',
  ],
  part3LearningObjectives: [
    'Verify triangle existence using the triangle inequality.',
    'Distinguish congruence criteria (SSS, SAS, ASA, AAS, RHS) from similarity criteria (AA, SSS, SAS).',
    'Apply Area(△1)/Area(△2) = (side₁/side₂)² accurately.',
    'Solve right-triangle altitude-to-hypotenuse and centroid 2:1 ratio problems.',
  ],
  part4Theory: [
    'In any triangle with sides a, b, c: the sum of any two sides strictly exceeds the third side (a + b > c), and the difference of any two sides is strictly less than the third side (|a − b| < c).',
    'Congruent triangles have identical shape AND identical size (AAA is NOT a congruence criterion). Similar triangles have identical shape (equal corresponding angles) and proportional corresponding sides.',
    'For two similar triangles with linear scale factor k = a₁/a₂, their perimeters, altitudes, medians, angle bisectors, inradii, and circumradii all stand in ratio k, while their AREAS stand in ratio k².',
    'Basic Proportionality Theorem (BPT): A line drawn parallel to one side of a triangle intersecting the other two sides divides them in the exact same ratio.',
  ],
  part5Definitions: [
    { term: 'Centroid (G)', definition: 'Concurrency point of the 3 medians; divides each median in ratio 2:1 from the vertex.' },
    { term: 'Incentre (I)', definition: 'Concurrency point of internal angle bisectors; equidistant from all 3 sides.' },
    { term: 'Circumcentre (O)', definition: 'Concurrency point of perpendicular bisectors; equidistant from all 3 vertices (midpoint of hypotenuse in a right triangle).' },
    { term: 'Orthocentre (H)', definition: 'Concurrency point of the 3 altitudes (right-angle vertex in a right triangle).' },
  ],
  part6Concepts: [
    {
      heading: 'Angle Type from Sides (c = longest)',
      explanation: 'c² < a² + b² ⇒ Acute; c² = a² + b² ⇒ Right; c² > a² + b² ⇒ Obtuse.',
    },
    {
      heading: 'Right Triangle Altitude Property',
      explanation: 'If CD ⊥ hypotenuse AB in right △ABC (∠C = 90°), then CD² = AD · DB and CD = (AC · BC) / AB.',
    },
  ],
  part7Formulas: [
    { label: 'Similarity Area Ratio', expression: 'Area(△1) / Area(△2) = (s₁ / s₂)² = k²' },
    { label: 'Pythagoras Theorem', expression: 'a² + b² = c²', condition: 'Right triangle, hypotenuse c' },
    { label: 'Circumradius (Right △)', expression: 'R = c / 2', condition: 'Hypotenuse c' },
    { label: 'Inradius (Right △)', expression: 'r = (a + b − c) / 2', condition: 'Legs a, b; hypotenuse c' },
    { label: 'Incentre Angle', expression: '∠BIC = 90° + ∠A / 2' },
    { label: 'Equilateral Height & Area', expression: 'h = (√3/2)a,  Area = (√3/4)a²' },
  ],
  part8Derivations: [
    {
      title: 'Deriving ∠BIC = 90° + ∠A/2',
      steps: [
        'In △ABC, ∠A + ∠B + ∠C = 180° ⇒ (∠B + ∠C)/2 = 90° − ∠A/2.',
        'In △BIC, BI and CI bisect ∠B and ∠C, so ∠IBC + ∠ICB = (∠B + ∠C)/2.',
        'Thus ∠BIC = 180° − (∠B + ∠C)/2 = 180° − (90° − ∠A/2) = 90° + ∠A/2.',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Inradius & circumradius of a 5-12-13 triangle',
      problem: 'Find R and r for a right triangle with sides 5 cm, 12 cm, 13 cm.',
      steps: [
        'Verify: 5² + 12² = 25 + 144 = 169 = 13² (right triangle).',
        'Circumradius R = 13 / 2 = 6.5 cm.',
        'Inradius r = (5 + 12 − 13) / 2 = 4 / 2 = 2 cm.',
      ],
      answer: 'R = 6.5 cm, r = 2 cm',
    },
  ],
  part10BasicQuestions: [
    {
      id: 'ge-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Which triple CANNOT be the side lengths of a triangle?',
      options: { A: '(3, 4, 5)', B: '(5, 6, 10)', C: '(4, 5, 9)', D: '(7, 8, 9)' },
      correctOption: 'C',
      explanation: '4 + 5 = 9 is NOT strictly greater than 9 (degenerate collinear segment).',
      estimatedSeconds: 20,
    },
  ],
  part11IntermediateQuestions: [
    {
      id: 'ge-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Two similar triangles have corresponding sides in ratio 3:5. What is the ratio of their areas?',
      options: { A: '3:5', B: '9:25', C: '6:10', D: '27:125' },
      correctOption: 'B',
      explanation: 'Area ratio = (3/5)² = 9:25.',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedQuestions: [
    {
      id: 'ge-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'In △ABC, I is the incentre and ∠A = 68°. What is ∠BIC?',
      options: { A: '112°', B: '124°', C: '136°', D: '104°' },
      correctOption: 'B',
      explanation: '∠BIC = 90° + 68°/2 = 90° + 34° = 124°.',
      estimatedSeconds: 25,
    },
  ],
  part13CdsLevelQuestions: [
    {
      id: 'ge-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'In △ABC, DE ∥ BC with D on AB and E on AC. If AD = 2 cm and DB = 3 cm, what is Area(△ADE) : Area(trapezium BCED)?',
      options: { A: '4 : 21', B: '4 : 25', C: '2 : 3', D: '4 : 9' },
      correctOption: 'A',
      explanation: 'AD/AB = 2/(2+3) = 2/5. So Area(△ADE)/Area(△ABC) = 4/25. Trapezium BCED = 25 − 4 = 21 parts ⇒ 4 : 21.',
      estimatedSeconds: 45,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Standard Primitive Pythagorean Triples',
      method: 'Memorise (3,4,5), (5,12,13), (8,15,17), (7,24,25), (20,21,29) and their multiples.',
      validityCondition: 'Only for right-angled triangles.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Reporting 4:25 when asked for Area(△ADE) : Area(trapezium BCED).',
      correction: 'Subtract the smaller triangle area from the total triangle area: 25 − 4 = 21.',
    },
    {
      mistake: 'Assuming AAA guarantees congruence.',
      correction: 'AAA guarantees similarity only, never congruence.',
    },
  ],
  part17PracticeExercises: [
    'Check angle type (acute/right/obtuse) for sides (6, 8, 11), (9, 12, 15), and (7, 8, 10).',
    'Find the altitude to the hypotenuse of a 6-8-10 right triangle.',
  ],
  part18ChapterTest: [
    {
      id: 'ge-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'A triangle with sides 6, 8, and 11 is:',
      options: { A: 'Acute', B: 'Right', C: 'Obtuse', D: 'Impossible' },
      correctOption: 'C',
      explanation: '11² = 121 > 6² + 8² = 100 ⇒ Obtuse triangle.',
      estimatedSeconds: 20,
    },
    {
      id: 'ge-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'The centroid G divides a median AD of length 18 cm (from vertex A) so that AG equals:',
      options: { A: '6 cm', B: '9 cm', C: '12 cm', D: '15 cm' },
      correctOption: 'C',
      explanation: 'AG : GD = 2 : 1 ⇒ AG = (2/3) × 18 = 12 cm.',
      estimatedSeconds: 20,
    },
    {
      id: 'ge-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'In right △ABC (∠C = 90°), CD ⊥ AB. If AD = 4 cm and DB = 9 cm, find CD.',
      options: { A: '5 cm', B: '6 cm', C: '6.5 cm', D: '√13 cm' },
      correctOption: 'B',
      explanation: 'CD² = AD · DB = 4 × 9 = 36 ⇒ CD = 6 cm.',
      estimatedSeconds: 25,
    },
    {
      id: 'ge-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Two similar triangles have areas 64 cm² and 121 cm². If the altitude of the first is 12 cm, the corresponding altitude of the second is:',
      options: { A: '16.5 cm', B: '18 cm', C: '22.7 cm', D: '15 cm' },
      correctOption: 'A',
      explanation: 'Scale ratio = √(64/121) = 8/11. Second altitude = 12 × (11/8) = 16.5 cm.',
      estimatedSeconds: 35,
    },
    {
      id: 'ge-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Which criterion does NOT guarantee congruence of two triangles?',
      options: { A: 'SSS', B: 'SAS', C: 'RHS', D: 'AAA' },
      correctOption: 'D',
      explanation: 'AAA ensures equal angles (similarity), not equal side lengths.',
      estimatedSeconds: 15,
    },
  ],
  part19RevisionNotes: [
    'Triangle inequality: sum of any 2 sides > 3rd side.',
    'Similarity: linear ratio k ⇒ area ratio k².',
    'Centroid divides median 2:1 (vertex to base).',
    'Right △: R = c/2, r = (a+b−c)/2, altitude² = AD·DB.',
  ],
  part20RecommendedNext: {
    title: 'Surface Area & Volume (3D Solids)',
    targetSlug: 'surface-area-volume-3d',
    reason: 'Applies Pythagoras theorem directly to cone slant height l = √(r² + h²) and cuboid diagonals.',
  },
};
