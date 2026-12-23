import type { EnglishChapterContent } from '../englishTypes.js';

export const VERBS_TENSES_SVA_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-GR-003',
  slug: 'verbs-tenses-sva',
  branch: 'grammar',
  branchLabel: 'Grammar',
  title: 'Verbs, Tenses & Subject-Verb Agreement',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Reference Grammar (Wren & Martin / Murphy)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction: 'Subject-Verb Agreement (SVA) and Tense sequence together account for a large share of CDS Spotting Errors and Sentence Improvement questions. Master the subject finder and timeline rules first—everything else gets easier.',
  part2Prerequisites: ['Parts of Speech Overview (ENG-GR-001).'],
  part3LearningObjectives: ['Match singular/plural verbs accurately to the TRUE subject (ignoring intervening phrases).', 'Use since vs for and past-perfect sequences accurately.', 'Apply nearest-subject and first-subject agreement rules cleanly.'],
  part4Theory: [
    'A singular subject takes a singular verb (writes, is, has, was); a plural subject takes a plural verb (write, are, have, were). Always strip prepositional phrases (of, with, along with, in addition to) to locate the real head subject.',
    'Connectors "as well as", "along with", "together with", "accompanied by", and "in addition to" attach the verb to the FIRST subject. Correlative connectors "either...or", "neither...nor", and "not only...but also" attach the verb to the NEAREST subject.',
    'Time-marker harmony: use "since" with a starting point (since 2020, since Monday) and "for" with a duration (for 5 years, for two hours), usually with Present Perfect or Present Perfect Continuous.',
    'When two past actions occur sequentially, the EARLIER action takes Past Perfect (had + V3) and the LATER action takes Simple Past (V2).',
  ],
  part5Definitions: [
    { term: 'Subject-Verb Agreement', definition: 'Grammatical matching of verb number and person with its head subject.', hindiTip: 'सब्जेक्ट (कर्ता) एकवचन हो तो क्रिया भी एकवचन, बहुवचन हो तो क्रिया बहुवचन।' },
    { term: 'Past Perfect (had + V3)', definition: 'Tense denoting an action completed before another past action.', hindiTip: 'भूतकाल में दो कार्यों में जो पहले पूरा हुआ, वहाँ had + V3 लगता है।' },
  ],
  part6Concepts: [
    { heading: 'One of + Plural Noun + Singular Verb', explanation: 'In "One of the cadets is absent", the head subject is "One" (singular), NOT "cadets".', hindiTip: 'कई में से "एक" — इसलिए क्रिया एकवचन (is/has/was) आती है।' },
    { heading: 'Each / Every / Either / Neither', explanation: 'When used as subjects (alone or before singular nouns), they always take a singular verb.' },
  ],
  part7RulesAndStructures: [
    {
      label: 'Along with / As well as',
      structure: 'Subject₁ + along with / as well as + Subject₂ + Verb(agrees with S₁)',
      correctExample: 'The captain, along with his soldiers, is ready.',
      incorrectExample: 'The captain, along with his soldiers, are ready.',
      hindiTip: 'पहले कर्ता (captain) के अनुसार क्रिया चुनें।',
    },
    {
      label: 'Neither...nor / Either...or',
      structure: 'Neither + S₁ + nor + S₂ + Verb(agrees with S₂ / nearest)',
      correctExample: 'Neither the officer nor the cadets were late.',
      incorrectExample: 'Neither the officer nor the cadets was late.',
      hindiTip: 'क्रिया के सबसे पास वाले कर्ता (cadets) के अनुसार क्रिया लगाएँ।',
    },
    {
      label: 'Past Perfect Sequence',
      structure: 'Earlier action: had + V3 | Later action: V2',
      correctExample: 'The train had left before we reached the station.',
      incorrectExample: 'The train left before we had reached the station.',
    },
  ],
  part8Exceptions: [
    { title: 'A number of vs The number of', detail: '"A number of" means "many" (plural verb), while "The number of" refers to a single count (singular verb).', example: 'A number of cadets ARE running. / The number of cadets IS forty.' },
    { title: 'Two Nouns Forming One Idea', detail: 'Joined pairs expressing a single dish/concept take a singular verb.', example: 'Bread and butter IS his usual breakfast.' },
    { title: 'Universal Truths in Indirect/Past Context', detail: 'Past reporting verbs do NOT shift timeless scientific truths to past tense.', example: 'The teacher said that the earth revolves around the sun.' },
  ],
  part9SolvedExamples: [
    {
      title: 'Spotting SVA with intervening phrase',
      prompt: 'Choose the correct verb: "The quality of the rifles (is / are) checked daily."',
      steps: ['Remove prepositional phrase "of the rifles".', 'Head subject is "The quality" (singular).', 'Select singular verb "is".'],
      answer: 'is',
    },
    {
      title: 'Since vs For with Present Perfect',
      prompt: 'Fix: "He is preparing for CDS since two years."',
      steps: ['"Two years" is a duration → use "for", not "since".', 'Ongoing action from past to present → use "has been preparing".'],
      answer: 'He has been preparing for CDS for two years.',
    },
  ],
  part10BasicPractice: [
    { id: 'eng-tense-b1', difficulty: 'basic', origin: 'original_practice', stem: 'Each of the candidates ___ given an identity badge.', options: { A: 'were', B: 'are', C: 'was', D: 'have been' }, correctOption: 'C', explanation: '"Each" is singular and takes the singular verb "was".', wrongOptionsNote: 'A, B, D are plural verbs wrongly matched to "candidates".', estimatedSeconds: 20 },
  ],
  part11IntermediatePractice: [
    { id: 'eng-tense-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'Neither the coach nor the players ___ happy with the delay.', options: { A: 'was', B: 'is', C: 'were', D: 'has been' }, correctOption: 'C', explanation: 'With "neither...nor", the verb agrees with the nearest subject ("players", plural) → "were".', estimatedSeconds: 20 },
  ],
  part12AdvancedPractice: [
    { id: 'eng-tense-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'It is high time that the committee ___ the final schedule.', options: { A: 'publishes', B: 'published', C: 'will publish', D: 'has published' }, correctOption: 'B', explanation: 'After "It is high time + subject", English requires the Simple Past subjunctive form (V2): "published".', estimatedSeconds: 30 },
  ],
  part13CdsLevelPractice: [
    { id: 'eng-tense-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'Identify the error: (A) The number of applicants / (B) opting for the Academy / (C) have increased sharply / (D) No error.', options: { A: 'A', B: 'B', C: 'C', D: 'D' }, correctOption: 'C', explanation: '"The number of..." takes a singular verb → "has increased sharply".', estimatedSeconds: 30 },
  ],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are original practice items labeled accordingly.',
  part15Shortcuts: [
    { title: 'Bracket Out "of ..." Phrases', method: 'Mentally cross out every phrase starting with "of / with / along with" to see the true subject beside the verb.', whenToUse: 'Any long CDS Spotting Errors sentence.' },
  ],
  part16CommonMistakes: [
    { mistake: 'Using "since" with durations like "since 3 hours".', correction: 'Use "for 3 hours"; use "since" only for starting points (since 3 PM, since 2022).' },
    { mistake: 'Using "did not + V2" (e.g. "did not went").', correction: 'Always use base verb V1 after did/does/do: "did not go".' },
  ],
  part17DrillExercises: [
    'Rewrite 5 sentences substituting "as well as" and "neither...nor" and check verb agreement.',
    'Write 3 Past Perfect + Simple Past sequence sentences using "before" and "after".',
  ],
  part18ChapterTest: [
    { id: 'eng-tense-t1', difficulty: 'basic', origin: 'original_practice', stem: 'One of my friends ___ selected for IMA.', options: { A: 'have been', B: 'were', C: 'has been', D: 'are' }, correctOption: 'C', explanation: 'Head subject is "One" (singular) → "has been".', estimatedSeconds: 20 },
    { id: 'eng-tense-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'The General, accompanied by his aides, ___ inspecting the camp.', options: { A: 'are', B: 'were', C: 'is', D: 'have been' }, correctOption: 'C', explanation: '"accompanied by" does not pluralise the subject; agrees with "The General" (singular).', estimatedSeconds: 20 },
    { id: 'eng-tense-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'She has been working in Dehradun ___ 2021.', options: { A: 'for', B: 'from', C: 'since', D: 'by' }, correctOption: 'C', explanation: '2021 is a fixed point in time → "since".', estimatedSeconds: 15 },
    { id: 'eng-tense-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'By the time the rescue team arrived, the floodwaters ___.', options: { A: 'recede', B: 'had receded', C: 'have receded', D: 'will recede' }, correctOption: 'B', explanation: 'Earlier of two past actions takes Past Perfect: "had receded".', estimatedSeconds: 25 },
    { id: 'eng-tense-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'Slow and steady ___ the race.', options: { A: 'win', B: 'wins', C: 'are winning', D: 'have won' }, correctOption: 'B', explanation: 'Two words representing one unified idea take a singular verb ("wins").', estimatedSeconds: 15 },
  ],
  part19RevisionNotes: [
    'along with / as well as → verb matches S₁.',
    'either...or / neither...nor → verb matches nearest subject.',
    'The number of + plural noun + SINGULAR verb; A number of + plural noun + PLURAL verb.',
    'It is high time + subject + V2.',
  ],
  part20RecommendedNext: { title: 'Prepositions, Conjunctions & Interjections', targetSlug: 'prepositions-conjunctions', reason: 'Completes the two highest-frequency CDS Grammar error zones.' },
};

export const PREPOSITIONS_CONJUNCTIONS_CHAPTER: EnglishChapterContent = {
  syllabusCode: 'ENG-GR-006',
  slug: 'prepositions-conjunctions',
  branch: 'grammar',
  branchLabel: 'Grammar',
  title: 'Prepositions, Conjunctions & Interjections',
  classification: 'official',
  sourceReferences: ['UPSC CDS Official English Syllabus', 'Standard Reference Grammar'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction: 'Fixed prepositions (senior TO, prefer X TO Y, abstain FROM) and paired correlative conjunctions (scarcely...when, no sooner...than, although...yet) are staple CDS traps.',
  part2Prerequisites: ['Parts of Speech Overview (ENG-GR-001).'],
  part3LearningObjectives: ['Choose accurate prepositions of time, place, and fixed verb/adjective pairings.', 'Eliminate redundant/mismatched correlative conjunction pairs.', 'Recognise the noun/verb difference between "despite" and "in spite of".'],
  part4Theory: [
    'Time prepositions follow a neat zoom pyramid: "at" for exact clock times (at 6 AM), "on" for days/dates (on Monday, on 15 August), and "in" for months/years/seasons (in 2027, in May).',
    'Certain verbs never take a preposition in active voice: discuss, describe, emphasise, enter (a room), comprise, resemble, await, attack. ("Discuss about" and "comprise of" are classic errors!)',
    'Correlative conjunctions must stay strictly paired AND maintain parallelism: Not only...but also, Both...and, Neither...nor, Either...or, No sooner...than, Hardly/Scarcely...when.',
  ],
  part5Definitions: [
    { term: 'Preposition', definition: 'Word showing time, place, direction, or logical link before a noun/pronoun/gerund.', hindiTip: 'संज्ञा/सर्वनाम से पहले जुड़कर समय, स्थान या संबंध बताता है।' },
    { term: 'Correlative Conjunction', definition: 'Paired connector joining grammatically equal elements (e.g. both...and).' },
  ],
  part6Concepts: [
    { heading: 'Despite vs In spite of', explanation: 'Never write "despite of". Use EITHER "despite + noun" OR "in spite of + noun".', hindiTip: 'despite के बाद "of" कभी नहीं लगता।' },
    { heading: 'Between vs Among', explanation: 'Use "between" for two entities (or distinct pairwise relationships) and "among" for three or more collective entities.' },
  ],
  part7RulesAndStructures: [
    { label: 'No sooner...than', structure: 'No sooner + had/did + S + V... + than + clause', correctExample: 'No sooner had he reached than it rained.', incorrectExample: 'No sooner had he reached when it rained.' },
    { label: 'Hardly / Scarcely...when', structure: 'Hardly/Scarcely + had + S + V3 + when + clause', correctExample: 'Hardly had I left when the phone rang.', incorrectExample: 'Hardly had I left than the phone rang.' },
    { label: 'Senior / Junior / Prefer', structure: 'Latin comparative adjective / prefer + TO (never THAN)', correctExample: 'She prefers tea to coffee.', incorrectExample: 'She prefers tea than coffee.' },
  ],
  part8Exceptions: [
    { title: 'Die OF vs Die FROM vs Die FOR', detail: 'Die OF a disease (malaria); die FROM an external cause/wound/overwork; die FOR a noble cause/country.', example: 'He died OF pneumonia / FROM exhaustion / FOR the nation.' },
    { title: 'Angry WITH vs Angry AT', detail: 'Angry WITH a person; angry AT a situation/behaviour.', example: 'The officer was angry WITH the cadet AT his carelessness.' },
  ],
  part9SolvedExamples: [
    { title: 'Eliminating redundant preposition', prompt: 'Fix: "They discussed about the mission in detail."', steps: ['"Discuss" is transitive and already contains the sense of "about".', 'Remove "about".'], answer: 'They discussed the mission in detail.' },
  ],
  part10BasicPractice: [
    { id: 'eng-pc-b1', difficulty: 'basic', origin: 'original_practice', stem: 'The examination begins ___ 9:00 AM ___ Sunday.', options: { A: 'in, on', B: 'at, on', C: 'on, at', D: 'at, in' }, correctOption: 'B', explanation: 'Exact time uses "at"; day of week uses "on".', estimatedSeconds: 15 },
  ],
  part11IntermediatePractice: [
    { id: 'eng-pc-i1', difficulty: 'intermediate', origin: 'original_practice', stem: 'No sooner did the whistle blow ___ the cadets sprinted.', options: { A: 'when', B: 'then', C: 'than', D: 'that' }, correctOption: 'C', explanation: '"No sooner" pairs strictly with "than" (not "then" or "when").', estimatedSeconds: 15 },
  ],
  part12AdvancedPractice: [
    { id: 'eng-pc-a1', difficulty: 'advanced', origin: 'original_practice', stem: 'He is senior ___ me ___ three years.', options: { A: 'than, by', B: 'to, by', C: 'to, with', D: 'from, by' }, correctOption: 'B', explanation: 'Latin comparatives (senior, junior, superior, prior) take "to"; difference takes "by".', estimatedSeconds: 20 },
  ],
  part13CdsLevelPractice: [
    { id: 'eng-pc-c1', difficulty: 'cds_level', origin: 'original_practice', stem: 'Spot the error: (A) Despite of heavy rain / (B) the parade continued / (C) on schedule / (D) No error.', options: { A: 'A', B: 'B', C: 'C', D: 'D' }, correctOption: 'A', explanation: 'Never write "Despite of"—use "Despite heavy rain" or "In spite of heavy rain".', estimatedSeconds: 20 },
  ],
  part14VerifiedPyqsNote: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original practice items.',
  part15Shortcuts: [
    { title: 'Paired-Word Reflex', method: 'When you see "no sooner", scan instantly for "than". When you see "hardly/scarcely", scan for "when". When you see "lest", scan for "should" (never "not").', whenToUse: 'Spotting Errors & Fill in the Blanks.' },
  ],
  part16CommonMistakes: [
    { mistake: 'Using "lest...should not".', correction: '"Lest" is already negative: "Walk carefully lest you should fall."' },
    { mistake: 'Writing "comprise of" in active voice.', correction: 'Active: "The squad comprises ten soldiers" (or passive: "is comprised of").' },
  ],
  part17DrillExercises: ['Write 10 fixed-preposition sentences (abide by, abstain from, comply with, accuse of, fond of).'],
  part18ChapterTest: [
    { id: 'eng-pc-t1', difficulty: 'basic', origin: 'original_practice', stem: 'He abstains ___ alcohol strictly.', options: { A: 'of', B: 'from', C: 'with', D: 'to' }, correctOption: 'B', explanation: 'Fixed pairing: abstain FROM.', estimatedSeconds: 15 },
    { id: 'eng-pc-t2', difficulty: 'intermediate', origin: 'original_practice', stem: 'Scarcely had we stepped out ___ it began to hail.', options: { A: 'than', B: 'then', C: 'when', D: 'while' }, correctOption: 'C', explanation: 'Scarcely/hardly pairs strictly with "when".', estimatedSeconds: 15 },
    { id: 'eng-pc-t3', difficulty: 'intermediate', origin: 'original_practice', stem: 'The captain is blind ___ his own faults.', options: { A: 'with', B: 'in', C: 'to', D: 'of' }, correctOption: 'C', explanation: 'Blind IN one eye (literal); blind TO faults (figurative).', estimatedSeconds: 20 },
    { id: 'eng-pc-t4', difficulty: 'cds_level', origin: 'original_practice', stem: 'Work diligently lest you ___ fail.', options: { A: 'will not', B: 'should not', C: 'should', D: 'may not' }, correctOption: 'C', explanation: '"Lest" carries negative force and pairs with "should" (never "not").', estimatedSeconds: 20 },
    { id: 'eng-pc-t5', difficulty: 'cds_level', origin: 'original_practice', stem: 'She congratulated him ___ his selection.', options: { A: 'for', B: 'on', C: 'over', D: 'at' }, correctOption: 'B', explanation: 'Fixed pairing: congratulate someone ON something.', estimatedSeconds: 15 },
  ],
  part19RevisionNotes: ['No sooner...than; Hardly/Scarcely...when; Lest...should.', 'Never: despite of, discuss about, comprise of, senior than.', 'At (time), On (day/date), In (month/year).'],
  part20RecommendedNext: { title: 'Synonyms & Antonyms', targetSlug: 'synonyms-and-antonyms', reason: 'Expands into the CDS Vocabulary branch.' },
};
