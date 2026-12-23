import type { EnglishChapterContent } from '../englishTypes.js';

export const SENTENCE_IMPROVEMENT_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-US-002',
  slug: 'sentence-improvement',
  branch: 'usage',
  branchLabel: 'Sentence & Usage Skills',
  title: 'Sentence Improvement & Correction',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Academic & Exam Usage'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Sentence Improvement gives you a highlighted phrase inside a sentence and asks you to pick the best replacement (or "No improvement"). It rewards BOTH grammatical accuracy and conciseness — eliminating wordy redundancy without ever distorting the author\'s intended meaning.',
  part2Prerequisites: ['Spotting Errors (ENG-US-001), Parallelism (ENG-GR-012).'],
  part3LearningObjectives: [
    'Verify grammar, tense harmony, and meaning preservation before accepting any replacement.',
    'Spot and delete redundant phrases (return back, repeat again, revert back).',
    'Choose "No improvement" confidently whenever the original phrase is already concise and correct.',
  ],
  part4Theory: [
    'Apply the 3-step filter to every Sentence Improvement question: (1) Grammar — does it fix agreement, tense, preposition, modifier, or parallelism? (2) Conciseness — does it avoid repetition or clumsy phrasing? (3) Meaning — does it keep the original idea intact?',
    'UPSC deliberately writes two wrong options that fix grammar by introducing a subtle meaning shift (e.g., turning "rarely" into "never", or changing past possibility to certainty). Always reject meaning-changing choices.',
    'Redundancy is one of the easiest wins: "return back" → return; "revert back" → revert; "comprises of" → comprises; "cousin brother" → cousin; "past history" → history.',
  ],
  part5Definitions: [
    {
      term: 'Redundancy (Tautology)',
      definition: 'Repeating the same idea unnecessarily with extra words (e.g., "free gift", "advance planning").',
      hindiTip: 'अनावश्यक दोहराव — जैसे "return back" में back फालतू है, केवल "return" पर्याप्त है।',
    },
    {
      term: 'Modifier Placement',
      definition: 'Keeping descriptive phrases right next to the exact noun they describe to avoid absurd meanings.',
    },
  ],
  part6Concepts: [
    {
      heading: 'Common Redundancy Traps',
      explanation:
        'return back → return; repeat again → repeat; mutually agreed → agreed; sufficient enough → sufficient; final conclusion → conclusion; reason is because → reason is that.',
    },
    {
      heading: 'Tense Harmony with "It is high time..."',
      explanation:
        'After "It is time / It is high time + subject", always use Simple Past (V2): "It is high time we started" (NOT "we start" or "we should start").',
    },
    {
      heading: 'Comparing Options Against "No Improvement"',
      explanation:
        'Do not force a change just because the phrasing looks formal or unfamiliar. First prove an actual error exists in the original segment.',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'It is high time + Subject + V2',
      structure: 'It is high time + S + Simple Past (V2)',
      correctExample: 'It is high time we revised the timetable.',
      incorrectExample: 'It is high time we revise the timetable.',
    },
    {
      label: 'No "of" After Comprise / Despite',
      structure: 'comprises + direct object | despite + noun/gerund',
      correctExample: 'The team comprises five analysts.',
      incorrectExample: 'The team comprises of five analysts.',
    },
    {
      label: 'Reason is that (NOT because)',
      structure: 'The reason [X happened] is that [clause]',
      correctExample: 'The reason he missed the train is that he woke up late.',
      incorrectExample: 'The reason he missed the train is because he woke up late.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Passive "is comprised of" Usage',
      detail: 'While active "comprises of" is non-standard in strict exams, "consists of" always requires "of" and "is composed of" is standard passive.',
      example: 'The committee consists of six members. / The committee comprises six members.',
    },
    {
      title: 'It is time + to + V1 (No Subject)',
      detail: 'When there is NO subject after "time", use an infinitive: "It is time to leave" (not "left").',
      example: 'It is time to begin the briefing.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Fixing redundancy & verb form',
      prompt: 'Improve: "She is **bent upon to complete** the training on time."',
      steps: [
        'Fixed preposition "bent upon" is followed by a gerund (V-ing), not an infinitive.',
        'Replace "to complete" with "completing".',
      ],
      answer: 'bent upon completing',
    },
  ],
  part10BasicPractice: [
    {
      id: 'us2-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Improve the highlighted phrase: "Please **revert back** to the headquarters by Friday."',
      options: { A: 'revert', B: 'return back', C: 'reply back', D: 'No improvement' },
      correctOption: 'A',
      explanation: '"Revert" already contains the idea of going/replying back, so "back" is redundant.',
      estimatedSeconds: 15,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'us2-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Improve the highlighted phrase: "It is high time we **start** preparing for the test."',
      options: { A: 'will start', B: 'started', C: 'have started', D: 'No improvement' },
      correctOption: 'B',
      explanation: '"It is high time + subject" takes Simple Past (started).',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'us2-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'Improve: "The reason she declined was **because** she had a prior commitment."',
      options: { A: 'that', B: 'since', C: 'due to', D: 'No improvement' },
      correctOption: 'A',
      explanation: '"The reason ... is/was that ..." avoids doubling cause markers ("reason" + "because").',
      estimatedSeconds: 20,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'us2-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Improve: "Hardly **I had reached** the station when the train departed."',
      options: {
        A: 'had I reached',
        B: 'I reached',
        C: 'did I reached',
        D: 'No improvement',
      },
      correctOption: 'A',
      explanation: 'A negative adverb ("Hardly") at the start triggers subject–auxiliary inversion: "Hardly had I reached... when...".',
      wrongOptionsNote: '"did I reached" is ungrammatical (did requires V1).',
      estimatedSeconds: 25,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Split Comparison Trick',
      method: 'Compare ONLY the exact differing words among the 4 options instead of re-reading the entire sentence four times.',
      whenToUse: 'Long underlined segments in CDS Sentence Improvement.',
    },
    {
      title: 'Shortest Correct Option Usually Wins',
      method: 'When two options are both grammatical and keep meaning intact, prefer the more concise one.',
      whenToUse: 'Eliminating wordy passive/redundant traps.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Being afraid to pick "No improvement".',
      correction: 'If the original phrase passes Grammar + Conciseness + Meaning, leave it untouched.',
    },
    {
      mistake: 'Picking a grammatically clean replacement that changes the sentence meaning.',
      correction: 'Verify whether qualifiers (only, rarely, almost, despite) survived unchanged.',
    },
  ],
  part17DrillExercises: [
    'Rewrite 5 wordy sentences removing redundancies (return back, repeat again, final conclusion, free gift, true facts).',
    'Write 3 sentences using "It is high time + subject + V2".',
  ],
  part18ChapterTest: [
    {
      id: 'us2-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Improve: "The committee **comprises of** seven officers."',
      options: { A: 'comprises', B: 'comprised of', C: 'is comprise of', D: 'No improvement' },
      correctOption: 'A',
      explanation: 'Active "comprise" takes a direct object without "of".',
      estimatedSeconds: 15,
    },
    {
      id: 'us2-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Improve: "He is looking forward **to meet** his mentor tomorrow."',
      options: { A: 'to meeting', B: 'for meeting', C: 'to have met', D: 'No improvement' },
      correctOption: 'A',
      explanation: '"Look forward to" ends in a preposition "to", so it takes a gerund (meeting).',
      estimatedSeconds: 15,
    },
    {
      id: 'us2-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Improve: "Despite **of** the delay, the convoy arrived safely."',
      options: { A: 'the delay', B: 'to the delay', C: 'from the delay', D: 'No improvement' },
      correctOption: 'A',
      explanation: '"Despite" never takes "of" (use "in spite of" or "despite").',
      estimatedSeconds: 15,
    },
    {
      id: 'us2-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Improve: "She prefers reading books **than** watching television."',
      options: { A: 'to', B: 'over than', C: 'from', D: 'No improvement' },
      correctOption: 'A',
      explanation: 'Standard construction: "prefer X to Y".',
      estimatedSeconds: 15,
    },
    {
      id: 'us2-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Improve: "Not only **she speaks** French, but she also writes it fluently."',
      options: {
        A: 'does she speak',
        B: 'she spoke',
        C: 'is she speak',
        D: 'No improvement',
      },
      correctOption: 'A',
      explanation: 'Opening with "Not only" requires inversion: "Not only does she speak...".',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    '3-step filter: Grammar → Conciseness → Meaning preserved.',
    'Key patterns: It is high time + S + V2; look forward to + V-ing; prefer X to Y; comprises (no "of").',
    'Negative openers (Hardly, Seldom, Not only) invert subject and auxiliary.',
  ],
  part20RecommendedNext: {
    title: 'Fill in the Blanks & Sentence Completion',
    targetSlug: 'fill-in-blanks-completion',
    reason: 'Applies grammar slots and logical pivot words to blank-based CDS questions.',
  },
};

export const FILL_IN_BLANKS_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-US-003',
  slug: 'fill-in-blanks-completion',
  branch: 'usage',
  branchLabel: 'Sentence & Usage Skills',
  title: 'Fill in the Blanks & Sentence Completion',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Reference Grammar'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Fill in the Blanks and Sentence Completion reward sharp logical reading. Every sentence plants two clues: a GRAMMATICAL clue (preposition, tense, part of speech) and a LOGICAL clue (cause, contrast, concession, or continuation marker like "although", "hence", "whereas").',
  part2Prerequisites: ['Prepositions & Conjunctions (ENG-GR-006), Synonyms & Antonyms (ENG-VO-001).'],
  part3LearningObjectives: [
    'Predict the direction and meaning of a blank BEFORE reading the MCQ options.',
    'Distinguish same-direction connectors (and, moreover, therefore) from flip-direction pivots (but, although, yet, despite).',
    'Solve preposition blanks and double-blank sentence completions systematically.',
  ],
  part4Theory: [
    'Never jump straight into plugging all four options into the blank — attractive distractors sound smooth when rushed. Instead, cover the options mentally, spot the pivot word, and write your own simple filler word (e.g., "+ positive" or "opposite of lazy").',
    'Connector polarity divides cleanly into two teams: Continue/Cause (therefore, consequently, because, since, moreover, similarly) keeps the tone moving in the SAME direction; Contrast/Concession (although, though, yet, however, nevertheless, whereas, despite) FLIPS the tone to the opposite direction.',
    'In double-blank questions, solve the more constrained blank FIRST (usually the one paired with a fixed preposition or strong contrast word). Eliminating 2–3 choices on one blank makes the second effortless.',
  ],
  part5Definitions: [
    {
      term: 'Pivot Word (Discourse Marker)',
      definition: 'A conjunction or transition word signalling whether the next clause continues or reverses the idea.',
      hindiTip: 'वाक्य की दिशा तय करने वाले शब्द — जैसे although/but दिशा बदलते हैं, therefore/because कारण बताते हैं।',
    },
    {
      term: 'Fixed Preposition Blank',
      definition: 'A blank determined strictly by the preceding verb, adjective, or noun (e.g., abstain FROM, comply WITH, proficient IN).',
    },
  ],
  part6Concepts: [
    {
      heading: 'Same-Direction vs Flip-Direction Map',
      explanation:
        'Same (+→+ or −→−): because, hence, thus, as a result, furthermore, likewise. Flip (+→− or −→+): although, despite, however, yet, nonetheless, rather than, conversely.',
    },
    {
      heading: 'High-Frequency CDS Preposition Blanks',
      explanation:
        'abstain from, accede to, adhere to, angry with (person) / at (thing), cope with (never "cope up with"!), exempt from, proficient in, refrain from.',
    },
    {
      heading: 'Completing Clauses With Exact Tense',
      explanation:
        'Check neighbouring verbs: a past-tense reporting clause ("warned that...") usually rejects present-future fillers unless stating a timeless truth.',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Contrast Flip Rule',
      structure: 'Although [A: +], [B: −]  |  Despite [A: −], [B: +]',
      correctExample: 'Although the route was perilous, the squad remained composed.',
      incorrectExample: 'Although the route was perilous, the squad remained terrified.',
    },
    {
      label: 'Cope With (No "up")',
      structure: 'cope + with + difficulty/pressure',
      correctExample: 'He learned to cope with strict academy schedules.',
      incorrectExample: 'He learned to cope up with strict academy schedules.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Subtle Double-Flip Sentences',
      detail: 'Watch sentences that combine "not only" + "yet" or negation ("hardly", "rarely", "failed to") — count every negative so you do not flip in the wrong direction.',
      example: 'Far from being careless, she verified every figure twice.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Predicting before looking',
      prompt: 'Complete: "Because the data was incomplete, the scientist refused to draw a ___ conclusion."',
      steps: [
        'Signal: "Because" → logical cause.',
        'Incomplete data → cannot draw a "firm / definitive / hasty" conclusion.',
        'Select option matching "definite / final" (e.g., definitive).',
      ],
      answer: 'definitive (or conclusive)',
    },
  ],
  part10BasicPractice: [
    {
      id: 'us3-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'The trainees were advised to comply ___ every safety regulation.',
      options: { A: 'to', B: 'with', C: 'by', D: 'on' },
      correctOption: 'B',
      explanation: 'Fixed preposition: "comply with" (note: "abide by", "adhere to").',
      estimatedSeconds: 10,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'us3-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: '___ the forecast predicted heavy fog, the morning parade proceeded on schedule.',
      options: { A: 'Because', B: 'Therefore', C: 'Although', D: 'Hence' },
      correctOption: 'C',
      explanation: 'Heavy fog (−) vs parade proceeded (+): contrast requires "Although".',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'us3-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'Far from ___ the dispute, his harsh remarks only ___ the tension.',
      options: {
        A: 'resolving ... heightened',
        B: 'provoking ... calmed',
        C: 'ignoring ... settled',
        D: 'worsening ... inflamed',
      },
      correctOption: 'A',
      explanation: '"Far from X, Y" demands opposite ideas: far from resolving (+), harsh remarks heightened (−) tension.',
      estimatedSeconds: 25,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'us3-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Had the team been more ___, they would have noticed the flaw before launch rather than issuing an ___ apology afterwards.',
      options: {
        A: 'vigilant ... awkward',
        B: 'careless ... prompt',
        C: 'reckless ... proud',
        D: 'indifferent ... jubilant',
      },
      correctOption: 'A',
      explanation: 'Noticing a flaw requires being "vigilant" (watchful), contrasting with an "awkward" apology afterwards.',
      estimatedSeconds: 25,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Predict First, Peek Second',
      method: 'Decide (+ / − / noun / preposition) before reading the four options.',
      whenToUse: 'All single- and double-blank items.',
    },
    {
      title: 'Anchor One Blank in Double Blanks',
      method: 'Solve whichever blank has the tighter grammatical or logical cue first to wipe out wrong pairs.',
      whenToUse: 'Two-blank sentence completion MCQs.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Writing "cope up with" or "comply to".',
      correction: 'Correct forms: "cope with" and "comply with".',
    },
    {
      mistake: 'Ignoring "Far from", "Rather than", or "Never" polarity flips.',
      correction: 'Underline every negation and pivot word before choosing.',
    },
  ],
  part17DrillExercises: [
    'Write 1 sentence each using: comply with, abide by, adhere to, refrain from, exempt from.',
    'Take 5 editorial sentences, mask one word in each, and practise predicting its polarity before revealing it.',
  ],
  part18ChapterTest: [
    {
      id: 'us3-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Applicants must refrain ___ carrying electronic gadgets into the hall.',
      options: { A: 'to', B: 'from', C: 'with', D: 'against' },
      correctOption: 'B',
      explanation: 'Fixed preposition: "refrain from + V-ing".',
      estimatedSeconds: 10,
    },
    {
      id: 'us3-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'He practised daily; ___, his accuracy rose from 55% to 88%.',
      options: { A: 'however', B: 'nevertheless', C: 'consequently', D: 'although' },
      correctOption: 'C',
      explanation: 'Practice → higher accuracy is cause-and-effect ("consequently").',
      estimatedSeconds: 15,
    },
    {
      id: 'us3-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'If I ___ wings, I would fly straight to the academy.',
      options: { A: 'have', B: 'had', C: 'will have', D: 'had had' },
      correctOption: 'B',
      explanation: 'Type 2 hypothetical conditional matches "would fly" with Simple Past "had".',
      estimatedSeconds: 15,
    },
    {
      id: 'us3-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Her report was praised for being both ___ and thorough — short enough to read quickly yet missing no key fact.',
      options: { A: 'verbose', B: 'concise', C: 'ambiguous', D: 'redundant' },
      correctOption: 'B',
      explanation: 'The clause after the dash defines "concise" (brief yet complete).',
      estimatedSeconds: 20,
    },
    {
      id: 'us3-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Because the instructions were ___, every group interpreted the objective differently.',
      options: { A: 'explicit', B: 'lucid', C: 'ambiguous', D: 'unequivocal' },
      correctOption: 'C',
      explanation: 'Different interpretations stem from "ambiguous" (unclear/double-meaning) instructions.',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'Predict polarity and part of speech BEFORE checking options.',
    'Continue markers: therefore, hence, consequently. Flip markers: although, despite, yet, whereas, far from.',
    'Fixed pairs: comply with, abide by, adhere to, refrain from, cope with.',
  ],
  part20RecommendedNext: {
    title: 'Ordering of Words (PQRS) & Sentences (S1–S6)',
    targetSlug: 'ordering-words-sentences',
    reason: 'Extends sentence-level connector awareness into multi-sentence paragraph ordering.',
  },
};

export const PARA_JUMBLES_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-US-005',
  slug: 'para-jumbles',
  branch: 'usage',
  branchLabel: 'Sentence & Usage Skills',
  title: 'Para-jumbles & Sentence Rearrangement',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Paragraph Cohesion Principles'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Para-jumbles test how coherently ideas flow inside an English paragraph. Instead of rearranging all four or six sentences in your head at once, you hunt for an opener, lock ONE mandatory pair (cause→effect, noun→pronoun, acronym→short form), and eliminate 3 wrong option codes in seconds.',
  part2Prerequisites: ['Ordering of Words & Sentences (ENG-US-004).'],
  part3LearningObjectives: [
    'Identify independent opening sentences using article shifts ("a/an" → "the") and noun introduction rules.',
    'Spot mandatory pairs using pronouns (he/she/they/it), demonstratives (this/these/such), and discourse transitions.',
    'Arrange idea flow logically: General → Specific, Problem → Solution, Past → Present.',
  ],
  part4Theory: [
    'Every well-written paragraph follows four natural bridges: (1) Indefinite-to-Definite Article ("A pilot..." comes before "The pilot..."), (2) Full Name-to-Pronoun/Short Form ("Indian Military Academy" before "IMA" or "it"), (3) Cause-to-Effect ("Therefore", "Thus", "Consequently" follow the reason), and (4) Chronological Markers (initially, subsequently, finally).',
    'Never treat an option starting with a dangling pronoun ("This policy...", "However, they...") as the opening sentence unless its referent clearly appears in a fixed S1 anchor.',
    'Test your chosen sequence rapidly by reading only the LAST 4 words of sentence X followed by the FIRST 4 words of sentence Y. Breaks in logic jump out instantly.',
  ],
  part5Definitions: [
    {
      term: 'Mandatory Pair',
      definition: 'Two sentences that MUST sit immediately side-by-side in one exact order (e.g., Q→S).',
      hindiTip: 'दो ऐसे वाक्य जिन्हें किसी भी हाल में एक के बाद एक आना ही है — इससे गलत विकल्प तुरंत कटते हैं।',
    },
    {
      term: 'Discourse Marker',
      definition: 'Transition words showing paragraph structure: "firstly", "however", "for instance", "consequently", "in conclusion".',
    },
  ],
  part6Concepts: [
    {
      heading: 'Opening Sentence Tests',
      explanation:
        'A strong opener introduces a subject broadly, names people/organisations in full, uses no back-referring pronoun ("this/such/these"), and does not start with contrast/result markers ("however", "therefore").',
    },
    {
      heading: 'Example-After-Claim Rule',
      explanation:
        'Sentences starting with "For example", "For instance", or "Such measures" always sit AFTER the general claim they illustrate.',
    },
    {
      heading: 'Concluding Markers',
      explanation:
        'Sentences containing "Hence", "Thus", "Eventually", "Overall", or "Therefore" tend to close a paragraph or close a mini-argument inside it.',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Noun / Acronym Introduction',
      structure: 'Full name / "a + noun"  →  Acronym / "the + noun" / pronoun',
      correctExample: 'A cadet entered the hall. The cadet saluted sharply.',
      incorrectExample: 'He saluted sharply. A cadet entered the hall.',
    },
    {
      label: 'Contrast Pivot Order',
      structure: 'Statement A  →  "However / Yet / On the other hand," + Counterpoint B',
      correctExample: 'Training looks demanding. However, it builds lifelong confidence.',
      incorrectExample: 'However, it builds lifelong confidence. Training looks demanding.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Delayed Subject (Inverted Opener)',
      detail: 'Occasionally a paragraph opens with a general time/place frame ("In 1932, the academy opened...") or a rhetorical question followed directly by its answer.',
      example: 'In 1932, the Indian Military Academy was established at Dehradun.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Building a 4-sentence para-jumble',
      prompt:
        'P: Therefore, regular mock tests are indispensable. Q: Yet many aspirants postpone them out of fear of low scores. R: Written exams test speed and accuracy under strict time pressure. S: Facing those early scores actually helps locate weak topics in time.',
      steps: [
        'Opener: R introduces the general truth about written exams.',
        'Result: P starts with "Therefore" → R → P.',
        'Contrast: Q starts with "Yet" contrasting "indispensable" → P → Q.',
        'Resolution: S refers to "those early scores" from Q → Q → S.',
      ],
      answer: 'RPQS',
    },
  ],
  part10BasicPractice: [
    {
      id: 'us5-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Arrange logically:\nP: He checked the compass twice before moving.\nQ: A young trekker lost his trail near the ridge.\nR: Finally, he spotted the valley lights below.\nS: Using the reading, he headed steadily east.',
      options: { A: 'QPSR', B: 'PQSR', C: 'QSPR', D: 'RQPS' },
      correctOption: 'A',
      explanation: 'Q introduces "A young trekker" → P ("He checked") → S ("Using the reading") → R ("Finally").',
      estimatedSeconds: 30,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'us5-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Arrange logically:\nP: This saves valuable time during the final revision week.\nQ: Aspirants should organise notes strictly by syllabus topic.\nR: Moreover, highlighting repeated mistakes makes weak areas unmistakable.\nS: Random notebooks, by contrast, leave important rules buried.',
      options: { A: 'QRPS', B: 'QSPR', C: 'QSRP', D: 'PQRS' },
      correctOption: 'C',
      explanation: 'Q states the main advice (organise notes by topic) → S contrasts random notebooks → R adds a second benefit ("Moreover, highlighting...") → P concludes with "This saves valuable time".',
      estimatedSeconds: 35,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'us5-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'Arrange logically:\nP: Consequently, coastal communities face rising flood risks.\nQ: Global sea levels have risen measurably over recent decades.\nR: Investing in mangrove belts offers one natural buffer against storm surges.\nS: Thermal expansion and melting ice sheets remain the primary drivers.',
      options: { A: 'QSRP', B: 'QSPR', C: 'SQPR', D: 'PQSR' },
      correctOption: 'B',
      explanation: 'Q states the trend → S explains its drivers → P states the consequence ("Consequently") → R proposes a mitigation measure.',
      estimatedSeconds: 35,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'us5-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Arrange logically:\nP: Yet this very diversity demands clear, shared communication protocols.\nQ: Large teams bring varied skills that strengthen problem-solving.\nR: When those rules are agreed early, disagreements turn constructive.\nS: Without them, misunderstandings quickly stall collective progress.',
      options: { A: 'QPSR', B: 'QPRS', C: 'SQPR', D: 'PQSR' },
      correctOption: 'A',
      explanation: 'Q introduces diverse teams → P flips with "Yet this very diversity... shared protocols" → S shows what happens "Without them" → R closes constructively ("When those rules are agreed early").',
      estimatedSeconds: 40,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Option-First Elimination',
      method: 'Check ONLY the starting letters offered in options A/B/C/D; eliminate non-openers immediately.',
      whenToUse: 'All PQRS / S1–S6 questions.',
    },
    {
      title: 'Pair Lock + Jump Check',
      method: 'Lock one obvious pair (like Q→P for noun→pronoun), drop options breaking that pair, then read the seam between surviving choices.',
      whenToUse: 'Saving 20–30 seconds per paragraph item.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Starting with "However", "Therefore", or "These measures" when an independent topic sentence exists.',
      correction: 'Trace every back-referring word to the exact sentence that introduces its referent.',
    },
    {
      mistake: 'Re-reading the entire jumbled text for every option.',
      correction: 'Let mandatory pairs cut 4 choices down to 1 or 2 first.',
    },
  ],
  part17DrillExercises: [
    'Cut or copy one 4-sentence editorial paragraph, scramble it, and identify its opener + one mandatory pair.',
    'Highlight every pronoun and transition word in two consecutive news paragraphs.',
  ],
  part18ChapterTest: [
    {
      id: 'us5-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Which sentence is the BEST opening sentence?',
      options: {
        A: 'Therefore, discipline must begin in small daily routines.',
        B: 'This habit soon transforms confidence across every subject.',
        C: 'Time management is the quiet backbone of exam preparation.',
        D: 'However, many neglect sleep while chasing long hours.',
      },
      correctOption: 'C',
      explanation: 'Only C stands completely independent with no back-reference or transition marker.',
      estimatedSeconds: 15,
    },
    {
      id: 'us5-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Arrange:\nP: They store rainwater naturally and recharge groundwater.\nQ: Traditional stepwells once sustained arid Indian towns.\nR: Restoring such structures offers sustainable local water security.\nS: Rapid urbanisation, however, left many of them neglected.',
      options: { A: 'QPSR', B: 'QPRS', C: 'QSPR', D: 'PQSR' },
      correctOption: 'A',
      explanation: 'Q introduces stepwells → P ("They store...") → S ("however, left many of them neglected") → R ("Restoring such structures").',
      estimatedSeconds: 30,
    },
    {
      id: 'us5-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Which pair forms a strict MANDATORY order (first → second)?',
      options: {
        A: '"She smiled warmly." → "A stranger stepped onto the platform."',
        B: '"A stranger stepped onto the platform." → "She smiled warmly."',
        C: '"Hence it failed." → "The bridge lacked steel reinforcement."',
        D: '"These tools save time." → "Digital timers and checklists are simple tools."',
      },
      correctOption: 'B',
      explanation: 'Indefinite noun ("A stranger") must precede its referring pronoun ("She").',
      estimatedSeconds: 20,
    },
    {
      id: 'us5-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Arrange:\nP: For example, short daily vocabulary reviews beat weekend cramming.\nQ: Spaced repetition strengthens long-term memory recall.\nR: Cognitive science shows how timing shapes learning.\nS: As a result, learners retain more with less total stress.',
      options: { A: 'RQPS', B: 'RPQS', C: 'QPRS', D: 'QRPS' },
      correctOption: 'A',
      explanation: 'R (broad field) → Q (specific principle) → P ("For example...") → S ("As a result...").',
      estimatedSeconds: 35,
    },
    {
      id: 'us5-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Arrange:\nP: Instead, calm analysis locates the real root cause of an error.\nQ: Panic after a poor mock test rarely improves the next score.\nR: Once identified, a targeted drill fixes that weakness quickly.\nS: Confidence then returns naturally from genuine readiness.',
      options: { A: 'QPRS', B: 'QRPS', C: 'PQRS', D: 'QPSR' },
      correctOption: 'A',
      explanation: 'Q (problem) → P ("Instead, calm analysis...") → R ("Once identified...") → S ("then returns").',
      estimatedSeconds: 35,
    },
  ],
  part19RevisionNotes: [
    'Openers avoid dangling pronouns (he/this/such) and transition openers (however/therefore).',
    'Bridge rules: "a/an" → "the"; full name → acronym; general claim → "For example"; cause → "Therefore".',
    'Use option-first elimination + mandatory pairs to save time.',
  ],
  part20RecommendedNext: {
    title: 'Cloze Tests (Selecting Words in Passage)',
    targetSlug: 'cloze-tests',
    reason: 'Combines contextual vocabulary, grammar slots, and full-passage coherence.',
  },
};

export const CLOZE_TESTS_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-US-006',
  slug: 'cloze-tests',
  branch: 'usage',
  branchLabel: 'Sentence & Usage Skills',
  title: 'Cloze Tests (Selecting Words in Passage)',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Reading & Cohesion Methods'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'A Cloze Test is a continuous passage with numbered blanks. Solving blanks one-by-one in isolation guarantees traps: you must ALWAYS read the full passage quickly first to grasp its tense, tone, and central subject before filling a single blank.',
  part2Prerequisites: ['Fill in the Blanks (ENG-US-003), Contextual Vocabulary (ENG-VO-006).'],
  part3LearningObjectives: [
    'Scan the entire passage for global tense (past/present/future) and overall tone before answering.',
    'Combine grammar slot, collocation, and surrounding-sentence clues on each blank.',
    'Skip an ambiguous blank temporarily and return after later clues clarify it.',
  ],
  part4Theory: [
    'A passage is one unified message. If paragraph 1 describes an 18th-century expedition in Simple Past, every later narrative verb blank stays in past time unless explicitly shifted.',
    'Use the 4-check lens for every cloze blank: (1) Part of Speech (noun/verb/adj/adv/prep), (2) Tense & Agreement, (3) Collocation & Register (what words naturally fit this topic?), and (4) Logic & Tone across the sentence BEFORE and AFTER the blank.',
    'Never stay stuck for 45 seconds on Blank 2 — often Sentence 4 repeats a synonym or contrast word that reveals Blank 2 immediately!',
  ],
  part5Definitions: [
    {
      term: 'Cloze Passage',
      definition: 'A connected paragraph where selected words are removed and replaced by numbered MCQs.',
      hindiTip: 'पूरा गद्यांश पहले पढ़ें ताकि काल (tense), भाव (tone) और विषय स्पष्ट रहे।',
    },
    {
      term: 'Global Tense',
      definition: 'The dominant time frame running throughout a passage (historical narrative = past; policy/facts = present).',
    },
  ],
  part6Concepts: [
    {
      heading: 'Backward + Forward Reading',
      explanation:
        'A clue for Blank 3 can sit in Sentence 4! Always read at least one sentence past the blank before locking your answer.',
    },
    {
      heading: 'Preposition Locks Inside Cloze',
      explanation:
        'Check the word immediately AFTER the blank: e.g., if the next word is "to", choose "lead/resort/conform"; if "from", choose "abstain/prevent/suffer".',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Read Full → Fill Easy → Return to Hard',
      structure: 'Skim 100% passage → lock sure blanks → solve tough blanks with full context',
      correctExample: 'Skipping Blank 2, answering Blanks 3–5, then clearly recognising Blank 2 from the completed sentence flow.',
      incorrectExample: 'Filling Blank 1 blindly before reading sentence 2.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Planned Tense Shifts Inside a Passage',
      detail: 'A passage can shift from past ("Historically, towns relied...") to present ("Today, engineers use...") right after a time cue like "Today", "Now", or "Currently".',
      example: 'In 1950 it took weeks; today it takes seconds.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Cloze passage walkthrough',
      prompt: 'Passage: "Forests play a (1) ___ role in regulating climate. Yet unchecked logging (2) ___ these ecosystems to severe damage."',
      steps: [
        'Global tense: Present general truth. Tone: protective/concerned.',
        'Blank (1): between "a" and "role" → positive adjective → "vital / crucial".',
        'Blank (2): "unchecked logging" (singular) + "... to severe damage" → "exposes" (collocates with "to").',
      ],
      answer: '(1) vital; (2) exposes',
    },
  ],
  part10BasicPractice: [
    {
      id: 'us6-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Cloze: "Regular reading steadily ___ a candidate\'s comprehension speed and vocabulary."',
      options: { A: 'enhances', B: 'enhanced', C: 'enhancing', D: 'enhance' },
      correctOption: 'A',
      explanation: 'Singular subject "Regular reading" + present general truth → "enhances".',
      estimatedSeconds: 15,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'us6-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Cloze: "Although the early trials faced setbacks, the engineers remained ___ to refining the prototype."',
      options: { A: 'indifferent', B: 'committed', C: 'hostile', D: 'reluctant' },
      correctOption: 'B',
      explanation: 'Contrast marker "Although" flips negative "setbacks" to positive determination; "committed to + V-ing" fits prepositionally.',
      estimatedSeconds: 20,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'us6-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'Cloze: "Rapid urban growth often ___ municipal drainage systems, leading to monsoon waterlogging."',
      options: { A: 'overwhelms', B: 'soothes', C: 'decorates', D: 'simplifies' },
      correctOption: 'A',
      explanation: 'Cause-to-effect ("leading to waterlogging") requires a negative impact verb: "overwhelms".',
      estimatedSeconds: 20,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'us6-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Cloze: "Early maps were remarkably accurate for coastlines, yet interior regions remained largely ___ until aerial surveys filled the gaps."',
      options: { A: 'charted', B: 'uncharted', C: 'crowded', D: 'archived' },
      correctOption: 'B',
      explanation: 'Pivot "yet" contrasts "accurate coastlines" with unexplored interiors; "filled the gaps" confirms "uncharted".',
      estimatedSeconds: 25,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Check the Word Right After the Blank',
      method: 'Prepositions ("to", "from", "with", "of", "for") immediately eliminate 2–3 choices.',
      whenToUse: 'Verb and adjective cloze blanks.',
    },
    {
      title: 'Read the Completed Passage Once',
      method: 'After marking all blanks, skim the filled paragraph in 15 seconds — awkward rhythm exposes slips.',
      whenToUse: 'Final check on every cloze set.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Picking a synonym without verifying the following preposition.',
      correction: 'E.g. "prevent FROM" vs "prohibit FROM" vs "forbid TO".',
    },
    {
      mistake: 'Mixing past and present tenses without a time-shift cue.',
      correction: 'Lock global tense during the initial 20-second skim.',
    },
  ],
  part17DrillExercises: [
    'Take one short editorial paragraph, blank out 5 content/connector words, and justify each choice by tense + collocation + tone.',
  ],
  part18ChapterTest: [
    {
      id: 'us6-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Passage: "Solar energy offers a clean ___ to fossil fuels."',
      options: { A: 'alternative', B: 'obstacle', C: 'hazard', D: 'memory' },
      correctOption: 'A',
      explanation: 'Positive clean energy contrasts with fossil fuels as an "alternative".',
      estimatedSeconds: 15,
    },
    {
      id: 'us6-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Passage: "High-altitude weather demands careful planning, ___ sudden blizzards can cut visibility within minutes."',
      options: { A: 'since', B: 'unless', C: 'despite', D: 'until' },
      correctOption: 'A',
      explanation: 'Blizzards explain the reason careful planning is needed → "since".',
      estimatedSeconds: 15,
    },
    {
      id: 'us6-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Passage: "In 1948, the expedition ___ three peaks before winter arrived."',
      options: { A: 'scales', B: 'scaled', C: 'is scaling', D: 'will scale' },
      correctOption: 'B',
      explanation: 'Historical date "In 1948" fixes Simple Past "scaled".',
      estimatedSeconds: 15,
    },
    {
      id: 'us6-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Passage: "Effective leadership relies less on issuing loud commands and more on ___ clear accountability across the team."',
      options: { A: 'fostering', B: 'dodging', C: 'erasing', D: 'mocking' },
      correctOption: 'A',
      explanation: 'Positive tone + parallel "-ing" structure after "on" ("issuing ... fostering").',
      estimatedSeconds: 20,
    },
    {
      id: 'us6-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Passage: "Without timely maintenance, even sturdy bridges gradually ___ to corrosion and structural fatigue."',
      options: { A: 'succumb', B: 'object', C: 'applaud', D: 'preside' },
      correctOption: 'A',
      explanation: 'Collocation: "succumb to" (yield/give way to damage or disease).',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'Skim entire passage FIRST to lock topic, tone, and global tense.',
    'Check 4 lenses: Part of speech → Tense/SVA → Collocation/preposition → Before/After logic.',
    'Skip stuck blanks temporarily; later sentences often reveal the answer.',
  ],
  part20RecommendedNext: {
    title: 'Error Notebook & Revision Habits',
    targetSlug: 'error-analysis-revision',
    reason: 'Builds a disciplined review loop to eliminate repeat mistakes before exam day.',
  },
};

export const ERROR_ANALYSIS_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-US-007',
  slug: 'error-analysis-revision',
  branch: 'usage',
  branchLabel: 'Sentence & Usage Skills',
  title: 'Error Notebook & Revision Habits',
  classification: 'supplementary',
  sourceReferences: ['UPSC CDS English Preparation Strategy', 'Evidence-Based Active Recall Practices'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Most aspirants stall around 55–60% in CDS English NOT because they lack study hours, but because they repeat the exact same 10 mistakes across every mock test. A disciplined Error Notebook + daily editorial reading turns every wrong attempt into permanent marks.',
  part2Prerequisites: ['None required — start logging mistakes from your very first chapter test.'],
  part3LearningObjectives: [
    'Classify every wrong MCQ into its exact root cause (Concept Gap, Vocabulary Gap, Misread Direction, or Careless Rush).',
    'Run a repeatable 15-minute post-test review loop instead of passively checking answer keys.',
    'Extract maximum grammar, vocabulary, and comprehension gains from one 20-minute daily editorial read.',
  ],
  part4Theory: [
    'Taking ten mock tests without error analysis merely rehearses old habits. After every test, sort EVERY wrong and skipped question into four buckets: (1) Concept/Rule Gap (never knew the rule), (2) Vocabulary/Collocation Gap, (3) Misread/Haste (e.g., picking Synonym on an Antonym block), and (4) 50/50 Guessing Risk under negative marking.',
    'Log only actionable insights inside your Error Notebook using a tight 3-column template: Wrong Sentence / Trap | Exact Rule Violated | One Fresh Correct Example Written by You.',
    'Use active recall on revision days: cover the right two columns, diagnose the trap aloud, and mark the entry mastered only after getting it right twice separated by at least 7 days.',
  ],
  part5Definitions: [
    {
      term: 'Error Classification',
      definition: 'Tagging why a mistake happened (rule gap vs vocab gap vs misread vs guessing) so the fix matches the cause.',
      hindiTip: 'गलती का असली कारण पहचानें — केवल सही उत्तर देखकर आगे न बढ़ें।',
    },
    {
      term: 'Negative-Marking Discipline',
      definition: 'Leaving a blind guess blank (0 marks) rather than risking −0.2778 marks when unable to eliminate at least 2 options.',
    },
  ],
  part6Concepts: [
    {
      heading: 'The 20-Minute Editorial Habit',
      explanation:
        'Read one quality editorial daily: (a) summarise the main idea in 2 lines, (b) note the author\'s tone (analytical/critical/cautious), (c) extract 5 collocations/words into Vocabulary Lab, (d) observe 2 preposition/connector patterns.',
    },
    {
      heading: 'Risk Rule for CDS 1/3 Negative Marking',
      explanation:
        'With +1 / −1/3 scoring (scaled to 100/120), pure 1-in-4 guessing has ZERO expected value (0.25×1 − 0.75×1/3 = 0). Eliminating even 1 wrong option raises expected value positive (+0.11 per question), and eliminating 2 options yields +0.33 per question!',
    },
    {
      heading: 'Weekly 3-Step Revision Cycle',
      explanation:
        'Day 1–5: New chapters + daily drill. Day 6: Timed mixed section test. Day 7: Re-attempt ONLY previously missed questions and clear the Error Notebook.',
    },
  ],
  part7RulesAndStructures: [
    {
      label: '3-Column Error Log Entry',
      structure: 'Trap / Missed Item  |  Root Cause + Rule  |  Original Correct Example',
      correctExample: '"One of the cadets are..." | SVA: "One of + plural" takes singular verb | "One of the rifles is missing."',
      incorrectExample: 'Writing only "Q14: Answer B".',
    },
  ],
  part8Exceptions: [
    {
      title: 'When NOT to Copy Every Wrong Item',
      detail: 'Avoid turning your Error Notebook into a second bulky textbook. Log recurring patterns and genuinely surprising traps; skip simple typos you already understand instantly.',
      example: 'Group three SVA mistakes under ONE concise rule card.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Diagnosing negative-marking trade-off',
      prompt: 'A candidate guessed blindly on 12 questions (0 options eliminated) and got 2 right, 10 wrong. What was the net impact?',
      steps: [
        'Each correct = +0.8333, each wrong = −0.2778 (100/120 scale).',
        'Net score change = (2 × 0.8333) − (10 × 0.2778) = +1.67 − 2.78 = −1.11 marks lost.',
        'Leaving them blank would have scored 0 — saving 1.11 marks!',
      ],
      answer: 'Net loss of −1.11 marks (avoid pure guessing)',
    },
  ],
  part10BasicPractice: [
    {
      id: 'us7-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'What is the expected value of a pure blind guess (4 equally likely options) under 1/3 negative marking?',
      options: { A: '+0.50 marks', B: '0 marks', C: '−0.50 marks', D: '+0.25 marks' },
      correctOption: 'B',
      explanation: '(1/4 × 1) − (3/4 × 1/3) = 0.25 − 0.25 = 0. Pure guessing adds variance without improving expected score.',
      estimatedSeconds: 20,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'us7-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Which Error Notebook entry is MOST effective for long-term retention?',
      options: {
        A: '"Test 3, Q12 — B"',
        B: '"Cope up with → wrong; correct: cope with. Ex: I cope with stress well."',
        C: 'Copying the entire 4-page question paper by hand.',
        D: 'Deleting wrong questions to keep confidence high.',
      },
      correctOption: 'B',
      explanation: 'Recording the exact rule plus a fresh self-written example enables active recall and prevents repeat slips.',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'us7-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'If you confidently eliminate 2 wrong options (50/50 choice left) under +1 / −1/3 marking, the expected score per question is:',
      options: { A: '−0.33', B: '0.00', C: '+0.33', D: '+0.75' },
      correctOption: 'C',
      explanation: 'Expected value = (0.5 × 1) − (0.5 × 1/3) = 0.5 − 0.1667 = +0.33 marks per question.',
      estimatedSeconds: 25,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'us7-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'You scored 58% in a mock: 10 misses were misread Antonym headings, 6 were SVA rules, and 4 were unknown idioms. Which fix gives the fastest score jump?',
      options: {
        A: 'Memorise 500 rare idioms before fixing anything else.',
        B: 'Build a habit of underlining NEAREST/OPPOSITE on every section header + revise SVA rules.',
        C: 'Stop taking timed mocks completely.',
        D: 'Read faster without pausing at instructions.',
      },
      correctOption: 'B',
      explanation: 'Eliminating direction-misreads and SVA gaps immediately recovers 16 of 20 lost questions with minimal study time.',
      estimatedSeconds: 20,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Two-Pass Exam Strategy',
      method: 'Pass 1: answer every sure question fast. Pass 2: tackle 50/50 eliminations and RC passages calmly.',
      whenToUse: 'Full 120-question CDS English paper (120 minutes).',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Treating "time spent reviewing" as wasted time compared to taking more tests.',
      correction: '1 well-analysed test improves accuracy more than 3 unreviewed tests.',
    },
    {
      mistake: 'Marking every question blindly to "attempt all 120".',
      correction: 'Attempt sure + smart-elimination items; leave pure blind guesses blank.',
    },
  ],
  part17DrillExercises: [
    'Open your latest test attempt and tag every wrong answer as: Rule Gap / Vocab Gap / Misread / Guess.',
    'Set up one 20-minute reading timer today and write a 2-sentence main-idea summary + tone label.',
  ],
  part18ChapterTest: [
    {
      id: 'us7-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'What are the four healthy root-cause buckets for mock-test error review?',
      options: {
        A: 'Luck, weather, mood, pen colour',
        B: 'Rule Gap, Vocabulary Gap, Misread Direction, Guessing Risk',
        C: 'Only speed and handwriting',
        D: 'Ignoring wrong answers',
      },
      correctOption: 'B',
      explanation: 'Clear root-cause tagging turns every wrong attempt into a concrete corrective task.',
      estimatedSeconds: 15,
    },
    {
      id: 'us7-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Leaving an unknown question blank in CDS English earns:',
      options: { A: '−1/3 mark', B: '0 marks', C: '−1 mark', D: '+0.25 mark' },
      correctOption: 'B',
      explanation: 'Unanswered questions incur zero penalty in CDS.',
      estimatedSeconds: 10,
    },
    {
      id: 'us7-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'What does active recall require during Error Notebook revision?',
      options: {
        A: 'Re-reading highlighted answers passively',
        B: 'Covering the rule/answer and explaining the fix yourself first',
        C: 'Reading only chapters you already score 95% on',
        D: 'Skipping tests during revision week',
      },
      correctOption: 'B',
      explanation: 'Retrieving answers from memory forces durable neural encoding.',
      estimatedSeconds: 15,
    },
    {
      id: 'us7-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Eliminating 1 wrong option out of 4 (3 plausible left) makes expected value under +1 / −1/3 scoring:',
      options: { A: 'Negative (−0.11)', B: 'Zero (0.00)', C: 'Slightly positive (+0.11)', D: 'Always +1.00' },
      correctOption: 'C',
      explanation: '(1/3 × 1) − (2/3 × 1/3) = 1/3 − 2/9 = +1/9 ≈ +0.11 expected marks.',
      estimatedSeconds: 25,
    },
    {
      id: 'us7-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'The primary goal of a 20-minute daily editorial habit is to strengthen:',
      options: {
        A: 'Main-idea speed, tone recognition, and contextual collocations together',
        B: 'Memorising exact news headlines word-for-word',
        C: 'Avoiding grammar rules permanently',
        D: 'Reading silently without checking understanding',
      },
      correctOption: 'A',
      explanation: 'Quality reading strengthens RC, Cloze, Para-jumbles, and Vocabulary simultaneously.',
      estimatedSeconds: 15,
    },
  ],
  part19RevisionNotes: [
    'Classify every error: Rule Gap / Vocab Gap / Misread / Guessing Risk.',
    'Error log = Trap | Exact Rule | Fresh Example Written by You.',
    '1/3 negative marking: blind guess = 0 EV; eliminate 2 options → +0.33 EV.',
  ],
  part20RecommendedNext: {
    title: 'Reading Comprehension Fundamentals & Main Idea',
    targetSlug: 'rc-fundamentals-main-idea',
    reason: 'Applies daily reading habits directly into structured CDS Reading Comprehension.',
  },
};

export const VOCAB_IN_CONTEXT_RC_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-RC-003',
  slug: 'vocab-in-context-rc',
  branch: 'comprehension',
  branchLabel: 'Reading & Comprehension',
  title: 'Vocabulary in Context (Passages)',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Academic Reading Comprehension Method'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'In Reading Comprehension, examiners love asking what a common word means "as used in the passage" — deliberately testing SECONDARY meanings (e.g., "harbour" meaning hold a belief, not a ship dock; "address" meaning solve an issue, not a postal location). Never pick a dictionary first meaning blindly.',
  part2Prerequisites: ['RC Fundamentals (ENG-RC-001), Contextual Vocabulary (ENG-VO-006).'],
  part3LearningObjectives: [
    'Use the Substitution Test: drop each option right inside the original sentence and read smoothly.',
    'Identify 4 passage clue types: Definition/Restatement, Example, Contrast, and Cause–Effect.',
    'Resist primary-meaning traps on familiar polysemous words.',
  ],
  part4Theory: [
    'Always read one sentence BEFORE and one sentence AFTER the target word. Authors almost always clarify tough or secondary terms naturally through: (1) Restatement (commas, dashes, "i.e.", "in other words"), (2) Contrast ("but", "unlike", "whereas"), (3) Examples ("such as", "including"), or (4) Cause–Effect.',
    'Polysemous (multi-meaning) words are classic CDS traps: "novel" (adj: new/original vs noun: book), "grave" (adj: serious vs noun: tomb), "sanction" (approve vs penalise), "weather" (verb: endure/survive a storm vs noun: climate), "check" (verb: restrain/curb vs examine).',
    'Predict your own plain-English replacement word BEFORE inspecting A/B/C/D. Match your simple word against the four options.',
  ],
  part5Definitions: [
    {
      term: 'Polysemous Word',
      definition: 'A single word possessing multiple related or context-dependent meanings (e.g., "issue", "sound", "table").',
      hindiTip: 'एक ही शब्द के कई अर्थ — सही अर्थ हमेशा वाक्य के प्रसंग से तय होता है।',
    },
    {
      term: 'Substitution Test',
      definition: 'Replacing the target word in the passage with an MCQ option to verify grammar, register, and meaning together.',
    },
  ],
  part6Concepts: [
    {
      heading: 'Four Context Clue Signals',
      explanation:
        'Definition clues ("—", "means", "or"), Example clues ("for instance", "such as"), Contrast clues ("unlike", "yet", "however"), and Tone/Logic clues from the overall paragraph.',
    },
    {
      heading: 'High-Yield Secondary Meanings',
      explanation:
        'sound (adj) = valid/healthy ("sound advice"); table (verb) = formally present ("table a motion"); harbour (verb) = secretly keep ("harbour resentment"); weather (verb) = survive hardship ("weather the recession"); temper (verb) = moderate/soften ("temper criticism with praise").',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Cover → Read 3 Sentences → Predict → Substitute',
      structure: 'Sentence −1 + Target Sentence + Sentence +1 → own simple word → match option',
      correctExample: '"Temper criticism with patience" → soften/moderate.',
      incorrectExample: 'Picking "anger" just because you associate "temper" with "lose one\'s temper".',
    },
  ],
  part8Exceptions: [
    {
      title: 'Figurative / Metaphorical Word Use',
      detail: 'When a passage uses a physical word metaphorically ("a thaw in diplomatic talks"), literal meanings ("melting ice") are always trap options.',
      example: '"Thaw in relations" means easing of hostility and renewed warmth.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Secondary meaning via context',
      prompt: 'Passage: "Although the draft was incomplete, the committee chose to **table** the proposal during the session so members could debate its framework immediately." Here "table" means:',
      steps: [
        'Context phrase "so members could debate its framework immediately" reveals the action.',
        'In formal British and Indian parliamentary English, "table a proposal" means submit/present it for formal discussion (distinct from US English where it can mean postpone).',
      ],
      answer: 'Place formally for discussion',
    },
  ],
  part10BasicPractice: [
    {
      id: 'rc3-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: '"The engineer gave a **sound** explanation backed by test data." Here "sound" means:',
      options: { A: 'Noisy', B: 'Valid and logical', C: 'Incomplete', D: 'Whispered' },
      correctOption: 'B',
      explanation: 'Used before "explanation" and backed by data, "sound" is an adjective meaning valid/reliable.',
      estimatedSeconds: 15,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'rc3-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: '"Small firms struggled to **weather** the sudden rise in raw-material prices." Here "weather" means:',
      options: { A: 'Forecast', B: 'Endure and survive', C: 'Cause', D: 'Celebrate' },
      correctOption: 'B',
      explanation: 'As a transitive verb before a hardship, "weather" means endure safely without collapsing.',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'rc3-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: '"Critics hoped the latest summit would produce a **thaw** in strained border diplomacy." Here "thaw" means:',
      options: { A: 'Melting snow', B: 'Easing of hostility into warmer ties', C: 'Sudden freeze', D: 'Formal treaty cancellation' },
      correctOption: 'B',
      explanation: 'Metaphorical meaning: moving away from cold/frozen tension toward friendlier dialogue.',
      estimatedSeconds: 20,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'rc3-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: '"Rather than offering empty praise, a good mentor **tempers** honest feedback with practical encouragement." Here "tempers" means:',
      options: { A: 'Loses anger', B: 'Balances / softens', C: 'Deletes', D: 'Sharpens harshly' },
      correctOption: 'B',
      explanation: 'Verb "temper" means to moderate or soften one quality by blending it with another.',
      estimatedSeconds: 20,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Distrust the #1 Classroom Definition',
      method: 'If a simple word like "check", "sound", "grave", or "harbour" appears in an RC question, test its secondary meaning first.',
      whenToUse: 'Polysemous vocab-in-context RC items.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Answering solely from the bold word without reading the sentence.',
      correction: 'Always plug the candidate option back inside the sentence (Substitution Test).',
    },
  ],
  part17DrillExercises: [
    'Write two sentences showing TWO completely different meanings for each word: grave, novel, check, sanction, harbour.',
  ],
  part18ChapterTest: [
    {
      id: 'rc3-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: '"Her **novel** approach solved the bottleneck in half the time." Here "novel" means:',
      options: { A: 'A thick storybook', B: 'New and original', C: 'Outdated', D: 'Careless' },
      correctOption: 'B',
      explanation: 'Used as an adjective modifying "approach", "novel" means fresh/original.',
      estimatedSeconds: 10,
    },
    {
      id: 'rc3-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: '"Strict inspections are meant to **check** unsafe construction practices." Here "check" means:',
      options: { A: 'Tick on paper', B: 'Curb / restrain', C: 'Encourage', D: 'Ignore' },
      correctOption: 'B',
      explanation: 'Before a harmful practice, "check" means stop, restrain, or control.',
      estimatedSeconds: 15,
    },
    {
      id: 'rc3-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: '"The incident raised **grave** concerns about data security." Here "grave" means:',
      options: { A: 'Burial site', B: 'Serious and alarming', C: 'Trivial', D: 'Temporary' },
      correctOption: 'B',
      explanation: 'Adjective "grave" describes a deeply serious matter.',
      estimatedSeconds: 15,
    },
    {
      id: 'rc3-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: '"Even after years of disagreement, he chose not to **harbour** resentment." Here "harbour" means:',
      options: { A: 'Dock a vessel', B: 'Hold on to internally', C: 'Publish widely', D: 'Forget quickly' },
      correctOption: 'B',
      explanation: 'Verb "harbour" means keep a feeling or thought alive inside oneself.',
      estimatedSeconds: 20,
    },
    {
      id: 'rc3-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: '"The policy is **arresting** — it immediately captures attention." Here "arresting" means:',
      options: { A: 'Imprisoning', B: 'Striking / eye-catching', C: 'Halting traffic', D: 'Boring' },
      correctOption: 'B',
      explanation: 'As clarified by the restatement after the dash, "arresting" means remarkably striking.',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'Use the Substitution Test inside the sentence before choosing.',
    'Watch primary-meaning traps: sound, novel, grave, check, harbour, temper, weather.',
    'Read sentence −1 and sentence +1 for restatement, contrast, and example clues.',
  ],
  part20RecommendedNext: {
    title: 'Conclusion-Based Comprehension Questions',
    targetSlug: 'conclusion-based-rc',
    reason: 'Completes the Reading & Comprehension branch with strict logical corollary checks.',
  },
};

export const CONCLUSION_BASED_RC_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-RC-004',
  slug: 'conclusion-based-rc',
  branch: 'comprehension',
  branchLabel: 'Reading & Comprehension',
  title: 'Conclusion-Based Comprehension Questions',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Critical Reading & Logical Corollary Method'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Conclusion-based and corollary questions are the final boss of CDS Reading Comprehension. They ask: "Which conclusion logically follows from the passage?" The golden discipline is strict scope control — accept ONLY what the passage actually proves, never outside world knowledge or extreme leaps.',
  part2Prerequisites: ['Inference, Tone & Author Purpose (ENG-RC-002).'],
  part3LearningObjectives: [
    'Separate a valid logical corollary from an exaggerated generalisation or outside assumption.',
    'Reject extreme qualifier traps ("always", "never", "only", "all", "completely").',
    'Match cautious passage claims ("may", "suggests", "often") with equally balanced conclusions.',
  ],
  part4Theory: [
    'A valid conclusion MUST be 100% defensible using ONLY the facts inside the passage. If you have to say "well, normally in real life that is also true...", that option is a trap!',
    'Watch the 4 classic wrong-option archetypes in CDS RC: (1) Extreme/Overstated (passage says "some cities" → option claims "all cities"), (2) Out of Scope (imports a new factor never mentioned), (3) Reversed Cause (turns "X correlates with Y" into "Y guarantees X"), and (4) True-in-Real-Life-but-Unstated.',
    'Apply the Strength-Matching Check: cautious language in the passage ("tends to", "can", "indicates", "often") pairs best with cautious conclusions — rarely with absolutes like "must" or "never".',
  ],
  part5Definitions: [
    {
      term: 'Logical Corollary',
      definition: 'A direct conclusion that follows naturally and necessarily from statements already present in the passage.',
      hindiTip: 'ऐसा निष्कर्ष जो केवल गद्यांश के तथ्यों से ही सीधा निकलता हो — बाहर का ज्ञान न जोड़ें।',
    },
    {
      term: 'Scope Boundary',
      definition: 'The exact limits (time, place, group, degree) established by the author\'s claims.',
    },
  ],
  part6Concepts: [
    {
      heading: 'Extreme vs Moderate Wording',
      explanation:
        'Danger words (scrutinise harshly): always, never, solely, only, every, none, completely, inevitably. Safe balanced words (often right when supported): may, can, suggests, highlights, tends to, contributes to.',
    },
    {
      heading: 'The "Passage Evidence" Test',
      explanation:
        'Before locking an option, point mentally to the exact line inside the passage that proves it. If no line proves it, drop it.',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Strict Scope Formula',
      structure: 'Valid Conclusion = Supported strictly by passage lines + Matches passage certainty level',
      correctExample: 'Passage: "Solar microgrids improved reliability in several remote villages." → Conclusion: "Solar microgrids can enhance power reliability in remote areas."',
      incorrectExample: 'Conclusion: "Solar microgrids will permanently replace all national power grids."',
    },
  ],
  part8Exceptions: [
    {
      title: 'When Strong Words ARE Right',
      detail: 'Do not eliminate "only" or "never" blindly if the PASSAGE itself states that exact absolute (e.g., "access is permitted only with valid ID"). Match the passage strength.',
      example: 'Verify absolute words against the exact sentence in the passage before rejecting.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Eliminating extreme & out-of-scope traps',
      prompt:
        'Passage: "City libraries that introduced quiet digital study pods saw a 30% rise in weekend attendance among students. However, book borrowing remained roughly unchanged." Which conclusion follows?',
      steps: [
        'Eliminate "All libraries should stop buying books" (extreme + unstated).',
        'Eliminate "Digital pods guaranteed higher exam scores" (out of scope — exam scores never mentioned).',
        'Valid conclusion: "Quiet digital facilities can attract more student visitors without necessarily reducing book borrowing."',
      ],
      answer: 'Quiet digital facilities can draw more student visitors while leaving borrowing largely unchanged.',
    },
  ],
  part10BasicPractice: [
    {
      id: 'rc4-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Passage: "Short daytime walks helped office staff report lower fatigue during afternoon meetings." Which conclusion BEST follows?',
      options: {
        A: 'Everyone should resign from desk jobs immediately.',
        B: 'Brief physical movement during the day may help reduce afternoon fatigue.',
        C: 'Office coffee is completely ineffective.',
        D: 'Morning walks never help anyone.',
      },
      correctOption: 'B',
      explanation: 'Only B stays strictly within scope and matches the passage\'s modest claim.',
      estimatedSeconds: 20,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'rc4-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Passage: "Wetlands absorb excess monsoon runoff and filter urban pollutants naturally, yet many towns continue draining them for real estate." Which conclusion follows?',
      options: {
        A: 'Real-estate development never creates economic value.',
        B: 'Draining wetlands may weaken a town\'s natural flood and pollution safeguards.',
        C: 'Wetlands eliminate 100% of all industrial waste everywhere.',
        D: 'Monsoons are caused by wetlands.',
      },
      correctOption: 'B',
      explanation: 'Removing something that absorbs runoff and filters pollutants logically weakens those natural safeguards.',
      estimatedSeconds: 25,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'rc4-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'Passage: "Several schools replaced single annual tests with shorter monthly quizzes and noted steadier attendance, though teachers reported heavier grading workloads." Which conclusion is MOST accurate?',
      options: {
        A: 'Monthly quizzes solved every challenge faced by schools.',
        B: 'Annual exams are banned across the country.',
        C: 'More frequent assessments can improve consistency while creating extra workload trade-offs.',
        D: 'Teachers prefer grading zero assignments.',
      },
      correctOption: 'C',
      explanation: 'C captures BOTH halves of the passage — the benefit AND the stated trade-off — without overstating.',
      estimatedSeconds: 25,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'rc4-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Passage: "Automated weather alerts save lives only when local citizens trust the source and understand what immediate action to take. Technology alone cannot substitute for community preparedness." Which corollary BEST follows?',
      options: {
        A: 'Investing solely in faster alert hardware may fail to protect people without public trust and clear guidance.',
        B: 'Weather technology has zero value in disaster management.',
        C: 'Communities never respond to government warnings.',
        D: 'Replacing satellites with rumours is equally effective.',
      },
      correctOption: 'A',
      explanation: 'A directly paraphrases the logical consequence of both sentences without introducing unstated claims.',
      estimatedSeconds: 30,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Two-Word Scope Check',
      method: 'Ask of every option: "Is it OVERSTATED? Is it OUTSIDE the passage?" Cut those two types first.',
      whenToUse: 'All inference & conclusion RC items.',
    },
    {
      title: 'Look for Balanced Trade-offs',
      method: 'When a passage includes "however/though/yet", the winning conclusion usually respects both sides.',
      whenToUse: 'Multi-clause analytical passages.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Picking an option simply because it sounds wise or morally admirable in real life.',
      correction: 'A conclusion must be proven by the passage, not just true outside it.',
    },
  ],
  part17DrillExercises: [
    'Read one short news analysis and write 1 valid cautious conclusion + 1 intentionally exaggerated invalid conclusion.',
  ],
  part18ChapterTest: [
    {
      id: 'rc4-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Which option is most likely an EXTREME trap when a passage says "many learners benefit from flashcards"?',
      options: {
        A: 'Flashcards can help numerous students review effectively.',
        B: 'Flashcards are the ONLY method that ever works for every student.',
        C: 'Some learners find flashcards useful.',
        D: 'Card-based review supports recall for many people.',
      },
      correctOption: 'B',
      explanation: '"ONLY" + "ever" + "every" sharply overstate "many learners benefit".',
      estimatedSeconds: 15,
    },
    {
      id: 'rc4-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Passage: "Solar pumps lowered diesel expenses for farmers in the pilot district, though upfront installation remained costly for smallholders." What follows?',
      options: {
        A: 'Solar pumps offer operational savings yet face initial affordability barriers.',
        B: 'Smallholders never want to save fuel money.',
        C: 'Diesel engines vanished nationwide.',
        D: 'Installation costs are always zero.',
      },
      correctOption: 'A',
      explanation: 'Reflects both the operational benefit and the stated upfront barrier.',
      estimatedSeconds: 20,
    },
    {
      id: 'rc4-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'A statement that sounds true in general knowledge but is NOT mentioned in the passage should be:',
      options: {
        A: 'Automatically chosen as correct',
        B: 'Rejected as out of scope for conclusion questions',
        C: 'Treated as stronger than passage facts',
        D: 'Preferred over moderate options',
      },
      correctOption: 'B',
      explanation: 'RC conclusions must rest strictly on passage evidence.',
      estimatedSeconds: 15,
    },
    {
      id: 'rc4-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Passage: "Expanding bicycle lanes cut short-trip congestion in surveyed downtown blocks, while outer suburbs with long commutes relied mostly on rail and buses." Which conclusion holds?',
      options: {
        A: 'Transport solutions may need to differ by trip distance and urban zone.',
        B: 'Suburbs should abolish rail and bus networks.',
        C: 'Bicycles outperform trains on 60 km journeys.',
        D: 'Downtown traffic disappeared permanently everywhere.',
      },
      correctOption: 'A',
      explanation: 'Downtown short trips vs outer-suburb long trips supports matching transport modes to distance/zone.',
      estimatedSeconds: 25,
    },
    {
      id: 'rc4-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Which rule best protects accuracy on CDS Conclusion questions?',
      options: {
        A: 'Choose the longest, most dramatic option.',
        B: 'Verify every clause of the winning option directly against a passage line.',
        C: 'Avoid reading the final sentence of the passage.',
        D: 'Always pick options containing "never" or "always".',
      },
      correctOption: 'B',
      explanation: 'Direct line-by-line verification catches subtle scope shifts and overstatements.',
      estimatedSeconds: 15,
    },
  ],
  part19RevisionNotes: [
    'Strict scope: prove every word of your chosen conclusion inside the passage.',
    'Reject extreme words (always/only/all/never), outside facts, and reversed causes.',
    'When a passage includes "however/though", favour balanced conclusions capturing both sides.',
  ],
  part20RecommendedNext: {
    title: 'Parts of Speech Overview',
    targetSlug: 'parts-of-speech',
    reason: 'You have completed all 4 English branches! Loop back to review foundations or take the Timed Mixed Test.',
  },
};
