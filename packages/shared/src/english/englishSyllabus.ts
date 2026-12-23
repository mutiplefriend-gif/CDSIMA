export type EnglishBranchId = 'grammar' | 'vocabulary' | 'usage' | 'comprehension';

export type EnglishClassification = 'official' | 'supplementary';

export type EnglishChapterStatus = 'authored' | 'planned';

export interface EnglishChapterInventoryItem {
  syllabusCode: string;
  slug: string;
  branch: EnglishBranchId;
  branchLabel: string;
  title: string;
  classification: EnglishClassification;
  status: EnglishChapterStatus;
  level: 'foundation' | 'intermediate' | 'cds_level';
  prerequisites: string[];
  subtopics: string[];
  estimatedMinutes: number;
  summary: string;
}

export const ENGLISH_BRANCHES: readonly { id: EnglishBranchId; label: string; description: string }[] = [
  {
    id: 'grammar',
    label: 'Grammar',
    description: 'Core sentence rules, parts of speech, tenses, agreement, voice, speech, clauses & punctuation.',
  },
  {
    id: 'vocabulary',
    label: 'Vocabulary',
    description: 'Synonyms, antonyms, idioms, phrasal verbs, roots, confusing words & spellings.',
  },
  {
    id: 'usage',
    label: 'Sentence & Usage Skills',
    description: 'Spotting errors, sentence improvement, fill-in-blanks, PQRS ordering & cloze tests.',
  },
  {
    id: 'comprehension',
    label: 'Reading & Comprehension',
    description: 'Passage analysis, main idea, inference, tone, vocabulary-in-context & conclusions.',
  },
] as const;

/**
 * Official UPSC CDS English syllabus is stated broadly as:
 * "understanding of English and workmanlike use of words."
 * Chapters testing core exam formats are marked 'official'; supporting foundations
 * are marked 'supplementary'.
 */
export const ENGLISH_CHAPTER_INVENTORY: readonly EnglishChapterInventoryItem[] = [
  // Grammar (12)
  { syllabusCode: 'ENG-GR-001', slug: 'parts-of-speech', branch: 'grammar', branchLabel: 'Grammar', title: 'Parts of Speech Overview', classification: 'supplementary', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['8 parts of speech', 'Functional word shifts'], estimatedMinutes: 45, summary: 'Recognising how words function as nouns, verbs, modifiers, connectors, or interjections.' },
  { syllabusCode: 'ENG-GR-002', slug: 'nouns-and-pronouns', branch: 'grammar', branchLabel: 'Grammar', title: 'Nouns & Pronouns', classification: 'official', status: 'authored', level: 'foundation', prerequisites: ['ENG-GR-001'], subtopics: ['Countable/uncountable', 'Case', 'Relative pronouns', 'Antecedent agreement'], estimatedMinutes: 60, summary: 'Plural traps, collective nouns, reflexive/relative pronouns, and pronoun-antecedent clarity.' },
  { syllabusCode: 'ENG-GR-003', slug: 'verbs-tenses-sva', branch: 'grammar', branchLabel: 'Grammar', title: 'Verbs, Tenses & Subject-Verb Agreement', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-GR-001'], subtopics: ['All 12 tenses', 'Sequence of tenses', 'SVA rules', 'Collective/compound subjects'], estimatedMinutes: 105, summary: 'Backbone of CDS Spotting Errors: tense timelines, since/for, and tricky SVA rules.' },
  { syllabusCode: 'ENG-GR-004', slug: 'adjectives-adverbs-degrees', branch: 'grammar', branchLabel: 'Grammar', title: 'Adjectives, Adverbs & Degrees of Comparison', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['ENG-GR-001'], subtopics: ['Positive/comparative/superlative', 'Few/little/much/many', 'Inversion with negative adverbs'], estimatedMinutes: 60, summary: 'Modifier placement, double-comparative errors, and Latin adjectives (senior/junior + to).' },
  { syllabusCode: 'ENG-GR-005', slug: 'articles-and-determiners', branch: 'grammar', branchLabel: 'Grammar', title: 'Articles & Determiners', classification: 'official', status: 'authored', level: 'foundation', prerequisites: ['ENG-GR-002'], subtopics: ['A/an/the', 'Zero article', 'Some/any/each/every'], estimatedMinutes: 50, summary: 'Sound-based a/an usage, definite article rules, and zero-article omissions.' },
  { syllabusCode: 'ENG-GR-006', slug: 'prepositions-conjunctions', branch: 'grammar', branchLabel: 'Grammar', title: 'Prepositions, Conjunctions & Interjections', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-GR-001'], subtopics: ['Fixed prepositions', 'Time/place prepositions', 'Correlative pairs', 'Subordinating connectors'], estimatedMinutes: 90, summary: 'High-frequency CDS preposition traps and correlative pairs (not only...but also, scarcely...when).' },
  { syllabusCode: 'ENG-GR-007', slug: 'active-passive-voice', branch: 'grammar', branchLabel: 'Grammar', title: 'Active & Passive Voice', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['ENG-GR-003'], subtopics: ['Tense transformations', 'Imperatives', 'Modals in passive'], estimatedMinutes: 60, summary: 'Converting transitive verbs accurately across tenses without altering meaning.' },
  { syllabusCode: 'ENG-GR-008', slug: 'direct-indirect-speech', branch: 'grammar', branchLabel: 'Grammar', title: 'Direct & Indirect Speech', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['ENG-GR-003'], subtopics: ['Backshift rules', 'Pronoun/time changes', 'Questions & commands'], estimatedMinutes: 60, summary: 'Reporting statements, questions, requests, and universal truths.' },
  { syllabusCode: 'ENG-GR-009', slug: 'modals-and-conditionals', branch: 'grammar', branchLabel: 'Grammar', title: 'Modals & Conditional Sentences', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-GR-003'], subtopics: ['Can/could/may/might/should/must', 'Zero/1st/2nd/3rd conditionals', 'Subjunctive were'], estimatedMinutes: 60, summary: 'Modal nuance and if-clause tense harmony (If I had..., I would have...).' },
  { syllabusCode: 'ENG-GR-010', slug: 'clauses-phrases-tags', branch: 'grammar', branchLabel: 'Grammar', title: 'Clauses, Phrases & Question Tags', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['ENG-GR-006'], subtopics: ['Independent/dependent clauses', 'Noun/adj/adv clauses', 'Question tag polarity'], estimatedMinutes: 50, summary: 'Sentence structure anatomy and positive/negative question tag rules.' },
  { syllabusCode: 'ENG-GR-011', slug: 'non-finite-verbs', branch: 'grammar', branchLabel: 'Grammar', title: 'Non-finite Verbs (Gerunds, Infinitives & Participles)', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-GR-003'], subtopics: ['Bare infinitive', 'Gerund after prepositions', 'Dangling participles'], estimatedMinutes: 60, summary: 'Choosing to+V1 vs V-ing and eliminating dangling participle errors.' },
  { syllabusCode: 'ENG-GR-012', slug: 'parallelism-punctuation', branch: 'grammar', branchLabel: 'Grammar', title: 'Sentence Structure, Parallelism & Punctuation', classification: 'supplementary', status: 'authored', level: 'intermediate', prerequisites: ['ENG-GR-010'], subtopics: ['Parallel lists', 'Run-ons & fragments', 'Comma/semicolon/apostrophe'], estimatedMinutes: 45, summary: 'Balancing coordinated structures and avoiding comma-splice/apostrophe mistakes.' },

  // Vocabulary (7)
  { syllabusCode: 'ENG-VO-001', slug: 'synonyms-and-antonyms', branch: 'vocabulary', branchLabel: 'Vocabulary', title: 'Synonyms & Antonyms', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: [], subtopics: ['Contextual synonyms', 'Contextual antonyms', 'Tone polarity', 'Elimination'], estimatedMinutes: 75, summary: 'Mastering contextual CDS Synonyms & Antonyms through roots, tone, and sentence clues.' },
  { syllabusCode: 'ENG-VO-002', slug: 'one-word-substitution', branch: 'vocabulary', branchLabel: 'Vocabulary', title: 'One-Word Substitution', classification: 'supplementary', status: 'authored', level: 'intermediate', prerequisites: [], subtopics: ['People & beliefs', 'Governance terms', 'Phobias/manias'], estimatedMinutes: 60, summary: 'Compact precise vocabulary replacing lengthy descriptive phrases.' },
  { syllabusCode: 'ENG-VO-003', slug: 'idioms-phrases-phrasal-verbs', branch: 'vocabulary', branchLabel: 'Vocabulary', title: 'Idioms, Phrases & Phrasal Verbs', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-GR-006'], subtopics: ['Figurative idioms', 'High-yield phrasal verbs', 'Literal traps'], estimatedMinutes: 75, summary: 'Decoding non-literal CDS idioms and preposition-driven phrasal verbs accurately.' },
  { syllabusCode: 'ENG-VO-004', slug: 'confusing-words-homophones', branch: 'vocabulary', branchLabel: 'Vocabulary', title: 'Confusing Words, Homonyms & Homophones', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: [], subtopics: ['Affect/effect', 'Accept/except', 'Principal/principle', 'Stationary/stationery'], estimatedMinutes: 50, summary: 'High-frequency look-alike and sound-alike word pairs tested in usage.' },
  { syllabusCode: 'ENG-VO-005', slug: 'roots-prefixes-suffixes', branch: 'vocabulary', branchLabel: 'Vocabulary', title: 'Word Formation: Root Words, Prefixes & Suffixes', classification: 'supplementary', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Latin/Greek roots', 'Negative prefixes', 'Part-of-speech suffixes'], estimatedMinutes: 60, summary: 'Decoding unfamiliar words structurally instead of rote memorising isolated lists.' },
  { syllabusCode: 'ENG-VO-006', slug: 'contextual-vocabulary', branch: 'vocabulary', branchLabel: 'Vocabulary', title: 'Contextual Vocabulary & Word Usage', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-VO-001'], subtopics: ['Collocations', 'Nuance precision', 'Register/formality'], estimatedMinutes: 50, summary: 'Selecting the exact right word based on collocation and surrounding context.' },
  { syllabusCode: 'ENG-VO-007', slug: 'spelling-rules', branch: 'vocabulary', branchLabel: 'Vocabulary', title: 'Spelling & Commonly Misspelled Words', classification: 'supplementary', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['i-before-e exceptions', 'Double consonants', 'Silent letters'], estimatedMinutes: 35, summary: 'Practical spelling patterns and frequently misspelled formal English words.' },

  // Sentence & Usage Skills (7)
  { syllabusCode: 'ENG-US-001', slug: 'spotting-errors', branch: 'usage', branchLabel: 'Sentence & Usage Skills', title: 'Spotting Errors', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-GR-003', 'ENG-GR-006'], subtopics: ['A/B/C/D scan method', 'SVA/tense/preposition traps', 'No Error checks'], estimatedMinutes: 90, summary: 'Systematic 5-point error-scan checklist for CDS Spotting Errors questions.' },
  { syllabusCode: 'ENG-US-002', slug: 'sentence-improvement', branch: 'usage', branchLabel: 'Sentence & Usage Skills', title: 'Sentence Improvement & Correction', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-US-001'], subtopics: ['Conciseness', 'Redundancy', 'Idiomatic replacement'], estimatedMinutes: 60, summary: 'Comparing candidate replacements cleanly without changing intended meaning.' },
  { syllabusCode: 'ENG-US-003', slug: 'fill-in-blanks-completion', branch: 'usage', branchLabel: 'Sentence & Usage Skills', title: 'Fill in the Blanks & Sentence Completion', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['ENG-GR-006', 'ENG-VO-001'], subtopics: ['Contrast/cause cues', 'Preposition blanks', 'Double blanks'], estimatedMinutes: 60, summary: 'Using grammar slots and logical pivot words (although, hence, despite).' },
  { syllabusCode: 'ENG-US-004', slug: 'ordering-words-sentences', branch: 'usage', branchLabel: 'Sentence & Usage Skills', title: 'Ordering of Words (PQRS) & Sentences (S1–S6)', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-GR-010'], subtopics: ['Mandatory pairs', 'Pronoun/article links', 'Chronology', 'S1–S6 anchors'], estimatedMinutes: 90, summary: 'Mastering both PQRS word-ordering and S1–S6 paragraph-ordering puzzles using anchor pairs.' },
  { syllabusCode: 'ENG-US-005', slug: 'para-jumbles', branch: 'usage', branchLabel: 'Sentence & Usage Skills', title: 'Para-jumbles & Sentence Rearrangement', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-US-004'], subtopics: ['Opening sentence tests', 'Transition connectors', 'Concluding markers'], estimatedMinutes: 60, summary: 'Building paragraph flow rapidly from discourse markers and idea progression.' },
  { syllabusCode: 'ENG-US-006', slug: 'cloze-tests', branch: 'usage', branchLabel: 'Sentence & Usage Skills', title: 'Cloze Tests (Selecting Words in Passage)', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-US-003'], subtopics: ['Passage gist first', 'Collocation clues', 'Consistent tense/tone'], estimatedMinutes: 60, summary: 'Reading full passages before plugging blanks so meaning, tone, and grammar align.' },
  { syllabusCode: 'ENG-US-007', slug: 'error-analysis-revision', branch: 'usage', branchLabel: 'Sentence & Usage Skills', title: 'Error Notebook & Revision Habits', classification: 'supplementary', status: 'authored', level: 'foundation', prerequisites: [], subtopics: ['Tracking repeat grammar slips', 'Daily editorial reading', 'Timed review'], estimatedMinutes: 30, summary: 'Structured self-review loop to turn wrong attempts into permanent accuracy gains.' },

  // Reading & Comprehension (4)
  { syllabusCode: 'ENG-RC-001', slug: 'rc-fundamentals-main-idea', branch: 'comprehension', branchLabel: 'Reading & Comprehension', title: 'Reading Comprehension Fundamentals & Main Idea', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: [], subtopics: ['Active skimming', 'Paragraph mapping', 'Main idea vs detail', 'Fact-based items'], estimatedMinutes: 75, summary: 'Eliminating extreme/off-scope traps and extracting central ideas accurately under time pressure.' },
  { syllabusCode: 'ENG-RC-002', slug: 'inference-tone-purpose', branch: 'comprehension', branchLabel: 'Reading & Comprehension', title: 'Inference, Tone & Author Purpose', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-RC-001'], subtopics: ['Valid inference vs assumption', 'Analytical/ironic/objective tones', 'Author intent'], estimatedMinutes: 75, summary: 'Distinguishing strictly supported inferences from unsupported leaps and recognising passage tone.' },
  { syllabusCode: 'ENG-RC-003', slug: 'vocab-in-context-rc', branch: 'comprehension', branchLabel: 'Reading & Comprehension', title: 'Vocabulary in Context (Passages)', classification: 'official', status: 'authored', level: 'intermediate', prerequisites: ['ENG-RC-001', 'ENG-VO-006'], subtopics: ['Clue types', 'Secondary word meanings', 'Substitution test'], estimatedMinutes: 45, summary: 'Solving passage-embedded meaning questions even for unfamiliar words.' },
  { syllabusCode: 'ENG-RC-004', slug: 'conclusion-based-rc', branch: 'comprehension', branchLabel: 'Reading & Comprehension', title: 'Conclusion-Based Comprehension Questions', classification: 'official', status: 'authored', level: 'cds_level', prerequisites: ['ENG-RC-002'], subtopics: ['Logical corollary', 'Strengthen/weaken sense', 'Scope boundaries'], estimatedMinutes: 45, summary: 'Identifying conclusions that follow necessarily without injecting outside facts.' },
] as const;

export function getEnglishInventoryStats() {
  const totalChapters = ENGLISH_CHAPTER_INVENTORY.length;
  const authoredChapters = ENGLISH_CHAPTER_INVENTORY.filter((c) => c.status === 'authored').length;
  const officialCount = ENGLISH_CHAPTER_INVENTORY.filter((c) => c.classification === 'official').length;
  const totalSubtopics = ENGLISH_CHAPTER_INVENTORY.reduce((sum, c) => sum + c.subtopics.length, 0);

  const byBranch = ENGLISH_BRANCHES.map((branch) => {
    const items = ENGLISH_CHAPTER_INVENTORY.filter((c) => c.branch === branch.id);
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
    supplementaryCount: totalChapters - officialCount,
    totalSubtopics,
    byBranch,
  };
}
