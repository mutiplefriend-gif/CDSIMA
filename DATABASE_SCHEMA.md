# CDS Warrior Academy — PostgreSQL 17 Database Schema

**Engine:** PostgreSQL 17  
**Migration Strategy:** Versioned forward/rollback SQL scripts in `database/migrations/` tracked in `schema_migrations`.  
**Naming:** `snake_case` tables/columns, UUID primary keys (`gen_random_uuid()` via `pgcrypto` or built-in PG 13+), UTC `timestamptz` timestamps.

---

## 1. Core Entity Relationship Diagram

```mermaid
erDiagram
    roles ||--o{ users : assigns
    users ||--|| user_profiles : has
    users ||--o{ test_attempts : takes
    users ||--o{ user_progress : tracks
    users ||--o{ study_plans : owns
    users ||--o{ personal_notes : writes
    users ||--o{ bookmarks : saves
    users ||--o{ fitness_records : logs
    users ||--o{ ssb_practice_records : submits
    users ||--o{ olq_assessments : evaluates

    subjects ||--o{ modules : contains
    modules ||--o{ chapters : contains
    chapters ||--o{ topics : contains
    topics ||--o{ lessons : contains
    topics ||--o{ questions : tests
    questions ||--o{ question_options : offers
    questions ||--|| question_answers : resolves

    tests ||--o{ test_questions : includes
    questions ||--o{ test_questions : appears_in
    tests ||--o{ test_attempts : spawns
    test_attempts ||--o{ test_attempt_answers : records
    test_attempts ||--|| test_results : summarizes

    study_plans ||--o{ study_sessions : schedules
```

---

## 2. Tables Overview (Normalized Relational Model)

### 2.1 Identity & Access
- **`roles`**: `id (smallserial PK)`, `name (varchar UNIQUE: aspirant | editor | admin)`, `description`, `created_at`.
- **`users`**: `id (uuid PK)`, `email (citext UNIQUE NOT NULL)`, `password_hash (text NOT NULL)`, `role_id (FK -> roles.id)`, `is_active (bool DEFAULT true)`, `last_login_at`, `created_at`, `updated_at`.
- **`user_profiles`**: `user_id (uuid PK FK -> users.id ON DELETE CASCADE)`, `full_name`, `target_academy (IMA|INA|AFA|OTA)`, `target_exam_date (date)`, `education_level`, `date_of_birth (date)`, `gender`, `marital_status`, `timezone`, `avatar_url`, `daily_study_goal_minutes (int)`, `updated_at`.
- **`sessions`**: Managed by `connect-pg-simple` (`sid PK`, `sess jsonb`, `expire timestamptz` indexed).

### 2.2 Curriculum & Educational Content
- **`subjects`**: `id (uuid PK)`, `slug (UNIQUE)`, `name`, `category (cds_written | ssb | defence | fitness | medical | ima)`, `description`, `display_order`, `is_published`, `updated_at`.
- **`modules`**: `id (uuid PK)`, `subject_id (FK)`, `slug`, `name`, `description`, `display_order`, `is_published`, UNIQUE(`subject_id`, `slug`).
- **`chapters`**: `id (uuid PK)`, `module_id (FK)`, `slug`, `name`, `official_classification (official | supplementary)`, `description`, `display_order`, `estimated_minutes`, `is_published`, `verification_status (not_started | in_progress | content_completed | under_review | verified | published)`, `last_verified_at`.
- **`topics`**: `id (uuid PK)`, `syllabus_code (varchar UNIQUE NOT NULL)`, `chapter_id (FK)`, `slug`, `name`, `official_classification (official | supplementary)`, `theory_status`, `practice_status`, `pyq_status`, `test_status`, `resource_status`, `revision_status`, `verification_status`, `display_order`, `last_verified_at`.
- **`lessons`**: `id (uuid PK)`, `topic_id (FK)`, `section_type (intro | prerequisites | objectives | theory | definitions | formulas | derivations | solved_examples | shortcuts | common_mistakes | revision_notes | next_lesson)`, `title`, `content_markdown (text)`, `display_order`, `version (int DEFAULT 1)`, `status (draft | review | published)`, `updated_by (FK -> users.id)`, `updated_at`.
- **`content_versions`**: `id (uuid PK)`, `entity_type`, `entity_id (uuid)`, `version_number (int)`, `snapshot (jsonb)`, `change_summary`, `created_by (FK -> users.id)`, `created_at`.
- **`resources`**: `id (uuid PK)`, `subject_id (FK NULL)`, `chapter_id (FK NULL)`, `topic_id (FK NULL)`, `title`, `resource_type (youtube_search | official_doc | book | pdf | website)`, `provider`, `url (text NOT NULL)`, `difficulty`, `language`, `cost_status (free | paid | unverified)`, `is_verified (bool DEFAULT false)`, `last_verified_at`, `created_at`.

### 2.3 Question Bank & PYQ Management
- **`questions`**: `id (uuid PK)`, `topic_id (FK -> topics.id)`, `subject_id (FK -> subjects.id)`, `source_type (official_pyq | adapted_pyq | practice)`, `exam_year (smallint NULL)`, `exam_session (I | II NULL)`, `academy_scope (ALL | IMA | INA | AFA | OTA)`, `question_type (mcq | numerical | rc | ordering | cloze)`, `difficulty (basic | intermediate | advanced | cds_level)`, `stem_markdown (text NOT NULL)`, `marks (numeric(6,4))`, `negative_marks (numeric(6,4))`, `estimated_seconds (int)`, `passage_group_id (uuid NULL)`, `verification_status`, `source_reference`, `is_published`, `created_at`, `updated_at`.
- **`question_options`**: `id (uuid PK)`, `question_id (FK ON DELETE CASCADE)`, `option_label (A|B|C|D)`, `option_text (text NOT NULL)`, `display_order (smallint)`, UNIQUE(`question_id`, `option_label`).
- **`question_answers`**: `question_id (uuid PK FK ON DELETE CASCADE)`, `correct_option_label (A|B|C|D)`, `explanation_markdown (text NOT NULL)`, `shortcut_markdown (text NULL)`, `common_mistake_note (text NULL)`, `verified_by (FK -> users.id NULL)`, `verified_at`.

### 2.4 Mock Test Engine
- **`tests`**: `id (uuid PK)`, `slug (UNIQUE)`, `title`, `category (chapter | subject | sectional | full_mock | pyq_paper | custom | daily_quiz | weekly | monthly)`, `subject_id (FK NULL)`, `academy_target (IMA | INA | AFA | OTA | ALL)`, `duration_seconds (int NOT NULL CHECK > 0)`, `total_marks (numeric(8,2) NOT NULL)`, `negative_marking_factor (numeric(6,4) NOT NULL DEFAULT 0.3333)`, `total_questions (int NOT NULL)`, `is_published`, `created_by (FK -> users.id NULL)`, `created_at`.
- **`test_questions`**: `test_id (FK)`, `question_id (FK)`, `question_order (int)`, `marks_override (numeric(6,4) NULL)`, PK(`test_id`, `question_id`).
- **`test_attempts`**: `id (uuid PK)`, `test_id (FK)`, `user_id (FK)`, `status (in_progress | submitted | expired)`, `started_at (timestamptz NOT NULL)`, `submitted_at (timestamptz NULL)`, `expires_at (timestamptz NOT NULL)`, `time_spent_seconds (int DEFAULT 0)`.
- **`test_attempt_answers`**: `attempt_id (FK ON DELETE CASCADE)`, `question_id (FK)`, `selected_option (char(1) NULL)`, `is_marked_for_review (bool DEFAULT false)`, `time_spent_seconds (int DEFAULT 0)`, `is_correct (bool NULL)`, `marks_awarded (numeric(6,4) NULL)`, `updated_at`, PK(`attempt_id`, `question_id`).
- **`test_results`**: `attempt_id (uuid PK FK ON DELETE CASCADE)`, `user_id (FK)`, `test_id (FK)`, `total_questions`, `attempted_count`, `correct_count`, `incorrect_count`, `unattempted_count`, `raw_score (numeric(8,2))`, `max_score (numeric(8,2))`, `accuracy_pct (numeric(5,2))`, `avg_seconds_per_question (numeric(8,2))`, `subject_breakdown (jsonb)`, `weak_topic_ids (uuid[])`, `evaluated_at`.

### 2.5 Learning Progress, Planning & Revision
- **`user_progress`**: `id (uuid PK)`, `user_id (FK)`, `topic_id (FK)`, `status (not_started | in_progress | completed | needs_revision)`, `completion_pct (smallint CHECK 0..100)`, `time_spent_seconds (int DEFAULT 0)`, `last_accessed_at`, `completed_at`, UNIQUE(`user_id`, `topic_id`).
- **`bookmarks`**: `id (uuid PK)`, `user_id (FK)`, `entity_type (topic | lesson | question | current_affair | resource)`, `entity_id (uuid)`, `created_at`, UNIQUE(`user_id`, `entity_type`, `entity_id`).
- **`personal_notes`**: `id (uuid PK)`, `user_id (FK)`, `notebook_type (general | formula | vocabulary | gk_fact | error | ssb_journal)`, `topic_id (FK NULL)`, `title`, `content_markdown`, `tags (text[])`, `created_at`, `updated_at`.
- **`study_plans`**: `id (uuid PK)`, `user_id (FK)`, `title`, `plan_type (daily | weekly | monthly)`, `start_date (date)`, `end_date (date)`, `target_minutes (int)`, `status (active | completed | archived)`, `created_at`, `updated_at`.
- **`study_sessions`**: `id (uuid PK)`, `plan_id (FK NULL ON DELETE SET NULL)`, `user_id (FK)`, `subject_id (FK NULL)`, `chapter_id (FK NULL)`, `title`, `session_type (study | practice | revision | mock | ssb | fitness | break)`, `scheduled_start (timestamptz)`, `scheduled_end (timestamptz)`, `actual_minutes (int DEFAULT 0)`, `status (pending | in_progress | completed | skipped)`, `notes`, `created_at`, `updated_at`.
- **`revision_schedules`**: `id (uuid PK)`, `user_id (FK)`, `topic_id (FK NULL)`, `flashcard_front (text NULL)`, `flashcard_back (text NULL)`, `interval_days (int DEFAULT 1)`, `ease_factor (numeric(4,2) DEFAULT 2.50)`, `repetitions (int DEFAULT 0)`, `next_review_at (timestamptz NOT NULL)`, `last_reviewed_at`, `status (due | completed | suspended)`.

### 2.6 Current Affairs, SSB, Fitness, Notifications & Audit
- **`current_affairs`**: `id (uuid PK)`, `title`, `slug (UNIQUE)`, `category (national | international | defence | exercises | science | tech | space | economy | schemes | appointments | awards | sports | summits | organisations | days | reports | indexes | environment | personalities | ir)`, `summary`, `background_markdown`, `key_facts (text[])`, `publication_date (date NOT NULL)`, `source_name`, `source_url`, `last_verified_at (date)`, `is_published`, `created_at`.
- **`ssb_practice_records`**: `id (uuid PK)`, `user_id (FK)`, `module_type (oir | ppdt | tat | wat | srt | sd | gto | interview | conference)`, `prompt_ref_id (uuid NULL)`, `prompt_text`, `response_text`, `duration_seconds (int)`, `self_reflection`, `created_at`.
- **`olq_assessments`**: `id (uuid PK)`, `user_id (FK)`, `olq_number (smallint CHECK 1..15)`, `olq_name`, `self_rating (smallint CHECK 1..10)`, `evidence_note`, `action_plan`, `assessed_at (timestamptz)`.
- **`fitness_records`**: `id (uuid PK)`, `user_id (FK)`, `record_date (date NOT NULL)`, `plan_level (beginner | intermediate | advanced)`, `activity_type (run | pushups | situps | squats | plank | pullups | mobility | rest | recovery)`, `distance_km (numeric(6,2) NULL)`, `duration_seconds (int NULL)`, `reps (int NULL)`, `sets (int NULL)`, `sleep_hours (numeric(4,2) NULL)`, `hydration_liters (numeric(4,2) NULL)`, `notes`, `created_at`.
- **`notifications`**: `id (uuid PK)`, `user_id (FK NULL)`, `notif_type (exam_alert | revision | planner | system | achievement)`, `title`, `body`, `link_url`, `is_read (bool DEFAULT false)`, `created_at`.
- **`audit_logs`**: `id (uuid PK)`, `actor_user_id (FK NULL)`, `action`, `entity_type`, `entity_id (uuid NULL)`, `metadata (jsonb)`, `ip_address (inet NULL)`, `created_at (timestamptz DEFAULT now())`.

---

## 3. Key Indexes

- `users(email)` UNIQUE
- `topics(syllabus_code)` UNIQUE, `topics(chapter_id)`
- `questions(subject_id, topic_id, source_type, difficulty, exam_year)`
- `questions` GIN full-text index on `to_tsvector('english', stem_markdown)`
- `test_attempts(user_id, test_id, status)`
- `user_progress(user_id, status)`
- `revision_schedules(user_id, next_review_at)`
- `current_affairs(publication_date DESC, category)`
- `study_sessions(user_id, scheduled_start)`
- `fitness_records(user_id, record_date DESC)`
- `audit_logs(created_at DESC, actor_user_id)`

---

## 4. Test Database Isolation

- Development DB: `cdsima_dev`
- Test DB: `cdsima_test`
- Migration & test helper scripts MUST verify that `DATABASE_URL` ends with `_test` before running `TRUNCATE` or reset helpers, preventing accidental data loss in dev/prod.
