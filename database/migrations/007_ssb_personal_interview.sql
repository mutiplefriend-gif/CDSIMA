-- CDS Warrior Academy — Migration 007: SSB Personal Interview & Conference Prep
-- Forward migration ONLY (DO NOT execute while PostgreSQL verification is pending).
-- Provenance: All seeded questions are ORIGINAL PRACTICE prompts authored for CDSIMA.
-- Current-affairs and live defence topics are flagged requires_verification = true.

-- =============================================================================
-- 1. User PIQ Profiles (Strictly Private, Authenticated User-Owned)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_piq_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(16) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'finalized')),
  sections_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  completion_pct SMALLINT NOT NULL DEFAULT 0 CHECK (completion_pct BETWEEN 0 AND 100),
  revision_count INTEGER NOT NULL DEFAULT 0 CHECK (revision_count >= 0),
  finalized_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_piq_profiles_user ON ssb_piq_profiles (user_id);

-- =============================================================================
-- 2. PIQ Revisions (Immutable Snapshots Saved on Finalize / Explicit Save)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_piq_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  piq_profile_id UUID NOT NULL REFERENCES ssb_piq_profiles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revision_number INTEGER NOT NULL CHECK (revision_number >= 1),
  completion_pct SMALLINT NOT NULL DEFAULT 0 CHECK (completion_pct BETWEEN 0 AND 100),
  note VARCHAR(200) NOT NULL DEFAULT '',
  sections_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (piq_profile_id, revision_number)
);
CREATE INDEX IF NOT EXISTS idx_ssb_piq_revisions_user ON ssb_piq_revisions (user_id, created_at DESC);

-- =============================================================================
-- 3. Interview Question Bank (Personal, Defence, CA, Situational, Rapid-Fire, Mock)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_interview_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category VARCHAR(32) NOT NULL CHECK (category IN (
    'personal', 'defence_awareness', 'current_affairs', 'situational', 'rapid_fire', 'mock'
  )),
  sub_category VARCHAR(64) NOT NULL,
  set_slug VARCHAR(64),
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  question_text TEXT NOT NULL,
  guidance_note TEXT NOT NULL DEFAULT '',
  requires_verification BOOLEAN NOT NULL DEFAULT false,
  verification_note TEXT,
  is_original_practice BOOLEAN NOT NULL DEFAULT true,
  provenance VARCHAR(64) NOT NULL DEFAULT 'ORIGINAL PRACTICE',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_int_q_cat ON ssb_interview_questions (category, is_published, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_ssb_int_q_set ON ssb_interview_questions (set_slug, is_published, display_order ASC);

-- =============================================================================
-- 4. Interview Attempts (Practice, Timed Rapid-Fire, Mock Interview)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_interview_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_type VARCHAR(16) NOT NULL CHECK (attempt_type IN ('practice', 'rapid_fire', 'mock')),
  category VARCHAR(32) CHECK (category IS NULL OR category IN (
    'personal', 'defence_awareness', 'current_affairs', 'situational', 'rapid_fire', 'mock'
  )),
  set_slug VARCHAR(64),
  status VARCHAR(16) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired')),
  title VARCHAR(180) NOT NULL,
  question_ids TEXT[] NOT NULL DEFAULT '{}',
  total_questions INTEGER NOT NULL DEFAULT 0 CHECK (total_questions >= 0),
  answered_count INTEGER NOT NULL DEFAULT 0 CHECK (answered_count >= 0),
  skipped_count INTEGER NOT NULL DEFAULT 0 CHECK (skipped_count >= 0),
  total_word_count INTEGER NOT NULL DEFAULT 0 CHECK (total_word_count >= 0),
  improvement_notes TEXT NOT NULL DEFAULT '',
  self_eval_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_int_attempts_user ON ssb_interview_attempts (user_id, updated_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ssb_interview_active_unique
  ON ssb_interview_attempts (user_id, attempt_type)
  WHERE status = 'in_progress';

-- =============================================================================
-- 5. Interview Responses
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_interview_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES ssb_interview_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES ssb_interview_questions(id) ON DELETE RESTRICT,
  response_text TEXT NOT NULL DEFAULT '',
  reasoning_text TEXT NOT NULL DEFAULT '',
  speaking_notes TEXT NOT NULL DEFAULT '',
  is_skipped BOOLEAN NOT NULL DEFAULT false,
  word_count INTEGER NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (attempt_id, question_id)
);
CREATE INDEX IF NOT EXISTS idx_ssb_int_responses_attempt ON ssb_interview_responses (attempt_id);

-- =============================================================================
-- 6. Conference Preparation Progress (User-Owned)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_conference_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  checklist_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  reflection_notes TEXT NOT NULL DEFAULT '',
  post_conference_notes TEXT NOT NULL DEFAULT '',
  completion_pct SMALLINT NOT NULL DEFAULT 0 CHECK (completion_pct BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_conf_progress_user ON ssb_conference_progress (user_id);

-- =============================================================================
-- Preflight Conflict Checks (Abort Loudly on Mismatched Seeded Identifiers)
-- =============================================================================
DO $$
DECLARE
  v_conflict RECORD;
BEGIN
  SELECT q.id, q.category AS actual_cat, v.expected_cat
    INTO v_conflict
    FROM ssb_interview_questions q
    JOIN (VALUES
      ('00000000-0000-4000-9100-000000000001'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000002'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000003'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000004'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000005'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000006'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000007'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000008'::uuid, 'personal'),
      ('00000000-0000-4000-9100-000000000011'::uuid, 'defence_awareness'),
      ('00000000-0000-4000-9100-000000000012'::uuid, 'defence_awareness'),
      ('00000000-0000-4000-9100-000000000013'::uuid, 'defence_awareness'),
      ('00000000-0000-4000-9100-000000000014'::uuid, 'defence_awareness'),
      ('00000000-0000-4000-9100-000000000015'::uuid, 'defence_awareness'),
      ('00000000-0000-4000-9100-000000000016'::uuid, 'defence_awareness'),
      ('00000000-0000-4000-9100-000000000021'::uuid, 'current_affairs'),
      ('00000000-0000-4000-9100-000000000022'::uuid, 'current_affairs'),
      ('00000000-0000-4000-9100-000000000023'::uuid, 'current_affairs'),
      ('00000000-0000-4000-9100-000000000024'::uuid, 'current_affairs'),
      ('00000000-0000-4000-9100-000000000031'::uuid, 'situational'),
      ('00000000-0000-4000-9100-000000000032'::uuid, 'situational'),
      ('00000000-0000-4000-9100-000000000033'::uuid, 'situational'),
      ('00000000-0000-4000-9100-000000000034'::uuid, 'situational'),
      ('00000000-0000-4000-9100-000000000041'::uuid, 'rapid_fire'),
      ('00000000-0000-4000-9100-000000000042'::uuid, 'rapid_fire'),
      ('00000000-0000-4000-9100-000000000043'::uuid, 'rapid_fire'),
      ('00000000-0000-4000-9100-000000000044'::uuid, 'rapid_fire'),
      ('00000000-0000-4000-9100-000000000045'::uuid, 'rapid_fire'),
      ('00000000-0000-4000-9100-000000000046'::uuid, 'rapid_fire'),
      ('00000000-0000-4000-9100-000000000051'::uuid, 'mock'),
      ('00000000-0000-4000-9100-000000000052'::uuid, 'mock'),
      ('00000000-0000-4000-9100-000000000053'::uuid, 'mock'),
      ('00000000-0000-4000-9100-000000000054'::uuid, 'mock')
    ) AS v(expected_id, expected_cat)
      ON q.id = v.expected_id
   WHERE q.category <> v.expected_cat
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 007 aborted: ssb_interview_questions id % exists with conflicting category "%" (expected "%"). Existing data was not modified.',
      v_conflict.id, v_conflict.actual_cat, v_conflict.expected_cat;
  END IF;
END $$;

-- =============================================================================
-- Idempotent Seed Data: ORIGINAL PRACTICE Question Bank
-- =============================================================================
INSERT INTO ssb_interview_questions (
  id, category, sub_category, set_slug, difficulty, question_text,
  guidance_note, requires_verification, verification_note,
  is_original_practice, provenance, display_order, is_published
) VALUES
  -- Personal Background (8)
  ('00000000-0000-4000-9100-000000000001', 'personal', 'Introduction', NULL, 'basic', 'Tell me briefly about yourself, your hometown, and what shapes your daily routine.', 'Keep it truthful, structured, and aligned with your PIQ.', false, NULL, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9100-000000000002', 'personal', 'Family', NULL, 'basic', 'Who in your family has influenced you the most and in what practical way?', 'Share a real everyday example rather than generic praise.', false, NULL, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9100-000000000003', 'personal', 'Academics', NULL, 'basic', 'Which subject did you find most challenging during graduation, and how did you handle it?', 'Be honest about gaps and concrete steps taken.', false, NULL, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9100-000000000004', 'personal', 'Hobbies & Sports', NULL, 'basic', 'Describe one hobby or sport you actively follow and what it has taught you.', 'Only claim hobbies you genuinely spend time on.', false, NULL, true, 'ORIGINAL PRACTICE', 4, true),
  ('00000000-0000-4000-9100-000000000005', 'personal', 'Failures & Lessons', NULL, 'intermediate', 'Recall a setback or mistake from the last two years and what you changed afterward.', 'Own your mistake honestly without blaming others.', false, NULL, true, 'ORIGINAL PRACTICE', 5, true),
  ('00000000-0000-4000-9100-000000000006', 'personal', 'Responsibility & Leadership', NULL, 'intermediate', 'Describe a time you took responsibility for a group task without being asked.', 'Keep the story proportional to your real experience.', false, NULL, true, 'ORIGINAL PRACTICE', 6, true),
  ('00000000-0000-4000-9100-000000000007', 'personal', 'Motivation', NULL, 'basic', 'Why do you want to join the Armed Forces, and why your preferred service/academy?', 'Focus on honest motivation and awareness of military life.', false, NULL, true, 'ORIGINAL PRACTICE', 7, true),
  ('00000000-0000-4000-9100-000000000008', 'personal', 'Goals', NULL, 'basic', 'If you are not recommended this time, what is your practical plan for the next 12 months?', 'Show composure, realism, and constructive effort.', false, NULL, true, 'ORIGINAL PRACTICE', 8, true),

  -- Defence Awareness (6)
  ('00000000-0000-4000-9100-000000000011', 'defence_awareness', 'Defence Structure', NULL, 'basic', 'Explain the broad tri-service structure of the Indian Armed Forces and the role of the Coast Guard.', 'Stable foundational knowledge; keep explanations clear.', false, NULL, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9100-000000000012', 'defence_awareness', 'Ranks & Commands', NULL, 'basic', 'State the equivalent officer ranks across the Indian Army, Navy, and Air Force.', 'Verify official rank tables before quoting exact titles.', false, NULL, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9100-000000000013', 'defence_awareness', 'Training Academies', NULL, 'basic', 'Compare the training focus of IMA, OTA, INA, and AFA through CDS entry routes.', 'Distinguish permanent vs short service entries accurately.', false, NULL, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9100-000000000014', 'defence_awareness', 'Current Leadership & Commands', NULL, 'intermediate', 'Name the current Chiefs of the three Services and the Chief of Defence Staff (CDS).', 'Always verify live appointments from official MoD/PIB releases.', true, 'Verify current official appointments before your interview.', true, 'ORIGINAL PRACTICE', 4, true),
  ('00000000-0000-4000-9100-000000000015', 'defence_awareness', 'Joint Exercises', NULL, 'intermediate', 'Describe two recent joint military exercises involving India and their broad purpose.', 'Do not guess dates or locations; verify from official press releases.', true, 'Verify latest exercise editions and participating nations.', true, 'ORIGINAL PRACTICE', 5, true),
  ('00000000-0000-4000-9100-000000000016', 'defence_awareness', 'Military History & Security', NULL, 'advanced', 'What key lessons from post-independence military history remain relevant to national security?', 'Present balanced, factual points without exaggeration.', false, NULL, true, 'ORIGINAL PRACTICE', 6, true),

  -- Current Affairs & Opinion (4)
  ('00000000-0000-4000-9100-000000000021', 'current_affairs', 'National & Economy', NULL, 'intermediate', 'What is your balanced view on balancing economic growth with environmental protection?', 'Note supporting points, opposing points, and a calm conclusion.', true, 'Verify current policy facts before citing figures.', true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9100-000000000022', 'current_affairs', 'International Relations', NULL, 'advanced', 'How can regional diplomacy strengthen maritime and disaster-relief cooperation?', 'Separate factual background from personal opinion.', true, 'Verify recent diplomatic developments before citing events.', true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9100-000000000023', 'current_affairs', 'Science & Technology', NULL, 'basic', 'What opportunities and risks does widespread digital technology create for students?', 'Use practical examples and balanced reasoning.', false, NULL, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9100-000000000024', 'current_affairs', 'Social & Education', NULL, 'basic', 'How can colleges better prepare graduates for real-world responsibilities?', 'Frame constructive, realistic suggestions.', false, NULL, true, 'ORIGINAL PRACTICE', 4, true),

  -- Situational (4)
  ('00000000-0000-4000-9100-000000000031', 'situational', 'Conflict Resolution', NULL, 'basic', 'Two close friends in your project team disagree sharply before a deadline. How do you handle it?', 'State your action and briefly explain your reasoning.', false, NULL, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9100-000000000032', 'situational', 'Ethical Dilemma', NULL, 'intermediate', 'A teammate suggests copying a shortcut into a graded submission to save time. What do you do?', 'Explain your principle calmly without sounding preachy.', false, NULL, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9100-000000000033', 'situational', 'Crisis Management', NULL, 'intermediate', 'Your outdoor group trip faces sudden heavy rain and one member loses their phone. What steps do you take?', 'Prioritise safety, communication, and calm teamwork.', false, NULL, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9100-000000000034', 'situational', 'Time Management', NULL, 'basic', 'You have an important exam, a family errand, and a team practice all on the same day. How do you prioritise?', 'Show practical trade-offs and communication.', false, NULL, true, 'ORIGINAL PRACTICE', 4, true),

  -- Rapid-Fire Sets (6 across 2 sets)
  ('00000000-0000-4000-9100-000000000041', 'rapid_fire', 'Personal', 'ciq-education-set', 'basic', 'Recall your three favourite subjects, one teacher you admired, and why.', 'Practice answering sequentially without losing composure.', false, NULL, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9100-000000000042', 'rapid_fire', 'Academics', 'ciq-education-set', 'basic', 'What were your Class 10, Class 12, and graduation trends? Explain any dip honestly.', 'Own facts clearly and concisely.', false, NULL, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9100-000000000043', 'rapid_fire', 'Activities', 'ciq-education-set', 'basic', 'List your key college activities, positions held, and one lesson learned from them.', 'Stay brief and specific.', false, NULL, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9100-000000000044', 'rapid_fire', 'Family', 'ciq-family-routine-set', 'basic', 'Describe a typical weekday from waking up to sleeping, including responsibilities at home.', 'Show realistic, consistent habits.', false, NULL, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9100-000000000045', 'rapid_fire', 'Friends', 'ciq-family-routine-set', 'basic', 'Who are your closest friends, what do they appreciate about you, and what do they tease you about?', 'Keep answers natural and honest.', false, NULL, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9100-000000000046', 'rapid_fire', 'Motivation', 'ciq-family-routine-set', 'basic', 'State your preferred service, entry route, and two backup plans calmly.', 'Concise clarity beats rehearsed speeches.', false, NULL, true, 'ORIGINAL PRACTICE', 3, true),

  -- Mock Interview Pool (4)
  ('00000000-0000-4000-9100-000000000051', 'mock', 'Opening & Background', NULL, 'basic', 'Walk me through your educational journey and key interests in about two minutes.', 'Write your response and optional speaking notes.', false, NULL, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9100-000000000052', 'mock', 'Defence & Motivation', NULL, 'intermediate', 'What attracts you to officer life, and what challenges do you expect during academy training?', 'Acknowledge both discipline and responsibility honestly.', false, NULL, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9100-000000000053', 'mock', 'Current Affairs', NULL, 'intermediate', 'Share one recent national or defence topic you followed closely and explain both sides.', 'Verify current facts from official sources.', true, 'Verify current facts before citing dates or figures.', true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9100-000000000054', 'mock', 'Closing & Reflection', NULL, 'basic', 'What personal quality are you actively improving right now, and how do you measure progress?', 'Give a genuine example.', false, NULL, true, 'ORIGINAL PRACTICE', 4, true)
ON CONFLICT (id) DO NOTHING;
