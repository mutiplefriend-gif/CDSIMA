import type {
  OirQuestionDTO,
  OirTopicDTO,
  OptionLabel,
  PpdtExerciseDTO,
  SsbResourceDTO,
} from '@cdsima/shared';

export interface LocalOirPracticeItem extends OirQuestionDTO {
  correctOption: OptionLabel;
  explanation: string;
}

export const SSB_OVERVIEW_STAGES = [
  {
    day: 'Day 1',
    stage: 'Stage I — Screening',
    items: ['Officer Intelligence Rating (OIR) tests', 'Picture Perception & Description Test (PPDT)', 'Short narration & Group Discussion'],
    note: 'Candidates not screened in return home on Day 1. Screening focuses on basic clarity, observation, reasoning, and participation.',
  },
  {
    day: 'Day 2',
    stage: 'Stage II — Psychological Tests',
    items: ['TAT (Thematic Apperception Test)', 'WAT (Word Association Test)', 'SRT (Situation Reaction Test)', 'Self Description (SD)'],
    note: 'Responses are assessed holistically to understand natural thought patterns—never memorize canned stories.',
  },
  {
    day: 'Day 3–4',
    stage: 'Stage II — GTO Tasks & Personal Interview',
    items: ['GD, GPE, PGT, GOR, HGT, Lecturette, IO, Command Task, FGT', 'One-on-one Personal Interview based on PIQ and current awareness'],
    note: 'Assessors observe teamwork, practical reasoning, communication, composure, and honesty across multiple tasks.',
  },
  {
    day: 'Day 5',
    stage: 'Board Conference',
    items: ['Brief interaction with the full board', 'Final recommendation decision', 'Medical examination follows for recommended candidates'],
    note: 'Selection is holistic; no online score or self-assessment predicts actual SSB recommendation.',
  },
];

export const OIR_TOPICS: readonly OirTopicDTO[] = [
  { slug: 'verbal-reasoning', name: 'Verbal Reasoning', category: 'verbal', description: 'Logical deductions and sentence-based reasoning.' },
  { slug: 'non-verbal-reasoning', name: 'Non-Verbal Reasoning', category: 'non_verbal', description: 'Shape, rotation, and visual pattern logic.' },
  { slug: 'analogy', name: 'Analogy', category: 'verbal', description: 'Identifying parallel relationships between pairs.' },
  { slug: 'classification', name: 'Classification (Odd One Out)', category: 'verbal', description: 'Spotting the item that does not share a common rule.' },
  { slug: 'series-completion', name: 'Series Completion', category: 'verbal', description: 'Finding missing terms in number or letter sequences.' },
  { slug: 'coding-decoding', name: 'Coding-Decoding', category: 'verbal', description: 'Deciphering substitution and shift rules.' },
  { slug: 'direction-sense', name: 'Direction Sense', category: 'verbal', description: 'Tracking turns, bearings, and net displacement.' },
  { slug: 'blood-relations', name: 'Blood Relations', category: 'verbal', description: 'Mapping family connections clearly.' },
  { slug: 'mathematical-reasoning', name: 'Mathematical Reasoning', category: 'verbal', description: 'Quick arithmetic and operational logic.' },
  { slug: 'spatial-reasoning', name: 'Spatial Reasoning', category: 'non_verbal', description: 'Cube folding, mirror views, and orientation.' },
  { slug: 'pattern-recognition', name: 'Pattern Recognition', category: 'non_verbal', description: 'Identifying progressive visual or matrix rules.' },
  { slug: 'figure-based-reasoning', name: 'Figure-Based Reasoning', category: 'non_verbal', description: 'Counting shapes and embedded figure logic.' },
];

export const LOCAL_OIR_QUESTIONS: readonly LocalOirPracticeItem[] = [
  {
    id: 'oir-ser-01',
    topicSlug: 'series-completion',
    topicName: 'Series Completion',
    category: 'verbal',
    difficulty: 'basic',
    stem: 'Find the next number in the series: 3, 6, 12, 24, ?',
    options: [
      { label: 'A', text: '36' },
      { label: 'B', text: '42' },
      { label: 'C', text: '48' },
      { label: 'D', text: '54' },
    ],
    correctOption: 'C',
    explanation: 'Each term doubles the previous term: 24 × 2 = 48.',
    isOriginalPractice: true,
    sourceReference: 'CDSIMA Original Practice Material',
  },
  {
    id: 'oir-ana-01',
    topicSlug: 'analogy',
    topicName: 'Analogy',
    category: 'verbal',
    difficulty: 'basic',
    stem: 'Compass : Direction :: Thermometer : ?',
    options: [
      { label: 'A', text: 'Speed' },
      { label: 'B', text: 'Temperature' },
      { label: 'C', text: 'Pressure' },
      { label: 'D', text: 'Distance' },
    ],
    correctOption: 'B',
    explanation: 'A compass measures direction; a thermometer measures temperature.',
    isOriginalPractice: true,
    sourceReference: 'CDSIMA Original Practice Material',
  },
  {
    id: 'oir-cls-01',
    topicSlug: 'classification',
    topicName: 'Classification (Odd One Out)',
    category: 'verbal',
    difficulty: 'basic',
    stem: 'Identify the odd one out: Triangle, Square, Circle, Rectangle',
    options: [
      { label: 'A', text: 'Triangle' },
      { label: 'B', text: 'Square' },
      { label: 'C', text: 'Circle' },
      { label: 'D', text: 'Rectangle' },
    ],
    correctOption: 'C',
    explanation: 'Triangle, square, and rectangle are polygons made of straight line segments; a circle is curved.',
    isOriginalPractice: true,
    sourceReference: 'CDSIMA Original Practice Material',
  },
  {
    id: 'oir-cod-01',
    topicSlug: 'coding-decoding',
    topicName: 'Coding-Decoding',
    category: 'verbal',
    difficulty: 'intermediate',
    stem: 'If CAT is coded as DBU (each letter shifted +1), how is DOG coded?',
    options: [
      { label: 'A', text: 'EPH' },
      { label: 'B', text: 'CNF' },
      { label: 'C', text: 'EPF' },
      { label: 'D', text: 'FQH' },
    ],
    correctOption: 'A',
    explanation: 'Shifting D→E, O→P, G→H gives EPH.',
    isOriginalPractice: true,
    sourceReference: 'CDSIMA Original Practice Material',
  },
  {
    id: 'oir-dir-01',
    topicSlug: 'direction-sense',
    topicName: 'Direction Sense',
    category: 'verbal',
    difficulty: 'intermediate',
    stem: 'A cadet walks 4 km North, turns right and walks 3 km. How far is the cadet from the starting point?',
    options: [
      { label: 'A', text: '5 km' },
      { label: 'B', text: '6 km' },
      { label: 'C', text: '7 km' },
      { label: 'D', text: '4 km' },
    ],
    correctOption: 'A',
    explanation: 'By Pythagoras theorem: √(4² + 3²) = √25 = 5 km.',
    isOriginalPractice: true,
    sourceReference: 'CDSIMA Original Practice Material',
  },
  {
    id: 'oir-spa-01',
    topicSlug: 'spatial-reasoning',
    topicName: 'Spatial Reasoning',
    category: 'non_verbal',
    difficulty: 'advanced',
    stem: 'A standard cube has 6 faces. If you look straight at one face, how many faces are adjacent (sharing an edge) to it?',
    options: [
      { label: 'A', text: '2' },
      { label: 'B', text: '3' },
      { label: 'C', text: '4' },
      { label: 'D', text: '5' },
    ],
    correctOption: 'C',
    explanation: 'Every face of a cube shares an edge with 4 adjacent faces (only 1 face is opposite).',
    isOriginalPractice: true,
    sourceReference: 'CDSIMA Original Practice Material',
  },
];

export const PPDT_EXERCISES: readonly PpdtExerciseDTO[] = [
  {
    id: 'ppdt-ex-01',
    slug: 'rural-footbridge-rain',
    title: 'Footbridge After Heavy Rain (Original Text Scenario)',
    difficulty: 'basic',
    sceneDescription:
      'A slightly hazy black-and-white scene shows a narrow footbridge over a swollen stream. Two young adults stand near the approach holding a bag, while an elderly cyclist waits on the other side and dark clouds gather overhead.',
    observationPrompts: [
      'Identify number of characters, approximate ages, gender, and mood.',
      'Note the immediate safety risk caused by the swollen stream.',
      'Plan a realistic, cooperative action without exaggerating heroism.',
    ],
    isOriginalExercise: true,
    recommendedViewingSeconds: 30,
    recommendedWritingMinutes: 4,
  },
  {
    id: 'ppdt-ex-02',
    slug: 'community-library-power-cut',
    title: 'Evening Power Cut at Study Hall (Original Text Scenario)',
    difficulty: 'intermediate',
    sceneDescription:
      'Four students sit around a long table inside a small town library when the overhead light dims. One student points toward a window, another keeps notes organized, and a librarian walks toward the doorway.',
    observationPrompts: [
      'Describe a calm, organized response to keep studying safely.',
      'Show clear coordination between the students and the librarian.',
      'Conclude with a practical, positive outcome.',
    ],
    isOriginalExercise: true,
    recommendedViewingSeconds: 30,
    recommendedWritingMinutes: 4,
  },
];

export const SSB_RESOURCES: readonly SsbResourceDTO[] = [
  {
    id: 'res-mod',
    title: 'Join Indian Army (Official Portal)',
    category: 'official',
    description: 'Official Indian Army recruitment notifications, SSB instructions, and officer entry details.',
    url: 'https://joinindianarmy.nic.in',
  },
  {
    id: 'res-upsc',
    title: 'Union Public Service Commission (UPSC)',
    category: 'official',
    description: 'Official CDS examination notifications, syllabus, and exam schedules.',
    url: 'https://upsc.gov.in',
  },
  {
    id: 'res-oir-guide',
    title: 'OIR Daily Reasoning Habit',
    category: 'guidance',
    description: 'Practice 15–20 minutes of timed verbal & non-verbal puzzles daily focusing on accuracy before speed.',
    url: null,
  },
  {
    id: 'res-ppdt-guide',
    title: 'PPDT Honest Observation & Narration',
    category: 'guidance',
    description: 'Observe objectively, write a realistic story with clear action in 4 minutes, and practice 60-second calm narration.',
    url: null,
  },
  {
    id: 'res-olq-guide',
    title: 'OLQ Holistic Development Checklist',
    category: 'guidance',
    description: 'Build habits of punctuality, honesty, teamwork, physical fitness, and calm communication in everyday life.',
    url: null,
  },
];
