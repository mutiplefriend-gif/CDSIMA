import type { MathChapterContent } from '../mathTypes.js';

export const NUMBER_SYSTEM_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-AR-001',
  slug: 'number-system',
  branch: 'arithmetic',
  branchLabel: 'Arithmetic',
  title: 'Number System',
  classification: 'official',
  sourceReferences: ['NCERT Class IX & X Mathematics', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',

  part1Introduction:
    'The Number System is the bedrock of CDS Elementary Mathematics. Almost every Arithmetic and Algebra question—from remainders and divisibility to surds and decimals—assumes airtight fluency with how real numbers are classified, compared, and converted.',
  part2Prerequisites: [
    'Basic integer addition, subtraction, multiplication, and long division.',
    'Familiarity with fractions (numerator/denominator) and decimal place value.',
  ],
  part3LearningObjectives: [
    'Classify any number accurately into Natural, Whole, Integer, Rational, Irrational, or Real sets.',
    'Convert terminating and pure/mixed recurring decimals into lowest-term p/q fractions.',
    'Distinguish rational from irrational operations and verify decimal termination conditions.',
    'Solve CDS-level decimal, closure, and unit-digit style problems cleanly under negative marking.',
  ],
  part4Theory: [
    'Every real number lies on the continuous number line and belongs to exactly one of two disjoint subsets: Rational numbers (Q) or Irrational numbers (R \\ Q). Together, they form the Real numbers (R).',
    'The counting hierarchy builds upward: Natural numbers N = {1, 2, 3, ...} are contained in Whole numbers W = {0, 1, 2, ...}, which are contained in Integers Z = {..., -2, -1, 0, 1, 2, ...}, which are contained in Rational numbers Q = {p/q : p, q ∈ Z, q ≠ 0}.',
    'A reduced rational number p/q (gcd(p, q) = 1, q > 0) produces a terminating decimal if and only if the prime factorisation of q contains only 2s and/or 5s (i.e. q = 2^m · 5^n). Otherwise, its decimal expansion is non-terminating and repeating (recurring).',
    'Irrational numbers (such as √2, √3, π, e) have non-terminating, non-repeating decimal expansions and cannot be expressed as a ratio of two integers. Be careful: π is irrational, while 22/7 is only a rational approximation.',
  ],
  part5Definitions: [
    { term: 'Natural Numbers (N)', definition: 'Positive counting numbers {1, 2, 3, ...}. Smallest natural number is 1.' },
    { term: 'Whole Numbers (W)', definition: 'Non-negative integers {0, 1, 2, 3, ...}. Zero is whole but not natural.' },
    { term: 'Integers (Z)', definition: 'All negative, zero, and positive whole numbers {..., -2, -1, 0, 1, 2, ...}.' },
    { term: 'Rational Number (Q)', definition: 'Any number expressible as p/q with p, q ∈ Z and q ≠ 0.' },
    { term: 'Irrational Number', definition: 'Any real number that cannot be written as p/q (non-terminating, non-repeating decimal).' },
    { term: 'Co-prime Numbers', definition: 'Two integers whose HCF (GCD) is 1, e.g. (8, 15). Neither needs to be prime.' },
  ],
  part6Concepts: [
    {
      heading: 'Zero & Sign Properties',
      explanation: 'Zero is an even integer, neither positive nor negative, neither prime nor composite, and the additive identity (a + 0 = a). Division by zero is undefined.',
    },
    {
      heading: 'Decimal Termination Test',
      explanation: 'Always reduce p/q FIRST before factoring q! For example, 21/140 reduces to 3/20 = 3/(2²·5¹), so it terminates after max(2, 1) = 2 decimal places (0.15).',
    },
    {
      heading: 'Rational + Irrational Closure Traps',
      explanation: 'Rational + Irrational is always irrational. Non-zero Rational × Irrational is always irrational. However, Irrational ± Irrational and Irrational × Irrational can be rational (e.g., √2 · √2 = 2) or irrational.',
    },
  ],
  part7Formulas: [
    { label: 'Pure Recurring Decimal', expression: '0.ā (k digits) = a / (10^k − 1)', condition: 'k = number of repeating digits' },
    { label: 'Mixed Recurring Decimal', expression: '0.bā = (ba − b) / (10^(m+k) − 10^m)', condition: 'm = non-repeating digits, k = repeating digits' },
    { label: 'Terminating Decimal Places', expression: 'places = max(m, n)', condition: 'Reduced fraction q = 2^m · 5^n' },
    { label: 'Sum of First n Naturals', expression: '1 + 2 + ... + n = n(n + 1) / 2', condition: 'n ∈ N' },
  ],
  part8Derivations: [
    {
      title: 'Convert 0.36̄ (0.363636...) into a reduced fraction',
      steps: [
        'Let x = 0.363636...',
        'Multiply by 100 (since 2 digits repeat): 100x = 36.363636...',
        'Subtract the first equation from the second: 99x = 36',
        'Solve: x = 36 / 99 = 4 / 11 (dividing numerator and denominator by HCF 9).',
      ],
    },
    {
      title: 'Convert mixed recurring 0.27̄ (0.2777...) into a reduced fraction',
      steps: [
        'Let x = 0.2777...',
        'Multiply by 10 to shift non-repeating digit left: 10x = 2.777...',
        'Multiply by 100 to shift one repeat cycle left: 100x = 27.777...',
        'Subtract: 90x = 25 ⇒ x = 25 / 90 = 5 / 18.',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Decimal places of a reduced fraction',
      problem: 'After how many decimal places does 14587 / 1250 terminate?',
      steps: [
        'Factor denominator: 1250 = 125 × 10 = 5⁴ × 2¹.',
        'Check gcd(14587, 1250): last digit is 7 (not divisible by 2 or 5), so fraction is already reduced.',
        'Termination places = max(exponent of 2, exponent of 5) = max(1, 4) = 4.',
      ],
      answer: '4 decimal places',
    },
    {
      title: 'Value of 0.2̄ + 0.3̄ + 0.4̄',
      problem: 'Find the exact fraction value of 0.2̄ + 0.3̄ + 0.4̄.',
      steps: [
        '0.2̄ = 2/9, 0.3̄ = 3/9, 0.4̄ = 4/9.',
        'Sum = (2 + 3 + 4) / 9 = 9 / 9 = 1.',
      ],
      answer: '1',
    },
  ],
  part10BasicQuestions: [
    {
      id: 'ns-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Which of the following is the smallest whole number that is NOT a natural number?',
      options: { A: '−1', B: '0', C: '1', D: '2' },
      correctOption: 'B',
      explanation: 'W = {0, 1, 2, ...} and N = {1, 2, ...}. Only 0 is whole but not natural.',
      estimatedSeconds: 20,
    },
  ],
  part11IntermediateQuestions: [
    {
      id: 'ns-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'What is the simplest fractional form of 0.16̄ (i.e., 0.1666...)?',
      options: { A: '1/6', B: '16/99', C: '4/25', D: '1/9' },
      correctOption: 'A',
      explanation: 'Formula: (16 − 1) / 90 = 15 / 90 = 1 / 6.',
      estimatedSeconds: 35,
    },
  ],
  part12AdvancedQuestions: [
    {
      id: 'ns-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'If x and y are non-zero rational and irrational numbers respectively, which statement is ALWAYS true?',
      options: {
        A: 'x + y can be rational',
        B: 'x · y is irrational',
        C: 'y² is irrational',
        D: 'y / y is irrational',
      },
      correctOption: 'B',
      explanation: 'If x · y = r (rational) with x ≠ 0, then y = r/x would be rational—contradiction. Note y² can be rational (√2)² = 2 and y/y = 1 is rational.',
      estimatedSeconds: 45,
    },
  ],
  part13CdsLevelQuestions: [
    {
      id: 'ns-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'After how many decimal places does the rational number 63 / (2⁴ · 5³ · 3²) terminate?',
      options: { A: '3', B: '4', C: '6', D: 'Does not terminate' },
      correctOption: 'B',
      explanation: 'Reduce FIRST! 3² = 9 divides 63 (63/9 = 7). So the reduced form is 7 / (2⁴ · 5³), which terminates after max(4, 3) = 4 decimal places.',
      estimatedSeconds: 50,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions above and in the chapter test are original practice questions labeled accordingly.',
  part15Shortcuts: [
    {
      title: '9s and 0s Rule for Recurring Decimals',
      method: 'Write (whole digits − non-repeating digits) over (one 9 per repeating digit followed by one 0 per non-repeating digit).',
      validityCondition: 'Only for decimal numbers strictly between 0 and 1 (handle integer part separately).',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Concluding 63/(2⁴·5³·3²) is non-terminating because of the factor 3².',
      correction: 'Always cancel common factors with the numerator before checking the denominator primes.',
    },
    {
      mistake: 'Treating π = 22/7 as exact and declaring π rational.',
      correction: 'π is irrational; 22/7 is a rational approximation accurate to only two decimal places.',
    },
    {
      mistake: 'Thinking 0.9̄ is strictly less than 1.',
      correction: '0.9̄ = 9/9 = 1 exactly.',
    },
  ],
  part17PracticeExercises: [
    'Classify: 0, −7, 22/7, π, √16, √18, 0.375, 0.142857̄.',
    'Convert 0.45̄, 1.23̄, and 0.018̄ into reduced p/q fractions.',
    'Determine termination places for 13/80, 77/210, and 29/343.',
  ],
  part18ChapterTest: [
    {
      id: 'ns-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Which statement about zero is TRUE?',
      options: {
        A: 'Zero is a positive integer',
        B: 'Zero is an even integer',
        C: 'Zero is a prime number',
        D: 'Zero is an irrational number',
      },
      correctOption: 'B',
      explanation: '0 = 2 × 0, so zero is an even integer and a rational number (0/1).',
      estimatedSeconds: 25,
    },
    {
      id: 'ns-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'What is the value of 0.45̄ (0.4555...) in lowest fractional terms?',
      options: { A: '41/90', B: '45/99', C: '9/20', D: '5/11' },
      correctOption: 'A',
      explanation: '(45 − 4) / 90 = 41 / 90. Since 41 is prime, it is already reduced.',
      estimatedSeconds: 40,
    },
    {
      id: 'ns-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Two numbers are co-prime. Which pair satisfies this definition?',
      options: { A: '(14, 21)', B: '(8, 15)', C: '(9, 12)', D: '(10, 25)' },
      correctOption: 'B',
      explanation: 'gcd(8, 15) = 1. Co-prime integers need not be individually prime.',
      estimatedSeconds: 30,
    },
    {
      id: 'ns-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'The decimal expansion of 147 / (2² · 5⁵ · 7²) terminates after how many places?',
      options: { A: '2', B: '5', C: '7', D: 'Non-terminating' },
      correctOption: 'B',
      explanation: '147 = 3 × 49 = 3 × 7², cancelling 7². Reduced fraction is 3/(2²·5⁵), terminating after max(2, 5) = 5 places.',
      estimatedSeconds: 50,
    },
    {
      id: 'ns-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Which of the following equals 1.3̄ − 0.6̄?',
      options: { A: '7/10', B: '2/3', C: '3/4', D: '7/9' },
      correctOption: 'B',
      explanation: '1.3̄ = 1 + 1/3 = 4/3, and 0.6̄ = 2/3. Difference = 4/3 − 2/3 = 2/3.',
      estimatedSeconds: 35,
    },
  ],
  part19RevisionNotes: [
    'N ⊂ W ⊂ Z ⊂ Q ⊂ R; Q ∩ Irrationals = ∅.',
    '0 is even, whole, integer, rational; NOT natural, NOT positive/negative, NOT prime.',
    'Always reduce p/q before testing denominator primes {2, 5}.',
    'Recurring shortcut: (All − Non-repeating) / (9s then 0s).',
  ],
  part20RecommendedNext: {
    title: 'Quadratic Equations & Roots (Algebra)',
    targetSlug: 'quadratic-equations',
    reason: 'Applies real-number classification directly to discriminant and root nature checks.',
  },
};

export const QUADRATIC_EQUATIONS_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-AL-004',
  slug: 'quadratic-equations',
  branch: 'algebra',
  branchLabel: 'Algebra',
  title: 'Quadratic Equations & Roots',
  classification: 'official',
  sourceReferences: ['NCERT Class X Mathematics (Ch. 4)', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',

  part1Introduction:
    'Quadratic equations appear consistently in CDS Algebra. Beyond simply factoring, UPSC tests discriminant conditions, Vieta sum/product relations, symmetric expressions of roots, and equation-building from transformed roots.',
  part2Prerequisites: [
    'Linear equations in one variable and algebraic identities (a ± b)².',
    'Factorisation by splitting the middle term.',
  ],
  part3LearningObjectives: [
    'Solve any ax² + bx + c = 0 (a ≠ 0) via factorisation or the quadratic formula.',
    'Classify root nature instantly using discriminant D = b² − 4ac.',
    'Compute symmetric root expressions (α² + β², 1/α + 1/β, |α − β|) without finding α and β individually.',
    'Construct new quadratic equations whose roots are linear/reciprocal functions of α and β.',
  ],
  part4Theory: [
    'A quadratic equation has the standard form ax² + bx + c = 0 where a, b, c are real constants and a ≠ 0. It always has two roots (real or complex, counting multiplicity).',
    'The discriminant D = b² − 4ac governs root nature for real coefficients: D > 0 gives two distinct real roots; D = 0 gives two equal real roots; D < 0 gives two complex conjugate (non-real) roots.',
    'For rational coefficients a, b, c, if D > 0 is a perfect square then roots are rational; otherwise irrational roots occur in conjugate pairs (p + √q and p − √q).',
    'Vieta relations connect coefficients directly to roots α and β: α + β = −b/a and αβ = c/a. Almost every fast CDS Algebra solution starts with these two identities.',
  ],
  part5Definitions: [
    { term: 'Discriminant (D)', definition: 'D = b² − 4ac for ax² + bx + c = 0.' },
    { term: 'Root / Zero', definition: 'A value of x satisfying ax² + bx + c = 0.' },
    { term: 'Symmetric Expression', definition: 'An expression in α, β unchanged upon swapping α and β (e.g. α² + β²).' },
  ],
  part6Concepts: [
    {
      heading: 'Coefficient-Sum Quick Roots',
      explanation: 'If a + b + c = 0, then x = 1 is always a root (other root is c/a). If a − b + c = 0, then x = −1 is always a root (other root is −c/a).',
    },
    {
      heading: 'Reciprocal Roots',
      explanation: 'If one root is the reciprocal of the other (αβ = 1), then c = a. If roots are equal in magnitude and opposite in sign (α + β = 0), then b = 0.',
    },
  ],
  part7Formulas: [
    { label: 'Quadratic Formula', expression: 'x = (−b ± √(b² − 4ac)) / (2a)', condition: 'a ≠ 0' },
    { label: 'Sum of Roots', expression: 'α + β = −b / a' },
    { label: 'Product of Roots', expression: 'α · β = c / a' },
    { label: 'Sum of Squares', expression: 'α² + β² = (α + β)² − 2αβ' },
    { label: 'Difference of Roots', expression: '|α − β| = √D / |a|', condition: 'D ≥ 0' },
    { label: 'Forming Equation', expression: 'x² − (α + β)x + αβ = 0' },
  ],
  part8Derivations: [
    {
      title: 'Deriving the Quadratic Formula by Completing the Square',
      steps: [
        'Start with ax² + bx + c = 0 (a ≠ 0). Divide by a: x² + (b/a)x = −c/a.',
        'Add (b / 2a)² to both sides: (x + b/(2a))² = (b² − 4ac) / (4a²).',
        'Take square root: x + b/(2a) = ±√(b² − 4ac) / (2a).',
        'Isolate x: x = (−b ± √(b² − 4ac)) / (2a).',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Symmetric expression without solving roots',
      problem: 'If α and β are roots of 2x² − 7x + 3 = 0, find α² + β².',
      steps: [
        'α + β = 7/2, αβ = 3/2.',
        'α² + β² = (7/2)² − 2(3/2) = 49/4 − 3 = (49 − 12)/4 = 37/4.',
      ],
      answer: '37/4',
    },
    {
      title: 'Equal roots parameter',
      problem: 'For what positive value of k does x² − kx + 9 = 0 have equal real roots?',
      steps: [
        'Set D = 0: (−k)² − 4(1)(9) = 0 ⇒ k² = 36 ⇒ k = ±6.',
        'Positive value: k = 6.',
      ],
      answer: 'k = 6',
    },
  ],
  part10BasicQuestions: [
    {
      id: 'qe-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'What are the roots of x² − 5x + 6 = 0?',
      options: { A: '1 and 6', B: '2 and 3', C: '−2 and −3', D: '−1 and 6' },
      correctOption: 'B',
      explanation: 'Factorises to (x − 2)(x − 3) = 0 ⇒ x = 2, 3.',
      estimatedSeconds: 20,
    },
  ],
  part11IntermediateQuestions: [
    {
      id: 'qe-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'If the roots of 3x² + kx + 3 = 0 are reciprocals of each other, what must be true?',
      options: { A: 'k = 0', B: 'k = 3', C: 'Holds for all k ∈ R (subject to realness if required)', D: 'k = −9' },
      correctOption: 'C',
      explanation: 'Product αβ = c/a = 3/3 = 1 regardless of k. (For real roots, D = k² − 36 ≥ 0 ⇒ |k| ≥ 6.)',
      estimatedSeconds: 35,
    },
  ],
  part12AdvancedQuestions: [
    {
      id: 'qe-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'If α, β are roots of x² − 4x + 1 = 0, what is α³ + β³?',
      options: { A: '52', B: '64', C: '48', D: '76' },
      correctOption: 'A',
      explanation: 'α + β = 4, αβ = 1. α³ + β³ = (α + β)³ − 3αβ(α + β) = 64 − 3(1)(4) = 52.',
      estimatedSeconds: 45,
    },
  ],
  part13CdsLevelQuestions: [
    {
      id: 'qe-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'The equation whose roots are 1/α and 1/β, where α, β are roots of 5x² − 3x + 2 = 0, is:',
      options: {
        A: '2x² − 3x + 5 = 0',
        B: '5x² + 3x + 2 = 0',
        C: '2x² + 3x + 5 = 0',
        D: 'x² − 3x + 10 = 0',
      },
      correctOption: 'A',
      explanation: 'Replace x with 1/x: 5/x² − 3/x + 2 = 0 ⇒ 2x² − 3x + 5 = 0 (reverse coefficients!).',
      estimatedSeconds: 40,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Coefficient Reversal for Reciprocal Roots',
      method: 'To obtain the equation with roots 1/α and 1/β from ax² + bx + c = 0 (c ≠ 0), simply swap a and c: cx² + bx + a = 0.',
      validityCondition: 'Valid whenever c ≠ 0 (no zero root).',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Forgetting the negative sign in α + β = −b/a.',
      correction: 'For x² − 5x + 6 = 0, b = −5 so α + β = −(−5)/1 = +5.',
    },
    {
      mistake: 'Forgetting the negative root when solving k² = 36 for equal roots.',
      correction: 'Always record k = ±6 unless the problem explicitly restricts k > 0.',
    },
  ],
  part17PracticeExercises: [
    'Find nature of roots for: x² + 2x + 5 = 0, 4x² − 12x + 9 = 0, and 2x² − 7x + 3 = 0.',
    'If α, β satisfy x² − 6x + 4 = 0, evaluate (α − β)² and 1/α + 1/β.',
  ],
  part18ChapterTest: [
    {
      id: 'qe-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'What is the discriminant of 2x² − 4x + 3 = 0?',
      options: { A: '−8', B: '8', C: '40', D: '0' },
      correctOption: 'A',
      explanation: 'D = (−4)² − 4(2)(3) = 16 − 24 = −8 (complex conjugate roots).',
      estimatedSeconds: 25,
    },
    {
      id: 'qe-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'If α, β are roots of x² − 8x + 15 = 0, what is 1/α + 1/β?',
      options: { A: '15/8', B: '8/15', C: '−8/15', D: '2/15' },
      correctOption: 'B',
      explanation: '1/α + 1/β = (α + β)/(αβ) = 8/15.',
      estimatedSeconds: 30,
    },
    {
      id: 'qe-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'For x² − 10x + 21 = 0, find |α − β|.',
      options: { A: '4', B: '3', C: '10', D: '16' },
      correctOption: 'A',
      explanation: 'D = 100 − 84 = 16 ⇒ |α − β| = √16 / 1 = 4 (roots 3 and 7).',
      estimatedSeconds: 30,
    },
    {
      id: 'qe-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'One root of 7x² − 12x + 5 = 0 is 1. What is the other root?',
      options: { A: '5/7', B: '7/5', C: '−5/7', D: '12/7' },
      correctOption: 'A',
      explanation: 'Product = c/a = 5/7. Since one root is 1, the other is 5/7.',
      estimatedSeconds: 25,
    },
    {
      id: 'qe-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'For what value of p are the roots of x² + px + 16 = 0 equal in magnitude and opposite in sign?',
      options: { A: 'p = 0', B: 'p = 8', C: 'p = −8', D: 'No real p exists' },
      correctOption: 'A',
      explanation: 'Sum α + β = 0 ⇒ −p = 0 ⇒ p = 0 (note roots are ±4i in C; if problem asks real roots, no real root satisfies x² + 16 = 0!).',
      estimatedSeconds: 45,
    },
  ],
  part19RevisionNotes: [
    'D = b² − 4ac: >0 distinct real, =0 equal real, <0 non-real.',
    'Vieta: α + β = −b/a, αβ = c/a.',
    'If a + b + c = 0, roots are 1 and c/a.',
    'Reciprocal-root equation: swap a and c.',
  ],
  part20RecommendedNext: {
    title: 'Trigonometric Identities & Complementary Angles',
    targetSlug: 'trig-identities',
    reason: 'Many CDS trigonometry equations reduce directly to quadratic equations in sin θ or sec θ.',
  },
};
