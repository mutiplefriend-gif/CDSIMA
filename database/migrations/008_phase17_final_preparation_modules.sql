-- CDS Warrior Academy — Migration 008: Phase 17 Final Preparation Modules
-- Forward migration ONLY (DO NOT execute while PostgreSQL verification is pending).
-- Covers: Fitness (exercises, run logs, workouts), Study Planner, Revision System,
-- In-App Notifications, Categorized Resources Library, and Admin Content Audit.

-- =============================================================================
-- 1. Fitness Exercise Library (Seeded Original Safe Guidance)
-- =============================================================================
CREATE TABLE IF NOT EXISTS fitness_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(140) NOT NULL,
  category VARCHAR(24) NOT NULL CHECK (category IN (
    'running', 'endurance', 'strength', 'core', 'flexibility', 'mobility', 'balance', 'conditioning', 'recovery'
  )),
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  description TEXT NOT NULL,
  instructions TEXT NOT NULL,
  safety_precautions TEXT NOT NULL,
  beginner_modification TEXT NOT NULL,
  progression_guidance TEXT NOT NULL,
  common_mistakes TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fitness_exercises_cat ON fitness_exercises (category, difficulty, display_order ASC);

-- =============================================================================
-- 2. User Running Logs (No fake GPS — manual honest tracking)
-- =============================================================================
CREATE TABLE IF NOT EXISTS fitness_run_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  run_date DATE NOT NULL,
  distance_km NUMERIC(6,2) NOT NULL CHECK (distance_km > 0 AND distance_km <= 100),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds BETWEEN 10 AND 86400),
  avg_pace_min_per_km NUMERIC(6,2) NOT NULL CHECK (avg_pace_min_per_km >= 0),
  perceived_effort SMALLINT NOT NULL DEFAULT 5 CHECK (perceived_effort BETWEEN 1 AND 10),
  completion_status VARCHAR(16) NOT NULL DEFAULT 'completed' CHECK (completion_status IN ('planned', 'completed', 'skipped')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fitness_run_logs_user ON fitness_run_logs (user_id, run_date DESC, created_at DESC);

-- =============================================================================
-- 3. User Workout Plans
-- =============================================================================
CREATE TABLE IF NOT EXISTS fitness_workout_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(140) NOT NULL,
  scheduled_date DATE NOT NULL,
  target_area VARCHAR(24) NOT NULL CHECK (target_area IN (
    'running', 'endurance', 'strength', 'core', 'flexibility', 'mobility', 'balance', 'conditioning', 'recovery'
  )),
  target_details TEXT NOT NULL DEFAULT '',
  status VARCHAR(16) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'completed', 'skipped')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fitness_workout_plans_user ON fitness_workout_plans (user_id, scheduled_date DESC);

-- =============================================================================
-- 4. Study Planner Tasks (User-Owned)
-- =============================================================================
CREATE TABLE IF NOT EXISTS study_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(160) NOT NULL,
  subject VARCHAR(32) NOT NULL CHECK (subject IN (
    'english', 'gk', 'mathematics', 'current_affairs', 'defence_awareness', 'ssb', 'fitness', 'interview'
  )),
  topic VARCHAR(120) NOT NULL DEFAULT '',
  scheduled_date DATE NOT NULL,
  deadline DATE,
  priority VARCHAR(12) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_study_tasks_user_date ON study_tasks (user_id, scheduled_date ASC, status);

-- =============================================================================
-- 5. Spaced Revision Items (User-Owned)
-- =============================================================================
CREATE TABLE IF NOT EXISTS revision_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_title VARCHAR(160) NOT NULL,
  subject VARCHAR(32) NOT NULL CHECK (subject IN (
    'english', 'gk', 'mathematics', 'current_affairs', 'defence_awareness', 'ssb', 'fitness', 'interview'
  )),
  source_module VARCHAR(80) NOT NULL DEFAULT 'general',
  next_review_date DATE NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 1 CHECK (interval_days BETWEEN 1 AND 180),
  confidence VARCHAR(12) NOT NULL DEFAULT 'medium' CHECK (confidence IN ('low', 'medium', 'high')),
  status VARCHAR(16) NOT NULL DEFAULT 'due' CHECK (status IN ('due', 'reviewed', 'archived')),
  review_count INTEGER NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  is_bookmarked BOOLEAN NOT NULL DEFAULT false,
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_revision_items_user_due ON revision_items (user_id, next_review_date ASC, status);

-- =============================================================================
-- 6. In-App Notifications (User-Owned)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(140) NOT NULL,
  message TEXT NOT NULL,
  notification_type VARCHAR(24) NOT NULL CHECK (notification_type IN (
    'study_task', 'overdue_task', 'revision_due', 'workout', 'mock_test', 'reminder', 'system'
  )),
  is_read BOOLEAN NOT NULL DEFAULT false,
  is_dismissed BOOLEAN NOT NULL DEFAULT false,
  link_path VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications (user_id, is_dismissed, created_at DESC);

-- =============================================================================
-- 7. Categorized Resources Library (Admin-Managed)
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(96) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(64) NOT NULL,
  resource_type VARCHAR(40) NOT NULL,
  source VARCHAR(120) NOT NULL,
  url TEXT,
  classification VARCHAR(24) NOT NULL CHECK (classification IN ('official', 'educational', 'original_cdsima')),
  verification_date DATE,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_platform_resources_cat ON platform_resources (is_published, category, classification);

-- =============================================================================
-- 8. Admin Content Audit Log (No sensitive user PII)
-- =============================================================================
CREATE TABLE IF NOT EXISTS admin_content_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  entity_type VARCHAR(48) NOT NULL,
  entity_id UUID NOT NULL,
  action VARCHAR(48) NOT NULL,
  note VARCHAR(240) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_content_audit_time ON admin_content_audit (created_at DESC);

-- =============================================================================
-- Preflight Conflict Checks
-- =============================================================================
DO $$
DECLARE
  v_conflict RECORD;
BEGIN
  SELECT e.slug, e.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM fitness_exercises e
    JOIN (VALUES
      ('00000000-0000-4000-9200-000000000001'::uuid, 'ex-easy-aerobic-jog'),
      ('00000000-0000-4000-9200-000000000002'::uuid, 'ex-interval-tempo-run'),
      ('00000000-0000-4000-9200-000000000003'::uuid, 'ex-controlled-pushups'),
      ('00000000-0000-4000-9200-000000000004'::uuid, 'ex-bodyweight-squats'),
      ('00000000-0000-4000-9200-000000000005'::uuid, 'ex-forearm-plank'),
      ('00000000-0000-4000-9200-000000000006'::uuid, 'ex-hip-ankle-mobility'),
      ('00000000-0000-4000-9200-000000000007'::uuid, 'ex-single-leg-balance'),
      ('00000000-0000-4000-9200-000000000008'::uuid, 'ex-cooldown-walk-stretch')
    ) AS v(expected_id, slug)
      ON e.slug = v.slug
   WHERE e.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 008 aborted: fitness_exercises slug "%" exists with conflicting id % (expected %).',
      v_conflict.slug, v_conflict.actual_id, v_conflict.expected_id;
  END IF;

  SELECT r.slug, r.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM platform_resources r
    JOIN (VALUES
      ('00000000-0000-4000-9300-000000000001'::uuid, 'res-upsc-official'),
      ('00000000-0000-4000-9300-000000000002'::uuid, 'res-joinindianarmy-official'),
      ('00000000-0000-4000-9300-000000000003'::uuid, 'res-joinindiannavy-official'),
      ('00000000-0000-4000-9300-000000000004'::uuid, 'res-afcat-iaf-official'),
      ('00000000-0000-4000-9300-000000000005'::uuid, 'res-cdsima-math'),
      ('00000000-0000-4000-9300-000000000006'::uuid, 'res-cdsima-english'),
      ('00000000-0000-4000-9300-000000000007'::uuid, 'res-cdsima-gk'),
      ('00000000-0000-4000-9300-000000000008'::uuid, 'res-cdsima-ssb-guide'),
      ('00000000-0000-4000-9300-000000000009'::uuid, 'res-edu-ncert'),
      ('00000000-0000-4000-9300-000000000010'::uuid, 'res-cdsima-medical-awareness')
    ) AS v(expected_id, slug)
      ON r.slug = v.slug
   WHERE r.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 008 aborted: platform_resources slug "%" exists with conflicting id % (expected %).',
      v_conflict.slug, v_conflict.actual_id, v_conflict.expected_id;
  END IF;
END $$;

-- =============================================================================
-- Idempotent Seed Data
-- =============================================================================
INSERT INTO fitness_exercises (
  id, slug, name, category, difficulty, description, instructions,
  safety_precautions, beginner_modification, progression_guidance, common_mistakes, display_order
) VALUES
  ('00000000-0000-4000-9200-000000000001', 'ex-easy-aerobic-jog', 'Easy Aerobic Jog', 'running', 'beginner', 'Steady conversational-pace jog to build foundational stamina.', 'Warm up with 5 min brisk walk. Jog at a relaxed pace where you can speak short sentences.', 'Stop immediately if dizzy, breathless, or experiencing chest/joint pain. Hydrate well.', 'Alternate 2 min brisk walk with 1 min easy jog.', 'Add 5 minutes weekly only if recovery feels comfortable.', 'Starting too fast and neglecting warm-up.', 1),
  ('00000000-0000-4000-9200-000000000002', 'ex-interval-tempo-run', 'Controlled Tempo Strides', 'endurance', 'intermediate', 'Short steady-fast segments with generous walk/jog recovery.', 'After a 10 min warm-up, run comfortably brisk for 2 min, recover 2 min walk.', 'Only add intervals after building 4–6 weeks of comfortable aerobic running.', 'Reduce fast segment to 45 seconds.', 'Increase repeats gradually while keeping at least 1 recovery day between sessions.', 'Sprinting all-out every interval with poor form.', 2),
  ('00000000-0000-4000-9200-000000000003', 'ex-controlled-pushups', 'Controlled Push-Ups', 'strength', 'beginner', 'Upper-body and core endurance drill.', 'Keep body in a straight line, lower chest calmly, press smoothly up.', 'Maintain neutral wrists and neck; stop on sharp shoulder pain.', 'Perform incline push-ups on a sturdy bench or wall.', 'Build clean full-range sets gradually over weeks.', 'Sagging hips or rushing half-reps.', 3),
  ('00000000-0000-4000-9200-000000000004', 'ex-bodyweight-squats', 'Bodyweight Squats', 'strength', 'beginner', 'Lower-body strength and joint stability.', 'Feet shoulder-width apart, sit hips back keeping heels planted, stand smoothly.', 'Keep knees tracking naturally over toes; avoid painful depth.', 'Use a chair behind you as a safe depth guide.', 'Add slow 3-second lowering tempo before volume.', 'Heels lifting off the ground or rounding lower back.', 4),
  ('00000000-0000-4000-9200-000000000005', 'ex-forearm-plank', 'Forearm Plank', 'core', 'beginner', 'Isometric trunk stability and posture awareness.', 'Elbows under shoulders, brace gently, breathe normally.', 'Stop if lower back arches sharply or trembles uncontrollably.', 'Hold from knees for shorter 15–20s sets.', 'Increase duration gradually while keeping clean breathing.', 'Holding breath or dropping the hips.', 5),
  ('00000000-0000-4000-9200-000000000006', 'ex-hip-ankle-mobility', 'Dynamic Hip & Ankle Mobility', 'mobility', 'beginner', 'Gentle pre-session range-of-motion preparation.', 'Perform slow controlled ankle circles, leg swings, and gentle hip openers.', 'Move within a pain-free range; never bounce sharply.', 'Hold a wall for support during leg swings.', 'Perform 5 minutes consistently before runs and drills.', 'Skipping mobility entirely before running.', 6),
  ('00000000-0000-4000-9200-000000000007', 'ex-single-leg-balance', 'Single-Leg Balance Hold', 'balance', 'beginner', 'Postural control and ankle stability awareness.', 'Stand tall on one foot near a wall for safety; hold calm focus for 20–30s.', 'Keep a sturdy support within arm reach.', 'Tap toes lightly to the floor as needed.', 'Progress slowly to slightly softer safe ground.', 'Locking the standing knee rigidly.', 7),
  ('00000000-0000-4000-9200-000000000008', 'ex-cooldown-walk-stretch', 'Cool-Down Walk & Gentle Stretch', 'recovery', 'beginner', 'Supports gradual heart-rate lowering and recovery.', 'Walk 5 min slowly, then hold gentle calf, hamstring, and quad stretches 20–30s.', 'Stretch to mild tension only—never pain.', 'Hold seated stretches if tired.', 'Pair with hydration, balanced nutrition, and 7–8h sleep.', 'Stopping abruptly right after intense running.', 8)
ON CONFLICT (id) DO NOTHING;

INSERT INTO platform_resources (
  id, slug, title, description, category, resource_type, source, url, classification, verification_date, is_published
) VALUES
  ('00000000-0000-4000-9300-000000000001', 'res-upsc-official', 'UPSC Official Portal (CDS Notifications)', 'Official CDS examination notifications, syllabus, eligibility, and calendars.', 'Current Affairs', 'Official Portal', 'UPSC', 'https://upsc.gov.in', 'official', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000002', 'res-joinindianarmy-official', 'Join Indian Army Official Portal', 'Official Indian Army recruitment notices, SSB instructions, and IMA/OTA entry info.', 'IMA Preparation', 'Official Portal', 'Indian Army / MoD', 'https://joinindianarmy.nic.in', 'official', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000003', 'res-joinindiannavy-official', 'Join Indian Navy Official Portal', 'Official Indian Navy officer entry and INA recruitment details.', 'Defence Awareness', 'Official Portal', 'Indian Navy', 'https://www.joinindiannavy.gov.in', 'official', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000004', 'res-afcat-iaf-official', 'Indian Air Force Careers Portal', 'Official IAF officer entry and academy information.', 'Defence Awareness', 'Official Portal', 'Indian Air Force', 'https://afcat.cdac.in', 'official', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000005', 'res-cdsima-math', 'CDSIMA Elementary Mathematics Academy', 'Complete 42-chapter structured Elementary Mathematics course with practice tests.', 'CDS Mathematics', 'Interactive Academy', 'CDSIMA', '/mathematics', 'original_cdsima', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000006', 'res-cdsima-english', 'CDSIMA English Academy', 'Complete 30-chapter English course with grammar, vocabulary lab, and mock drills.', 'CDS English', 'Interactive Academy', 'CDSIMA', '/english', 'original_cdsima', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000007', 'res-cdsima-gk', 'CDSIMA General Knowledge Academy', '36-chapter GK encyclopedia covering History, Geography, Polity, Economy, and Science.', 'CDS General Knowledge', 'Interactive Academy', 'CDSIMA', '/gk', 'original_cdsima', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000008', 'res-cdsima-ssb-guide', 'CDSIMA SSB Complete Guide (OIR/PPDT/Psych/GTO/IO)', 'Integrated Stage I & Stage II practice workspace with honest self-reflection.', 'SSB Preparation', 'Interactive Academy', 'CDSIMA', '/ssb', 'original_cdsima', '2026-12-23', true),
  ('00000000-0000-4000-9300-000000000009', 'res-edu-ncert', 'NCERT Foundational Textbooks', 'Standard educational foundation for History, Geography, Polity, Economy, and Science.', 'Geography', 'Educational Portal', 'NCERT', 'https://ncert.nic.in', 'educational', '2026-12-22', true),
  ('00000000-0000-4000-9300-000000000010', 'res-cdsima-medical-awareness', 'CDSIMA Medical Awareness Guide', 'Non-diagnostic educational overview and preparation checklist; verify official standards.', 'Medical Awareness', 'Educational Guide', 'CDSIMA', '/medical', 'original_cdsima', '2026-12-23', true)
ON CONFLICT (id) DO NOTHING;
