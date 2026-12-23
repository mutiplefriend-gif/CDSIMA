import type { MathChapterContent } from '../mathTypes.js';

export const PRIMES_DIVISIBILITY_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-AR-002',
  slug: 'primes-and-divisibility',
  branch: 'arithmetic',
  branchLabel: 'Arithmetic',
  title: 'Prime Numbers & Divisibility Rules',
  classification: 'official',
  sourceReferences: ['NCERT Class VI & X Mathematics', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Prime numbers, composite numbers, divisibility rules (2 through 11), and modular remainders form a staple of CDS Arithmetic. Quick divisibility checks also save minutes across HCF/LCM, fractions, and option-elimination.',
  part2Prerequisites: ['Number System classification (MATH-AR-001).', 'Integer multiplication and long division.'],
  part3LearningObjectives: [
    'Test primality up to √n and recall key counts of primes (25 primes below 100).',
    'Apply divisibility tests for 2, 3, 4, 5, 6, 8, 9, 10, and 11 accurately.',
    'Find missing digits in numbers divisible by 3, 8, 9, 11, 72, or 88.',
    'Determine unit digits using last-digit cyclicity.',
  ],
  part4Theory: [
    'A prime number is a natural number greater than 1 with exactly two positive divisors: 1 and itself. A composite number has more than two positive divisors. The number 1 is neither prime nor composite, and 2 is the only even prime.',
    'Every prime greater than 3 can be written in the form 6k ± 1 (necessary, not sufficient—e.g. 25 = 6(4)+1 is composite). To check whether n is prime, test divisibility only by primes p ≤ √n.',
    'Divisibility by composite factors works cleanly when factors are co-prime: 6 = 2×3, 12 = 3×4, 72 = 8×9, 88 = 8×11. Never split 12 into 2×6 because gcd(2, 6) = 2 ≠ 1.',
    'The Fundamental Theorem of Arithmetic guarantees every integer > 1 has a unique prime factorisation up to ordering.',
  ],
  part5Definitions: [
    { term: 'Prime Number', definition: 'Integer p > 1 with exactly two positive divisors: 1 and p.' },
    { term: 'Composite Number', definition: 'Integer > 1 with at least three positive divisors.' },
    { term: 'Divisibility', definition: 'a divides b (a | b) iff b = a·q for some integer q (remainder 0).' },
    { term: 'Cyclicity', definition: 'Repeating cycle length of the unit digit of a^n as n increases (e.g. 2, 3, 7, 8 have cycle 4).' },
  ],
  part6Concepts: [
    { heading: 'Rule for 11', explanation: 'Alternating sum (sum of odd-place digits − sum of even-place digits) must be 0 or a multiple of 11.' },
    { heading: 'Number of Positive Divisors', explanation: 'If N = p₁^a · p₂^b · p₃^c, total positive factors = (a + 1)(b + 1)(c + 1).' },
  ],
  part7Formulas: [
    { label: 'Divisor Count', expression: 'd(N) = (a + 1)(b + 1)...', condition: 'N = p₁^a · p₂^b · ...' },
    { label: 'Divisibility by 8', expression: 'Last 3 digits divisible by 8' },
    { label: 'Divisibility by 9', expression: 'Sum of digits divisible by 9' },
    { label: 'Divisibility by 11', expression: '|(odd-pos sum) − (even-pos sum)| ≡ 0 (mod 11)' },
    { label: 'Division Algorithm', expression: 'Dividend = Divisor × Quotient + Remainder', condition: '0 ≤ r < divisor' },
  ],
  part8Derivations: [
    {
      title: 'Why the Rule of 9 Works',
      steps: [
        'Write a 3-digit number as 100a + 10b + c.',
        'Split: (99a + 9b) + (a + b + c) = 9(11a + b) + (a + b + c).',
        'Since 9(11a + b) is always divisible by 9, the remainder equals the remainder of (a + b + c) ÷ 9.',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Missing digit for divisibility by 72',
      problem: 'If the 6-digit number 4x5672 is divisible by 72, find the digit x.',
      steps: [
        '72 = 8 × 9 (co-prime). Last 3 digits 672 ÷ 8 = 84 (divisible by 8 for all x).',
        'Sum of digits = 4 + x + 5 + 6 + 7 + 2 = 24 + x.',
        'Next multiple of 9 above 24 is 27 ⇒ x = 3.',
      ],
      answer: 'x = 3',
    },
    {
      title: 'Factor count of 360',
      problem: 'How many positive divisors does 360 have?',
      steps: ['360 = 2³ × 3² × 5¹.', 'd(360) = (3+1)(2+1)(1+1) = 4 × 3 × 2 = 24.'],
      answer: '24 divisors',
    },
  ],
  part10BasicQuestions: [
    {
      id: 'pd-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'How many prime numbers exist between 1 and 50?',
      options: { A: '14', B: '15', C: '16', D: '17' },
      correctOption: 'B',
      explanation: 'Primes ≤ 50: 2,3,5,7,11,13,17,19,23,29,31,37,41,43,47 (15 primes).',
      estimatedSeconds: 25,
    },
  ],
  part11IntermediateQuestions: [
    {
      id: 'pd-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'If 5432*7 is divisible by 9, what digit replaces *?',
      options: { A: '0', B: '1', C: '6', D: '9' },
      correctOption: 'C',
      explanation: 'Sum = 5+4+3+2+*+7 = 21+*. Nearest multiple of 9 is 27 ⇒ * = 6.',
      estimatedSeconds: 20,
    },
  ],
  part12AdvancedQuestions: [
    {
      id: 'pd-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'What is the unit digit of 7^95?',
      options: { A: '1', B: '3', C: '7', D: '9' },
      correctOption: 'B',
      explanation: 'Unit digit cycle of 7 is [7, 9, 3, 1] (period 4). 95 = 4×23 + 3 ⇒ 3rd in cycle = 3.',
      estimatedSeconds: 30,
    },
  ],
  part13CdsLevelQuestions: [
    {
      id: 'pd-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'If the 7-digit number 56x34y4 is divisible by 72, what is the minimum possible value of x + y?',
      options: { A: '5', B: '7', C: '8', D: '14' },
      correctOption: 'A',
      explanation: 'For ÷8, 4y4 must be divisible by 8 ⇒ y ∈ {2, 6} (424=8×53, 464=8×58). Digit sum = 22+x+y. For minimum x+y with y=2: 24+x must be ÷9 ⇒ x=3, x+y=5. (With y=6: 28+x ⇒ x=8, sum 14.) Minimum = 5.',
      estimatedSeconds: 50,
    },
  ],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    { title: 'Rule of 11 Quick Pair Subtraction', method: 'From right to left, add digits in pairs (100 ≡ 1 mod 11) or take alternating +/− signs.', validityCondition: 'Exact for any base-10 integer.' },
  ],
  part16CommonMistakes: [
    { mistake: 'Counting 1 as a prime number.', correction: '1 has only one divisor; primes strictly have TWO divisors.' },
    { mistake: 'Testing divisibility by 12 using 2 and 6.', correction: 'Factors must be co-prime: use 3 and 4.' },
  ],
  part17PracticeExercises: ['Check primality of 143, 151, 169, 173.', 'Find total positive divisors of 720 and 1080.'],
  part18ChapterTest: [
    { id: 'pd-t1', difficulty: 'basic', origin: 'original_practice', stem: 'Which is the smallest odd composite number?', options: { A: '3', B: '5', C: '9', D: '15' }, correctOption: 'C', explanation: '9 = 3 × 3 is the smallest odd composite.', estimatedSeconds: 15 },
    { id: 'pd-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'How many positive divisors does 120 have?', options: { A: '12', B: '14', C: '16', D: '18' }, correctOption: 'C', explanation: '120 = 2³ × 3¹ × 5¹ ⇒ (3+1)(1+1)(1+1) = 16.', estimatedSeconds: 25 },
    { id: 'pd-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'Find the digit k so that 9k8071 is divisible by 11.', options: { A: '1', B: '3', C: '6', D: '8' }, correctOption: 'A', explanation: 'Odd from right: 1+0+k = 1+k. Even: 7+8+9 = 24. |24−(1+k)| = |23−k|. For ÷11: 23−k = 22 ⇒ k = 1.', estimatedSeconds: 35 },
    { id: 'pd-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'What is the unit digit of 3^65 × 6^59 × 7^71?', options: { A: '2', B: '4', C: '6', D: '8' }, correctOption: 'B', explanation: '3^(4×16+1) → 3; 6^59 → 6; 7^(4×17+3) → 3. Product = 3×6×3 = 54 → unit digit 4.', estimatedSeconds: 40 },
    { id: 'pd-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'A number divided by 56 leaves remainder 29. What remainder does it leave when divided by 8?', options: { A: '3', B: '4', C: '5', D: '7' }, correctOption: 'C', explanation: 'Since 8 divides 56, remainder = 29 mod 8 = 5.', estimatedSeconds: 25 },
  ],
  part19RevisionNotes: ['Primes ≤ 50: 15; primes ≤ 100: 25.', '1 is neither prime nor composite; 2 is the only even prime.', 'd(N) = Π(e_i + 1).', 'Always factor composite divisors into co-prime parts.'],
  part20RecommendedNext: { title: 'HCF and LCM', targetSlug: 'hcf-and-lcm', reason: 'Builds directly on prime factorisation and Euclid division.' },
};

export const HCF_LCM_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-AR-003',
  slug: 'hcf-and-lcm',
  branch: 'arithmetic',
  branchLabel: 'Arithmetic',
  title: 'HCF and LCM',
  classification: 'official',
  sourceReferences: ['NCERT Class VI & X Mathematics', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Highest Common Factor (HCF/GCD) and Least Common Multiple (LCM) underlie fraction operations, bell/signal synchronisation problems, tile/grid divisions, and remainder puzzles in CDS.',
  part2Prerequisites: ['Prime factorisation (MATH-AR-002).'],
  part3LearningObjectives: [
    'Compute HCF and LCM of integers and fractions.',
    'Apply HCF(a, b) × LCM(a, b) = a × b (two numbers only!).',
    'Solve standard remainder templates for greatest and least numbers.',
  ],
  part4Theory: [
    'HCF is the greatest integer dividing every given number exactly (product of lowest powers of common primes). LCM is the smallest positive integer divisible by every given number (product of highest powers of all primes).',
    'For ANY two positive integers a and b: HCF(a, b) × LCM(a, b) = a × b. Note carefully that this product identity does NOT hold in general for three or more numbers.',
    'If two numbers have HCF = h, they can be written as hx and hy where gcd(x, y) = 1. Their LCM is hxy and their sum is h(x + y).',
  ],
  part5Definitions: [
    { term: 'HCF / GCD', definition: 'Largest positive integer that divides all given numbers without remainder.' },
    { term: 'LCM', definition: 'Smallest positive integer that is a multiple of all given numbers.' },
  ],
  part6Concepts: [
    { heading: 'HCF/LCM of Fractions', explanation: 'HCF(a/b, c/d) = HCF(a,c)/LCM(b,d); LCM(a/b, c/d) = LCM(a,c)/HCF(b,d) — always reduce fractions first.' },
    { heading: 'Three Classic Remainder Models', explanation: 'Greatest divisor leaving remainders r₁,r₂,r₃ → HCF(a−r₁, b−r₂, c−r₃). Same unknown remainder → HCF(|a−b|, |b−c|, |c−a|). Least number leaving same remainder r → LCM(a,b,c) + r.' },
  ],
  part7Formulas: [
    { label: 'Two-Number Product', expression: 'HCF(a, b) × LCM(a, b) = a × b', condition: 'Two positive integers only' },
    { label: 'Co-prime Parametrisation', expression: 'a = hx, b = hy, LCM = hxy', condition: 'gcd(x, y) = 1' },
    { label: 'LCM of Fractions', expression: 'LCM(num) / HCF(den)', condition: 'Reduced fractions' },
    { label: 'HCF of Fractions', expression: 'HCF(num) / LCM(den)', condition: 'Reduced fractions' },
  ],
  part8Derivations: [
    {
      title: 'Why HCF × LCM = a × b for Two Numbers',
      steps: [
        'Let a = p^m · q^n and b = p^r · q^s.',
        'For each prime, min(m, r) + max(m, r) = m + r.',
        'Thus HCF × LCM contains p^(m+r) · q^(n+s) = a × b.',
      ],
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Counting valid pairs with given HCF and sum',
      problem: 'Two positive numbers have sum 84 and HCF 12. How many such unordered pairs exist?',
      steps: [
        'Let numbers be 12x and 12y with gcd(x, y) = 1.',
        '12(x + y) = 84 ⇒ x + y = 7.',
        'Co-prime positive pairs (x, y) with x ≤ y: (1, 6), (2, 5), (3, 4) — all co-prime ⇒ 3 pairs.',
      ],
      answer: '3 pairs',
    },
  ],
  part10BasicQuestions: [
    { id: 'hl-b1', difficulty: 'basic', origin: 'original_practice', stem: 'Find the LCM of 12, 18, and 24.', options: { A: '36', B: '48', C: '72', D: '144' }, correctOption: 'C', explanation: '12=2²·3, 18=2·3², 24=2³·3 ⇒ LCM = 2³·3² = 72.', estimatedSeconds: 20 },
  ],
  part11IntermediateQuestions: [
    { id: 'hl-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'HCF and LCM of two numbers are 14 and 280. If one number is 56, find the other.', options: { A: '60', B: '70', C: '80', D: '98' }, correctOption: 'B', explanation: 'Other = (14 × 280) / 56 = 70.', estimatedSeconds: 20 },
  ],
  part12AdvancedQuestions: [
    { id: 'hl-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'Find the HCF of 2/3, 4/9, and 8/15.', options: { A: '2/45', B: '8/3', C: '2/9', D: '4/45' }, correctOption: 'A', explanation: 'HCF(2,4,8) / LCM(3,9,15) = 2 / 45.', estimatedSeconds: 30 },
  ],
  part13CdsLevelQuestions: [
    { id: 'hl-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'Four bells toll at intervals of 6, 8, 12, and 18 seconds. Starting together at t=0, how many times do they toll together in 6 minutes (including t=0)?', options: { A: '5', B: '6', C: '4', D: '7' }, correctOption: 'B', explanation: 'LCM(6, 8, 12, 18) = 72 s. In 360 s: floor(360/72) + 1 = 5 + 1 = 6 times.', estimatedSeconds: 35 },
  ],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [{ title: 'Difference Check for HCF', method: 'HCF of two close numbers always divides their difference |a − b|.', validityCondition: 'Always valid.' }],
  part16CommonMistakes: [
    { mistake: 'Using HCF × LCM = a × b × c for three numbers.', correction: 'Product identity holds ONLY for two numbers.' },
    { mistake: 'Forgetting "+1" when counting bell tolls "including the starting toll".', correction: 'Check whether the initial t = 0 event is included.' },
  ],
  part17PracticeExercises: ['Find the least number divisible by 12, 15, 20, and 54 leaving remainder 8.', 'Find HCF of 240 and 336 using Euclid algorithm.'],
  part18ChapterTest: [
    { id: 'hl-t1', difficulty: 'basic', origin: 'original_practice', stem: 'HCF of 48 and 18 is:', options: { A: '3', B: '6', C: '9', D: '12' }, correctOption: 'B', explanation: '48 = 18×2 + 12, 18 = 12×1 + 6, 12 = 6×2 + 0 ⇒ HCF = 6.', estimatedSeconds: 20 },
    { id: 'hl-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'LCM of 3/4, 6/7, and 9/8 is:', options: { A: '18', B: '3/56', C: '9/4', D: '18/7' }, correctOption: 'A', explanation: 'LCM(3,6,9) / HCF(4,7,8) = 18 / 1 = 18.', estimatedSeconds: 25 },
    { id: 'hl-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'Least number which when divided by 12, 15, 20 leaves remainder 4 in each case is:', options: { A: '56', B: '60', C: '64', D: '124' }, correctOption: 'C', explanation: 'LCM(12,15,20) + 4 = 60 + 4 = 64.', estimatedSeconds: 25 },
    { id: 'hl-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'Greatest number that divides 43, 91, and 183 leaving the SAME remainder in each case is:', options: { A: '4', B: '7', C: '9', D: '13' }, correctOption: 'A', explanation: 'HCF(91−43, 183−91, 183−43) = HCF(48, 92, 140) = 4.', estimatedSeconds: 35 },
    { id: 'hl-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'Two numbers are in ratio 3:4 and their LCM is 84. The larger number is:', options: { A: '21', B: '24', C: '28', D: '36' }, correctOption: 'C', explanation: '3·4·h = 84 ⇒ h = 7. Larger = 4×7 = 28.', estimatedSeconds: 25 },
  ],
  part19RevisionNotes: ['HCF×LCM = a×b (two numbers ONLY).', 'Reduce fractions before fraction HCF/LCM.', 'Same unknown remainder ⇒ HCF of pairwise differences.'],
  part20RecommendedNext: { title: 'Simplification & BODMAS', targetSlug: 'simplification-bodmas', reason: 'Applies arithmetic precision cleanly to multi-operator expressions.' },
};

export const SIMPLIFICATION_BODMAS_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-AR-004',
  slug: 'simplification-bodmas',
  branch: 'arithmetic',
  branchLabel: 'Arithmetic',
  title: 'Simplification & BODMAS',
  classification: 'official',
  sourceReferences: ['NCERT Class VI–VIII Mathematics', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Simplification errors throw away guaranteed marks under CDS negative marking. Mastering strict operator precedence (VBODMAS) and spotting algebraic identity shortcuts turns messy numeric fractions into 10-second mental wins.',
  part2Prerequisites: ['Basic integer & fraction arithmetic.'],
  part3LearningObjectives: [
    'Evaluate nested expressions strictly using VBODMAS (Vinculum, Brackets, Of, Division, Multiplication, Addition, Subtraction).',
    'Handle left-to-right associativity for equal-priority operators (÷ and ×).',
    'Apply algebraic identities to simplify numeric fractions rapidly.',
  ],
  part4Theory: [
    'Mathematical expressions require unambiguous order of evaluation: Vinculum (bar over terms) → Brackets (), {}, [] → Of (multiplication tightly bound before ÷) → Division & Multiplication (left-to-right!) → Addition & Subtraction (left-to-right!).',
    'Notice the classic trap between "÷" and "of": 12 ÷ 3 of 2 = 12 ÷ 6 = 2, whereas 12 ÷ 3 × 2 = 4 × 2 = 8.',
  ],
  part5Definitions: [
    { term: 'Vinculum', definition: 'Horizontal bar grouping terms beneath it, evaluated before parentheses.' },
    { term: 'Of Operator', definition: 'Tightly bound multiplication evaluated before standard division/multiplication.' },
  ],
  part6Concepts: [
    { heading: 'Identity Simplification', explanation: 'Spotting (a²−b²)/(a−b) = a+b or (a³+b³)/(a²−ab+b²) = a+b eliminates long multiplication completely.' },
  ],
  part7Formulas: [
    { label: 'Order of Operations', expression: 'V → B → O → (D, M left-to-right) → (A, S left-to-right)' },
    { label: 'Difference of Squares', expression: '(a² − b²) / (a − b) = a + b', condition: 'a ≠ b' },
    { label: 'Sum of Cubes', expression: '(a³ + b³) / (a² − ab + b²) = a + b' },
  ],
  part8Derivations: [
    { title: 'Evaluating (0.7³ + 0.3³) / (0.7² − 0.21 + 0.3²)', steps: ['Note 0.21 = 0.7 × 0.3.', 'Match (a³+b³)/(a²−ab+b²) = a+b.', 'Result = 0.7 + 0.3 = 1.'] },
  ],
  part9SolvedExamples: [
    {
      title: 'Of vs Multiplication trap',
      problem: 'Evaluate 24 ÷ 6 of 2 + 3 × 4.',
      steps: ['6 of 2 = 12.', '24 ÷ 12 = 2.', '3 × 4 = 12.', '2 + 12 = 14.'],
      answer: '14',
    },
  ],
  part10BasicQuestions: [
    { id: 'sb-b1', difficulty: 'basic', origin: 'original_practice', stem: 'Evaluate 18 ÷ 3 × 2 + 4.', options: { A: '7', B: '16', C: '12', D: '18' }, correctOption: 'B', explanation: 'Left-to-right for ÷ and ×: (18÷3)×2 + 4 = 12 + 4 = 16.', estimatedSeconds: 15 },
  ],
  part11IntermediateQuestions: [
    { id: 'sb-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'Evaluate 36 ÷ 3 of 4 − 2.', options: { A: '46', B: '1', C: '10', D: '3' }, correctOption: 'B', explanation: '3 of 4 = 12; 36 ÷ 12 = 3; 3 − 2 = 1.', estimatedSeconds: 20 },
  ],
  part12AdvancedQuestions: [
    { id: 'sb-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'Simplify: [(0.6)³ − (0.4)³] / [(0.6)² + 0.24 + (0.4)²].', options: { A: '0.2', B: '1.0', C: '0.24', D: '0.52' }, correctOption: 'A', explanation: 'Equals a − b = 0.6 − 0.4 = 0.2.', estimatedSeconds: 25 },
  ],
  part13CdsLevelQuestions: [
    { id: 'sb-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'Evaluate: 1 + 1 / (1 + 1 / (1 + 1/2)).', options: { A: '8/5', B: '5/3', C: '7/5', D: '9/5' }, correctOption: 'A', explanation: '1+1/2 = 3/2 → reciprocal 2/3 → 1+2/3 = 5/3 → reciprocal 3/5 → 1+3/5 = 8/5.', estimatedSeconds: 30 },
  ],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [{ title: 'Bottom-Up Ladder Method', method: 'For continued fractions, fold strictly from the deepest denominator upward.', validityCondition: 'Exact for finite continued fractions.' }],
  part16CommonMistakes: [{ mistake: 'Evaluating a − b + c as a − (b + c).', correction: 'Subtraction and addition run left-to-right: (a − b) + c.' }],
  part17PracticeExercises: ['Simplify 50 − [20 + {30 − (20 − 5)}].', 'Evaluate 999 × 999 − 1 using a² − b².'],
  part18ChapterTest: [
    { id: 'sb-t1', difficulty: 'basic', origin: 'original_practice', stem: 'Evaluate 10 − 6 + 4.', options: { A: '0', B: '8', C: '12', D: '−8' }, correctOption: 'B', explanation: 'Left-to-right: (10−6) + 4 = 8.', estimatedSeconds: 10 },
    { id: 'sb-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'Evaluate 48 ÷ 4 of 3 × 2.', options: { A: '8', B: '72', C: '2', D: '12' }, correctOption: 'A', explanation: '4 of 3 = 12; 48÷12 = 4; 4×2 = 8.', estimatedSeconds: 20 },
    { id: 'sb-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'Value of (85² − 15²) / 70 is:', options: { A: '70', B: '100', C: '85', D: '115' }, correctOption: 'B', explanation: '(85−15)(85+15)/70 = 70×100/70 = 100.', estimatedSeconds: 15 },
    { id: 'sb-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'Evaluate (1 − 1/2)(1 − 1/3)(1 − 1/4)...(1 − 1/100).', options: { A: '1/99', B: '1/100', C: '99/100', D: '1/50' }, correctOption: 'B', explanation: 'Telescopes: (1/2)(2/3)(3/4)...(99/100) = 1/100.', estimatedSeconds: 25 },
    { id: 'sb-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'Simplify 7 − [6 − {5 − (4 − 3 − 1)}].', options: { A: '4', B: '6', C: '2', D: '5' }, correctOption: 'B', explanation: '4−3−1 = 0; 5−0 = 5; 6−5 = 1; 7−1 = 6.', estimatedSeconds: 25 },
  ],
  part19RevisionNotes: ['VBODMAS: bar before brackets; "of" before ÷/×; D/M & A/S left-to-right.', 'Spot telescoping products and cube/square identities first.'],
  part20RecommendedNext: { title: 'Fractions & Decimals', targetSlug: 'fractions-and-decimals', reason: 'Deepens comparison and recurring-decimal manipulation skills.' },
};

export const FRACTIONS_DECIMALS_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-AR-005',
  slug: 'fractions-and-decimals',
  branch: 'arithmetic',
  branchLabel: 'Arithmetic',
  title: 'Fractions & Decimals',
  classification: 'official',
  sourceReferences: ['NCERT Class VII & IX Mathematics', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Comparing fractions rapidly, adding mixed numbers without bulky improper conversions, and converting decimals accurately are everyday requirements across CDS Arithmetic.',
  part2Prerequisites: ['Number System (MATH-AR-001) & HCF/LCM (MATH-AR-003).'],
  part3LearningObjectives: ['Compare fractions via cross-multiplication and difference rules.', 'Convert decimals and recurring decimals to reduced fractions.', 'Add/subtract mixed fractions cleanly.'],
  part4Theory: [
    'A proper fraction has numerator < denominator (value < 1). An improper fraction has numerator ≥ denominator.',
    'Cross-multiplication: for positive denominators b, d, a/b > c/d iff a·d > b·c.',
    'Equal-gap rule for proper fractions: if two proper fractions share the same positive gap (d − n = constant), the one with the LARGER numerator/denominator is strictly larger (e.g. 7/8 > 3/4).',
  ],
  part5Definitions: [
    { term: 'Proper Fraction', definition: 'Fraction a/b with 0 < a < b.' },
    { term: 'Equivalent Fractions', definition: 'Fractions representing the same rational value (e.g. 2/3 = 8/12).' },
  ],
  part6Concepts: [{ heading: 'Mixed Fraction Split', explanation: 'Write 5 2/3 + 4 1/6 as (5 + 4) + (2/3 + 1/6) = 9 + 5/6 = 9 5/6.' }],
  part7Formulas: [
    { label: 'Cross-Compare', expression: 'a/b > c/d ⇔ ad > bc', condition: 'b > 0, d > 0' },
    { label: 'Decimal Shift', expression: '0.a₁a₂...a_k = a / 10^k' },
  ],
  part8Derivations: [{ title: 'Equal-Gap Proof', steps: ['Write a/b = 1 − g/b where g = b − a > 0.', 'As b increases with fixed g, g/b shrinks.', 'So 1 − g/b increases strictly.'] }],
  part9SolvedExamples: [{ title: 'Comparing 7/9, 11/13, 5/7', problem: 'Arrange in ascending order.', steps: ['Each has gap 2 (9−7 = 13−11 = 7−5 = 2).', 'Larger numerator ⇒ larger fraction: 5/7 < 7/9 < 11/13.'], answer: '5/7 < 7/9 < 11/13' }],
  part10BasicQuestions: [{ id: 'fd-b1', difficulty: 'basic', origin: 'original_practice', stem: 'Which fraction is the largest?', options: { A: '3/4', B: '5/6', C: '7/8', D: '2/3' }, correctOption: 'C', explanation: 'All have gap 1; largest numerator/denominator is 7/8.', estimatedSeconds: 15 }],
  part11IntermediateQuestions: [{ id: 'fd-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'Evaluate 0.04 × 0.005.', options: { A: '0.002', B: '0.0002', C: '0.02', D: '0.00002' }, correctOption: 'B', explanation: '4×5 = 20 with 2+3 = 5 decimal places → 0.00020 = 0.0002.', estimatedSeconds: 20 }],
  part12AdvancedQuestions: [{ id: 'fd-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'Simplify (3 1/2 + 2 1/3) − 1 5/6.', options: { A: '4', B: '3 5/6', C: '4 1/6', D: '3 2/3' }, correctOption: 'A', explanation: 'Integers: 3+2−1 = 4. Fractions: 3/6 + 2/6 − 5/6 = 0. Total = 4.', estimatedSeconds: 25 }],
  part13CdsLevelQuestions: [{ id: 'fd-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'What is 0.0036 ÷ 0.009?', options: { A: '0.04', B: '0.4', C: '4', D: '0.004' }, correctOption: 'B', explanation: 'Multiply top & bottom by 1000: 3.6 / 9 = 0.4.', estimatedSeconds: 20 }],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [{ title: 'Equal Denominator Scale', method: 'Multiply numerator & denominator by the same power of 10 to eliminate decimals in division.', validityCondition: 'Denominator ≠ 0.' }],
  part16CommonMistakes: [{ mistake: 'Applying the equal-gap rule to improper fractions.', correction: 'For improper fractions (e.g. 5/4 vs 7/6), larger denominator makes it SMALLER (1 + 1/6 < 1 + 1/4)!' }],
  part17PracticeExercises: ['Order 4/5, 7/9, 11/14, 3/4.', 'Compute 0.125 × 64 + 0.25 × 32.'],
  part18ChapterTest: [
    { id: 'fd-t1', difficulty: 'basic', origin: 'original_practice', stem: 'Which fraction equals 0.375?', options: { A: '3/8', B: '5/8', C: '3/16', D: '7/16' }, correctOption: 'A', explanation: '375/1000 = 3/8 (divide by 125).', estimatedSeconds: 15 },
    { id: 'fd-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'Which proper fraction is smallest?', options: { A: '11/12', B: '5/6', C: '19/20', D: '7/8' }, correctOption: 'B', explanation: 'All have gap 1; smallest numerator gives smallest proper fraction: 5/6.', estimatedSeconds: 15 },
    { id: 'fd-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'Evaluate 0.25 ÷ 0.005.', options: { A: '5', B: '50', C: '0.5', D: '500' }, correctOption: 'B', explanation: '250 / 5 = 50.', estimatedSeconds: 20 },
    { id: 'fd-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'If 3/7 of a number exceeds 2/5 of it by 4, the number is:', options: { A: '70', B: '105', C: '140', D: '210' }, correctOption: 'C', explanation: '(3/7 − 2/5)x = (15−14)/35 x = x/35 = 4 ⇒ x = 140.', estimatedSeconds: 25 },
    { id: 'fd-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'Arrange improper fractions: 9/7, 11/9, 13/11.', options: { A: '13/11 < 11/9 < 9/7', B: '9/7 < 11/9 < 13/11', C: '11/9 < 9/7 < 13/11', D: 'All equal' }, correctOption: 'A', explanation: '1+2/11 < 1+2/9 < 1+2/7.', estimatedSeconds: 25 },
  ],
  part19RevisionNotes: ['Proper fractions (equal gap): bigger numbers = bigger value.', 'Improper fractions (equal gap): bigger numbers = smaller value.', '0.125 = 1/8, 0.375 = 3/8, 0.625 = 5/8, 0.875 = 7/8.'],
  part20RecommendedNext: { title: 'Surds & Indices', targetSlug: 'surds-and-indices', reason: 'Extends numeric powers and radical rationalisation.' },
};

export const SURDS_INDICES_CHAPTER: MathChapterContent = {
  syllabusCode: 'MATH-AR-006',
  slug: 'surds-and-indices',
  branch: 'arithmetic',
  branchLabel: 'Arithmetic',
  title: 'Surds & Indices',
  classification: 'official',
  sourceReferences: ['NCERT Class IX Mathematics (Ch. 1)', 'UPSC CDS Official Elementary Maths Syllabus'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Numerical exponents, fractional powers, comparing surds of different orders, and rationalising denominators appear frequently in CDS Arithmetic. (Note: algebraic logarithms are covered separately in MATH-AL-006.)',
  part2Prerequisites: ['Factorisation and fractions.'],
  part3LearningObjectives: ['Apply laws of exponents cleanly including zero and negative exponents.', 'Rationalise binomial surd denominators.', 'Compare surds of different orders using LCM of orders.'],
  part4Theory: [
    'For positive real base a and rational exponents m, n: a^m · a^n = a^(m+n), a^m / a^n = a^(m−n), (a^m)^n = a^(mn), a^0 = 1 (a ≠ 0), and a^(−n) = 1 / a^n.',
    'An n-th order surd ⁿ√x equals x^(1/n). To compare surds of orders p and q, raise all candidates to LCM(p, q) and compare the resulting integers.',
    'To rationalise 1 / (√a + √b), multiply numerator and denominator by the conjugate (√a − √b) to obtain (√a − √b) / (a − b).',
  ],
  part5Definitions: [
    { term: 'Surd', definition: 'An irrational root of a rational number (e.g. √2, ³√5).' },
    { term: 'Conjugate', definition: 'Pair √a + √b and √a − √b whose product is rational (a − b).' },
  ],
  part6Concepts: [{ heading: 'Order Equality Comparison', explanation: 'Compare ²√2, ³√3: raise both to power LCM(2,3)=6 → 2³=8 vs 3²=9 ⇒ ³√3 > √2.' }],
  part7Formulas: [
    { label: 'Product / Quotient Laws', expression: 'a^m · a^n = a^(m+n),  a^m / a^n = a^(m−n)' },
    { label: 'Power of Power', expression: '(a^m)^n = a^(mn)' },
    { label: 'Conjugate Rationalisation', expression: '1/(√a + √b) = (√a − √b)/(a − b)', condition: 'a ≠ b' },
  ],
  part8Derivations: [{ title: 'Why a^0 = 1 (a ≠ 0)', steps: ['a^m / a^m = 1.', 'By quotient law, a^m / a^m = a^(m−m) = a^0.', 'Hence a^0 = 1 for all a ≠ 0.'] }],
  part9SolvedExamples: [{ title: 'Rationalising 1/(√5 + √3)', problem: 'Simplify 2 / (√5 + √3).', steps: ['Multiply top/bottom by (√5 − √3).', 'Denominator = 5 − 3 = 2, cancels numerator 2.'], answer: '√5 − √3' }],
  part10BasicQuestions: [{ id: 'si-b1', difficulty: 'basic', origin: 'original_practice', stem: 'Value of (16)^(3/4) is:', options: { A: '4', B: '8', C: '12', D: '6' }, correctOption: 'B', explanation: '(2⁴)^(3/4) = 2³ = 8.', estimatedSeconds: 15 }],
  part11IntermediateQuestions: [{ id: 'si-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'Which is greater: ²√2 or ³√3?', options: { A: '²√2', B: '³√3', C: 'Equal', D: 'Cannot compare' }, correctOption: 'B', explanation: 'Raise to 6: 2³=8 < 3²=9 ⇒ ³√3 is greater.', estimatedSeconds: 25 }],
  part12AdvancedQuestions: [{ id: 'si-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'If 2^(x−1) + 2^(x+1) = 320, find x.', options: { A: '6', B: '7', C: '8', D: '5' }, correctOption: 'B', explanation: 'Factor 2^(x−1)(1 + 4) = 320 ⇒ 2^(x−1) = 64 = 2⁶ ⇒ x = 7.', estimatedSeconds: 30 }],
  part13CdsLevelQuestions: [{ id: 'si-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'Evaluate √(6 + √(6 + √(6 + ... ∞))).', options: { A: '2', B: '3', C: '6', D: '√6' }, correctOption: 'B', explanation: 'Let x = √(6+x) ⇒ x²−x−6=0 ⇒ (x−3)(x+2)=0. Positive root x = 3.', estimatedSeconds: 25 }],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [{ title: 'Consecutive Factor Nested Root', method: 'For √(n + √(n + ...)) where n = k(k+1), value = k+1; for subtraction, value = k.', validityCondition: 'n = k(k+1) with k > 0.' }],
  part16CommonMistakes: [{ mistake: 'Confusing (2³)² = 2⁶ with 2^(3²) = 2⁹.', correction: 'Parentheses multiply exponents; tower exponents evaluate top-down.' }],
  part17PracticeExercises: ['Rationalise 1/(3 − 2√2).', 'Order √3, ³√4, ⁶√10.'],
  part18ChapterTest: [
    { id: 'si-t1', difficulty: 'basic', origin: 'original_practice', stem: 'Evaluate (27)^(−2/3).', options: { A: '1/9', B: '9', C: '−9', D: '1/3' }, correctOption: 'A', explanation: '(3³)^(−2/3) = 3^(−2) = 1/9.', estimatedSeconds: 20 },
    { id: 'si-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'Simplify: 1 / (√7 − √6).', options: { A: '√7 + √6', B: '√7 − √6', C: '1', D: '√13' }, correctOption: 'A', explanation: 'Conjugate multiply gives (√7+√6)/(7−6) = √7+√6.', estimatedSeconds: 20 },
    { id: 'si-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'If 3^(x+2) = 243, then x equals:', options: { A: '2', B: '3', C: '4', D: '5' }, correctOption: 'B', explanation: '243 = 3⁵ ⇒ x + 2 = 5 ⇒ x = 3.', estimatedSeconds: 15 },
    { id: 'si-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'Evaluate √(12 − √(12 − √(12 − ... ∞))).', options: { A: '3', B: '4', C: '2', D: '6' }, correctOption: 'A', explanation: '12 = 3 × 4; minus sign selects smaller factor 3.', estimatedSeconds: 25 },
    { id: 'si-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'Which is largest among 2^50, 3^40, 4^30, 5^20?', options: { A: '2^50', B: '3^40', C: '4^30', D: '5^20' }, correctOption: 'B', explanation: 'Take 10th root: 2⁵=32, 3⁴=81, 4³=64, 5²=25. Largest is 3^40.', estimatedSeconds: 30 },
  ],
  part19RevisionNotes: ['(a^m)^n = a^(mn), NOT a^(m^n).', 'Compare surds by raising to LCM of orders.', 'Compare big powers by dividing exponents by their HCF.'],
  part20RecommendedNext: { title: 'Square Roots & Cube Roots', targetSlug: 'square-and-cube-roots', reason: 'Builds fast mental extraction of perfect roots.' },
};
