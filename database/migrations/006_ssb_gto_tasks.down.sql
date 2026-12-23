-- CDS Warrior Academy — Migration 006 Rollback
-- DO NOT execute while PostgreSQL verification is pending.
-- Drops all Migration 006 objects in reverse dependency order.

DROP INDEX IF EXISTS idx_ssb_gto_obstacle_logs_user;
DROP TABLE IF EXISTS ssb_gto_obstacle_logs;

DROP INDEX IF EXISTS idx_ssb_gto_active_attempt_unique;
DROP INDEX IF EXISTS idx_ssb_gto_attempts_user_status;
DROP INDEX IF EXISTS idx_ssb_gto_attempts_user_mod;
DROP TABLE IF EXISTS ssb_gto_attempts;

DROP INDEX IF EXISTS idx_ssb_gto_content_category;
DROP INDEX IF EXISTS idx_ssb_gto_content_module;
DROP TABLE IF EXISTS ssb_gto_content;
