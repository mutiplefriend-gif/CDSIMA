-- CDS Warrior Academy — Migration 001: Initial Relational Schema (PostgreSQL 17)
-- Forward migration. All timestamps stored in UTC (timestamptz).

CREATE EXTENSION IF NOT EXISTS citext;

-- Migration tracking
CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(64) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 1. Identity & Access
CREATE TABLE roles (
  id SMALLSERIAL PRIMARY KEY,
  name VARCHAR(32) NOT NULL UNIQUE CHECK (name IN ('aspirant', 'editor', 'admin')),
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO roles (name, description) VALUES
  ('aspirant', 'Standard CDS/SSB learner account'),
  ('editor', 'Content reviewer and curriculum editor'),
  ('admin', 'Full platform and user administrator')
ON CONFLICT (name) DO NOTHING;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email CITEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role_id SMALLINT NOT NULL REFERENCES roles(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(120) NOT NULL,
  target_academy VARCHAR(10) NOT NULL DEFAULT 'IMA' CHECK (target_academy IN ('IMA', 'INA', 'AFA', 'OTA')),
  target_exam_date DATE,
  education_level VARCHAR(120),
  date_of_birth DATE,
  gender VARCHAR(32),
  marital_status VARCHAR(32),
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  avatar_url TEXT,
  daily_study_goal_minutes INTEGER NOT NULL DEFAULT 180 CHECK (daily_study_goal_minutes BETWEEN 15 AND 960),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  sid VARCHAR NOT NULL COLLATE "default" PRIMARY KEY,
  sess JSONB NOT NULL,
  expire TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_sessions_expire ON sessions(expire);

-- 2. Curriculum Hierarchy
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(32) NOT NULL CHECK (category IN ('cds_written', 'ssb', 'defence', 'fitness', 'medical', 'ima')),
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (subject_id, slug)
);

CREATE TABLE chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE RESTRICT,
  slug VARCHAR(100) NOT NULL,
  name VARCHAR(200) NOT NULL,
  official_classification VARCHAR(20) NOT NULL CHECK (official_classification IN ('official', 'supplementary')),
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  estimated_minutes INTEGER NOT NULL DEFAULT 60 CHECK (estimated_minutes > 0),
  is_published BOOLEAN NOT NULL DEFAULT false,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'not_started'
    CHECK (verification_status IN ('not_started', 'in_progress', 'content_completed', 'under_review', 'verified', 'published')),
  last_verified_at TIMESTAMPTZ,
  UNIQUE (module_id, slug)
);

CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  syllabus_code VARCHAR(40) NOT NULL UNIQUE,
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE RESTRICT,
  slug VARCHAR(120) NOT NULL,
  name VARCHAR(220) NOT NULL,
  official_classification VARCHAR(20) NOT NULL CHECK (official_classification IN ('official', 'supplementary')),
  theory_status VARCHAR(24) NOT NULL DEFAULT 'not_started',
  practice_status VARCHAR(24) NOT NULL DEFAULT 'not_started',
  pyq_status VARCHAR(24) NOT NULL DEFAULT 'not_started',
  test_status VARCHAR(24) NOT NULL DEFAULT 'not_started',
  resource_status VARCHAR(24) NOT NULL DEFAULT 'not_started',
  revision_status VARCHAR(24) NOT NULL DEFAULT 'not_started',
  verification_status VARCHAR(24) NOT NULL DEFAULT 'not_started'
    CHECK (verification_status IN ('not_started', 'in_progress', 'content_completed', 'under_review', 'verified', 'published')),
  display_order INTEGER NOT NULL DEFAULT 0,
  last_verified_at TIMESTAMPTZ
);
CREATE INDEX idx_topics_chapter_id ON topics(chapter_id);

CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  section_type VARCHAR(32) NOT NULL CHECK (
    section_type IN (
      'intro', 'prerequisites', 'objectives', 'theory', 'definitions',
      'formulas', 'derivations', 'solved_examples', 'shortcuts',
      'common_mistakes', 'revision_notes', 'next_lesson'
    )
  ),
  title VARCHAR(220) NOT NULL,
  content_markdown TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(16) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published')),
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_lessons_topic_id ON lessons(topic_id);

CREATE TABLE content_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(40) NOT NULL,
  entity_id UUID NOT NULL,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  change_summary TEXT NOT NULL DEFAULT '',
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_content_versions_entity ON content_versions(entity_type, entity_id);

CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES chapters(id) ON DELETE SET NULL,
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  title VARCHAR(240) NOT NULL,
  resource_type VARCHAR(32) NOT NULL CHECK (resource_type IN ('youtube_search', 'official_doc', 'book', 'pdf', 'website')),
  provider VARCHAR(120) NOT NULL,
  url TEXT NOT NULL,
  difficulty VARCHAR(24) NOT NULL DEFAULT 'all',
  language VARCHAR(32) NOT NULL DEFAULT 'English',
  cost_status VARCHAR(16) NOT NULL DEFAULT 'unverified' CHECK (cost_status IN ('free', 'paid', 'unverified')),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  last_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Questions & PYQs
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('official_pyq', 'adapted_pyq', 'practice')),
  exam_year SMALLINT CHECK (exam_year IS NULL OR exam_year BETWEEN 1990 AND 2100),
  exam_session VARCHAR(4) CHECK (exam_session IS NULL OR exam_session IN ('I', 'II')),
  academy_scope VARCHAR(10) NOT NULL DEFAULT 'ALL' CHECK (academy_scope IN ('ALL', 'IMA', 'INA', 'AFA', 'OTA')),
  question_type VARCHAR(20) NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'numerical', 'rc', 'ordering', 'cloze')),
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced', 'cds_level')),
  stem_markdown TEXT NOT NULL,
  marks NUMERIC(6,4) NOT NULL DEFAULT 1.0000 CHECK (marks > 0),
  negative_marks NUMERIC(6,4) NOT NULL DEFAULT 0.3333 CHECK (negative_marks >= 0),
  estimated_seconds INTEGER NOT NULL DEFAULT 60 CHECK (estimated_seconds > 0),
  passage_group_id UUID,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'under_review'
    CHECK (verification_status IN ('not_started', 'in_progress', 'content_completed', 'under_review', 'verified', 'published')),
  source_reference TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_questions_filter ON questions(subject_id, topic_id, source_type, difficulty, exam_year);
CREATE INDEX idx_questions_stem_fts ON questions USING GIN (to_tsvector('english', stem_markdown));

CREATE TABLE question_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  option_label CHAR(1) NOT NULL CHECK (option_label IN ('A', 'B', 'C', 'D')),
  option_text TEXT NOT NULL,
  display_order SMALLINT NOT NULL,
  UNIQUE (question_id, option_label)
);

CREATE TABLE question_answers (
  question_id UUID PRIMARY KEY REFERENCES questions(id) ON DELETE CASCADE,
  correct_option_label CHAR(1) NOT NULL CHECK (correct_option_label IN ('A', 'B', 'C', 'D')),
  explanation_markdown TEXT NOT NULL,
  shortcut_markdown TEXT,
  common_mistake_note TEXT,
  verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ
);

-- 4. Mock Test Engine
CREATE TABLE tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(220) NOT NULL,
  category VARCHAR(24) NOT NULL CHECK (
    category IN ('chapter', 'subject', 'sectional', 'full_mock', 'pyq_paper', 'custom', 'daily_quiz', 'weekly', 'monthly')
  ),
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  academy_target VARCHAR(10) NOT NULL DEFAULT 'ALL' CHECK (academy_target IN ('ALL', 'IMA', 'INA', 'AFA', 'OTA')),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  total_marks NUMERIC(8,2) NOT NULL CHECK (total_marks > 0),
  negative_marking_factor NUMERIC(6,4) NOT NULL DEFAULT 0.3333 CHECK (negative_marking_factor BETWEEN 0 AND 1),
  total_questions INTEGER NOT NULL CHECK (total_questions >= 0),
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE test_questions (
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  question_order INTEGER NOT NULL,
  marks_override NUMERIC(6,4),
  PRIMARY KEY (test_id, question_id)
);

CREATE TABLE test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  time_spent_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0)
);
CREATE INDEX idx_test_attempts_user ON test_attempts(user_id, test_id, status);

CREATE TABLE test_attempt_answers (
  attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  selected_option CHAR(1) CHECK (selected_option IS NULL OR selected_option IN ('A', 'B', 'C', 'D')),
  is_marked_for_review BOOLEAN NOT NULL DEFAULT false,
  time_spent_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0),
  is_correct BOOLEAN,
  marks_awarded NUMERIC(6,4),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (attempt_id, question_id)
);

CREATE TABLE test_results (
  attempt_id UUID PRIMARY KEY REFERENCES test_attempts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE RESTRICT,
  total_questions INTEGER NOT NULL,
  attempted_count INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  incorrect_count INTEGER NOT NULL,
  unattempted_count INTEGER NOT NULL,
  raw_score NUMERIC(8,2) NOT NULL,
  max_score NUMERIC(8,2) NOT NULL,
  accuracy_pct NUMERIC(5,2) NOT NULL,
  avg_seconds_per_question NUMERIC(8,2) NOT NULL,
  subject_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  weak_topic_ids UUID[] NOT NULL DEFAULT '{}',
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Progress, Bookmarks, Notes, Planner, Revision
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'needs_revision')),
  completion_pct SMALLINT NOT NULL DEFAULT 0 CHECK (completion_pct BETWEEN 0 AND 100),
  time_spent_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0),
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, topic_id)
);
CREATE INDEX idx_user_progress_user_status ON user_progress(user_id, status);

CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_type VARCHAR(24) NOT NULL CHECK (entity_type IN ('topic', 'lesson', 'question', 'current_affair', 'resource')),
  entity_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, entity_type, entity_id)
);

CREATE TABLE personal_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notebook_type VARCHAR(24) NOT NULL DEFAULT 'general' CHECK (notebook_type IN ('general', 'formula', 'vocabulary', 'gk_fact', 'error', 'ssb_journal')),
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  content_markdown TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  plan_type VARCHAR(16) NOT NULL CHECK (plan_type IN ('daily', 'weekly', 'monthly')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  target_minutes INTEGER NOT NULL CHECK (target_minutes > 0),
  status VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

CREATE TABLE study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID REFERENCES study_plans(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES chapters(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  session_type VARCHAR(16) NOT NULL CHECK (session_type IN ('study', 'practice', 'revision', 'mock', 'ssb', 'fitness', 'break')),
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  actual_minutes INTEGER NOT NULL DEFAULT 0 CHECK (actual_minutes >= 0),
  status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (scheduled_end > scheduled_start)
);
CREATE INDEX idx_study_sessions_user_start ON study_sessions(user_id, scheduled_start);

CREATE TABLE revision_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  flashcard_front TEXT,
  flashcard_back TEXT,
  interval_days INTEGER NOT NULL DEFAULT 1 CHECK (interval_days > 0),
  ease_factor NUMERIC(4,2) NOT NULL DEFAULT 2.50 CHECK (ease_factor >= 1.30),
  repetitions INTEGER NOT NULL DEFAULT 0 CHECK (repetitions >= 0),
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_reviewed_at TIMESTAMPTZ,
  status VARCHAR(16) NOT NULL DEFAULT 'due' CHECK (status IN ('due', 'completed', 'suspended'))
);
CREATE INDEX idx_revision_schedules_user_next ON revision_schedules(user_id, next_review_at);

-- 6. Current Affairs, SSB, OLQs, Fitness, Notifications & Audit
CREATE TABLE current_affairs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(260) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  category VARCHAR(32) NOT NULL,
  summary TEXT NOT NULL,
  background_markdown TEXT NOT NULL DEFAULT '',
  key_facts TEXT[] NOT NULL DEFAULT '{}',
  publication_date DATE NOT NULL,
  source_name VARCHAR(160) NOT NULL,
  source_url TEXT NOT NULL,
  last_verified_at DATE,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_current_affairs_date_cat ON current_affairs(publication_date DESC, category);

CREATE TABLE ssb_practice_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_type VARCHAR(20) NOT NULL CHECK (
    module_type IN ('oir', 'ppdt', 'tat', 'wat', 'srt', 'sd', 'gto', 'interview', 'conference')
  ),
  prompt_ref_id UUID,
  prompt_text TEXT NOT NULL,
  response_text TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  self_reflection TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE olq_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  olq_number SMALLINT NOT NULL CHECK (olq_number BETWEEN 1 AND 15),
  olq_name VARCHAR(80) NOT NULL,
  self_rating SMALLINT NOT NULL CHECK (self_rating BETWEEN 1 AND 10),
  evidence_note TEXT NOT NULL DEFAULT '',
  action_plan TEXT NOT NULL DEFAULT '',
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE fitness_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  record_date DATE NOT NULL,
  plan_level VARCHAR(16) NOT NULL DEFAULT 'beginner' CHECK (plan_level IN ('beginner', 'intermediate', 'advanced')),
  activity_type VARCHAR(24) NOT NULL CHECK (
    activity_type IN ('run', 'pushups', 'situps', 'squats', 'plank', 'pullups', 'mobility', 'rest', 'recovery')
  ),
  distance_km NUMERIC(6,2) CHECK (distance_km IS NULL OR distance_km >= 0),
  duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  reps INTEGER CHECK (reps IS NULL OR reps >= 0),
  sets INTEGER CHECK (sets IS NULL OR sets >= 0),
  sleep_hours NUMERIC(4,2) CHECK (sleep_hours IS NULL OR sleep_hours BETWEEN 0 AND 24),
  hydration_liters NUMERIC(4,2) CHECK (hydration_liters IS NULL OR hydration_liters BETWEEN 0 AND 20),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_fitness_records_user_date ON fitness_records(user_id, record_date DESC);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  notif_type VARCHAR(24) NOT NULL CHECK (notif_type IN ('exam_alert', 'revision', 'planner', 'system', 'achievement')),
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  link_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_logs_created_actor ON audit_logs(created_at DESC, actor_user_id);
