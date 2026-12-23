-- CDS Warrior Academy — Migration 008 Rollback
-- DO NOT execute while PostgreSQL verification is pending.
-- Drops all Migration 008 objects in reverse dependency order.

DROP INDEX IF EXISTS idx_admin_content_audit_time;
DROP TABLE IF EXISTS admin_content_audit;

DROP INDEX IF EXISTS idx_platform_resources_cat;
DROP TABLE IF EXISTS platform_resources;

DROP INDEX IF EXISTS idx_user_notifications_user;
DROP TABLE IF EXISTS user_notifications;

DROP INDEX IF EXISTS idx_revision_items_user_due;
DROP TABLE IF EXISTS revision_items;

DROP INDEX IF EXISTS idx_study_tasks_user_date;
DROP TABLE IF EXISTS study_tasks;

DROP INDEX IF EXISTS idx_fitness_workout_plans_user;
DROP TABLE IF EXISTS fitness_workout_plans;

DROP INDEX IF EXISTS idx_fitness_run_logs_user;
DROP TABLE IF EXISTS fitness_run_logs;

DROP INDEX IF EXISTS idx_fitness_exercises_cat;
DROP TABLE IF EXISTS fitness_exercises;
