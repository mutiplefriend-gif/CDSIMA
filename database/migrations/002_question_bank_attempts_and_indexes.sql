-- CDS Warrior Academy — Migration 002: Standalone Question Attempts & Question Bank Indexes
-- Forward migration ONLY (NOT executed while Phase 10 PostgreSQL recovery is blocked).

CREATE TABLE IF NOT EXISTS question_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  selected_option CHAR(1) CHECK (selected_option IS NULL OR selected_option IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN,
  marks_awarded NUMERIC(6,4) NOT NULL DEFAULT 0.0000,
  time_spent_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0),
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_question_attempts_user_attempted
  ON question_attempts (user_id, attempted_at DESC);

CREATE INDEX IF NOT EXISTS idx_question_attempts_user_question
  ON question_attempts (user_id, question_id);

-- Additional indexes supporting Phase 11 PYQ & Question Bank filtering/sorting
CREATE INDEX IF NOT EXISTS idx_questions_pyq_filter
  ON questions (is_published, source_type, exam_year DESC, exam_session, academy_scope);

CREATE INDEX IF NOT EXISTS idx_questions_difficulty_created
  ON questions (difficulty, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_entity_type
  ON bookmarks (user_id, entity_type, created_at DESC);
