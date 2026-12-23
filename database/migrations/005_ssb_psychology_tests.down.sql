-- CDS Warrior Academy — Migration 005 Rollback
-- DO NOT execute while PostgreSQL verification is pending.
-- Drops all Migration 005 objects in reverse dependency order.

DROP INDEX IF EXISTS idx_ssb_psych_responses_attempt;
DROP TABLE IF EXISTS ssb_psychology_responses;

DROP INDEX IF EXISTS idx_ssb_psych_active_attempt_unique;
DROP INDEX IF EXISTS idx_ssb_psych_attempts_user_status;
DROP INDEX IF EXISTS idx_ssb_psych_attempts_user_type;
DROP TABLE IF EXISTS ssb_psychology_attempts;

DROP TABLE IF EXISTS ssb_sdt_sections;

DROP INDEX IF EXISTS idx_ssb_srt_situations_order;
DROP TABLE IF EXISTS ssb_srt_situations;

DROP INDEX IF EXISTS idx_ssb_wat_words_set;
DROP TABLE IF EXISTS ssb_wat_words;

DROP INDEX IF EXISTS idx_ssb_tat_exercises_order;
DROP TABLE IF EXISTS ssb_tat_exercises;
