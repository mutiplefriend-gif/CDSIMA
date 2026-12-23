-- CDS Warrior Academy — Migration 007 Rollback
-- DO NOT execute while PostgreSQL verification is pending.
-- Drops all Migration 007 objects in reverse dependency order.

DROP INDEX IF EXISTS idx_ssb_conf_progress_user;
DROP TABLE IF EXISTS ssb_conference_progress;

DROP INDEX IF EXISTS idx_ssb_int_responses_attempt;
DROP TABLE IF EXISTS ssb_interview_responses;

DROP INDEX IF EXISTS idx_ssb_interview_active_unique;
DROP INDEX IF EXISTS idx_ssb_int_attempts_user;
DROP TABLE IF EXISTS ssb_interview_attempts;

DROP INDEX IF EXISTS idx_ssb_int_q_set;
DROP INDEX IF EXISTS idx_ssb_int_q_cat;
DROP TABLE IF EXISTS ssb_interview_questions;

DROP INDEX IF EXISTS idx_ssb_piq_revisions_user;
DROP TABLE IF EXISTS ssb_piq_revisions;

DROP INDEX IF EXISTS idx_ssb_piq_profiles_user;
DROP TABLE IF EXISTS ssb_piq_profiles;
