-- CDS Warrior Academy — Migration 003: Mock Test Engine Enhancements
-- Forward migration ONLY (NOT executed while Phase 10 PostgreSQL recovery is blocked).

ALTER TABLE tests
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS instructions TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_official_provenance BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS source_reference TEXT;

CREATE TABLE IF NOT EXISTS test_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (test_id, name)
);

CREATE INDEX IF NOT EXISTS idx_test_sections_test_order
  ON test_sections (test_id, display_order);

ALTER TABLE test_questions
  ADD COLUMN IF NOT EXISTS section_id UUID REFERENCES test_sections(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_test_questions_order
  ON test_questions (test_id, question_order);

ALTER TABLE test_attempt_answers
  ADD COLUMN IF NOT EXISTS is_visited BOOLEAN NOT NULL DEFAULT false;

-- Prevent more than one active in_progress attempt per user per test
CREATE UNIQUE INDEX IF NOT EXISTS idx_test_attempts_single_active
  ON test_attempts (user_id, test_id)
  WHERE status = 'in_progress';

CREATE INDEX IF NOT EXISTS idx_test_results_user_evaluated
  ON test_results (user_id, evaluated_at DESC);

CREATE INDEX IF NOT EXISTS idx_tests_catalogue_filter
  ON tests (is_published, category, academy_target, created_at DESC);
