-- CDS Warrior Academy — Migration 004 Rollback
-- NOT executed while Phase 10 PostgreSQL recovery is blocked.

DROP INDEX IF EXISTS idx_ppdt_attempts_user;
DROP TABLE IF EXISTS ppdt_attempts;
DROP TABLE IF EXISTS ppdt_exercises;
DROP TABLE IF EXISTS oir_attempt_answers;
DROP INDEX IF EXISTS idx_oir_attempts_user;
DROP TABLE IF EXISTS oir_attempts;
DROP INDEX IF EXISTS idx_oir_questions_topic_diff;
DROP TABLE IF EXISTS oir_questions;
DROP TABLE IF EXISTS oir_topics;
DROP INDEX IF EXISTS idx_ssb_module_progress_user;
DROP TABLE IF EXISTS ssb_module_progress;
