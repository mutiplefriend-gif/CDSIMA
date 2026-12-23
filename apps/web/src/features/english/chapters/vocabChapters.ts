import type { EnglishChapterContent } from '../englishTypes.js';

export const SYNONYMS_ANTONYMS_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-VO-001',
  slug: 'synonyms-and-antonyms',
  branch: 'vocabulary',
  branchLabel: 'Vocabulary',
  title: 'Synonyms & Antonyms',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Formal Editorial & Academic Usage'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction: 'CDS uniquely tests Synonyms and Antonyms INSIDE full sentences rather than as isolated words. That is a huge advantage: sentence context, tone polarity (+/−), and root clues let you eliminate wrong choices even when you half-know a word.',
  part2Prerequisites: ['None required — start from basic reading habits.'],
  part3LearningObjectives: ['Match part of speech and tone polarity before choosing a synonym/antonym.', 'Exploit contrast markers (although, yet, however) and cause markers (because, therefore).', 'Avoid near-sound distractor traps and secondary-meaning errors.'],
  part4Theory: [
    'A synonym must match BOTH the meaning in the given sentence AND the part of speech (noun→noun, adj→adj, verb→verb). An antonym must carry the exact OPPOSITE meaning along the same scale.',
    'Always read the FULL sentence carefully: secondary meanings often matter (e.g. "sanction" can mean either "official approval" OR "penalty", depending on context!).',
    'Tone polarity shortcut: tag the target word as Positive (+), Negative (−), or Neutral (0). For a synonym, reject opposite-polarity options immediately; for an antonym, look ONLY at opposite-polarity options.',
  ],
  part5Definitions: [
    { term: 'Synonym', definition: 'Word with the same or nearly the same contextual meaning.', hindiTip: 'समानार्थी शब्द — वाक्य के अर्थ के अनुसार समान।' },
    { term: 'Antonym', definition: 'Word expressing the opposite meaning on the same scale.', hindiTip: 'विलोम शब्द — विपरीत अर्थ वाला।' },
  ],
  part6Concepts: [
    { heading: 'Root Clue Decoding', explanation: 'mal- = bad (malevolent), bene- = good (benevolent), greg- = group (gregarious), luc- = light (lucid).' },
    { heading: 'Watch the Direction Prompt!', explanation: 'Many candidates accidentally pick a synonym on an Antonym section! Double-check section heading every 5 questions.' },
  ],
  part7RulesAndStructures: [
    { label: 'Polarity Check', structure: 'Synonym: same (+/−) charge | Antonym: flipped (+ ↔ −) charge', correctExample: 'Lucid (+) ↔ Obscure (−)', incorrectExample: 'Picking "Vague (−)" as synonym of "Lucid (+)"' },
    { label: 'Contrast Pivot Cue', structure: '"Although X, he remained [blank]" → opposite of X', correctExample: 'Although tired, he remained resolute.', incorrectExample: 'Although tired, he remained exhausted.' },
  ],
  part8Exceptions: [
    { title: 'Auto-Antonyms (Contronyms)', detail: 'Some formal words carry opposite meanings depending on context (e.g. "sanction" = approve OR penalise; "oversight" = supervision OR mistake).', example: 'The board granted sanction (approval) vs imposed sanctions (penalties).' },
  ],
  part9SolvedExamples: [
    { title: 'Contextual synonym via clue', prompt: 'Synonym of "PRAGMATIC": "Her pragmatic approach solved the budget shortfall quickly."', steps: ['Context shows practical, result-oriented action.', 'Tone is positive (+), part of speech is adjective.', 'Synonym: Practical (not idealistic/dreamy).'], answer: 'Practical' },
  ],
  part10BasicPractice: [
    { id: 'eng-vo-b1', difficulty: 'basic', origin: 'original_practice', stem: 'Select the SYNONYM of the bold word: "The instructions were remarkably **lucid**."', options: { A: 'Confusing', B: 'Clear', C: 'Lengthy', D: 'Harsh' }, correctOption: 'B', explanation: 'Lucid (root luc- = light) means clear and easy to understand.', estimatedSeconds: 15 },
  ],
  part11IntermediatePractice: [
    { id: 'eng-vo-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'Select the ANTONYM: "He gave a **candid** assessment of the failure."', options: { A: 'Frank', B: 'Direct', C: 'Evasive', D: 'Honest' }, correctOption: 'C', explanation: 'Candid means frank/honest; options A, B, D are all synonyms, leaving "evasive" as the antonym.', estimatedSeconds: 20 },
  ],
  part12AdvancedPractice: [
    { id: 'eng-vo-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'Select the SYNONYM: "The rumour turned out to be **ephemeral**."', options: { A: 'Permanent', B: 'Short-lived', C: 'Widespread', D: 'Malicious' }, correctOption: 'B', explanation: 'Ephemeral means lasting a very short time (fleeting/transient).', estimatedSeconds: 20 },
  ],
  part13CdsLevelPractice: [
    { id: 'eng-vo-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'Select the ANTONYM: "The diplomat sought to **mitigate** tensions between the neighbours."', options: { A: 'Alleviate', B: 'Exacerbate', C: 'Moderate', D: 'Assuage' }, correctOption: 'B', explanation: 'Mitigate means to lessen/ease; A, C, D are synonyms. Exacerbate means to make worse.', estimatedSeconds: 25 },
  ],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    { title: 'Odd-One-Out Elimination', method: 'If three options share the same meaning, the lone fourth option is almost always the Antonym (or the intended answer).', whenToUse: 'Synonyms & Antonyms MCQs.' },
  ],
  part16CommonMistakes: [
    { mistake: 'Answering an Antonym block with Synonyms out of haste.', correction: 'Underline "OPPOSITE" / "NEAREST" at the top of every 10-question block.' },
  ],
  part17DrillExercises: ['Add 10 new formal words daily from an English editorial into the Vocabulary Lab below.'],
  part18ChapterTest: [
    { id: 'eng-vo-t1', difficulty: 'basic', origin: 'original_practice', stem: 'SYNONYM of **abundant**:', options: { A: 'Scarce', B: 'Plentiful', C: 'Fragile', D: 'Brief' }, correctOption: 'B', explanation: 'Abundant means existing in large quantities (plentiful).', estimatedSeconds: 15 },
    { id: 'eng-vo-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'ANTONYM of **benevolent**:', options: { A: 'Kind', B: 'Generous', C: 'Malevolent', D: 'Humane' }, correctOption: 'C', explanation: 'Prefix bene- (good) flips to mal- (bad) → malevolent.', estimatedSeconds: 15 },
    { id: 'eng-vo-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'SYNONYM of **reluctant**:', options: { A: 'Eager', B: 'Unwilling', C: 'Swift', D: 'Proud' }, correctOption: 'B', explanation: 'Reluctant means hesitant/unwilling.', estimatedSeconds: 15 },
    { id: 'eng-vo-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'ANTONYM of **verbose**:', options: { A: 'Wordy', B: 'Concise', C: 'Loquacious', D: 'Lengthy' }, correctOption: 'B', explanation: 'Verbose means overly wordy; concise means brief and clear.', estimatedSeconds: 20 },
    { id: 'eng-vo-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'SYNONYM of **tenacious** ("tenacious grip on the goal"):', options: { A: 'Timid', B: 'Persistent', C: 'Casual', D: 'Temporary' }, correctOption: 'B', explanation: 'Tenacious means holding firmly / determined / persistent.', estimatedSeconds: 20 },
  ],
  part19RevisionNotes: ['Match tone polarity + part of speech.', 'Use Odd-One-Out elimination when 3 options cluster.', 'Watch contronyms (sanction, oversight).'],
  part20RecommendedNext: { title: 'Idioms, Phrases & Phrasal Verbs', targetSlug: 'idioms-phrases-phrasal-verbs', reason: 'Covers non-literal figurative expressions frequently tested in CDS.' },
};

export const IDIOMS_PHRASAL_VERBS_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-VO-003',
  slug: 'idioms-phrases-phrasal-verbs',
  branch: 'vocabulary',
  branchLabel: 'Vocabulary',
  title: 'Idioms, Phrases & Phrasal Verbs',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Idioms & Usage Compendia'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction: 'Idioms carry FIGURATIVE meaning that cannot be deduced word-by-word, while phrasal verbs change a verb meaning completely depending on its preposition/particle (call off vs call on vs call for).',
  part2Prerequisites: ['Prepositions (ENG-GR-006).'],
  part3LearningObjectives: ['Reject literal-translation distractor options.', 'Distinguish high-yield phrasal verb families (call, put, break, look, turn).'],
  part4Theory: [
    'When solving an idiom MCQ, immediately distrust options that repeat the literal object from the idiom (e.g. "burn the midnight oil" is NOT about lamps/fuel; it means studying/working late into the night!).',
    'A phrasal verb pairs a verb with an adverb/preposition creating a new idiomatic meaning: call OFF (cancel), call ON (visit), call FOR (require/demand), call UP (telephone/summon).',
  ],
  part5Definitions: [
    { term: 'Idiom', definition: 'Fixed expression whose meaning differs from the literal sum of its words.', hindiTip: 'मुहावरा — शब्दशः अर्थ नहीं, विशेष भावार्थ।' },
    { term: 'Phrasal Verb', definition: 'Verb + preposition/adverb acting as a single semantic unit.' },
  ],
  part6Concepts: [{ heading: 'Put / Break Families', explanation: 'Put off = postpone; put out = extinguish; put up with = tolerate. Break down = fail/stop working; break into = enter forcibly; break out = start suddenly (war/fire).' }],
  part7RulesAndStructures: [
    { label: 'Call OFF vs Put OFF', structure: 'call off = cancel | put off = postpone', correctExample: 'The match was called off due to rain (cancelled).', incorrectExample: 'Confusing cancel with postpone.' },
    { label: 'Look INTO vs Look AFTER', structure: 'look into = investigate | look after = care for', correctExample: 'The officer looked into the complaint.', incorrectExample: 'The officer looked after the complaint.' },
  ],
  part8Exceptions: [{ title: 'Literal-Sounding Distractors', detail: 'In CDS MCQs, the option that mentions the literal physical item is almost always a deliberate trap.', example: '"Bite the bullet" means endure pain/difficulty bravely—never chew metal.' }],
  part9SolvedExamples: [{ title: 'Phrasal verb distinction', prompt: 'Replace "postponed": "The briefing was postponed until Monday."', steps: ['Postpone = put off (NOT call off, which means cancel).'], answer: 'put off' }],
  part10BasicPractice: [{ id: 'eng-id-b1', difficulty: 'basic', origin: 'original_practice', stem: 'What does "once in a blue moon" mean?', options: { A: 'Every night', B: 'Very rarely', C: 'At full moon', D: 'Predictably' }, correctOption: 'B', explanation: 'Figurative meaning: occurring very rarely.', estimatedSeconds: 15 }],
  part11IntermediatePractice: [{ id: 'eng-id-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'The strike was ___ after negotiations succeeded.', options: { A: 'called off', B: 'called on', C: 'put up', D: 'broken into' }, correctOption: 'A', explanation: 'Called off = cancelled.', estimatedSeconds: 15 }],
  part12AdvancedPractice: [{ id: 'eng-id-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'What does "to sit on the fence" mean?', options: { A: 'To guard a border', B: 'To remain neutral/undecided', C: 'To climb obstacles', D: 'To speak boldly' }, correctOption: 'B', explanation: 'Avoiding taking a side in a dispute.', estimatedSeconds: 15 }],
  part13CdsLevelPractice: [{ id: 'eng-id-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'I cannot ___ his constant rudeness any longer.', options: { A: 'put off', B: 'put up with', C: 'put out', D: 'put away' }, correctOption: 'B', explanation: 'Put up with = tolerate/endure.', estimatedSeconds: 20 }],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [{ title: 'Eliminate Literal Options First', method: 'Cross out any MCQ option describing the physical words inside the idiom.', whenToUse: 'All idiom MCQs.' }],
  part16CommonMistakes: [{ mistake: 'Mixing up "call off" (cancel) and "put off" (postpone).', correction: 'Call off = permanently cancelled; Put off = delayed to a later date.' }],
  part17DrillExercises: ['Write one example sentence each for: break out, break down, give up, give in, turn down, carry out.'],
  part18ChapterTest: [
    { id: 'eng-id-t1', difficulty: 'basic', origin: 'original_practice', stem: '"A piece of cake" means:', options: { A: 'A sweet reward', B: 'Something very easy', C: 'A small portion', D: 'A difficult choice' }, correctOption: 'B', explanation: 'Effortless/very easy task.', estimatedSeconds: 10 },
    { id: 'eng-id-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'The fire brigade quickly ___ the blaze.', options: { A: 'put off', B: 'put out', C: 'put on', D: 'put by' }, correctOption: 'B', explanation: 'Put out = extinguish.', estimatedSeconds: 15 },
    { id: 'eng-id-t3', difficulty: 'intermediate', origin: 'original_practice', stem: '"To hit the nail on the head" means:', options: { A: 'To injure oneself', B: 'To state something exactly right', C: 'To work as a carpenter', D: 'To miss the point' }, correctOption: 'B', explanation: 'Identifying the exact truth/cause.', estimatedSeconds: 15 },
    { id: 'eng-id-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'The committee will ___ the irregularity immediately.', options: { A: 'look after', B: 'look into', C: 'look up', D: 'look down upon' }, correctOption: 'B', explanation: 'Look into = investigate.', estimatedSeconds: 15 },
    { id: 'eng-id-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'She politely ___ the offer due to prior commitments.', options: { A: 'turned up', B: 'turned down', C: 'turned out', D: 'turned on' }, correctOption: 'B', explanation: 'Turn down = reject/refuse.', estimatedSeconds: 15 },
  ],
  part19RevisionNotes: ['Reject literal options in idioms.', 'call off = cancel; put off = postpone; put out = extinguish; put up with = tolerate.', 'look into = investigate; turn down = reject.'],
  part20RecommendedNext: { title: 'Spotting Errors', targetSlug: 'spotting-errors', reason: 'Applies Grammar + Prepositions + Usage together in CDS format.' },
};
