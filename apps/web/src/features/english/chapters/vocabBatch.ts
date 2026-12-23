import type { EnglishChapterContent } from '../englishTypes.js';

export const ONE_WORD_SUBSTITUTION_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-VO-002',
  slug: 'one-word-substitution',
  branch: 'vocabulary',
  branchLabel: 'Vocabulary',
  title: 'One-Word Substitution',
  classification: 'supplementary',
  sourceReferences: ['UPSC CDS English Preparation Curriculum', 'Standard Formal English Usage'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'One-word substitution trains you to compress a lengthy descriptive phrase into one exact English term (e.g., "one who loves mankind" → philanthropist). While CDS does not always include a separate one-word section, these precise terms appear constantly inside Reading Comprehension, Cloze Tests, Synonyms, and SSB interviews.',
  part2Prerequisites: ['None required — pairs smoothly with Root Words (ENG-VO-005).'],
  part3LearningObjectives: [
    'Group substitutions logically into people/beliefs, governance systems, sciences, and phobias/manias.',
    'Decode unfamiliar substitutions using Latin and Greek suffixes (-cide, -cracy, -archy, -phobia, -ist).',
    'Avoid near-meaning traps such as optimist vs philanthropist or atheist vs agnostic.',
  ],
  part4Theory: [
    'Precision vocabulary rests on three big suffix families: (1) Governance (-cracy = rule by, -archy = government/leadership), (2) Beliefs & People (-ist = believer/practitioner, -phile = lover of, -phobe = hater/fearer), and (3) Actions & Killing (-cide = killing, -vorous = eating).',
    'Compare closely related pairs carefully: an atheist firmly believes God does not exist, whereas an agnostic believes the existence of God cannot be known. A misanthrope dislikes humankind, whereas a misogynist specifically dislikes women.',
    'Learn substitutions in clusters of contrasting ideas rather than alphabetical lists. Contrasting altruism with egoism or monarchy with oligarchy creates stronger memory hooks.',
  ],
  part5Definitions: [
    {
      term: 'One-Word Substitution',
      definition: 'A single precise word that replaces an entire descriptive clause or phrase without losing meaning.',
      hindiTip: 'अनेक शब्दों के लिए एक सटीक शब्द — जैसे "जो कभी न मरे" = अमर (immortal)।',
    },
    {
      term: 'Philanthropist',
      definition: 'A person who seeks to promote the welfare of others, especially through generous donation or service.',
      hindiTip: 'मानवता से प्रेम करने वाला और परोपकारी व्यक्ति (phil = प्रेम, anthrop = मानव)।',
    },
    {
      term: 'Agnostic',
      definition: 'A person who holds that nothing is known or can be known of the existence of God.',
    },
  ],
  part6Concepts: [
    {
      heading: 'Governance Suffixes (-cracy & -archy)',
      explanation:
        'Autocracy = rule by one; Oligarchy = rule by a small group; Plutocracy = rule by the wealthy; Theocracy = rule by religious authorities; Bureaucracy = rule by officials; Anarchy = absence of government.',
      hindiTip: '-cracy / -archy का अर्थ है शासन व्यवस्था — मूल शब्द जोड़ते ही अर्थ स्पष्ट हो जाता है।',
    },
    {
      heading: 'Belief & Attitude Contrasts',
      explanation:
        'Optimist (sees bright side) vs Pessimist (expects worst); Altruist (selfless) vs Egoist (self-centred); Introvert (inward-focused) vs Extrovert (outward-focused); Stoic (indifferent to pleasure or pain).',
    },
    {
      heading: 'Action & Killing Suffix (-cide)',
      explanation:
        'Homicide (killing a human), Regicide (killing a king), Patricide (killing one\'s father), Matricide (mother), Fratricide (brother), Genocide (destroying a whole ethnic/national group).',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Atheist vs Agnostic',
      structure: 'atheist = denies God exists | agnostic = says existence of God is unknowable',
      correctExample: 'An agnostic suspends judgement because she sees no conclusive proof.',
      incorrectExample: 'Calling someone who merely doubts God an atheist.',
      hindiTip: 'नास्तिक = atheist (ईश्वर नहीं है); अज्ञेयवादी = agnostic (पता नहीं है)।',
    },
    {
      label: 'Altruist vs Philanthropist',
      structure: 'altruist = selfless concern for others | philanthropist = promotes welfare through money/works',
      correctExample: 'The philanthropist funded rural scholarships across three states.',
      incorrectExample: 'Confusing a selfish miser with an altruist.',
    },
    {
      label: 'Fastidious vs Gullible',
      structure: 'fastidious = hard to please, detail-obsessed | gullible = easily deceived',
      correctExample: 'The fastidious editor verified every date and footnote twice.',
      incorrectExample: 'Using "gullible" for someone who demands perfection.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Irregular Suffix Shifts (No Simple Pattern)',
      detail:
        'Some high-frequency substitutions do not show an obvious English root: "iconoclast" (one who attacks cherished beliefs/institutions), "stoic" (uncomplaining under hardship), "ubiquitous" (present everywhere at once).',
      example: 'Smartphones have become ubiquitous in modern classrooms.',
    },
    {
      title: 'Misanthrope vs Misogynist vs Misogamist',
      detail:
        'All begin with mis- (hate), so check the second root carefully: anthrop (mankind), gyn (women), gam (marriage).',
      example: 'A misogamist opposes marriage, not necessarily people in general.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Decoding a governance term',
      prompt: 'Give one word for: "A government controlled by the wealthy class."',
      steps: [
        'Identify the root for "wealth" (pluto-, as in plutonic/Plutus).',
        'Attach the governance suffix "-cracy".',
        'Verify contrast: aristocracy = nobility; plutocracy = wealthy.',
      ],
      answer: 'Plutocracy',
    },
    {
      title: 'Distinguishing speech-related terms',
      prompt: 'Give one word for: "A speech delivered without prior preparation."',
      steps: [
        'Rule out "maiden speech" (first public speech) and "monologue" (one person speaking at length).',
        'Recall "extempore" / "impromptu" = spoken on the spot without rehearsal.',
      ],
      answer: 'Extempore (or Impromptu)',
    },
  ],
  part10BasicPractice: [
    {
      id: 'vo2-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'One word for "a person who looks at the bright side of life":',
      options: { A: 'Pessimist', B: 'Optimist', C: 'Cynic', D: 'Fatalist' },
      correctOption: 'B',
      explanation: 'An optimist expects favourable outcomes; a pessimist expects the worst.',
      wrongOptionsNote: 'Cynic distrusts motives; fatalist believes all events are predetermined.',
      estimatedSeconds: 15,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'vo2-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'One word for "a person who cannot be easily pleased and pays excessive attention to small details":',
      options: { A: 'Gullible', B: 'Fastidious', C: 'Lenient', D: 'Impulsive' },
      correctOption: 'B',
      explanation: 'Fastidious means overly attentive to accuracy, cleanliness, or fine details.',
      wrongOptionsNote: 'Gullible means easily fooled; lenient means merciful/tolerant.',
      estimatedSeconds: 20,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'vo2-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'One word for "one who attacks or criticises cherished traditions and established institutions":',
      options: { A: 'Pacifist', B: 'Iconoclast', C: 'Hedonist', D: 'Ascetic' },
      correctOption: 'B',
      explanation: 'An iconoclast literally breaks "icons" — challenging long-held beliefs or institutions.',
      wrongOptionsNote: 'Ascetic practises severe self-discipline; hedonist seeks pleasure; pacifist opposes war.',
      estimatedSeconds: 20,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'vo2-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'One word for "a handwriting or inscription that cannot be read clearly":',
      options: { A: 'Ineligible', B: 'Illegible', C: 'Ineffable', D: 'Incorrigible' },
      correctOption: 'B',
      explanation: 'Illegible (il- + leg = read) means unreadable handwriting or print.',
      wrongOptionsNote: 'Ineligible = not qualified; ineffable = too great for words; incorrigible = beyond correction.',
      estimatedSeconds: 20,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Split Prefix + Root + Suffix',
      method: 'Cut unfamiliar options at natural breaks (in- + corr- + igible, mis- + gyn- + ist) to eliminate distractors fast.',
      whenToUse: 'Whenever two options look visually similar.',
    },
    {
      title: 'Contrast Pairing',
      method: 'Always memorise a new term beside its direct opposite (frugal ↔ extravagant, ephemeral ↔ perennial).',
      whenToUse: 'Daily vocabulary notebook sessions.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Confusing "ineligible" (unqualified) with "illegible" (unreadable).',
      correction: 'Remember "leg" in legible = Latin legere (to read); "elig" in eligible = elect/choose.',
    },
    {
      mistake: 'Mixing up "misogynist" (hates women) and "misanthrope" (hates humankind).',
      correction: 'Link "gyn" to gynaecology (women) and "anthrop" to anthropology (humanity).',
    },
  ],
  part17DrillExercises: [
    'Write 5 governance substitutions (-cracy/-archy) and one real historical example for each.',
    'List 6 terms ending in "-cide" and verify the exact Latin root of each prefix.',
    'Create flashcard pairs contrasting: optimist/pessimist, atheist/agnostic, altruist/egoist, novice/veteran.',
  ],
  part18ChapterTest: [
    {
      id: 'vo2-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'A person who speaks many languages fluently is called a:',
      options: { A: 'Monologue', B: 'Polyglot', C: 'Calligrapher', D: 'Cartographer' },
      correctOption: 'B',
      explanation: 'Poly- (many) + glot (tongue/language) = polyglot.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo2-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'A government run by a small group of powerful people is called an:',
      options: { A: 'Oligarchy', B: 'Democracy', C: 'Theocracy', D: 'Anarchy' },
      correctOption: 'A',
      explanation: 'Oligos (few) + archy (rule) = oligarchy.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo2-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'One who can endure pain or hardship without showing feelings or complaining is a:',
      options: { A: 'Stoic', B: 'Epicure', C: 'Fanatic', D: 'Narcissist' },
      correctOption: 'A',
      explanation: 'A stoic remains calm and composed in adversity.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo2-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Something that is impossible to correct, improve, or reform (e.g., an ___ habit):',
      options: { A: 'Invincible', B: 'Incorrigible', C: 'Inaudible', D: 'Infallible' },
      correctOption: 'B',
      explanation: 'Incorrigible means incapable of being corrected or reformed.',
      wrongOptionsNote: 'Invincible = unconquerable; infallible = incapable of making mistakes.',
      estimatedSeconds: 20,
    },
    {
      id: 'vo2-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'A remedy believed to cure all diseases or solve all problems is a:',
      options: { A: 'Placebo', B: 'Panacea', C: 'Antidote', D: 'Elixir' },
      correctOption: 'B',
      explanation: 'Pan- (all) + acea (cure) = panacea (universal remedy).',
      wrongOptionsNote: 'Antidote counters a specific poison; placebo has no active medicinal effect.',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'Governance: autocracy (1), oligarchy (few), plutocracy (wealthy), theocracy (religion), anarchy (no rule).',
    'Look-alikes: illegible (unreadable) vs ineligible (unqualified); atheist (denies God) vs agnostic (unknowable).',
    'Key roots: mis- (hate), phil- (love), poly- (many), pan- (all), -cide (killing).',
  ],
  part20RecommendedNext: {
    title: 'Idioms, Phrases & Phrasal Verbs',
    targetSlug: 'idioms-phrases-phrasal-verbs',
    reason: 'Moves from single-word precision into figurative expressions tested directly in CDS.',
  },
};

export const CONFUSING_WORDS_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-VO-004',
  slug: 'confusing-words-homophones',
  branch: 'vocabulary',
  branchLabel: 'Vocabulary',
  title: 'Confusing Words, Homonyms & Homophones',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Usage & Style Guides'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'UPSC frequently builds Fill-in-the-Blanks, Spotting Errors, and Cloze Test distractors out of words that sound identical (homophones) or look nearly identical (paronyms) such as affect/effect, principal/principle, stationary/stationery, and complement/compliment.',
  part2Prerequisites: ['None required — basic awareness of noun vs verb slots helps immediately.'],
  part3LearningObjectives: [
    'Differentiate high-frequency CDS homophones and paronyms by part of speech and meaning.',
    'Use grammar slots (after "the/a" → noun; after "to/will" → verb) to reject wrong look-alikes.',
    'Remember crisp visual mnemonics for the top 15 exam-tested pairs.',
  ],
  part4Theory: [
    'Homophones sound the same but have different spellings and meanings (e.g., stationary/stationery, coarse/course, ascent/assent). Homonyms share spelling or sound yet differ sharply in meaning (e.g., bank = river edge / financial institution).',
    'Many CDS confusable pairs split neatly by part of speech: advice (noun) vs advise (verb); practice (noun) vs practise (verb, British spelling); affect (usually verb = influence) vs effect (usually noun = result).',
    'Never rely on ear alone while reading a sentence. Check the grammatical slot FIRST — if the blank sits after a modal like "will" or "must", eliminate the noun form immediately.',
  ],
  part5Definitions: [
    {
      term: 'Homophone',
      definition: 'Two or more words having the same pronunciation but different meanings, origins, or spellings.',
      hindiTip: 'समान उच्चारण, भिन्न वर्तनी और भिन्न अर्थ (जैसे piece / peace)।',
    },
    {
      term: 'Homonym',
      definition: 'Words that share the same spelling and/or pronunciation but carry unrelated meanings.',
      hindiTip: 'समान शब्द रूप लेकिन अलग अर्थ (जैसे bat = बल्ला / चमगादड़)।',
    },
    {
      term: 'Paronym',
      definition: 'Words derived from similar roots or looking nearly alike with different meanings (e.g., elicit / illicit).',
    },
  ],
  part6Concepts: [
    {
      heading: 'Noun vs Verb Spelling Pairs',
      explanation:
        'British/UPSC formal convention uses -ce for nouns (advice, practice, licence) and -se for verbs (advise, practise, license). Example: "Good advice" (noun) vs "I advise you" (verb).',
      hindiTip: 'C = Noun (नाम), S = Verb (क्रिया): advice (सलाह) बनाम advise (सलाह देना)।',
    },
    {
      heading: 'Top Mnemonic Anchors',
      explanation:
        'stationEry = papEr (both have E); stationAry = standing still (both have A); princiPAL = headmaster (your "pal"); princiPLE = ruLE (ends in -le); complEment = complEtes; complIment = I like / praise.',
    },
    {
      heading: 'High-Yield Legal & Formal Pairs',
      explanation:
        'Elicit (verb: draw out a response) vs Illicit (adj: illegal); Allude (refer indirectly) vs Elude (escape/evade); Prescribe (recommend/direct) vs Proscribe (officially forbid).',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Affect vs Effect',
      structure: 'affect = verb (to influence) | effect = noun (a result/outcome)',
      correctExample: 'Heavy rain affected the schedule; the effect was a two-hour delay.',
      incorrectExample: 'Heavy rain effected the schedule; the affect was a delay.',
    },
    {
      label: 'Accept vs Except',
      structure: 'accept = receive/agree (verb) | except = excluding (preposition)',
      correctExample: 'Everyone except Rohan accepted the invitation.',
      incorrectExample: 'Everyone accept Rohan excepted the invitation.',
    },
    {
      label: 'Discreet vs Discrete',
      structure: 'discreet = tactful, careful | discrete = separate, distinct',
      correctExample: 'Divide the syllabus into discrete chapters and remain discreet about sensitive details.',
      incorrectExample: 'Divide the syllabus into discreet chapters.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Rare Verb Use of "Effect" and Noun Use of "Affect"',
      detail:
        'In formal writing, "effect" can work as a verb meaning "to bring about / achieve" (e.g., "effect a change in policy"). "Affect" as a noun is a technical psychology term for visible emotion.',
      example: 'The new commander effected major reforms in training.',
    },
    {
      title: 'Dessert vs Desert',
      detail:
        '"Desert" is both a noun (arid land, stress on first syllable) and a verb (abandon, stress on second syllable). "Dessert" (double S = Sweet Stuff) is the sweet course after a meal.',
      example: 'Soldiers must never desert their post, even in a harsh desert.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Choosing between elicit and illicit',
      prompt: 'Fill the blank: "The questioning failed to ___ any useful information."',
      steps: [
        'Slot sits right after "to" → requires a verb.',
        '"Illicit" is an adjective meaning illegal → reject.',
        '"Elicit" is a verb meaning draw out/extract → fits meaning and grammar.',
      ],
      answer: 'elicit',
    },
    {
      title: 'Choosing between council and counsel',
      prompt: 'Fill the blank: "The senior lawyer offered wise ___ before the hearing."',
      steps: [
        'An adjective "wise" modifies the blank → noun meaning "advice/guidance".',
        '"Council" = assembly/committee; "counsel" = advice (or legal adviser).',
      ],
      answer: 'counsel',
    },
  ],
  part10BasicPractice: [
    {
      id: 'vo4-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'The school ___ will address the cadets during the morning assembly.',
      options: { A: 'principle', B: 'principal', C: 'principally', D: 'principles' },
      correctOption: 'B',
      explanation: '"Principal" refers to the head of a school or something main/chief.',
      wrongOptionsNote: '"Principle" means a fundamental rule, law, or moral standard.',
      estimatedSeconds: 15,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'vo4-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'During the inspection, the parked truck remained ___ beside the gate.',
      options: { A: 'stationery', B: 'stationary', C: 'stationed', D: 'stature' },
      correctOption: 'B',
      explanation: '"Stationary" (with A) means not moving / standing still.',
      wrongOptionsNote: '"Stationery" (with E) refers to paper, pens, and office supplies.',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'vo4-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'The suspect managed to ___ capture by slipping into the dense fog.',
      options: { A: 'allude', B: 'elude', C: 'delude', D: 'collude' },
      correctOption: 'B',
      explanation: '"Elude" means to evade or escape cleverly from danger or capture.',
      wrongOptionsNote: 'Allude = refer indirectly; delude = deceive; collude = conspire secretly.',
      estimatedSeconds: 20,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'vo4-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Which sentence uses the underlined-style pair CORRECTLY?',
      options: {
        A: 'The coach gave sound advise, and the new drill effected positive change.',
        B: 'The coach gave sound advice, and the new drill effected positive change.',
        C: 'The coach gave sound advice, and the new drill affected positive change.',
        D: 'The coach gave sound advise, and the new drill affected positive change.',
      },
      correctOption: 'B',
      explanation: '"Advice" is the noun; "effected" (as a formal verb) correctly means "brought about".',
      wrongOptionsNote: 'Option A/D misuse verb "advise" as a noun; option C means "influenced positive change" instead of "brought it about".',
      estimatedSeconds: 30,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Check Slot Before Meaning',
      method: 'Identify whether the blank wants a noun, verb, adjective, or preposition — half of all confusable pairs drop out immediately.',
      whenToUse: 'Fill-in-the-Blanks and Cloze Tests.',
    },
    {
      title: 'One-Letter Memory Hooks',
      method: 'stationEry = papEr; princiPLE = ruLE; complEment = complEtes; deSSert = Sweet Stuff.',
      whenToUse: 'Quick pre-exam revision.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Writing "loose" (not tight) instead of "lose" (misplace/fail to win).',
      correction: '"Lose" has one O (like "lost"); "loose" has two Os (more room = looser).',
    },
    {
      mistake: 'Using "complementary" when praising someone.',
      correction: 'Praise is "complimentary" (with I); "complementary" means completing/matching well together.',
    },
  ],
  part17DrillExercises: [
    'Write one original sentence each distinguishing: elicit/illicit, prescribe/proscribe, emigrate/immigrate, ensure/insure.',
    'Keep a 2-column list of every look-alike word pair you miss in mock tests.',
  ],
  part18ChapterTest: [
    {
      id: 'vo4-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Do not ___ your temper during a group discussion.',
      options: { A: 'loose', B: 'lose', C: 'loss', D: 'lost' },
      correctOption: 'B',
      explanation: 'After "do not", we need the base verb "lose" (fail to keep).',
      estimatedSeconds: 10,
    },
    {
      id: 'vo4-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'A dark navy tie will ___ that crisp white shirt neatly.',
      options: { A: 'compliment', B: 'complement', C: 'compliant', D: 'component' },
      correctOption: 'B',
      explanation: '"Complement" (with E) means completes or enhances by pairing well.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo4-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'The speaker only ___ to the treaty without naming the countries.',
      options: { A: 'eluded', B: 'alluded', C: 'illusioned', D: 'colluded' },
      correctOption: 'B',
      explanation: '"Alluded to" means referred to indirectly.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo4-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'The authority decided to ___ the sale of unverified supplements.',
      options: { A: 'prescribe', B: 'proscribe', C: 'inscribe', D: 'ascribe' },
      correctOption: 'B',
      explanation: '"Proscribe" means to officially forbid or condemn.',
      wrongOptionsNote: 'Prescribe = recommend/order as treatment; ascribe = attribute cause to.',
      estimatedSeconds: 20,
    },
    {
      id: 'vo4-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Good officers stay ___ when handling confidential information.',
      options: { A: 'discrete', B: 'discreet', C: 'descended', D: 'decreed' },
      correctOption: 'B',
      explanation: '"Discreet" means tactful, prudent, and careful with sensitive matters.',
      wrongOptionsNote: '"Discrete" means separate or distinct.',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'British/UPSC -ce vs -se: advice/practice/licence (noun) vs advise/practise/license (verb).',
    'affect (verb = influence) vs effect (noun = result; formal verb = bring about).',
    'elicit/illicit, allude/elude, discreet/discrete, prescribe/proscribe, stationery/stationary.',
  ],
  part20RecommendedNext: {
    title: 'Word Formation: Root Words, Prefixes & Suffixes',
    targetSlug: 'roots-prefixes-suffixes',
    reason: 'Gives you structural tools to decode new vocabulary families quickly.',
  },
};

export const ROOTS_PREFIXES_SUFFIXES_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-VO-005',
  slug: 'roots-prefixes-suffixes',
  branch: 'vocabulary',
  branchLabel: 'Vocabulary',
  title: 'Word Formation: Root Words, Prefixes & Suffixes',
  classification: 'supplementary',
  sourceReferences: ['UPSC CDS English Preparation Foundation', 'Latin & Greek Etymology Reference'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Rote-memorising 5,000 isolated words fails under exam stress. Learning 40 high-yield Latin and Greek roots, prefixes, and suffixes unlocks hundreds of formal English words structurally — turning unfamiliar CDS words into educated deductions.',
  part2Prerequisites: ['Parts of Speech Overview (ENG-GR-001) helps recognise suffix shifts.'],
  part3LearningObjectives: [
    'Identify meaning changes created by negative, directional, and quantity prefixes.',
    'Recognise part-of-speech suffixes (-tion, -ify, -ous, -ly) to match MCQ options grammatically.',
    'Break unfamiliar multisyllabic words into prefix + root + suffix.',
  ],
  part4Theory: [
    'Every complex English word can hold up to three building blocks: a PREFIX (modifies direction/polarity: un-, mal-, pre-, sub-), a ROOT (core meaning: cred = believe, dict = say, spect = look), and a SUFFIX (sets part of speech: -able adj, -ity noun, -ise/-ize verb).',
    'Negative prefixes do not all mean the same thing: un-/in-/im-/il-/ir- negate (unfair, illegal), mis- signals "wrongly" (mislead), mal- signals "badly/evil" (malpractice), and pseudo- signals "false" (pseudonym).',
    'Notice how one root spawns an entire word family: dict (say/speak) → predict (say before), contradict (say against), verdict (true saying), dictator (absolute speaker), abdicate (step down by speaking away).',
  ],
  part5Definitions: [
    {
      term: 'Root (Morpheme)',
      definition: 'The core unit carrying the fundamental meaning of a word (e.g., "cred" in incredible, credence, credit).',
      hindiTip: 'शब्द का मूल भाग जो मुख्य अर्थ बताता है।',
    },
    {
      term: 'Prefix',
      definition: 'Letters attached BEFORE a root to alter its meaning or polarity (e.g., "bene-" good, "mal-" bad).',
      hindiTip: 'उपसर्ग — मूल शब्द से पहले जुड़ने वाला भाग।',
    },
    {
      term: 'Suffix',
      definition: 'Letters attached AFTER a root that usually change its grammatical role (e.g., create → creation → creative).',
      hindiTip: 'प्रत्यय — मूल शब्द के बाद जुड़कर उसका शब्द-भेद बदलने वाला भाग।',
    },
  ],
  part6Concepts: [
    {
      heading: 'Power Roots Every CDS Aspirant Should Know',
      explanation:
        'bene (good), mal (bad), cred (believe), chron (time), loqu/loc (speak), magn (great), omni (all), path (feeling/disease), spec/spect (see), vac (empty), ver (truth), voc (call/voice).',
    },
    {
      heading: 'Assimilation of Prefix "in-"',
      explanation:
        'The negative prefix "in-" changes spelling to match the starting letter of the root: im- before b/m/p (impossible), il- before l (illegal), ir- before r (irregular).',
    },
    {
      heading: 'Suffix → Part of Speech Map',
      explanation:
        'Nouns: -tion/-sion, -ment, -ness, -ity, -ance/-ence. Adjectives: -ous, -able/-ible, -ive, -al, -ic. Verbs: -ate, -ify, -ize/-ise, -en. Adverbs: -ly.',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Prefix + Root Polarity Check',
      structure: 'bene- (+) vs mal- (−) | eu- (+) vs dys- (−)',
      correctExample: 'eulogy (high praise +) vs dysphoria (unease −)',
      incorrectExample: 'Thinking "malevolent" means kind just because it resembles "benevolent".',
    },
    {
      label: 'Matching Suffixes in Synonym MCQs',
      structure: 'Noun prompt → Noun synonym | Adjective prompt → Adjective synonym',
      correctExample: 'veracity (noun, -ity) → truthfulness (noun, -ness)',
      incorrectExample: 'Matching "veracious" (adjective) directly to a noun.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Misleading "in-" Words (Not Negative!)',
      detail:
        '"Inflammable" means EASILY catching fire (same as "flammable"), NOT fireproof ("non-flammable"). Similarly, "invaluable" means priceless / extremely valuable, NOT worthless!',
      example: 'Her guidance was invaluable to the team.',
    },
    {
      title: 'Adjectives Ending in "-ly"',
      detail:
        'A few "-ly" words are adjectives, not adverbs: friendly, cowardly, costly, lovely, elderly, timely.',
      example: 'The commander took timely action (adjective modifying noun "action").',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Decoding "loquacious"',
      prompt: 'Deduce the meaning of "loquacious" using roots.',
      steps: [
        'Root "loqu-" = speak/talk (same as eloquent, soliloquy).',
        'Suffix "-acious" = full of / inclined to (adjective).',
        'Meaning: talkative / tending to talk a great deal.',
      ],
      answer: 'Talkative (adjective)',
    },
    {
      title: 'Decoding "chronological"',
      prompt: 'Deduce the meaning of "chronological order".',
      steps: [
        'Root "chron-" = time (chronicle, synchronize, chronic).',
        'Suffix "-logical" = ordered/arranged according to.',
        'Meaning: arranged strictly in the order events happened in time.',
      ],
      answer: 'Arranged in order of time',
    },
  ],
  part10BasicPractice: [
    {
      id: 'vo5-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'The root "chron" in "chronicle", "chronic", and "synchronize" means:',
      options: { A: 'Colour', B: 'Time', C: 'Sound', D: 'Law' },
      correctOption: 'B',
      explanation: 'Greek root "chronos" means time.',
      estimatedSeconds: 10,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'vo5-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Which word literally means "knowing everything" (from roots meaning all + know)?',
      options: { A: 'Omnipotent', B: 'Omnipresent', C: 'Omniscient', D: 'Omnivorous' },
      correctOption: 'C',
      explanation: 'Omni- (all) + sci (know, as in science) = omniscient.',
      wrongOptionsNote: 'Omnipotent = all-powerful; omnipresent = everywhere; omnivorous = eats all food types.',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'vo5-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'What does "invaluable" mean in "His experience proved invaluable during the crisis"?',
      options: { A: 'Worthless', B: 'Extremely valuable / priceless', C: 'Unverified', D: 'Affordable' },
      correctOption: 'B',
      explanation: 'Invaluable means so valuable that its worth cannot be measured (priceless).',
      estimatedSeconds: 15,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'vo5-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Based on roots, "equivocal" (equi- = equal, voc- = voice) most nearly means:',
      options: {
        A: 'Loud and commanding',
        B: 'Open to two interpretations / ambiguous',
        C: 'Completely silent',
        D: 'Spoken with absolute certainty',
      },
      correctOption: 'B',
      explanation: 'Literally giving "equal voice" to two interpretations → intentionally vague or ambiguous.',
      wrongOptionsNote: '"Unequivocal" means crystal clear and unambiguous.',
      estimatedSeconds: 20,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Word Family Multiplication',
      method: 'Whenever you learn one Latin/Greek word (e.g. "credulous"), immediately note 2 siblings (credible, incredulous, credence).',
      whenToUse: 'Building vocabulary fast without rote overload.',
    },
    {
      title: 'Suffix Elimination in Synonyms',
      method: 'Drop wrong parts of speech before debating subtle meanings.',
      whenToUse: 'Synonyms, Antonyms, and Cloze blanks.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Assuming "inflammable" means safe from fire.',
      correction: 'Both "flammable" and "inflammable" mean easily ignited. Use "non-flammable" for fireproof.',
    },
    {
      mistake: 'Confusing "credulous" (easily fooled) with "credible" (believable).',
      correction: 'A credible witness is trustworthy; a credulous buyer believes anything.',
    },
  ],
  part17DrillExercises: [
    'Build 3-word families for each root: spect (look), port (carry), cred (believe), ver (truth), vac (empty).',
    'Classify 10 editorial words into Prefix + Root + Suffix and predict meaning before checking the dictionary.',
  ],
  part18ChapterTest: [
    {
      id: 'vo5-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'The prefix "mal-" in "malnutrition" and "malicious" signals:',
      options: { A: 'Good / well', B: 'Bad / harmful', C: 'Small', D: 'Between' },
      correctOption: 'B',
      explanation: 'Mal- denotes bad, improper, or harmful.',
      estimatedSeconds: 10,
    },
    {
      id: 'vo5-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'What does "circumspect" (circum- = around, spect- = look) mean?',
      options: { A: 'Reckless', B: 'Cautious and observant of risks', C: 'Circular', D: 'Arrogant' },
      correctOption: 'B',
      explanation: 'Literally "looking around" before acting → cautious and prudent.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo5-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Which word is a NOUN formed by a suffix?',
      options: { A: 'Clarify', B: 'Clarity', C: 'Clear', D: 'Clearly' },
      correctOption: 'B',
      explanation: 'Suffix "-ity" creates an abstract noun (clarity).',
      estimatedSeconds: 10,
    },
    {
      id: 'vo5-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'A "credible" account differs from a "credulous" listener because:',
      options: {
        A: 'Credible means unbelievable; credulous means smart.',
        B: 'Credible means believable; credulous means overly ready to believe.',
        C: 'Both words are exact synonyms.',
        D: 'Credulous only describes written documents.',
      },
      correctOption: 'B',
      explanation: 'Credible = worthy of belief; credulous = gullible/too willing to believe.',
      estimatedSeconds: 20,
    },
    {
      id: 'vo5-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'In "The verdict was unequivocal", the prefix "un-" + "equi-" + "voc-" tells you the verdict was:',
      options: {
        A: 'Doubtful and delayed',
        B: 'Leaving no room for doubt / crystal clear',
        C: 'Overturned on appeal',
        D: 'Whispered softly',
      },
      correctOption: 'B',
      explanation: 'Un- (not) + equivocal (ambiguous) = unmistakably clear.',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'Roots multiply memory: cred, chron, loqu, omni, spect, ver, voc, bene/mal.',
    'Watch false negatives: inflammable = flammable; invaluable = priceless.',
    'Match suffixes to parts of speech (-ity/-tion = noun, -ous/-able = adj, -ify/-ate = verb).',
  ],
  part20RecommendedNext: {
    title: 'Contextual Vocabulary & Word Usage',
    targetSlug: 'contextual-vocabulary',
    reason: 'Applies roots and nuance directly inside natural sentences and collocations.',
  },
};

export const CONTEXTUAL_VOCABULARY_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-VO-006',
  slug: 'contextual-vocabulary',
  branch: 'vocabulary',
  branchLabel: 'Vocabulary',
  title: 'Contextual Vocabulary & Word Usage',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Academic & Editorial Collocation Usage'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Knowing a dictionary gloss is not enough in CDS. Natural English relies on collocations (words that naturally travel together, like "commit a crime" or "heavy rain", never "strong rain"), register (formal vs informal tone), and exact shades of meaning inside real sentences.',
  part2Prerequisites: ['Synonyms & Antonyms (ENG-VO-001).'],
  part3LearningObjectives: [
    'Choose precise collocations rather than awkward word-for-word translations.',
    'Match formal, neutral, or critical register to the sentence mood.',
    'Distinguish near-synonyms that differ by connotation (e.g., stubborn vs resolute, frugal vs stingy).',
  ],
  part4Theory: [
    'Collocations are habitual word partnerships: we say "make a mistake" (not "do a mistake"), "take a decision" or "make a decision" (not "do a decision"), "pay attention" (not "give attention"), and "conduct an inquiry".',
    'Connotation is the emotional colour attached to a word beyond its literal meaning. "Frugal" (+ careful with money), "thrifty" (+ wise), and "stingy/miserly" (− unwilling to spend) share the same topic yet carry opposite judgements.',
    'Register ensures consistency: a formal military or policy sentence calls for words like "ameliorate", "scrutinise", or "commence", not casual slang like "fix up" or "kick off".',
  ],
  part5Definitions: [
    {
      term: 'Collocation',
      definition: 'A natural, conventional combination of two or more words that native/formal usage pairs together.',
      hindiTip: 'स्वाभाविक शब्द-जोड़ी (जैसे "heavy rain" सही है, "strong rain" अस्वाभाविक है)।',
    },
    {
      term: 'Connotation',
      definition: 'The positive, negative, or neutral emotional feeling carried by a word beyond its basic definition.',
    },
    {
      term: 'Register',
      definition: 'The level of formality appropriate to a situation (formal editorial, technical, conversational).',
    },
  ],
  part6Concepts: [
    {
      heading: 'Positive vs Negative Near-Synonyms',
      explanation:
        'Resolute/determined (+) vs obstinate/stubborn (−); inquisitive/curious (+) vs nosy (−); slender/lean (+) vs scrawny (−); confident (+) vs arrogant (−).',
    },
    {
      heading: 'Common Indian-English Collocation Fixes',
      explanation:
        'Write "pass an exam" (not give/give up an exam); "deliver a speech" (not say a speech); "heavy traffic" (not big traffic); "lodge a complaint" (not put a complaint); "meet a deadline" (not touch a deadline).',
    },
    {
      heading: 'Precision Verbs Over Weak "Do/Make/Get"',
      explanation:
        'Formal CDS prose prefers exact verbs: "alleviate poverty", "incur a loss", "exert pressure", "harbour doubts", "implement policy".',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'Connotation Alignment',
      structure: 'Admiring context → positive word | Critical context → negative word',
      correctExample: 'Despite setbacks, the leader remained resolute in her mission.',
      incorrectExample: 'Despite setbacks, the leader remained pig-headed in her mission (in a praising bio).',
    },
    {
      label: 'Collocation Discipline',
      structure: 'commit + crime/error | incur + debt/loss | exert + influence/pressure',
      correctExample: 'The company incurred heavy losses after neglecting quality checks.',
      incorrectExample: 'The company did heavy losses after neglecting quality checks.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Subtle Nuance in "Economic" vs "Economical"',
      detail:
        '"Economic" relates to the economy or finance ("economic policy"); "economical" means careful/cost-saving and avoiding waste ("economical car").',
      example: 'Fuel-efficient vehicles are more economical during tough economic times.',
    },
    {
      title: 'Historic vs Historical',
      detail:
        '"Historic" = famously important in history ("a historic victory"); "historical" = connected to past history ("historical records").',
      example: 'The archive preserves historical maps of that historic battle.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Choosing connotation accurately',
      prompt: 'Choose the best word: "The officer was praised for his ___ use of limited funds."',
      steps: [
        '"Praised" demands a positive connotation.',
        '"Miserly" and "stingy" are negative; "reckless" contradicts careful saving.',
        '"Frugal" carries a positive/respectful nuance of wise restraint.',
      ],
      answer: 'frugal',
    },
  ],
  part10BasicPractice: [
    {
      id: 'vo6-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Select the most natural collocation: "We must ___ close attention to every instruction."',
      options: { A: 'do', B: 'pay', C: 'make', D: 'throw' },
      correctOption: 'B',
      explanation: 'Standard English collocation is "pay attention".',
      estimatedSeconds: 10,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'vo6-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'The treaty marked a ___ turning point in bilateral relations.',
      options: { A: 'historical', B: 'historic', C: 'history', D: 'historically' },
      correctOption: 'B',
      explanation: '"Historic" means momentous/famous in history; "historical" merely means relating to the past.',
      estimatedSeconds: 15,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'vo6-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'Which word best fits a critical tone? "He is so ___ that he refuses to listen to reasoned evidence."',
      options: { A: 'resolute', B: 'steadfast', C: 'obstinate', D: 'persevering' },
      correctOption: 'C',
      explanation: 'Obstinate carries a negative connotation of unreasonable stubbornness, matching "refuses to listen".',
      wrongOptionsNote: 'Resolute, steadfast, and persevering carry positive connotations.',
      estimatedSeconds: 20,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'vo6-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Choose the most precise option: "By ignoring maintenance, the operator ___ severe operational risks."',
      options: { A: 'incurred', B: 'earned', C: 'harvested', D: 'donated' },
      correctOption: 'A',
      explanation: '"Incur" collocates naturally with negative consequences like risks, debts, losses, or penalties.',
      wrongOptionsNote: '"Earned" implies deserved reward; "harvested" and "donated" violate formal register.',
      estimatedSeconds: 20,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Test the Word Pair Aloud Silently',
      method: 'Read just the verb + noun pair (e.g. "lodge a complaint" vs "do a complaint") to catch awkward collocations.',
      whenToUse: 'Cloze Tests and Fill-in-the-Blanks.',
    },
    {
      title: 'Check Praise vs Criticism First',
      method: 'Tag the sentence mood (+) or (−) before choosing among near-synonyms.',
      whenToUse: 'Any sentence-completion question with close synonyms.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Translating Hindi collocations literally ("give an exam", "do a mistake").',
      correction: 'Use standard English collocations: "take/appear for an exam", "make a mistake".',
    },
    {
      mistake: 'Treating "economic" and "economical" as interchangeable.',
      correction: 'Economic = economy-related; economical = cost-saving/efficient.',
    },
  ],
  part17DrillExercises: [
    'Highlight 5 natural verb–noun collocations in any newspaper editorial today.',
    'Write one contrasting pair sentence using: historic/historical and economic/economical.',
  ],
  part18ChapterTest: [
    {
      id: 'vo6-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'The witnesses decided to ___ a formal complaint at the station.',
      options: { A: 'lodge', B: 'do', C: 'pour', D: 'keep' },
      correctOption: 'A',
      explanation: 'Standard collocation: "lodge a complaint".',
      estimatedSeconds: 10,
    },
    {
      id: 'vo6-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Electric buses are more ___ to operate over long urban routes.',
      options: { A: 'economic', B: 'economical', C: 'economics', D: 'economist' },
      correctOption: 'B',
      explanation: '"Economical" means saving money/fuel without waste.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo6-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Choose the best verb: "The committee will ___ an impartial inquiry."',
      options: { A: 'conduct', B: 'construct', C: 'manufacture', D: 'install' },
      correctOption: 'A',
      explanation: '"Conduct an inquiry/investigation" is standard formal usage.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo6-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'The new programme aims to ___ rural unemployment through skill training.',
      options: { A: 'alleviate', B: 'aggravate', C: 'escalate', D: 'ignite' },
      correctOption: 'A',
      explanation: '"Alleviate" means lessen/ease suffering or hardship; the other three worsen the problem.',
      estimatedSeconds: 20,
    },
    {
      id: 'vo6-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Which sentence maintains consistent formal register and precise connotation?',
      options: {
        A: 'The panel scrutinised the audit report thoroughly.',
        B: 'The panel kind of eyeballed the audit report super fast.',
        C: 'The panel got rid of checking the audit stuff.',
        D: 'The panel did a total check-up thing on the report.',
      },
      correctOption: 'A',
      explanation: '"Scrutinised" accurately conveys careful, formal examination.',
      estimatedSeconds: 20,
    },
  ],
  part19RevisionNotes: [
    'Collocations: pay attention, make a mistake, lodge a complaint, incur losses, conduct an inquiry.',
    'Nuance pairs: economic vs economical; historic vs historical; frugal (+) vs miserly (−); resolute (+) vs obstinate (−).',
    'Match formality/register of the sentence when choosing a word.',
  ],
  part20RecommendedNext: {
    title: 'Spelling & Commonly Misspelled Words',
    targetSlug: 'spelling-rules',
    reason: 'Polishes written accuracy and eliminates subtle spelling traps.',
  },
};

export const SPELLING_RULES_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-VO-007',
  slug: 'spelling-rules',
  branch: 'vocabulary',
  branchLabel: 'Vocabulary',
  title: 'Spelling & Commonly Misspelled Words',
  classification: 'supplementary',
  sourceReferences: ['UPSC CDS English Preparation Foundation', 'British Formal Spelling Conventions'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Even when CDS tests vocabulary in MCQs rather than dictation, solid spelling prevents misreading homophones/paronyms and pays off directly in SSB PPDT, TAT, WAT, SRT, and Self-Description writing where rushed misspellings undercut clarity.',
  part2Prerequisites: ['None required — keep a personal list of words you spell hesitantly.'],
  part3LearningObjectives: [
    'Apply core rules: i-before-e (with real exceptions), silent-e drops, and consonant doubling.',
    'Correct the most frequently misspelled formal English words (accommodate, committee, lieutenant, bureaucracy).',
    'Keep British vs American spelling consistent in your own writing.',
  ],
  part4Theory: [
    'Consonant doubling (CVC rule): for a one-syllable word (or word stressed on the final syllable) ending in Consonant-Vowel-Consonant, double the last consonant before a vowel suffix: run → running, begin → beginning, occur → occurred (BUT offer → offering because stress is on the FIRST syllable!).',
    'Silent-e drop rule: drop final silent "-e" before a vowel suffix (write → writing, argue → argument), keep it before a consonant suffix (care → careful, hope → hopeless). Keep "-e" after c/g before -able/-ous to preserve soft sound (noticeable, courageous).',
    'The "i before e" rule works mainly for the long /ee/ sound (believe, chief, achieve) with "c" reversing it (receive, deceive, ceiling). Common exceptions include weird, seize, leisure, foreign, height, ancient.',
  ],
  part5Definitions: [
    {
      term: 'CVC Doubling Rule',
      definition: 'Doubling the final single consonant before adding -ed/-ing when the last syllable is stressed and has a single short vowel.',
      hindiTip: 'अंतिम syllable पर जोर हो तो व्यंजन दोहराते हैं (begin → beginning, occur → occurred)।',
    },
    {
      term: 'Silent Letter',
      definition: 'A letter kept in spelling for historical reasons but not pronounced aloud (e.g., k in knight, p in psychology, b in debt).',
    },
  ],
  part6Concepts: [
    {
      heading: 'Defence & Official Exam Spelling Traps',
      explanation:
        'Master these instantly: Lieutenant (L-i-e-u-t-e-n-a-n-t — "lie you ten ant"), Colonel (sounds like "kernel"), Sergeant, Discipline, Accommodation (double c, double m), Bureaucracy, Committee (double m, double t, double e).',
      hindiTip: 'Lieutenant और Committee की स्पेलिंग SSB लेखन में बहुत काम आती है — इन्हें टुकड़ों में याद रखें।',
    },
    {
      heading: 'Double-Letter Watchlist',
      explanation:
        'accommodate (cc, mm), embarrass (rr, ss), millennium (ll, nn), occasion (cc, single s), necessary (single c, double s — "1 Collar, 2 Socks"), separate (a-r-a-t-e, "there is a RAT in separate").',
    },
    {
      heading: 'British Consistency (Recommended for Indian Exams)',
      explanation:
        'Stay consistent: colour, favour, honour, centre, programme, defence, organisation (British style standard in UPSC/Indian Armed Forces communication).',
    },
  ],
  part7RulesAndStructures: [
    {
      label: 'i before e except after c (for /ee/)',
      structure: 'believe, achieve, relief  |  after c: receive, deceive, perceive',
      correctExample: 'She received the official briefing and believed its findings.',
      incorrectExample: 'She recieved the briefing and beleived its findings.',
    },
    {
      label: 'Dropping vs Keeping Final "-e"',
      structure: 'care + ful = careful | notice + able = noticeable | argue + ment = argument',
      correctExample: 'There was a noticeable improvement in his speed.',
      incorrectExample: 'There was a noticable improvement in his speed.',
    },
  ],
  part8Exceptions: [
    {
      title: 'Classic "i before e" Exceptions',
      detail: 'Memorise as a single line: "Weird foreigners seize leisure at great height in ancient science."',
      example: 'Seize, weird, leisure, foreign, height, ancient, science.',
    },
    {
      title: 'Unstressed Final Syllables Do NOT Double',
      detail: 'Because the stress is NOT on the last syllable, "benefit" → benefited (single t) and "target" → targeted (single t).',
      example: 'The plan benefited thousands of rural students.',
    },
  ],
  part9SolvedExamples: [
    {
      title: 'Applying the doubling rule',
      prompt: 'Choose the right spelling: "refer" + "-ed" vs "offer" + "-ed".',
      steps: [
        '"reFER" is stressed on the final syllable → double the r → referred.',
        '"OFfer" is stressed on the first syllable → single r → offered.',
      ],
      answer: 'referred / offered',
    },
  ],
  part10BasicPractice: [
    {
      id: 'vo7-b1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Select the CORRECTLY spelled word:',
      options: { A: 'Seperate', B: 'Separate', C: 'Seperete', D: 'Separet' },
      correctOption: 'B',
      explanation: 'Separate has "a-r-a" in the middle ("there is a rat in separate").',
      estimatedSeconds: 10,
    },
  ],
  part11IntermediatePractice: [
    {
      id: 'vo7-i1',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Select the CORRECTLY spelled word:',
      options: { A: 'Necessery', B: 'Necesary', C: 'Necessary', D: 'Neccessary' },
      correctOption: 'C',
      explanation: 'Necessary has 1 C and 2 S\'s (memory hook: 1 collar, 2 socks).',
      estimatedSeconds: 10,
    },
  ],
  part12AdvancedPractice: [
    {
      id: 'vo7-a1',
      difficulty: 'advanced',
      origin: 'original_practice',
      stem: 'Select the CORRECTLY spelled word:',
      options: { A: 'Accomodate', B: 'Acommodate', C: 'Accommodate', D: 'Acomodate' },
      correctOption: 'C',
      explanation: 'Accommodate takes both double C and double M.',
      estimatedSeconds: 15,
    },
  ],
  part13CdsLevelPractice: [
    {
      id: 'vo7-c1',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Which option contains the CORRECT spelling of ALL three formal words?',
      options: {
        A: 'Lieutenant, Bureaucracy, Occurred',
        B: 'Leutenant, Burocracy, Occured',
        C: 'Lieutenant, Bureacracy, Occured',
        D: 'Lieutanant, Bureaucracy, Occurred',
      },
      correctOption: 'A',
      explanation: 'All three follow exact formal spelling: Lieutenant, Bureaucracy, Occurred (double r).',
      estimatedSeconds: 20,
    },
  ],
  part14VerifiedPyqsNote:
    'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    {
      title: 'Syllable Chunking',
      method: 'Split long words visually into syllables: bu-reau-cra-cy, lie-u-ten-ant, com-mit-tee.',
      whenToUse: 'Learning SSB & official defence vocabulary.',
    },
    {
      title: 'Personal Error Log',
      method: 'Write any misspelled word 3 times correctly in your revision notebook — never keep re-reading the wrong spelling.',
      whenToUse: 'Weekly review.',
    },
  ],
  part16CommonMistakes: [
    {
      mistake: 'Writing "definately" instead of "definitely".',
      correction: 'Root is "finite" → de-FINITE-ly.',
    },
    {
      mistake: 'Adding a double R to "occasion" or a single R to "occurred".',
      correction: 'Occasion = 2 C, 1 S. Occurred = 2 C, 2 R.',
    },
  ],
  part17DrillExercises: [
    'Cover the screen and write from memory: accommodate, bureaucracy, committee, definitely, lieutenant, millennium, noticeable, privilege, rhythm, vacuum.',
  ],
  part18ChapterTest: [
    {
      id: 'vo7-t1',
      difficulty: 'basic',
      origin: 'original_practice',
      stem: 'Choose the correct spelling:',
      options: { A: 'Recieve', B: 'Receive', C: 'Receve', D: 'Recive' },
      correctOption: 'B',
      explanation: 'After "c" with /ee/ sound: e before i → receive.',
      estimatedSeconds: 10,
    },
    {
      id: 'vo7-t2',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Choose the correct spelling:',
      options: { A: 'Definately', B: 'Definetly', C: 'Definitely', D: 'Definatly' },
      correctOption: 'C',
      explanation: 'Derived from "finite" → definitely.',
      estimatedSeconds: 10,
    },
    {
      id: 'vo7-t3',
      difficulty: 'intermediate',
      origin: 'original_practice',
      stem: 'Choose the correct spelling for the past tense of "occur":',
      options: { A: 'Occured', B: 'Occurred', C: 'Ocured', D: 'Ocurred' },
      correctOption: 'B',
      explanation: 'Final syllable stressed (-CUR) → double the r → occurred.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo7-t4',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Choose the correct spelling:',
      options: { A: 'Embarass', B: 'Embarras', C: 'Embarrass', D: 'Embaras' },
      correctOption: 'C',
      explanation: 'Embarrass takes double R and double S.',
      estimatedSeconds: 15,
    },
    {
      id: 'vo7-t5',
      difficulty: 'cds_level',
      origin: 'original_practice',
      stem: 'Choose the correct spelling:',
      options: { A: 'Previlege', B: 'Privilage', C: 'Privilege', D: 'Priviledge' },
      correctOption: 'C',
      explanation: 'Privilege has NO "d" — it is pri-vi-lege.',
      estimatedSeconds: 15,
    },
  ],
  part19RevisionNotes: [
    'Hooks: necessary (1 C, 2 S), separate (a-r-a), definitely (finite), privilege (no d).',
    'Double letters: accommodate (cc, mm), embarrass (rr, ss), committee (mm, tt, ee), occurred (cc, rr).',
    'Defence terms: Lieutenant, Colonel, Sergeant, Discipline, Defence (British).',
  ],
  part20RecommendedNext: {
    title: 'Spotting Errors',
    targetSlug: 'spotting-errors',
    reason: 'Transitions cleanly from Grammar & Vocabulary foundations into core CDS scoring sections.',
  },
};
