import type {
  SdtSectionDTO,
  SrtSituationDTO,
  TatExerciseDTO,
  WatWordDTO,
  WatWordSetDTO,
} from '@cdsima/shared';

export const SEED_TAT_EXERCISES: readonly TatExerciseDTO[] = [
  {
    id: '00000000-0000-4000-8600-000000000001',
    slug: 'community-water-tank-repair',
    title: 'Community Water Supply Inspection (Original Practice Scenario)',
    difficulty: 'basic',
    sceneDescription:
      'A morning scene shows two young residents standing beside a small concrete water tank in a neighbourhood lane while a technician inspects a leaking valve. A few buckets are lined up nearby and an older resident gestures toward the junction box.',
    observationPrompts: [
      'Identify the characters, their likely roles, ages, gender, and mood.',
      'Explain briefly how the leak was noticed.',
      'Show practical coordination to reduce water wastage and restore supply.',
    ],
    isOriginalPractice: true,
    provenance: 'ORIGINAL PRACTICE',
    recommendedViewingSeconds: 30,
    recommendedWritingSeconds: 240,
  },
  {
    id: '00000000-0000-4000-8600-000000000002',
    slug: 'train-station-elderly-passenger',
    title: 'Evening Platform Departure (Original Practice Scenario)',
    difficulty: 'basic',
    sceneDescription:
      'On a crowded regional railway platform at dusk, a young commuter looks at a departure board while noticing an older passenger trying to manage two heavy bags near a narrow bench. A station attendant stands further down the platform.',
    observationPrompts: [
      'Describe a calm, respectful way to assist without creating confusion.',
      'Keep track of time constraints and platform safety.',
      'Conclude with a realistic, reassuring outcome.',
    ],
    isOriginalPractice: true,
    provenance: 'ORIGINAL PRACTICE',
    recommendedViewingSeconds: 30,
    recommendedWritingSeconds: 240,
  },
  {
    id: '00000000-0000-4000-8600-000000000003',
    slug: 'school-science-fair-setback',
    title: 'Preparation Before Exhibition (Original Practice Scenario)',
    difficulty: 'intermediate',
    sceneDescription:
      'Inside a classroom workshop, three students gather around a wooden table covered with wires, cardboard panels, and a notebook. One student holds a loose circuit component with a puzzled expression while the wall clock shows late afternoon.',
    observationPrompts: [
      'Identify the main character and the team’s mood.',
      'Outline a systematic troubleshooting approach rather than blaming anyone.',
      'Describe a grounded outcome appropriate for a student project.',
    ],
    isOriginalPractice: true,
    provenance: 'ORIGINAL PRACTICE',
    recommendedViewingSeconds: 30,
    recommendedWritingSeconds: 240,
  },
  {
    id: '00000000-0000-4000-8600-000000000004',
    slug: 'hill-road-fog-assistance',
    title: 'Low Visibility on Hill Road (Original Practice Scenario)',
    difficulty: 'advanced',
    sceneDescription:
      'A curving mountain road disappears into light evening fog. A parked utility van has its hood slightly lifted while two travellers consult a map beside a milestone, and a signboard ahead warns of loose gravel.',
    observationPrompts: [
      'Note safety precautions first before describing mechanical action.',
      'Show clear communication and realistic resource use.',
      'Conclude with safe onward movement or proper assistance.',
    ],
    isOriginalPractice: true,
    provenance: 'ORIGINAL PRACTICE',
    recommendedViewingSeconds: 30,
    recommendedWritingSeconds: 240,
  },
];

export const SEED_WAT_WORDS: readonly WatWordDTO[] = [
  { id: '00000000-0000-4000-8700-000000000001', setSlug: 'foundation-set', word: 'TEAM', displayOrder: 1, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000002', setSlug: 'foundation-set', word: 'DUTY', displayOrder: 2, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000003', setSlug: 'foundation-set', word: 'CALM', displayOrder: 3, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000004', setSlug: 'foundation-set', word: 'HONESTY', displayOrder: 4, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000005', setSlug: 'foundation-set', word: 'EFFORT', displayOrder: 5, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000006', setSlug: 'foundation-set', word: 'TIME', displayOrder: 6, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000007', setSlug: 'foundation-set', word: 'PLAN', displayOrder: 7, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000008', setSlug: 'foundation-set', word: 'LISTEN', displayOrder: 8, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000009', setSlug: 'foundation-set', word: 'FAILURE', displayOrder: 9, difficulty: 'intermediate', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000010', setSlug: 'foundation-set', word: 'TRUST', displayOrder: 10, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000011', setSlug: 'leadership-action-set', word: 'DECISION', displayOrder: 1, difficulty: 'intermediate', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000012', setSlug: 'leadership-action-set', word: 'RISK', displayOrder: 2, difficulty: 'intermediate', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000013', setSlug: 'leadership-action-set', word: 'HELP', displayOrder: 3, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000014', setSlug: 'leadership-action-set', word: 'PRESSURE', displayOrder: 4, difficulty: 'intermediate', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000015', setSlug: 'leadership-action-set', word: 'CHANGE', displayOrder: 5, difficulty: 'intermediate', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000016', setSlug: 'leadership-action-set', word: 'LIMIT', displayOrder: 6, difficulty: 'advanced', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000017', setSlug: 'leadership-action-set', word: 'GUIDE', displayOrder: 7, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000018', setSlug: 'leadership-action-set', word: 'MISTAKE', displayOrder: 8, difficulty: 'intermediate', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000019', setSlug: 'leadership-action-set', word: 'SERVICE', displayOrder: 9, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8700-000000000020', setSlug: 'leadership-action-set', word: 'FOCUS', displayOrder: 10, difficulty: 'basic', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
];

export const WAT_SET_META: Record<string, { title: string; description: string; difficulty: 'basic' | 'intermediate' | 'advanced' }> = {
  'foundation-set': {
    title: 'Foundation Practice Set (10 Words)',
    description: 'Original practice words focused on everyday habits, teamwork, planning, and honesty.',
    difficulty: 'basic',
  },
  'leadership-action-set': {
    title: 'Leadership & Action Set (10 Words)',
    description: 'Original practice words exploring decision-making, pressure, responsibility, and adaptability.',
    difficulty: 'intermediate',
  },
};

export function groupWatWordsIntoSets(words: readonly WatWordDTO[]): WatWordSetDTO[] {
  const bySlug = new Map<string, WatWordDTO[]>();
  for (const w of words) {
    const arr = bySlug.get(w.setSlug) ?? [];
    arr.push(w);
    bySlug.set(w.setSlug, arr);
  }
  return Array.from(bySlug.entries()).map(([slug, setWords]) => {
    const sorted = [...setWords].sort((a, b) => a.displayOrder - b.displayOrder);
    const meta = WAT_SET_META[slug];
    return {
      slug,
      title: meta?.title ?? slug,
      description: meta?.description ?? 'Original practice word set.',
      difficulty: meta?.difficulty ?? 'basic',
      wordCount: sorted.length,
      defaultSecondsPerWord: 15,
      provenance: 'ORIGINAL PRACTICE',
      words: sorted,
    };
  });
}

export const SEED_SRT_SITUATIONS: readonly SrtSituationDTO[] = [
  { id: '00000000-0000-4000-8800-000000000001', slug: 'srt-missed-last-bus', title: 'Missed Last Evening Bus', category: 'Travel & Logistics', difficulty: 'basic', situationText: 'You finish a late seminar and miss the last bus back to your hostel 8 km away. Your phone battery is at 15%. You will...', displayOrder: 1, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000002', slug: 'srt-group-project-conflict', title: 'Disagreement in College Project', category: 'Teamwork', difficulty: 'basic', situationText: 'Two teammates stop speaking to each other three days before a graded project submission. You are coordinating the slides. You will...', displayOrder: 2, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000003', slug: 'srt-found-wallet-station', title: 'Unattended Wallet at Station', category: 'Integrity', difficulty: 'basic', situationText: 'While waiting for a morning train, you find a wallet containing ID cards and cash near a ticket counter. Your train arrives in 12 minutes. You will...', displayOrder: 3, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000004', slug: 'srt-power-outage-exam-eve', title: 'Power Cut Before Exam', category: 'Time Management', difficulty: 'basic', situationText: 'At 9 PM the night before an important exam, electricity goes out in your hostel wing and backup lights are low. You will...', displayOrder: 4, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000005', slug: 'srt-injured-cyclist-road', title: 'Minor Road Accident', category: 'Safety & Response', difficulty: 'intermediate', situationText: 'While jogging on a quiet morning road, you see a cyclist slip on gravel and scrape a knee while traffic approaches behind. You will...', displayOrder: 5, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000006', slug: 'srt-budget-shortfall-event', title: 'Event Budget Shortfall', category: 'Organising', difficulty: 'intermediate', situationText: 'Two days before a small college sports meet, an expected sponsor withdraws leaving a shortfall for drinking water and basic first-aid supplies. You will...', displayOrder: 6, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000007', slug: 'srt-wrong-train-announcement', title: 'Platform Change Announcement', category: 'Composure', difficulty: 'basic', situationText: 'Five minutes before departure, a sudden announcement shifts your train to a distant platform while a family nearby looks confused about the Hindi/English announcement. You will...', displayOrder: 7, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000008', slug: 'srt-teammate-quits-before-match', title: 'Teammate Injured Before Match', category: 'Leadership', difficulty: 'intermediate', situationText: 'Half an hour before a local inter-hostel football match, your goalkeeper sprains an ankle and the team loses morale. You will...', displayOrder: 8, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000009', slug: 'srt-false-rumour-hostel', title: 'Rumour Affecting a Friend', category: 'Social Judgement', difficulty: 'advanced', situationText: 'An unverified rumour spreads in your hostel group chat blaming your roommate for damaging common room equipment. You know your roommate was studying with you. You will...', displayOrder: 9, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
  { id: '00000000-0000-4000-8800-000000000010', slug: 'srt-heavy-rain-outdoor-camp', title: 'Sudden Rain at Community Drive', category: 'Adaptability', difficulty: 'intermediate', situationText: 'During a weekend community tree-plantation drive you helped organise, sudden heavy rain arrives with saplings and volunteers still out in the field. You will...', displayOrder: 10, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE' },
];

export const SEED_SDT_SECTIONS: readonly SdtSectionDTO[] = [
  {
    id: '00000000-0000-4000-8900-000000000001',
    sectionKey: 'parents',
    title: 'What Your Parents Think About You',
    prompt: 'Describe honestly how your parents view your strengths, everyday habits, responsibilities, and areas where they encourage you to improve.',
    guidance: 'Keep it grounded in real family feedback—avoid exaggeration or purely flattering statements.',
    displayOrder: 1,
    maxChars: 2500,
  },
  {
    id: '00000000-0000-4000-8900-000000000002',
    sectionKey: 'teachers',
    title: 'What Your Teachers Think About You',
    prompt: 'Summarise how school or college teachers describe your classroom conduct, sincerity, teamwork, and academic strengths or gaps.',
    guidance: 'Include both positive feedback and constructive remarks teachers have shared with you.',
    displayOrder: 2,
    maxChars: 2500,
  },
  {
    id: '00000000-0000-4000-8900-000000000003',
    sectionKey: 'friends',
    title: 'What Your Friends Think About You',
    prompt: 'Write how close friends and peers perceive your reliability, communication, humour, cooperation, and habits.',
    guidance: 'Be authentic—mention how you behave inside a group during normal days and stressful moments.',
    displayOrder: 3,
    maxChars: 2500,
  },
  {
    id: '00000000-0000-4000-8900-000000000004',
    sectionKey: 'self',
    title: 'What You Think About Yourself',
    prompt: 'Reflect honestly on who you are today: your core values, daily habits, strengths, and realistic limitations.',
    guidance: 'Consistency across parents, teachers, friends, and self matters more than impressive adjectives.',
    displayOrder: 4,
    maxChars: 2500,
  },
  {
    id: '00000000-0000-4000-8900-000000000005',
    sectionKey: 'improve',
    title: 'Qualities You Want to Improve',
    prompt: 'Identify specific habits, skills, or behavioural areas you genuinely want to strengthen and the practical steps you are taking.',
    guidance: 'Choose real, actionable areas rather than disguised strengths.',
    displayOrder: 5,
    maxChars: 2500,
  },
];
