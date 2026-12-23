export type MathBranchId =
  | 'arithmetic'
  | 'algebra'
  | 'trigonometry'
  | 'geometry'
  | 'mensuration'
  | 'statistics';

export type MathClassification = 'official' | 'supplementary';

export type MathChapterStatus = 'authored' | 'planned';

export interface MathChapterInventoryItem {
  syllabusCode: string;
  slug: string;
  branch: MathBranchId;
  branchLabel: string;
  title: string;
  classification: MathClassification;
  status: MathChapterStatus;
  level: 'foundation' | 'intermediate' | 'cds_level';
  estimatedMinutes: number;
  summary: string;
}

export const MATH_BRANCHES: readonly { id: MathBranchId; label: string; description: string }[] = [
  {
    id: 'arithmetic',
    label: 'Arithmetic',
    description: 'Number system, elementary operations, commercial math, work, time, speed & distance.',
  },
  {
    id: 'algebra',
    label: 'Algebra',
    description: 'Identities, factorisation, equations, polynomials, logarithms, sets & sequences.',
  },
  {
    id: 'trigonometry',
    label: 'Trigonometry',
    description: 'Angles, ratios, identities, trigonometric equations, heights & distances.',
  },
  {
    id: 'geometry',
    label: 'Geometry',
    description: 'Lines, angles, triangles, quadrilaterals, polygons, circles & classical theorems.',
  },
  {
    id: 'mensuration',
    label: 'Mensuration',
    description: 'Perimeter & area of plane figures; surface area & volume of 3D and combined solids.',
  },
  {
    id: 'statistics',
    label: 'Statistics',
    description: 'Data collection, tabulation, graphical representation & measures of central tendency.',
  },
] as const;

/**
 * Complete 42-chapter inventory mapped 1:1 to SYLLABUS_TRACEABILITY.md.
 * Only genuinely authored full 20-part chapters carry status: 'authored'.
 */
export const MATH_CHAPTER_INVENTORY: readonly MathChapterInventoryItem[] = [
  // Arithmetic (16)
  { syllabusCode: 'MATH-AR-001', slug: 'number-system', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Number System', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 90, summary: 'Natural, whole, integers, rational, irrational, real numbers, and decimal representations.' },
  { syllabusCode: 'MATH-AR-002', slug: 'primes-and-divisibility', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Prime Numbers & Divisibility Rules', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 60, summary: 'Prime/composite classification, divisibility tests (2–11), remainders, and cyclicity.' },
  { syllabusCode: 'MATH-AR-003', slug: 'hcf-and-lcm', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'HCF and LCM', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 75, summary: 'Prime factorisation, Euclid algorithm, HCF×LCM identity, and word problems.' },
  { syllabusCode: 'MATH-AR-004', slug: 'simplification-bodmas', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Simplification & BODMAS', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 45, summary: 'Order of operations, nested brackets, and algebraic simplification checks.' },
  { syllabusCode: 'MATH-AR-005', slug: 'fractions-and-decimals', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Fractions & Decimals', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 60, summary: 'Terminating/recurring decimals, p/q conversion, comparison, and operations.' },
  { syllabusCode: 'MATH-AR-006', slug: 'surds-and-indices', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Surds & Indices', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 75, summary: 'Laws of exponents, rationalisation, and surd comparison.' },
  { syllabusCode: 'MATH-AR-007', slug: 'square-and-cube-roots', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Square Roots & Cube Roots', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 45, summary: 'Perfect squares/cubes, division method, and rapid estimation.' },
  { syllabusCode: 'MATH-AR-008', slug: 'ratio-proportion-unitary', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Ratio, Proportion & Unitary Method', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 75, summary: 'Continued ratios, componendo-dividendo, direct/inverse variation.' },
  { syllabusCode: 'MATH-AR-009', slug: 'percentage', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Percentage', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 75, summary: 'Fraction equivalents, successive changes, and population/depreciation problems.' },
  { syllabusCode: 'MATH-AR-010', slug: 'profit-loss-discount', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Profit, Loss & Discount', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 75, summary: 'CP/SP/MP relationships, successive discounts, and dishonest-weight traps.' },
  { syllabusCode: 'MATH-AR-011', slug: 'simple-and-compound-interest', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Simple Interest & Compound Interest', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 90, summary: 'Annual/half-yearly compounding, CI–SI differences, and instalments.' },
  { syllabusCode: 'MATH-AR-012', slug: 'average', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Average', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 60, summary: 'Weighted averages, replacement problems, and assumed-mean shortcuts.' },
  { syllabusCode: 'MATH-AR-013', slug: 'mixture-and-alligation', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Mixture & Alligation', classification: 'supplementary', status: 'authored', level: 'intermediate', estimatedMinutes: 60, summary: 'Alligation cross rule and repeated dilution/replacement.' },
  { syllabusCode: 'MATH-AR-014', slug: 'time-work-pipes', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Time, Work, Pipes & Cisterns', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 90, summary: 'LCM efficiency method, alternating work, and inlet/outlet cisterns.' },
  { syllabusCode: 'MATH-AR-015', slug: 'time-speed-distance', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Time, Speed, Distance, Trains & Boats', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 105, summary: 'Relative speed, average speed, train crossings, and upstream/downstream boats.' },
  { syllabusCode: 'MATH-AR-016', slug: 'partnership', branch: 'arithmetic', branchLabel: 'Arithmetic', title: 'Partnership', classification: 'supplementary', status: 'authored', level: 'foundation', estimatedMinutes: 45, summary: 'Simple/compound capital-time profit sharing.' },

  // Algebra (9)
  { syllabusCode: 'MATH-AL-001', slug: 'algebraic-identities', branch: 'algebra', branchLabel: 'Algebra', title: 'Algebraic Expressions & Identities', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 75, summary: 'Standard square/cube identities and symmetric reciprocal expressions.' },
  { syllabusCode: 'MATH-AL-002', slug: 'factorisation', branch: 'algebra', branchLabel: 'Algebra', title: 'Factorisation', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 60, summary: 'Grouping, middle-term splitting, and cubic factorisations.' },
  { syllabusCode: 'MATH-AL-003', slug: 'linear-simultaneous-equations', branch: 'algebra', branchLabel: 'Algebra', title: 'Linear & Simultaneous Equations', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 75, summary: 'Consistency conditions (unique/infinite/no solution) and word problems.' },
  { syllabusCode: 'MATH-AL-004', slug: 'quadratic-equations', branch: 'algebra', branchLabel: 'Algebra', title: 'Quadratic Equations & Roots', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 90, summary: 'Quadratic formula, discriminant nature of roots, Vieta relations, and CDS traps.' },
  { syllabusCode: 'MATH-AL-005', slug: 'polynomials-remainder-factor', branch: 'algebra', branchLabel: 'Algebra', title: 'Polynomials, Remainder & Factor Theorem', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 90, summary: 'Degree, zeroes, HCF/LCM of polynomials, and synthetic remainder checks.' },
  { syllabusCode: 'MATH-AL-006', slug: 'indices-surds-logarithms', branch: 'algebra', branchLabel: 'Algebra', title: 'Indices, Surds & Logarithms', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 90, summary: 'Log laws, base change, characteristic/mantissa, and exponential equations.' },
  { syllabusCode: 'MATH-AL-007', slug: 'linear-inequalities', branch: 'algebra', branchLabel: 'Algebra', title: 'Linear Inequalities', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 45, summary: 'Sign reversal rules, interval notation, and integer solution counts.' },
  { syllabusCode: 'MATH-AL-008', slug: 'sets-relations-functions', branch: 'algebra', branchLabel: 'Algebra', title: 'Sets, Relations & Functions', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 75, summary: 'Venn diagrams, inclusion-exclusion, Cartesian products, and domain/range basics.' },
  { syllabusCode: 'MATH-AL-009', slug: 'sequences-ap-gp', branch: 'algebra', branchLabel: 'Algebra', title: 'Sequences, AP & GP', classification: 'supplementary', status: 'authored', level: 'intermediate', estimatedMinutes: 75, summary: 'nth term, sum formulas, arithmetic/geometric means, and infinite GP.' },

  // Trigonometry (6)
  { syllabusCode: 'MATH-TR-001', slug: 'angles-degree-radian', branch: 'trigonometry', branchLabel: 'Trigonometry', title: 'Angles, Degree & Radian Measures', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 45, summary: 'Degree-radian conversion, arc length, and quadrant signs (ASTC).' },
  { syllabusCode: 'MATH-TR-002', slug: 'trig-ratios-standard-angles', branch: 'trigonometry', branchLabel: 'Trigonometry', title: 'Trigonometric Ratios & Standard Angles', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 60, summary: 'Six ratios at 0°, 30°, 45°, 60°, 90° and exact algebraic substitutions.' },
  { syllabusCode: 'MATH-TR-003', slug: 'trig-identities', branch: 'trigonometry', branchLabel: 'Trigonometry', title: 'Trigonometric Identities & Complementary Angles', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 105, summary: 'Pythagorean identities, sec-tan/cosec-cot pairs, complementary reductions, and elimination.' },
  { syllabusCode: 'MATH-TR-004', slug: 'trig-equations', branch: 'trigonometry', branchLabel: 'Trigonometry', title: 'Trigonometric Equations', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 75, summary: 'Principal values, quadratic trig forms, and bounded min/max values.' },
  { syllabusCode: 'MATH-TR-005', slug: 'heights-and-distances', branch: 'trigonometry', branchLabel: 'Trigonometry', title: 'Heights & Distances', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 90, summary: 'Angle of elevation/depression, double-observation triangles, and shadows.' },
  { syllabusCode: 'MATH-TR-006', slug: 'trig-graphs', branch: 'trigonometry', branchLabel: 'Trigonometry', title: 'Trigonometric Graphs', classification: 'supplementary', status: 'authored', level: 'intermediate', estimatedMinutes: 45, summary: 'Periodicity, amplitude, and visual quadrant behaviour of sin/cos/tan.' },

  // Geometry (5)
  { syllabusCode: 'MATH-GE-001', slug: 'lines-angles-parallel', branch: 'geometry', branchLabel: 'Geometry', title: 'Lines, Angles & Parallel Lines', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 60, summary: 'Transversals, corresponding/alternate angles, supplementary & vertically opposite pairs.' },
  { syllabusCode: 'MATH-GE-002', slug: 'triangles-congruence-similarity', branch: 'geometry', branchLabel: 'Geometry', title: 'Triangles: Congruence, Similarity & Pythagoras', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 120, summary: 'Triangle inequality, SSS/SAS/ASA/RHS congruence, BPT/similarity area ratios, Pythagoras & centres.' },
  { syllabusCode: 'MATH-GE-003', slug: 'quadrilaterals', branch: 'geometry', branchLabel: 'Geometry', title: 'Quadrilaterals', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 75, summary: 'Parallelogram, rectangle, square, rhombus, trapezium, and midpoint theorem.' },
  { syllabusCode: 'MATH-GE-004', slug: 'polygons', branch: 'geometry', branchLabel: 'Geometry', title: 'Polygons', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 45, summary: 'Interior/exterior angle sums, regular polygons, and diagonal counts.' },
  { syllabusCode: 'MATH-GE-005', slug: 'circles-chords-tangents', branch: 'geometry', branchLabel: 'Geometry', title: 'Circles: Chords, Tangents & Theorems', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 120, summary: 'Inscribed angles, cyclic quadrilaterals, tangent-secant theorem, and common tangents.' },

  // Mensuration (3)
  { syllabusCode: 'MATH-ME-001', slug: 'perimeter-area-2d', branch: 'mensuration', branchLabel: 'Mensuration', title: 'Perimeter & Area of Plane Figures', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 90, summary: 'Heron formula, quadrilaterals, circles, sectors, segments, and shaded regions.' },
  { syllabusCode: 'MATH-ME-002', slug: 'surface-area-volume-3d', branch: 'mensuration', branchLabel: 'Mensuration', title: 'Surface Area & Volume (3D Solids)', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 120, summary: 'Cube, cuboid, cylinder, cone, sphere, hemisphere, CSA/TSA/volume, and melting/recasting.' },
  { syllabusCode: 'MATH-ME-003', slug: 'combined-solids', branch: 'mensuration', branchLabel: 'Mensuration', title: 'Combined Solids & Frustum', classification: 'official', status: 'authored', level: 'cds_level', estimatedMinutes: 90, summary: 'Hollow cylinders/shells, frustum of cone, and composite figures.' },

  // Statistics (3)
  { syllabusCode: 'MATH-ST-001', slug: 'data-frequency-tabulation', branch: 'statistics', branchLabel: 'Statistics', title: 'Data, Frequency Distribution & Tabulation', classification: 'official', status: 'authored', level: 'foundation', estimatedMinutes: 45, summary: 'Raw/grouped data, class marks, cumulative frequency, and class width.' },
  { syllabusCode: 'MATH-ST-002', slug: 'graphs-histograms-pie-charts', branch: 'statistics', branchLabel: 'Statistics', title: 'Bar Graphs, Histograms, Pie Charts & Ogives', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 60, summary: 'Reading proportions, central angles, unequal-width histograms, and polygons.' },
  { syllabusCode: 'MATH-ST-003', slug: 'mean-median-mode', branch: 'statistics', branchLabel: 'Statistics', title: 'Measures of Central Tendency: Mean, Median & Mode', classification: 'official', status: 'authored', level: 'intermediate', estimatedMinutes: 90, summary: 'Ungrouped/grouped formulas, empirical relation, scaling/shift properties, and CDS traps.' },
] as const;

export function getMathInventoryStats() {
  const totalChapters = MATH_CHAPTER_INVENTORY.length;
  const authoredChapters = MATH_CHAPTER_INVENTORY.filter((c) => c.status === 'authored').length;
  const officialCount = MATH_CHAPTER_INVENTORY.filter((c) => c.classification === 'official').length;
  const supplementaryCount = totalChapters - officialCount;

  const byBranch = MATH_BRANCHES.map((branch) => {
    const items = MATH_CHAPTER_INVENTORY.filter((c) => c.branch === branch.id);
    return {
      ...branch,
      totalChapters: items.length,
      authoredChapters: items.filter((c) => c.status === 'authored').length,
    };
  });

  return {
    totalChapters,
    authoredChapters,
    plannedChapters: totalChapters - authoredChapters,
    officialCount,
    supplementaryCount,
    byBranch,
  };
}

// Verified mathematical helper functions (used for solution verification & testing)
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.trunc(a) * Math.trunc(b)) / gcd(a, b);
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function solveQuadratic(
  a: number,
  b: number,
  c: number,
): { discriminant: number; nature: 'distinct_real' | 'equal_real' | 'complex'; roots: number[] } {
  if (a === 0) {
    throw new Error('Coefficient "a" must be non-zero for a quadratic equation.');
  }
  const discriminant = b * b - 4 * a * c;
  if (discriminant > 0) {
    const sqrtD = Math.sqrt(discriminant);
    const r1 = (-b - sqrtD) / (2 * a);
    const r2 = (-b + sqrtD) / (2 * a);
    return { discriminant, nature: 'distinct_real', roots: [r1, r2].sort((x, y) => x - y) };
  }
  if (discriminant === 0) {
    return { discriminant: 0, nature: 'equal_real', roots: [-b / (2 * a)] };
  }
  return { discriminant, nature: 'complex', roots: [] };
}

export function computeCentralTendency(values: number[]): {
  mean: number;
  median: number;
  modes: number[];
} {
  if (values.length === 0) {
    throw new Error('Values array must not be empty.');
  }
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / values.length;

  const sorted = [...values].sort((x, y) => x - y);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? sorted[mid]!
      : (sorted[mid - 1]! + sorted[mid]!) / 2;

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of values) {
    const count = (freq.get(v) ?? 0) + 1;
    freq.set(v, count);
    if (count > maxFreq) maxFreq = count;
  }
  const modes = Array.from(freq.entries())
    .filter(([, count]) => count === maxFreq)
    .map(([v]) => v)
    .sort((x, y) => x - y);

  return { mean, median, modes };
}
