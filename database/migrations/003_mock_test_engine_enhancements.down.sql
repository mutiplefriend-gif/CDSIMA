-- CDS Warrior Academy — Migration 003 Rollback
-- NOT executed while Phase 10 PostgreSQL recovery is blocked.

DROP INDEX IF EXISTS idx_tests_catalogue_filter;
DROP INDEX IF EXISTS idx_test_results_user_evaluated;
DROP INDEX IF EXISTS idx_test_attempts_single_active;
ALTER TABLE test_attempt_answers DROP COLUMN IF EXISTS is_visited;
DROP INDEX IF EXISTS idx_test_questions_order;
ALTER TABLE test_questions DROP COLUMN IF EXISTS section_id;
DROP INDEX IF EXISTS idx_test_sections_test_order;
DROP TABLE IF EXISTS test_sections;
ALTER TABLE tests
  DROP COLUMN IF EXISTS source_reference,
  DROP COLUMN IF EXISTS is_official_provenance,
  DROP COLUMN IF EXISTS instructions,
  DROP COLUMN IF EXISTS description;
