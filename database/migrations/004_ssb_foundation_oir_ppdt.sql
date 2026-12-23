-- CDS Warrior Academy — Migration 004: SSB Foundation, OIR & PPDT
-- Forward migration ONLY (NOT executed while Phase 10 PostgreSQL recovery is blocked).

CREATE TABLE IF NOT EXISTS ssb_module_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_slug VARCHAR(40) NOT NULL CHECK (module_slug IN ('overview', 'olq', 'oir', 'ppdt', 'resources')),
  completion_pct SMALLINT NOT NULL DEFAULT 0 CHECK (completion_pct BETWEEN 0 AND 100),
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, module_slug)
);
CREATE INDEX IF NOT EXISTS idx_ssb_module_progress_user ON ssb_module_progress (user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS oir_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(20) NOT NULL CHECK (category IN ('verbal', 'non_verbal')),
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS oir_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES oir_topics(id) ON DELETE RESTRICT,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  stem TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT NOT NULL,
  is_original_practice BOOLEAN NOT NULL DEFAULT true,
  source_reference TEXT NOT NULL DEFAULT 'CDSIMA Original Practice Material',
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_oir_questions_topic_diff ON oir_questions (topic_id, difficulty, is_published);

CREATE TABLE IF NOT EXISTS oir_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_slug VARCHAR(64),
  difficulty VARCHAR(16) CHECK (difficulty IS NULL OR difficulty IN ('basic', 'intermediate', 'advanced')),
  status VARCHAR(16) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired')),
  total_questions INTEGER NOT NULL CHECK (total_questions >= 0),
  correct_count INTEGER NOT NULL DEFAULT 0,
  incorrect_count INTEGER NOT NULL DEFAULT 0,
  unattempted_count INTEGER NOT NULL DEFAULT 0,
  accuracy_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_oir_attempts_user ON oir_attempts (user_id, started_at DESC);

CREATE TABLE IF NOT EXISTS oir_attempt_answers (
  attempt_id UUID NOT NULL REFERENCES oir_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES oir_questions(id) ON DELETE RESTRICT,
  selected_option CHAR(1) CHECK (selected_option IS NULL OR selected_option IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN,
  PRIMARY KEY (attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS ppdt_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  scene_description TEXT NOT NULL,
  observation_prompts TEXT[] NOT NULL DEFAULT '{}',
  is_original_exercise BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ppdt_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES ppdt_exercises(id) ON DELETE RESTRICT,
  status VARCHAR(16) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted')),
  characters_summary TEXT NOT NULL DEFAULT '',
  main_character_age VARCHAR(24) NOT NULL DEFAULT '',
  main_character_gender VARCHAR(24) NOT NULL DEFAULT '',
  main_character_mood VARCHAR(32) NOT NULL DEFAULT '',
  situation_summary TEXT NOT NULL DEFAULT '',
  story_text TEXT NOT NULL DEFAULT '',
  self_eval_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
  word_count INTEGER NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_ppdt_attempts_user ON ppdt_attempts (user_id, updated_at DESC);

-- =============================================================================
-- Idempotent Seed Data: Original Practice Content Only (NO official PYQs)
-- Stable UUIDs ensure consistent references across repository queries & tests.
-- =============================================================================

-- Explicit preflight conflict check: fail loudly BEFORE inserting if any existing
-- row holds a seeded slug under a different UUID, or a seeded question ID under
-- a different topic_id. Never silently overwrite existing curriculum data.
DO $$
DECLARE
  v_conflict RECORD;
BEGIN
  SELECT t.slug, t.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM oir_topics t
    JOIN (VALUES
      ('00000000-0000-4000-8100-000000000001'::uuid, 'verbal-reasoning'),
      ('00000000-0000-4000-8100-000000000002'::uuid, 'non-verbal-reasoning'),
      ('00000000-0000-4000-8100-000000000003'::uuid, 'analogy'),
      ('00000000-0000-4000-8100-000000000004'::uuid, 'classification'),
      ('00000000-0000-4000-8100-000000000005'::uuid, 'series-completion'),
      ('00000000-0000-4000-8100-000000000006'::uuid, 'coding-decoding'),
      ('00000000-0000-4000-8100-000000000007'::uuid, 'direction-sense'),
      ('00000000-0000-4000-8100-000000000008'::uuid, 'blood-relations'),
      ('00000000-0000-4000-8100-000000000009'::uuid, 'mathematical-reasoning'),
      ('00000000-0000-4000-8100-000000000010'::uuid, 'spatial-reasoning'),
      ('00000000-0000-4000-8100-000000000011'::uuid, 'pattern-recognition'),
      ('00000000-0000-4000-8100-000000000012'::uuid, 'figure-based-reasoning')
    ) AS v(expected_id, slug)
      ON t.slug = v.slug
   WHERE t.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 004 aborted: oir_topics slug "%" exists with conflicting id % (expected %). Existing data was not modified.',
      v_conflict.slug, v_conflict.actual_id, v_conflict.expected_id;
  END IF;

  SELECT e.slug, e.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM ppdt_exercises e
    JOIN (VALUES
      ('00000000-0000-4000-8300-000000000001'::uuid, 'rural-footbridge-rain'),
      ('00000000-0000-4000-8300-000000000002'::uuid, 'community-library-power-cut')
    ) AS v(expected_id, slug)
      ON e.slug = v.slug
   WHERE e.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 004 aborted: ppdt_exercises slug "%" exists with conflicting id % (expected %). Existing data was not modified.',
      v_conflict.slug, v_conflict.actual_id, v_conflict.expected_id;
  END IF;

  SELECT q.id, q.topic_id AS actual_topic_id, v.expected_topic_id
    INTO v_conflict
    FROM oir_questions q
    JOIN (VALUES
      ('00000000-0000-4000-8200-000000000001'::uuid, '00000000-0000-4000-8100-000000000005'::uuid),
      ('00000000-0000-4000-8200-000000000002'::uuid, '00000000-0000-4000-8100-000000000003'::uuid),
      ('00000000-0000-4000-8200-000000000003'::uuid, '00000000-0000-4000-8100-000000000004'::uuid),
      ('00000000-0000-4000-8200-000000000004'::uuid, '00000000-0000-4000-8100-000000000006'::uuid),
      ('00000000-0000-4000-8200-000000000005'::uuid, '00000000-0000-4000-8100-000000000007'::uuid),
      ('00000000-0000-4000-8200-000000000006'::uuid, '00000000-0000-4000-8100-000000000008'::uuid),
      ('00000000-0000-4000-8200-000000000007'::uuid, '00000000-0000-4000-8100-000000000009'::uuid),
      ('00000000-0000-4000-8200-000000000008'::uuid, '00000000-0000-4000-8100-000000000010'::uuid)
    ) AS v(id, expected_topic_id)
      ON q.id = v.id
   WHERE q.topic_id <> v.expected_topic_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 004 aborted: oir_questions id % exists with conflicting topic_id % (expected %). Existing data was not modified.',
      v_conflict.id, v_conflict.actual_topic_id, v_conflict.expected_topic_id;
  END IF;
END $$;

INSERT INTO oir_topics (id, slug, name, category, description, display_order) VALUES
  ('00000000-0000-4000-8100-000000000001', 'verbal-reasoning', 'Verbal Reasoning', 'verbal', 'Logical deductions and sentence-based reasoning.', 1),
  ('00000000-0000-4000-8100-000000000002', 'non-verbal-reasoning', 'Non-Verbal Reasoning', 'non_verbal', 'Shape, rotation, and visual pattern logic.', 2),
  ('00000000-0000-4000-8100-000000000003', 'analogy', 'Analogy', 'verbal', 'Identifying parallel relationships between pairs.', 3),
  ('00000000-0000-4000-8100-000000000004', 'classification', 'Classification (Odd One Out)', 'verbal', 'Spotting the item that does not share a common rule.', 4),
  ('00000000-0000-4000-8100-000000000005', 'series-completion', 'Series Completion', 'verbal', 'Finding missing terms in number or letter sequences.', 5),
  ('00000000-0000-4000-8100-000000000006', 'coding-decoding', 'Coding-Decoding', 'verbal', 'Deciphering substitution and shift rules.', 6),
  ('00000000-0000-4000-8100-000000000007', 'direction-sense', 'Direction Sense', 'verbal', 'Tracking turns, bearings, and net displacement.', 7),
  ('00000000-0000-4000-8100-000000000008', 'blood-relations', 'Blood Relations', 'verbal', 'Mapping family connections clearly.', 8),
  ('00000000-0000-4000-8100-000000000009', 'mathematical-reasoning', 'Mathematical Reasoning', 'verbal', 'Quick arithmetic and operational logic.', 9),
  ('00000000-0000-4000-8100-000000000010', 'spatial-reasoning', 'Spatial Reasoning', 'non_verbal', 'Cube folding, mirror views, and orientation.', 10),
  ('00000000-0000-4000-8100-000000000011', 'pattern-recognition', 'Pattern Recognition', 'non_verbal', 'Identifying progressive visual or matrix rules.', 11),
  ('00000000-0000-4000-8100-000000000012', 'figure-based-reasoning', 'Figure-Based Reasoning', 'non_verbal', 'Counting shapes and embedded figure logic.', 12)
ON CONFLICT (id) DO NOTHING;

INSERT INTO oir_questions (
  id, topic_id, difficulty, stem, option_a, option_b, option_c, option_d,
  correct_option, explanation, is_original_practice, source_reference, is_published
) VALUES
  (
    '00000000-0000-4000-8200-000000000001',
    '00000000-0000-4000-8100-000000000005',
    'basic',
    'Find the next number in the series: 3, 6, 12, 24, ?',
    '36', '42', '48', '54',
    'C',
    'Each term doubles the previous term: 24 × 2 = 48.',
    true, 'CDSIMA Original Practice Material', true
  ),
  (
    '00000000-0000-4000-8200-000000000002',
    '00000000-0000-4000-8100-000000000003',
    'basic',
    'Compass : Direction :: Thermometer : ?',
    'Speed', 'Temperature', 'Pressure', 'Distance',
    'B',
    'A compass measures direction; a thermometer measures temperature.',
    true, 'CDSIMA Original Practice Material', true
  ),
  (
    '00000000-0000-4000-8200-000000000003',
    '00000000-0000-4000-8100-000000000004',
    'basic',
    'Identify the odd one out: Triangle, Square, Circle, Rectangle',
    'Triangle', 'Square', 'Circle', 'Rectangle',
    'C',
    'Triangle, square, and rectangle are polygons made of straight line segments; a circle is curved.',
    true, 'CDSIMA Original Practice Material', true
  ),
  (
    '00000000-0000-4000-8200-000000000004',
    '00000000-0000-4000-8100-000000000006',
    'intermediate',
    'If CAT is coded as DBU (each letter shifted +1), how is DOG coded?',
    'EPH', 'CNF', 'EPF', 'FQH',
    'A',
    'Shifting D→E, O→P, G→H gives EPH.',
    true, 'CDSIMA Original Practice Material', true
  ),
  (
    '00000000-0000-4000-8200-000000000005',
    '00000000-0000-4000-8100-000000000007',
    'intermediate',
    'A cadet walks 4 km North, turns right and walks 3 km. How far is the cadet from the starting point?',
    '5 km', '6 km', '7 km', '4 km',
    'A',
    'By Pythagoras theorem: √(4² + 3²) = √25 = 5 km.',
    true, 'CDSIMA Original Practice Material', true
  ),
  (
    '00000000-0000-4000-8200-000000000006',
    '00000000-0000-4000-8100-000000000008',
    'intermediate',
    'Pointing to a man, Meera says, "He is the only son of my father''s father." How is the man related to Meera?',
    'Brother', 'Uncle', 'Father', 'Cousin',
    'C',
    'Meera''s father''s father is her grandfather; his only son is Meera''s father.',
    true, 'CDSIMA Original Practice Material', true
  ),
  (
    '00000000-0000-4000-8200-000000000007',
    '00000000-0000-4000-8100-000000000009',
    'basic',
    'If 5 notebooks cost ₹125, how much do 8 identical notebooks cost?',
    '₹180', '₹190', '₹200', '₹220',
    'C',
    'Each notebook costs 125 / 5 = ₹25. So 8 notebooks cost 8 × 25 = ₹200.',
    true, 'CDSIMA Original Practice Material', true
  ),
  (
    '00000000-0000-4000-8200-000000000008',
    '00000000-0000-4000-8100-000000000010',
    'advanced',
    'A standard cube has 6 faces. If you look straight at one face, how many faces are adjacent (sharing an edge) to it?',
    '2', '3', '4', '5',
    'C',
    'Every face of a cube shares an edge with 4 adjacent faces (only 1 face is opposite).',
    true, 'CDSIMA Original Practice Material', true
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO ppdt_exercises (
  id, slug, title, difficulty, scene_description, observation_prompts, is_original_exercise, is_published
) VALUES
  (
    '00000000-0000-4000-8300-000000000001',
    'rural-footbridge-rain',
    'Footbridge After Heavy Rain (Original Text Scenario)',
    'basic',
    'A slightly hazy black-and-white scene shows a narrow footbridge over a swollen stream. Two young adults stand near the approach holding a bag, while an elderly cyclist waits on the other side and dark clouds gather overhead.',
    ARRAY[
      'Identify number of characters, approximate ages, gender, and mood.',
      'Note the immediate safety risk caused by the swollen stream.',
      'Plan a realistic, cooperative action without exaggerating heroism.'
    ],
    true, true
  ),
  (
    '00000000-0000-4000-8300-000000000002',
    'community-library-power-cut',
    'Evening Power Cut at Study Hall (Original Text Scenario)',
    'intermediate',
    'Four students sit around a long table inside a small town library when the overhead light dims. One student points toward a window, another keeps notes organized, and a librarian walks toward the doorway.',
    ARRAY[
      'Describe a calm, organized response to keep studying safely.',
      'Show clear coordination between the students and the librarian.',
      'Conclude with a practical, positive outcome.'
    ],
    true, true
  )
ON CONFLICT (id) DO NOTHING;
