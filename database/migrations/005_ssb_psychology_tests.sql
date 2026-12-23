-- CDS Warrior Academy — Migration 005: SSB Psychology Tests (TAT, WAT, SRT, SDT)
-- Forward migration ONLY (DO NOT execute while PostgreSQL verification is pending).
-- Provenance: All seeded exercises, words, and situations are ORIGINAL PRACTICE
-- content authored specifically for CDSIMA. None are official SSB examination items.

-- =============================================================================
-- 1. TAT Practice Exercises (Original Text Scenarios — Not Official Pictures)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_tat_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  scene_description TEXT NOT NULL,
  observation_prompts TEXT[] NOT NULL DEFAULT '{}',
  is_original_practice BOOLEAN NOT NULL DEFAULT true,
  provenance VARCHAR(64) NOT NULL DEFAULT 'ORIGINAL PRACTICE',
  recommended_viewing_seconds INTEGER NOT NULL DEFAULT 30 CHECK (recommended_viewing_seconds BETWEEN 10 AND 300),
  recommended_writing_seconds INTEGER NOT NULL DEFAULT 240 CHECK (recommended_writing_seconds BETWEEN 60 AND 900),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_tat_exercises_order ON ssb_tat_exercises (is_published, display_order ASC);

-- =============================================================================
-- 2. WAT Practice Word Bank (Original Practice Words — Not Official Exam Words)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_wat_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  set_slug VARCHAR(64) NOT NULL,
  word VARCHAR(60) NOT NULL,
  display_order INTEGER NOT NULL CHECK (display_order >= 1),
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  is_original_practice BOOLEAN NOT NULL DEFAULT true,
  provenance VARCHAR(64) NOT NULL DEFAULT 'ORIGINAL PRACTICE',
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (set_slug, word)
);
CREATE INDEX IF NOT EXISTS idx_ssb_wat_words_set ON ssb_wat_words (set_slug, is_published, display_order ASC);

-- =============================================================================
-- 3. SRT Practice Situations (Original Scenarios — Not Official Exam Items)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_srt_situations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(140) NOT NULL,
  category VARCHAR(48) NOT NULL,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  situation_text TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_original_practice BOOLEAN NOT NULL DEFAULT true,
  provenance VARCHAR(64) NOT NULL DEFAULT 'ORIGINAL PRACTICE',
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_srt_situations_order ON ssb_srt_situations (is_published, display_order ASC);

-- =============================================================================
-- 4. SDT Section Definitions (5 Canonical Self-Description Prompts)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_sdt_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key VARCHAR(32) NOT NULL UNIQUE CHECK (section_key IN ('parents', 'teachers', 'friends', 'self', 'improve')),
  title VARCHAR(140) NOT NULL,
  prompt TEXT NOT NULL,
  guidance TEXT NOT NULL,
  display_order INTEGER NOT NULL CHECK (display_order BETWEEN 1 AND 10),
  max_chars INTEGER NOT NULL DEFAULT 2500 CHECK (max_chars BETWEEN 200 AND 5000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- 5. Psychology Attempts (Server-Authoritative Timers & Lifecycle)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_psychology_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_type VARCHAR(12) NOT NULL CHECK (test_type IN ('tat', 'wat', 'srt', 'sdt')),
  status VARCHAR(16) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('draft', 'in_progress', 'submitted', 'expired')),
  title VARCHAR(180) NOT NULL,
  config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  item_keys TEXT[] NOT NULL DEFAULT '{}',
  total_items INTEGER NOT NULL DEFAULT 0 CHECK (total_items >= 0),
  answered_items INTEGER NOT NULL DEFAULT 0 CHECK (answered_items >= 0),
  unanswered_items INTEGER NOT NULL DEFAULT 0 CHECK (unanswered_items >= 0),
  total_word_count INTEGER NOT NULL DEFAULT 0 CHECK (total_word_count >= 0),
  reflection_notes TEXT NOT NULL DEFAULT '',
  reflection_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (expires_at > started_at)
);
CREATE INDEX IF NOT EXISTS idx_ssb_psych_attempts_user_type ON ssb_psychology_attempts (user_id, test_type, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_ssb_psych_attempts_user_status ON ssb_psychology_attempts (user_id, status, updated_at DESC);
-- Prevents concurrent tabs from creating multiple active attempts for the same user and test type.
CREATE UNIQUE INDEX IF NOT EXISTS idx_ssb_psych_active_attempt_unique
  ON ssb_psychology_attempts (user_id, test_type)
  WHERE status = 'in_progress';

-- =============================================================================
-- 6. Psychology Attempt Responses (Draft & Submitted Item Responses)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_psychology_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES ssb_psychology_attempts(id) ON DELETE CASCADE,
  item_key VARCHAR(80) NOT NULL,
  item_order INTEGER NOT NULL DEFAULT 0 CHECK (item_order >= 0),
  response_text TEXT NOT NULL DEFAULT '',
  structured_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  word_count INTEGER NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  is_skipped BOOLEAN NOT NULL DEFAULT false,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (attempt_id, item_key)
);
CREATE INDEX IF NOT EXISTS idx_ssb_psych_responses_attempt ON ssb_psychology_responses (attempt_id, item_order ASC);

-- =============================================================================
-- Preflight Conflict Checks (Abort Loudly on Mismatched Seeded Identifiers)
-- Never silently overwrite existing records or user data.
-- =============================================================================
DO $$
DECLARE
  v_conflict RECORD;
BEGIN
  SELECT t.slug, t.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM ssb_tat_exercises t
    JOIN (VALUES
      ('00000000-0000-4000-8600-000000000001'::uuid, 'community-water-tank-repair'),
      ('00000000-0000-4000-8600-000000000002'::uuid, 'train-station-elderly-passenger'),
      ('00000000-0000-4000-8600-000000000003'::uuid, 'school-science-fair-setback'),
      ('00000000-0000-4000-8600-000000000004'::uuid, 'hill-road-fog-assistance')
    ) AS v(expected_id, slug)
      ON t.slug = v.slug
   WHERE t.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 005 aborted: ssb_tat_exercises slug "%" exists with conflicting id % (expected %). Existing data was not modified.',
      v_conflict.slug, v_conflict.actual_id, v_conflict.expected_id;
  END IF;

  SELECT w.set_slug, w.word, w.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM ssb_wat_words w
    JOIN (VALUES
      ('00000000-0000-4000-8700-000000000001'::uuid, 'foundation-set', 'TEAM'),
      ('00000000-0000-4000-8700-000000000002'::uuid, 'foundation-set', 'DUTY'),
      ('00000000-0000-4000-8700-000000000003'::uuid, 'foundation-set', 'CALM'),
      ('00000000-0000-4000-8700-000000000004'::uuid, 'foundation-set', 'HONESTY'),
      ('00000000-0000-4000-8700-000000000005'::uuid, 'foundation-set', 'EFFORT'),
      ('00000000-0000-4000-8700-000000000006'::uuid, 'foundation-set', 'TIME'),
      ('00000000-0000-4000-8700-000000000007'::uuid, 'foundation-set', 'PLAN'),
      ('00000000-0000-4000-8700-000000000008'::uuid, 'foundation-set', 'LISTEN'),
      ('00000000-0000-4000-8700-000000000009'::uuid, 'foundation-set', 'FAILURE'),
      ('00000000-0000-4000-8700-000000000010'::uuid, 'foundation-set', 'TRUST'),
      ('00000000-0000-4000-8700-000000000011'::uuid, 'leadership-action-set', 'DECISION'),
      ('00000000-0000-4000-8700-000000000012'::uuid, 'leadership-action-set', 'RISK'),
      ('00000000-0000-4000-8700-000000000013'::uuid, 'leadership-action-set', 'HELP'),
      ('00000000-0000-4000-8700-000000000014'::uuid, 'leadership-action-set', 'PRESSURE'),
      ('00000000-0000-4000-8700-000000000015'::uuid, 'leadership-action-set', 'CHANGE'),
      ('00000000-0000-4000-8700-000000000016'::uuid, 'leadership-action-set', 'LIMIT'),
      ('00000000-0000-4000-8700-000000000017'::uuid, 'leadership-action-set', 'GUIDE'),
      ('00000000-0000-4000-8700-000000000018'::uuid, 'leadership-action-set', 'MISTAKE'),
      ('00000000-0000-4000-8700-000000000019'::uuid, 'leadership-action-set', 'SERVICE'),
      ('00000000-0000-4000-8700-000000000020'::uuid, 'leadership-action-set', 'FOCUS')
    ) AS v(expected_id, set_slug, word)
      ON w.set_slug = v.set_slug AND w.word = v.word
   WHERE w.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 005 aborted: ssb_wat_words (set_slug="%", word="%") exists with conflicting id % (expected %). Existing data was not modified.',
      v_conflict.set_slug, v_conflict.word, v_conflict.actual_id, v_conflict.expected_id;
  END IF;

  SELECT s.slug, s.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM ssb_srt_situations s
    JOIN (VALUES
      ('00000000-0000-4000-8800-000000000001'::uuid, 'srt-missed-last-bus'),
      ('00000000-0000-4000-8800-000000000002'::uuid, 'srt-group-project-conflict'),
      ('00000000-0000-4000-8800-000000000003'::uuid, 'srt-found-wallet-station'),
      ('00000000-0000-4000-8800-000000000004'::uuid, 'srt-power-outage-exam-eve'),
      ('00000000-0000-4000-8800-000000000005'::uuid, 'srt-injured-cyclist-road'),
      ('00000000-0000-4000-8800-000000000006'::uuid, 'srt-budget-shortfall-event'),
      ('00000000-0000-4000-8800-000000000007'::uuid, 'srt-wrong-train-announcement'),
      ('00000000-0000-4000-8800-000000000008'::uuid, 'srt-teammate-quits-before-match'),
      ('00000000-0000-4000-8800-000000000009'::uuid, 'srt-false-rumour-hostel'),
      ('00000000-0000-4000-8800-000000000010'::uuid, 'srt-heavy-rain-outdoor-camp')
    ) AS v(expected_id, slug)
      ON s.slug = v.slug
   WHERE s.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 005 aborted: ssb_srt_situations slug "%" exists with conflicting id % (expected %). Existing data was not modified.',
      v_conflict.slug, v_conflict.actual_id, v_conflict.expected_id;
  END IF;

  SELECT d.section_key, d.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM ssb_sdt_sections d
    JOIN (VALUES
      ('00000000-0000-4000-8900-000000000001'::uuid, 'parents'),
      ('00000000-0000-4000-8900-000000000002'::uuid, 'teachers'),
      ('00000000-0000-4000-8900-000000000003'::uuid, 'friends'),
      ('00000000-0000-4000-8900-000000000004'::uuid, 'self'),
      ('00000000-0000-4000-8900-000000000005'::uuid, 'improve')
    ) AS v(expected_id, section_key)
      ON d.section_key = v.section_key
   WHERE d.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 005 aborted: ssb_sdt_sections section_key "%" exists with conflicting id % (expected %). Existing data was not modified.',
      v_conflict.section_key, v_conflict.actual_id, v_conflict.expected_id;
  END IF;
END $$;

-- =============================================================================
-- Idempotent Seed Data: ORIGINAL PRACTICE Content Only
-- =============================================================================
INSERT INTO ssb_tat_exercises (
  id, slug, title, difficulty, scene_description, observation_prompts,
  is_original_practice, provenance, recommended_viewing_seconds, recommended_writing_seconds,
  display_order, is_published
) VALUES
  (
    '00000000-0000-4000-8600-000000000001',
    'community-water-tank-repair',
    'Community Water Supply Inspection (Original Practice Scenario)',
    'basic',
    'A morning scene shows two young residents standing beside a small concrete water tank in a neighbourhood lane while a technician inspects a leaking valve. A few buckets are lined up nearby and an older resident gestures toward the junction box.',
    ARRAY[
      'Identify the characters, their likely roles, ages, gender, and mood.',
      'Explain briefly how the leak was noticed.',
      'Show practical coordination to reduce water wastage and restore supply.'
    ],
    true, 'ORIGINAL PRACTICE', 30, 240, 1, true
  ),
  (
    '00000000-0000-4000-8600-000000000002',
    'train-station-elderly-passenger',
    'Evening Platform Departure (Original Practice Scenario)',
    'basic',
    'On a crowded regional railway platform at dusk, a young commuter looks at a departure board while noticing an older passenger trying to manage two heavy bags near a narrow bench. A station attendant stands further down the platform.',
    ARRAY[
      'Describe a calm, respectful way to assist without creating confusion.',
      'Keep track of time constraints and platform safety.',
      'Conclude with a realistic, reassuring outcome.'
    ],
    true, 'ORIGINAL PRACTICE', 30, 240, 2, true
  ),
  (
    '00000000-0000-4000-8600-000000000003',
    'school-science-fair-setback',
    'Preparation Before Exhibition (Original Practice Scenario)',
    'intermediate',
    'Inside a classroom workshop, three students gather around a wooden table covered with wires, cardboard panels, and a notebook. One student holds a loose circuit component with a puzzled expression while the wall clock shows late afternoon.',
    ARRAY[
      'Identify the main character and the team’s mood.',
      'Outline a systematic troubleshooting approach rather than blaming anyone.',
      'Describe a grounded outcome appropriate for a student project.'
    ],
    true, 'ORIGINAL PRACTICE', 30, 240, 3, true
  ),
  (
    '00000000-0000-4000-8600-000000000004',
    'hill-road-fog-assistance',
    'Low Visibility on Hill Road (Original Practice Scenario)',
    'advanced',
    'A curving mountain road disappears into light evening fog. A parked utility van has its hood slightly lifted while two travellers consult a map beside a milestone, and a signboard ahead warns of loose gravel.',
    ARRAY[
      'Note safety precautions first before describing mechanical action.',
      'Show clear communication and realistic resource use.',
      'Conclude with safe onward movement or proper assistance.'
    ],
    true, 'ORIGINAL PRACTICE', 30, 240, 4, true
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO ssb_wat_words (
  id, set_slug, word, display_order, difficulty, is_original_practice, provenance, is_published
) VALUES
  ('00000000-0000-4000-8700-000000000001', 'foundation-set', 'TEAM', 1, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000002', 'foundation-set', 'DUTY', 2, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000003', 'foundation-set', 'CALM', 3, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000004', 'foundation-set', 'HONESTY', 4, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000005', 'foundation-set', 'EFFORT', 5, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000006', 'foundation-set', 'TIME', 6, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000007', 'foundation-set', 'PLAN', 7, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000008', 'foundation-set', 'LISTEN', 8, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000009', 'foundation-set', 'FAILURE', 9, 'intermediate', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000010', 'foundation-set', 'TRUST', 10, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000011', 'leadership-action-set', 'DECISION', 1, 'intermediate', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000012', 'leadership-action-set', 'RISK', 2, 'intermediate', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000013', 'leadership-action-set', 'HELP', 3, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000014', 'leadership-action-set', 'PRESSURE', 4, 'intermediate', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000015', 'leadership-action-set', 'CHANGE', 5, 'intermediate', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000016', 'leadership-action-set', 'LIMIT', 6, 'advanced', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000017', 'leadership-action-set', 'GUIDE', 7, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000018', 'leadership-action-set', 'MISTAKE', 8, 'intermediate', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000019', 'leadership-action-set', 'SERVICE', 9, 'basic', true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8700-000000000020', 'leadership-action-set', 'FOCUS', 10, 'basic', true, 'ORIGINAL PRACTICE', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO ssb_srt_situations (
  id, slug, title, category, difficulty, situation_text, display_order,
  is_original_practice, provenance, is_published
) VALUES
  ('00000000-0000-4000-8800-000000000001', 'srt-missed-last-bus', 'Missed Last Evening Bus', 'Travel & Logistics', 'basic', 'You finish a late seminar and miss the last bus back to your hostel 8 km away. Your phone battery is at 15%. You will...', 1, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000002', 'srt-group-project-conflict', 'Disagreement in College Project', 'Teamwork', 'basic', 'Two teammates stop speaking to each other three days before a graded project submission. You are coordinating the slides. You will...', 2, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000003', 'srt-found-wallet-station', 'Unattended Wallet at Station', 'Integrity', 'basic', 'While waiting for a morning train, you find a wallet containing ID cards and cash near a ticket counter. Your train arrives in 12 minutes. You will...', 3, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000004', 'srt-power-outage-exam-eve', 'Power Cut Before Exam', 'Time Management', 'basic', 'At 9 PM the night before an important exam, electricity goes out in your hostel wing and backup lights are low. You will...', 4, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000005', 'srt-injured-cyclist-road', 'Minor Road Accident', 'Safety & Response', 'intermediate', 'While jogging on a quiet morning road, you see a cyclist slip on gravel and scrape a knee while traffic approaches behind. You will...', 5, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000006', 'srt-budget-shortfall-event', 'Event Budget Shortfall', 'Organising', 'intermediate', 'Two days before a small college sports meet, an expected sponsor withdraws leaving a shortfall for drinking water and basic first-aid supplies. You will...', 6, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000007', 'srt-wrong-train-announcement', 'Platform Change Announcement', 'Composure', 'basic', 'Five minutes before departure, a sudden announcement shifts your train to a distant platform while a family nearby looks confused about the Hindi/English announcement. You will...', 7, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000008', 'srt-teammate-quits-before-match', 'Teammate Injured Before Match', 'Leadership', 'intermediate', 'Half an hour before a local inter-hostel football match, your goalkeeper sprains an ankle and the team loses morale. You will...', 8, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000009', 'srt-false-rumour-hostel', 'Rumour Affecting a Friend', 'Social Judgement', 'advanced', 'An unverified rumour spreads in your hostel group chat blaming your roommate for damaging common room equipment. You know your roommate was studying with you. You will...', 9, true, 'ORIGINAL PRACTICE', true),
  ('00000000-0000-4000-8800-000000000010', 'srt-heavy-rain-outdoor-camp', 'Sudden Rain at Community Drive', 'Adaptability', 'intermediate', 'During a weekend community tree-plantation drive you helped organise, sudden heavy rain arrives with saplings and volunteers still out in the field. You will...', 10, true, 'ORIGINAL PRACTICE', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO ssb_sdt_sections (
  id, section_key, title, prompt, guidance, display_order, max_chars
) VALUES
  (
    '00000000-0000-4000-8900-000000000001',
    'parents',
    'What Your Parents Think About You',
    'Describe honestly how your parents view your strengths, everyday habits, responsibilities, and areas where they encourage you to improve.',
    'Keep it grounded in real family feedback—avoid exaggeration or purely flattering statements.',
    1, 2500
  ),
  (
    '00000000-0000-4000-8900-000000000002',
    'teachers',
    'What Your Teachers Think About You',
    'Summarise how school or college teachers describe your classroom conduct, sincerity, teamwork, and academic strengths or gaps.',
    'Include both positive feedback and constructive remarks teachers have shared with you.',
    2, 2500
  ),
  (
    '00000000-0000-4000-8900-000000000003',
    'friends',
    'What Your Friends Think About You',
    'Write how close friends and peers perceive your reliability, communication, humour, cooperation, and habits.',
    'Be authentic—mention how you behave inside a group during normal days and stressful moments.',
    3, 2500
  ),
  (
    '00000000-0000-4000-8900-000000000004',
    'self',
    'What You Think About Yourself',
    'Reflect honestly on who you are today: your core values, daily habits, strengths, and realistic limitations.',
    'Consistency across parents, teachers, friends, and self matters more than impressive adjectives.',
    4, 2500
  ),
  (
    '00000000-0000-4000-8900-000000000005',
    'improve',
    'Qualities You Want to Improve',
    'Identify specific habits, skills, or behavioural areas you genuinely want to strengthen and the practical steps you are taking.',
    'Choose real, actionable areas rather than disguised strengths.',
    5, 2500
  )
ON CONFLICT (id) DO NOTHING;
