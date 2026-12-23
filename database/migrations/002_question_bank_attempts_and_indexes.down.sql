-- CDS Warrior Academy — Migration 002 Rollback
-- NOT executed while Phase 10 PostgreSQL recovery is blocked.

DROP INDEX IF EXISTS idx_bookmarks_user_entity_type;
DROP INDEX IF EXISTS idx_questions_difficulty_created;
DROP INDEX IF EXISTS idx_questions_pyq_filter;
DROP INDEX IF EXISTS idx_question_attempts_user_question;
DROP INDEX IF EXISTS idx_question_attempts_user_attempted;
DROP TABLE IF EXISTS question_attempts;
