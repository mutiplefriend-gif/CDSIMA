import type { InterviewQuestionDTO, RapidFireSetSummaryDTO } from '@cdsima/shared';

export const SEED_INTERVIEW_QUESTIONS: readonly InterviewQuestionDTO[] = [
  // Personal Background (8)
  { id: '00000000-0000-4000-9100-000000000001', category: 'personal', subCategory: 'Introduction', setSlug: null, difficulty: 'basic', questionText: 'Tell me briefly about yourself, your hometown, and what shapes your daily routine.', guidanceNote: 'Keep it truthful, structured, and aligned with your PIQ.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9100-000000000002', category: 'personal', subCategory: 'Family', setSlug: null, difficulty: 'basic', questionText: 'Who in your family has influenced you the most and in what practical way?', guidanceNote: 'Share a real everyday example rather than generic praise.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9100-000000000003', category: 'personal', subCategory: 'Academics', setSlug: null, difficulty: 'basic', questionText: 'Which subject did you find most challenging during graduation, and how did you handle it?', guidanceNote: 'Be honest about gaps and concrete steps taken.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9100-000000000004', category: 'personal', subCategory: 'Hobbies & Sports', setSlug: null, difficulty: 'basic', questionText: 'Describe one hobby or sport you actively follow and what it has taught you.', guidanceNote: 'Only claim hobbies you genuinely spend time on.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },
  { id: '00000000-0000-4000-9100-000000000005', category: 'personal', subCategory: 'Failures & Lessons', setSlug: null, difficulty: 'intermediate', questionText: 'Recall a setback or mistake from the last two years and what you changed afterward.', guidanceNote: 'Own your mistake honestly without blaming others.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 5 },
  { id: '00000000-0000-4000-9100-000000000006', category: 'personal', subCategory: 'Responsibility & Leadership', setSlug: null, difficulty: 'intermediate', questionText: 'Describe a time you took responsibility for a group task without being asked.', guidanceNote: 'Keep the story proportional to your real experience.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 6 },
  { id: '00000000-0000-4000-9100-000000000007', category: 'personal', subCategory: 'Motivation', setSlug: null, difficulty: 'basic', questionText: 'Why do you want to join the Armed Forces, and why your preferred service/academy?', guidanceNote: 'Focus on honest motivation and awareness of military life.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 7 },
  { id: '00000000-0000-4000-9100-000000000008', category: 'personal', subCategory: 'Goals', setSlug: null, difficulty: 'basic', questionText: 'If you are not recommended this time, what is your practical plan for the next 12 months?', guidanceNote: 'Show composure, realism, and constructive effort.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 8 },

  // Defence Awareness (6)
  { id: '00000000-0000-4000-9100-000000000011', category: 'defence_awareness', subCategory: 'Defence Structure', setSlug: null, difficulty: 'basic', questionText: 'Explain the broad tri-service structure of the Indian Armed Forces and the role of the Coast Guard.', guidanceNote: 'Stable foundational knowledge; keep explanations clear.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9100-000000000012', category: 'defence_awareness', subCategory: 'Ranks & Commands', setSlug: null, difficulty: 'basic', questionText: 'State the equivalent officer ranks across the Indian Army, Navy, and Air Force.', guidanceNote: 'Verify official rank tables before quoting exact titles.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9100-000000000013', category: 'defence_awareness', subCategory: 'Training Academies', setSlug: null, difficulty: 'basic', questionText: 'Compare the training focus of IMA, OTA, INA, and AFA through CDS entry routes.', guidanceNote: 'Distinguish permanent vs short service entries accurately.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9100-000000000014', category: 'defence_awareness', subCategory: 'Current Leadership & Commands', setSlug: null, difficulty: 'intermediate', questionText: 'Name the current Chiefs of the three Services and the Chief of Defence Staff (CDS).', guidanceNote: 'Always verify live appointments from official MoD/PIB releases.', requiresVerification: true, verificationNote: 'Verify current official appointments before your interview.', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },
  { id: '00000000-0000-4000-9100-000000000015', category: 'defence_awareness', subCategory: 'Joint Exercises', setSlug: null, difficulty: 'intermediate', questionText: 'Describe two recent joint military exercises involving India and their broad purpose.', guidanceNote: 'Do not guess dates or locations; verify from official press releases.', requiresVerification: true, verificationNote: 'Verify latest exercise editions and participating nations.', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 5 },
  { id: '00000000-0000-4000-9100-000000000016', category: 'defence_awareness', subCategory: 'Military History & Security', setSlug: null, difficulty: 'advanced', questionText: 'What key lessons from post-independence military history remain relevant to national security?', guidanceNote: 'Present balanced, factual points without exaggeration.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 6 },

  // Current Affairs & Opinion (4)
  { id: '00000000-0000-4000-9100-000000000021', category: 'current_affairs', subCategory: 'National & Economy', setSlug: null, difficulty: 'intermediate', questionText: 'What is your balanced view on balancing economic growth with environmental protection?', guidanceNote: 'Note supporting points, opposing points, and a calm conclusion.', requiresVerification: true, verificationNote: 'Verify current policy facts before citing figures.', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9100-000000000022', category: 'current_affairs', subCategory: 'International Relations', setSlug: null, difficulty: 'advanced', questionText: 'How can regional diplomacy strengthen maritime and disaster-relief cooperation?', guidanceNote: 'Separate factual background from personal opinion.', requiresVerification: true, verificationNote: 'Verify recent diplomatic developments before citing events.', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9100-000000000023', category: 'current_affairs', subCategory: 'Science & Technology', setSlug: null, difficulty: 'basic', questionText: 'What opportunities and risks does widespread digital technology create for students?', guidanceNote: 'Use practical examples and balanced reasoning.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9100-000000000024', category: 'current_affairs', subCategory: 'Social & Education', setSlug: null, difficulty: 'basic', questionText: 'How can colleges better prepare graduates for real-world responsibilities?', guidanceNote: 'Frame constructive, realistic suggestions.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },

  // Situational (4)
  { id: '00000000-0000-4000-9100-000000000031', category: 'situational', subCategory: 'Conflict Resolution', setSlug: null, difficulty: 'basic', questionText: 'Two close friends in your project team disagree sharply before a deadline. How do you handle it?', guidanceNote: 'State your action and briefly explain your reasoning.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9100-000000000032', category: 'situational', subCategory: 'Ethical Dilemma', setSlug: null, difficulty: 'intermediate', questionText: 'A teammate suggests copying a shortcut into a graded submission to save time. What do you do?', guidanceNote: 'Explain your principle calmly without sounding preachy.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9100-000000000033', category: 'situational', subCategory: 'Crisis Management', setSlug: null, difficulty: 'intermediate', questionText: 'Your outdoor group trip faces sudden heavy rain and one member loses their phone. What steps do you take?', guidanceNote: 'Prioritise safety, communication, and calm teamwork.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9100-000000000034', category: 'situational', subCategory: 'Time Management', setSlug: null, difficulty: 'basic', questionText: 'You have an important exam, a family errand, and a team practice all on the same day. How do you prioritise?', guidanceNote: 'Show practical trade-offs and communication.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },

  // Rapid-Fire Sets (6)
  { id: '00000000-0000-4000-9100-000000000041', category: 'rapid_fire', subCategory: 'Personal', setSlug: 'ciq-education-set', difficulty: 'basic', questionText: 'Recall your three favourite subjects, one teacher you admired, and why.', guidanceNote: 'Practice answering sequentially without losing composure.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9100-000000000042', category: 'rapid_fire', subCategory: 'Academics', setSlug: 'ciq-education-set', difficulty: 'basic', questionText: 'What were your Class 10, Class 12, and graduation trends? Explain any dip honestly.', guidanceNote: 'Own facts clearly and concisely.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9100-000000000043', category: 'rapid_fire', subCategory: 'Activities', setSlug: 'ciq-education-set', difficulty: 'basic', questionText: 'List your key college activities, positions held, and one lesson learned from them.', guidanceNote: 'Stay brief and specific.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9100-000000000044', category: 'rapid_fire', subCategory: 'Family', setSlug: 'ciq-family-routine-set', difficulty: 'basic', questionText: 'Describe a typical weekday from waking up to sleeping, including responsibilities at home.', guidanceNote: 'Show realistic, consistent habits.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9100-000000000045', category: 'rapid_fire', subCategory: 'Friends', setSlug: 'ciq-family-routine-set', difficulty: 'basic', questionText: 'Who are your closest friends, what do they appreciate about you, and what do they tease you about?', guidanceNote: 'Keep answers natural and honest.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9100-000000000046', category: 'rapid_fire', subCategory: 'Motivation', setSlug: 'ciq-family-routine-set', difficulty: 'basic', questionText: 'State your preferred service, entry route, and two backup plans calmly.', guidanceNote: 'Concise clarity beats rehearsed speeches.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },

  // Mock Interview Pool (4)
  { id: '00000000-0000-4000-9100-000000000051', category: 'mock', subCategory: 'Opening & Background', setSlug: null, difficulty: 'basic', questionText: 'Walk me through your educational journey and key interests in about two minutes.', guidanceNote: 'Write your response and optional speaking notes.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9100-000000000052', category: 'mock', subCategory: 'Defence & Motivation', setSlug: null, difficulty: 'intermediate', questionText: 'What attracts you to officer life, and what challenges do you expect during academy training?', guidanceNote: 'Acknowledge both discipline and responsibility honestly.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9100-000000000053', category: 'mock', subCategory: 'Current Affairs', setSlug: null, difficulty: 'intermediate', questionText: 'Share one recent national or defence topic you followed closely and explain both sides.', guidanceNote: 'Verify current facts from official sources.', requiresVerification: true, verificationNote: 'Verify current facts before citing dates or figures.', isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9100-000000000054', category: 'mock', subCategory: 'Closing & Reflection', setSlug: null, difficulty: 'basic', questionText: 'What personal quality are you actively improving right now, and how do you measure progress?', guidanceNote: 'Give a genuine example.', requiresVerification: false, verificationNote: null, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },
];

export const RAPID_FIRE_SETS: readonly RapidFireSetSummaryDTO[] = [
  {
    slug: 'ciq-education-set',
    title: 'CIQ Rapid-Fire: Education & Activities',
    questionCount: 3,
    defaultDurationSeconds: 240,
    difficulty: 'basic',
  },
  {
    slug: 'ciq-family-routine-set',
    title: 'CIQ Rapid-Fire: Family, Friends & Motivation',
    questionCount: 3,
    defaultDurationSeconds: 240,
    difficulty: 'basic',
  },
];

export const CONFERENCE_GUIDANCE = {
  overview:
    'The Day 5 Board Conference is a brief formal interaction with the full selection board. It is not a quiz or secret trick round.',
  purpose:
    'Provides the board a holistic closing view of candidates before announcing final recommendations. Confidential internal discussions are never publicly disclosed.',
  misconceptions: [
    'Longer waiting time or a specific number of questions does not guarantee selection or rejection.',
    'There is no hidden magic answer to "How was your stay?"—polite honesty is best.',
    'Conference does not replace your overall performance across earlier tasks.',
  ],
  commonQuestions: [
    'How was your stay and food during these days?',
    'Which task did you enjoy the most, and why?',
    'Is there anything you would like to share or ask the board?',
    'How did you feel about your performance across the tasks?',
  ],
  provenanceNote:
    'General educational preparation guidance compiled by CDSIMA — not confidential SSB board procedures.',
};
