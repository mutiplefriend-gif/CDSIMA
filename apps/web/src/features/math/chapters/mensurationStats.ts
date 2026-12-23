import type { MathChapterContent } from '../mathTypes.js';

export const SURFACE_AREA_VOLUME_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-ME-002',
  slug: 'surface-area-volume-3d',
  branch: 'mensuration',
  branchLabel: 'Mensuration',
  title: 'Surface Area & Volume (3D Solids)',
  classification: 'official',
  sourceReferences: ['NCERT Class IX & X Mathematics', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',

  part1Introduction:
    'Mensuration 3D questions reward precision. CDS regularly tests melting/recasting conservation of volume, scaling effects when dimensions change, and the crucial difference between curved (lateral) surface area (CSA/LSA) and total surface area (TSA).',
  part2Prerequisites: [
    'Area & circumference of circles (πr², 2πr).',
    'Pythagoras theorem for cone slant height l and cuboid space diagonal.',
  ],
  part3LearningObjectives: [
    'Compute LSA/CSA, TSA, and Volume accurately for cube, cuboid, cylinder, cone, sphere, and hemisphere.',
    'Solve melting/recasting problems using exact volume conservation (leaving π unexpanded until the end!).',
    'Apply scaling laws: linear k ⇒ surface area k² ⇒ volume k³.',
  ],
  part4Theory: [
    'For a uniform prism-like solid (cube, cuboid, right circular cylinder), Volume = Base Area × Height and Lateral/Curved Surface Area = Base Perimeter × Height.',
    'For a right circular cone sharing the same radius and height as a cylinder, its volume is exactly 1/3 of the cylinder volume.',
    'When a metallic solid is melted and recast into smaller solids (assuming no wastage), TOTAL VOLUME stays constant—surface area generally changes.',
    'A solid hemisphere includes the flat circular base in its TSA (2πr² + πr² = 3πr²), whereas an open hemispherical bowl has only 2πr² curved surface area.',
  ],
  part5Definitions: [
    { term: 'CSA / LSA', definition: 'Area of curved or side walls only (excludes top and bottom bases).' },
    { term: 'TSA', definition: 'Total Surface Area including all bases and curved/side faces.' },
    { term: 'Slant Height (l)', definition: 'Distance from cone apex to base rim: l = √(r² + h²).' },
  ],
  part6Concepts: [
    {
      heading: 'Same Radius & Height Volume Ratio',
      explanation: 'Cone : Hemisphere (h=r) : Cylinder (h=r) = (1/3)πr³ : (2/3)πr³ : πr³ = 1 : 2 : 3.',
    },
    {
      heading: 'Dimension Scaling',
      explanation: 'If every linear dimension scales by factor k, Surface Area scales by k² and Volume scales by k³.',
    },
  ],
  part7Formulas: [
    { label: 'Cube (side a)', expression: 'LSA = 4a²,  TSA = 6a²,  V = a³,  d = a√3' },
    { label: 'Cuboid (l, b, h)', expression: 'LSA = 2h(l + b),  TSA = 2(lb + bh + hl),  V = lbh,  d = √(l² + b² + h²)' },
    { label: 'Cylinder (r, h)', expression: 'CSA = 2πrh,  TSA = 2πr(r + h),  V = πr²h' },
    { label: 'Cone (r, h, l)', expression: 'l = √(r² + h²),  CSA = πrl,  TSA = πr(r + l),  V = (1/3)πr²h' },
    { label: 'Sphere (r)', expression: 'SA = 4πr²,  V = (4/3)πr³' },
    { label: 'Hemisphere (r)', expression: 'CSA = 2πr²,  TSA = 3πr²,  V = (2/3)πr³' },
  ],
  part8Derivations: [
    {
      title: 'Why a solid hemisphere has TSA = 3πr²',
      steps: [
        'A full sphere has surface area 4πr².',
        'Cutting it in half yields a curved dome of area 2πr².',
        'The cut exposes a flat circular face of area πr².',
        'Total Surface Area = 2πr² + πr² = 3πr².',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Recasting a sphere into smaller spheres',
      problem: 'A solid sphere of radius 6 cm is melted into small spheres of radius 2 cm. How many small spheres are formed?',
      steps: [
        'Count n = V_big / V_small = [(4/3)π(6³)] / [(4/3)π(2³)].',
        'Cancel (4/3)π: n = (6/2)³ = 3³ = 27.',
      ],
      answer: '27 small spheres',
    },
  ],
  part10BasicQuestions: [
    {
      id: 'me-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'What is the total surface area of a solid hemisphere of radius 7 cm (use π = 22/7)?',
      options: { A: '308 cm²', B: '462 cm²', C: '616 cm²', D: '154 cm²' },
      correctOption: 'B',
      explanation: 'TSA = 3 × (22/7) × 7 × 7 = 3 × 22 × 7 = 462 cm².',
      estimatedSeconds: 25,
    },
  ],
  part11IntermediateQuestions: [
    {
      id: 'me-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Find the slant height and curved surface area of a cone with r = 7 cm and h = 24 cm (π = 22/7).',
      options: { A: '25 cm, 550 cm²', B: '25 cm, 704 cm²', C: '26 cm, 572 cm²', D: '25 cm, 528 cm²' },
      correctOption: 'A',
      explanation: 'l = √(7² + 24²) = 25 cm. CSA = (22/7) × 7 × 25 = 550 cm².',
      estimatedSeconds: 30,
    },
  ],
  part12AdvancedQuestions: [
    {
      id: 'me-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'If the radius of a sphere is increased by 50%, by what percentage does its volume increase?',
      options: { A: '125%', B: '237.5%', C: '150%', D: '337.5%' },
      correctOption: 'B',
      explanation: 'New radius = 1.5r ⇒ New volume = (1.5)³ V = 3.375 V. Increase = (3.375 − 1) × 100% = 237.5%.',
      estimatedSeconds: 35,
    },
  ],
  part13CdsLevelQuestions: [
    {
      id: 'me-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'What is the length of the longest rod that can fit inside a room 12 m × 9 m × 8 m?',
      options: { A: '15 m', B: '17 m', C: '20 m', D: '29 m' },
      correctOption: 'B',
      explanation: 'd = √(12² + 9² + 8²) = √(144 + 81 + 64) = √289 = 17 m.',
      estimatedSeconds: 30,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Never Substitute π Early in Ratios',
      method: 'Keep π symbolic during division/recasting problems—it cancels cleanly in most CDS questions.',
      validityCondition: 'Whenever comparing or equating volumes/areas with π on both sides.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Using 2πr² instead of 3πr² for a SOLID hemisphere TSA.',
      correction: '2πr² is curved area only; include πr² base for solid hemisphere TSA.',
    },
    {
      mistake: 'Forgetting to convert diameter to radius or cm to m.',
      correction: 'Always halve diameter first and unify all units before applying formulas.',
    },
  ],
  part17PracticeExercises: [
    'Verify Cone : Hemisphere : Cylinder = 1 : 2 : 3 for r = h = 7 cm.',
    'Find the number of cubes of edge 3 cm formed by melting a cube of edge 12 cm.',
  ],
  part18ChapterTest: [
    {
      id: 'me-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'A cube of side 12 cm is melted into smaller cubes of side 3 cm. How many small cubes are produced?',
      options: { A: '16', B: '32', C: '64', D: '4' },
      correctOption: 'C',
      explanation: 'n = (12/3)³ = 4³ = 64.',
      estimatedSeconds: 15,
    },
    {
      id: 'me-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'A cylinder and cone have equal base radii and equal heights. Ratio of their volumes (Cylinder : Cone) is:',
      options: { A: '1 : 3', B: '3 : 1', C: '2 : 3', D: '3 : 2' },
      correctOption: 'B',
      explanation: 'πr²h : (1/3)πr²h = 3 : 1.',
      estimatedSeconds: 15,
    },
    {
      id: 'me-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Find the volume of a sphere of diameter 6 cm (in terms of π).',
      options: { A: '36π cm³', B: '288π cm³', C: '72π cm³', D: '12π cm³' },
      correctOption: 'A',
      explanation: 'r = 6/2 = 3 cm. V = (4/3)π(3³) = (4/3)π(27) = 36π cm³.',
      estimatedSeconds: 25,
    },
    {
      id: 'me-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'If the radius of a cylinder doubles and its height halves, its volume:',
      options: { A: 'Remains unchanged', B: 'Doubles', C: 'Halves', D: 'Quadruples' },
      correctOption: 'B',
      explanation: 'π(2r)²(h/2) = 2πr²h ⇒ Doubles.',
      estimatedSeconds: 25,
    },
    {
      id: 'me-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'If a sphere surface area increases by 44%, its radius increased by:',
      options: { A: '10%', B: '20%', C: '22%', D: '44%' },
      correctOption: 'B',
      explanation: 'SA ratio = 1.44 ⇒ radius ratio = √1.44 = 1.2 ⇒ 20% increase.',
      estimatedSeconds: 30,
    },
  ],
  part19RevisionNotes: [
    'Solid hemisphere TSA = 3πr²; open bowl = 2πr².',
    'Cone : Hemisphere : Cylinder (r = h) = 1 : 2 : 3.',
    'Linear k ⇒ SA k² ⇒ Volume k³.',
    'Melting/recasting conserves volume.',
  ],
  part20RecommendedNext: {
    title: 'Measures of Central Tendency: Mean, Median & Mode',
    targetSlug: 'mean-median-mode',
    reason: 'Completes coverage across all 6 branches of CDS Elementary Mathematics.',
  },
};

export const CENTRAL_TENDENCY_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-ST-003',
  slug: 'mean-median-mode',
  branch: 'statistics',
  branchLabel: 'Statistics',
  title: 'Measures of Central Tendency: Mean, Median & Mode',
  classification: 'official',
  sourceReferences: ['NCERT Class IX & X Mathematics (Statistics)', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',

  part1Introduction:
    'Statistics is one of the fastest-scoring sections in CDS Elementary Mathematics. Mean, median, mode, linear transformations of data, and the empirical relation deliver predictable, low-risk marks.',
  part2Prerequisites: [
    'Ordering integers and decimals.',
    'Summation notation Σ and basic algebraic substitution.',
  ],
  part3LearningObjectives: [
    'Calculate mean, median, and mode accurately for ungrouped and frequency data.',
    'Apply linear transformation properties (adding/multiplying every observation).',
    'Use the empirical relation Mode ≈ 3 Median − 2 Mean for moderately skewed data.',
    'Solve missing-observation mean and combined-mean questions quickly.',
  ],
  part4Theory: [
    'Mean (x̄) is the arithmetic average of all observations. It uses every value and is sensitive to extreme outliers.',
    'Median is the middle value once observations are sorted in ascending (or descending) order. It resists outliers.',
    'Mode is the observation with the highest frequency. A dataset may be unimodal, bimodal, multimodal, or have no unique mode.',
    'If every observation x_i is transformed to y_i = a·x_i + b, then mean, median, and mode ALL transform identically: ȳ = a·x̄ + b.',
  ],
  part5Definitions: [
    { term: 'Arithmetic Mean', definition: 'Sum of all observations divided by the total count n.' },
    { term: 'Median', definition: 'Middle value of sorted data: ((n+1)/2)th term if n odd; average of (n/2)th and (n/2+1)th if n even.' },
    { term: 'Mode', definition: 'Most frequently occurring observation.' },
  ],
  part6Concepts: [
    {
      heading: 'Combined Mean',
      explanation: 'For two groups of sizes n₁, n₂ with means x̄₁, x̄₂, combined mean = (n₁x̄₁ + n₂x̄₂) / (n₁ + n₂).',
    },
    {
      heading: 'Zero Sum of Deviations',
      explanation: 'The sum of deviations of all observations from their arithmetic mean is always zero: Σ(x_i − x̄) = 0.',
    },
  ],
  part7Formulas: [
    { label: 'Mean (Ungrouped)', expression: 'x̄ = (Σx_i) / n' },
    { label: 'Mean (Frequency)', expression: 'x̄ = (Σf_i x_i) / (Σf_i)' },
    { label: 'Empirical Relation', expression: 'Mode ≈ 3 · Median − 2 · Mean', condition: 'Moderately skewed distribution' },
    { label: 'Linear Transformation', expression: 'y_i = ax_i + b  ⇒  ȳ = ax̄ + b' },
  ],
  part8Derivations: [
    {
      title: 'Why Σ(x_i − x̄) = 0',
      steps: [
        'Expand Σ(x_i − x̄) = Σx_i − Σx̄ = Σx_i − n·x̄.',
        'Since x̄ = (Σx_i)/n, we have n·x̄ = Σx_i.',
        'Therefore Σ(x_i − x̄) = Σx_i − Σx_i = 0.',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Median of unsorted even dataset',
      problem: 'Find mean, median, and mode of: 4, 7, 2, 4, 9, 5, 4, 5.',
      steps: [
        'Sort: 2, 4, 4, 4, 5, 5, 7, 9 (n = 8, even).',
        'Mean = (2+4+4+4+5+5+7+9)/8 = 40/8 = 5.',
        'Median = avg of 4th & 5th terms = (4 + 5)/2 = 4.5.',
        'Mode = 4 (frequency 3).',
      ],
      answer: 'Mean = 5, Median = 4.5, Mode = 4',
    },
  ],
  part10BasicQuestions: [
    {
      id: 'st-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'What is the median of 12, 3, 18, 7, 15?',
      options: { A: '12', B: '15', C: '7', D: '11' },
      correctOption: 'A',
      explanation: 'Sorted: 3, 7, 12, 15, 18. The 3rd (middle) term is 12.',
      estimatedSeconds: 15,
    },
  ],
  part11IntermediateQuestions: [
    {
      id: 'st-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'If the mean of 10 observations is 24 and every observation is multiplied by 2 and then increased by 5, the new mean is:',
      options: { A: '48', B: '53', C: '58', D: '29' },
      correctOption: 'B',
      explanation: 'ȳ = 2(24) + 5 = 53.',
      estimatedSeconds: 20,
    },
  ],
  part12AdvancedQuestions: [
    {
      id: 'st-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'For a moderately skewed distribution with Mean = 20 and Median = 22, the approximate Mode is:',
      options: { A: '24', B: '26', C: '21', D: '18' },
      correctOption: 'B',
      explanation: 'Mode ≈ 3(22) − 2(20) = 66 − 40 = 26.',
      estimatedSeconds: 20,
    },
  ],
  part13CdsLevelQuestions: [
    {
      id: 'st-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'The mean of 5 numbers is 18. If one number is excluded, the mean becomes 16. The excluded number is:',
      options: { A: '20', B: '24', C: '26', D: '28' },
      correctOption: 'C',
      explanation: 'Excluded = (5 × 18) − (4 × 16) = 90 − 64 = 26.',
      estimatedSeconds: 25,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Deviation Shift for Excluded Observation',
      method: 'Excluded value = Old mean + (n − 1) × (drop in mean) = 18 + 4(2) = 26.',
      validityCondition: 'Exact when excluding a single observation.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Taking the middle element BEFORE sorting the data.',
      correction: 'Always sort ascending or descending before computing the median.',
    },
    {
      mistake: 'Writing Mode = 2 Median − 3 Mean.',
      correction: 'Correct order is Mode = 3 Median − 2 Mean.',
    },
  ],
  part17PracticeExercises: [
    'Compute mean, median, and mode for 1, 2, 2, 3, 4, 7, 9.',
    'Find combined mean of 30 students averaging 60 and 20 students averaging 75.',
  ],
  part18ChapterTest: [
    {
      id: 'st-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'The sum of deviations of 10 observations from their arithmetic mean is:',
      options: { A: '10', B: '0', C: '1', D: 'Cannot be determined' },
      correctOption: 'B',
      explanation: 'Σ(x_i − x̄) = 0 always.',
      estimatedSeconds: 15,
    },
    {
      id: 'st-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Find the median of 10, 4, 8, 6, 12, 2.',
      options: { A: '6', B: '7', C: '8', D: '6.5' },
      correctOption: 'B',
      explanation: 'Sorted: 2, 4, 6, 8, 10, 12. Median = (6 + 8)/2 = 7.',
      estimatedSeconds: 20,
    },
    {
      id: 'st-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'The combined mean of 30 students averaging 60 and 20 students averaging 75 is:',
      options: { A: '66', B: '67.5', C: '65', D: '68' },
      correctOption: 'A',
      explanation: '(30×60 + 20×75) / 50 = (1800 + 1500) / 50 = 3300 / 50 = 66.',
      estimatedSeconds: 25,
    },
    {
      id: 'st-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'If Mode = 16 and Mean = 10 (moderately skewed), the Median is approximately:',
      options: { A: '12', B: '13', C: '14', D: '11' },
      correctOption: 'A',
      explanation: '16 = 3M − 2(10) ⇒ 3M = 36 ⇒ M = 12.',
      estimatedSeconds: 25,
    },
    {
      id: 'st-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'The mean of x, x+2, x+4, x+6, x+8 is 15. What is x?',
      options: { A: '9', B: '11', C: '13', D: '15' },
      correctOption: 'B',
      explanation: 'For symmetric AP, mean = middle term x + 4 = 15 ⇒ x = 11.',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'Always sort data before finding median.',
    'Σ(x_i − x̄) = 0.',
    'Mode ≈ 3 Median − 2 Mean.',
    'y = ax + b shifts mean, median, and mode identically.',
  ],
  part20RecommendedNext: {
    title: 'Number System (Review / Full Arithmetic Restart)',
    targetSlug: 'number-system',
    reason: 'Cycle back through Arithmetic or launch the Mixed-Topic CDS Maths test.',
  },
};
