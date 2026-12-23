# CDSIMA — MongoDB Data Model Architecture

**Target Engine:** MongoDB Community Server (Local Windows, single-node replica set `rs0`)  
**Database Name:** `cdsima` (test database MUST end with `_test`, e.g., `cdsima_test`)  
**ODM:** Mongoose (`^8.x`, TypeScript strict mode)  
**Identity Strategy:** String IDs (`_id: string` using UUID v4 for new documents so all existing UUID-formatted DTO contracts, route validators, and deterministic seed IDs remain 100% compatible without breaking the frontend or shared Zod schemas).

---

## 1. Design Principles

- **References vs. Embedding:**
  - Bounded metadata (e.g., `options` on a question, `sections` on a test, `selfEvalChecklist` on PPDT/GTO/Interview, `subjectBreakdown` on a test result) are **embedded** inside their parent document.
  - Unbounded or independently queried histories (`question_attempts`, `test_attempts`, `test_attempt_answers`, `oir_attempt_answers`, `ssb_psychology_responses`, `ssb_gto_obstacle_logs`, `ssb_piq_revisions`, `ssb_interview_responses`, `admin_content_audit`, `user_notifications`) are stored in **separate collections** to prevent document bloat and 16 MiB BSON limits.
- **Security by Separation:**
  - `question_answers` (correct option + explanations) is stored in a **separate collection** from `questions` so public catalogue/detail queries physically cannot leak correct answers before evaluation.
  - `users.passwordHash` uses `select: false` where appropriate and is never serialized in DTOs.
  - `sessions` stores only HMAC-verified session IDs, `userId`, `createdAt`, and `expire` (TTL indexed).
- **Concurrency & Uniqueness:**
  - Partial unique indexes replicate PostgreSQL partial unique indexes for single active attempts (`status: 'in_progress'`).
  - All multi-document mutations execute inside `mongoose.startSession()` + `session.withTransaction(...)` (requires replica set `rs0`).
- **Application-Level Referential Integrity:**
  - Every repository validates parent/referenced document existence inside the operation/transaction before writing child records.

---

## 2. Collection & Index Inventory

| Collection | Key Fields | Indexes & Constraints | Purpose |
|---|---|---|---|
| `users` | `_id`, `email`, `passwordHash`, `role`, `isActive`, `lastLoginAt` | `email` (unique, lowercase, trimmed) | Auth accounts (`role`: `aspirant` \| `editor` \| `admin`) |
| `user_profiles` | `_id` (`userId`), `fullName`, `targetAcademy`, `targetExamDate`, `educationLevel`, `timezone`, `dailyStudyGoalMinutes` | `_id` unique (= `userId`) | User study profile (1:1 with `users`) |
| `sessions` | `_id` (`sid`), `userId`, `createdAt`, `expiresAt` | `expiresAt` TTL (`expireAfterSeconds: 0`), `userId` | Persistent session store |
| `subjects` | `_id`, `slug`, `name`, `category`, `displayOrder`, `isPublished` | `slug` (unique), `{isPublished, displayOrder}` | Curriculum subjects |
| `topics` | `_id`, `subjectId`, `slug`, `name`, `syllabusCode` | `syllabusCode` (unique), `{subjectId, slug}` | Syllabus topics |
| `questions` | `_id`, `subjectId`, `subjectSlug`, `subjectName`, `topicId`, `topicSlug`, `topicName`, `sourceType`, `examYear`, `examSession`, `academyScope`, `difficulty`, `stemMarkdown`, `options[]`, `marks`, `negativeMarks`, `estimatedSeconds`, `verificationStatus`, `sourceReference`, `isPublished` | `{isPublished, subjectSlug, topicSlug, sourceType, difficulty, examYear}`, `{isPublished, createdAt: -1}`, text index on `stemMarkdown`, `topicName` | Public question catalogue (answers excluded) |
| `question_answers` | `_id` (`questionId`), `correctOptionLabel`, `explanationMarkdown`, `shortcutMarkdown`, `commonMistakeNote` | `_id` unique (= `questionId`) | Isolated answer key & explanations |
| `question_attempts` | `_id`, `userId`, `questionId`, `selectedOption`, `isCorrect`, `marksAwarded`, `timeSpentSeconds`, `attemptedAt` | `{userId, attemptedAt: -1}`, `{userId, questionId}` | Question practice attempt history |
| `bookmarks` | `_id`, `userId`, `entityType`, `entityId` | `{userId, entityType, entityId}` (unique) | User bookmarks |
| `tests` | `_id`, `slug`, `title`, `description`, `instructions`, `category`, `academyTarget`, `subjectId`, `durationSeconds`, `totalMarks`, `negativeMarkingFactor`, `totalQuestions`, `isOfficialProvenance`, `sourceReference`, `sections[]`, `testQuestions[]`, `isPublished` | `slug` (unique), `{isPublished, category, academyTarget}` | Mock test definitions & sections |
| `test_attempts` | `_id`, `testId`, `userId`, `status`, `startedAt`, `expiresAt`, `submittedAt`, `timeSpentSeconds` | `{userId, testId, status}`, `{userId, testId}` **partial unique** where `status: 'in_progress'`, `{userId, startedAt: -1}` | Active & completed mock test attempts |
| `test_attempt_answers` | `_id`, `attemptId`, `questionId`, `selectedOption`, `isMarkedForReview`, `isVisited`, `timeSpentSeconds`, `isCorrect`, `marksAwarded` | `{attemptId, questionId}` (unique) | Saved answers & graded marks per question |
| `test_results` | `_id` (`attemptId`), `userId`, `testId`, `totalQuestions`, `attemptedCount`, `correctCount`, `incorrectCount`, `unattemptedCount`, `rawScore`, `maxScore`, `accuracyPct`, `avgSecondsPerQuestion`, `subjectBreakdown[]`, `sectionBreakdown[]`, `evaluatedAt` | `_id` unique (= `attemptId`), `{userId, evaluatedAt: -1}` | Immutable evaluated mock test results |
| `study_sessions` | `_id`, `userId`, `subjectName`, `title`, `sessionType`, `scheduledStart`, `scheduledEnd`, `actualMinutes`, `status` | `{userId, scheduledStart: 1}`, `{userId, status}` | Dashboard study plan & logged minutes |
| `revision_schedules` | `_id`, `userId`, `topicId`, `label`, `nextReviewAt`, `status` | `{userId, status, nextReviewAt: 1}` | Dashboard due revisions |
| `user_progress` | `_id`, `userId`, `topicId`, `status` | `{userId, topicId}` (unique) | Topic completion tracking |
| `ssb_practice_records` | `_id`, `userId`, `moduleType` | `{userId, moduleType}` | Legacy dashboard SSB summary count |
| `olq_assessments` | `_id`, `userId`, `olqNumber` | `{userId, olqNumber}` (unique) | Dashboard OLQ assessed count |
| `oir_topics` | `_id`, `slug`, `name`, `category`, `description`, `displayOrder` | `slug` (unique) | OIR topic catalogue |
| `oir_questions` | `_id`, `topicId`, `topicSlug`, `topicName`, `category`, `difficulty`, `stem`, `optionA..D`, `correctOption`, `explanation`, `isOriginalPractice`, `sourceReference`, `isPublished` | `{isPublished, topicSlug, difficulty}` | OIR question bank (answer projected out before submit) |
| `oir_attempts` | `_id`, `userId`, `status`, `topicSlug`, `difficulty`, `totalQuestions`, `startedAt`, `expiresAt`, `submittedAt`, `correctCount`, `incorrectCount`, `unattemptedCount`, `accuracyPct` | `{userId, startedAt: -1}` | OIR attempts |
| `oir_attempt_answers` | `_id`, `attemptId`, `questionId`, `selectedOption`, `isCorrect` | `{attemptId, questionId}` (unique) | OIR attempt answers |
| `ppdt_exercises` | `_id`, `slug`, `title`, `difficulty`, `sceneDescription`, `observationPrompts[]`, `isOriginalExercise`, `isPublished` | `slug` (unique) | PPDT exercise catalogue |
| `ppdt_attempts` | `_id`, `userId`, `exerciseId`, `status`, `charactersSummary`, `mainCharacterAge`, `mainCharacterGender`, `mainCharacterMood`, `situationSummary`, `storyText`, `selfEvalChecklist`, `wordCount`, `submittedAt` | `{userId, updatedAt: -1}` | PPDT drafts & immutable submissions |
| `ssb_module_progress` | `_id`, `userId`, `moduleSlug`, `completionPct`, `lastAccessedAt` | `{userId, moduleSlug}` (unique), `{userId, updatedAt: -1}` | SSB foundation progress |
| `ssb_tat_exercises` | `_id`, `slug`, `title`, `difficulty`, `sceneDescription`, `observationPrompts[]`, `isOriginalPractice`, `provenance`, `recommendedViewingSeconds`, `recommendedWritingSeconds`, `displayOrder`, `isPublished` | `slug` (unique), `{isPublished, displayOrder}` | TAT scenarios |
| `ssb_wat_words` | `_id`, `setSlug`, `word`, `displayOrder`, `difficulty`, `isOriginalPractice`, `provenance`, `isPublished` | `{setSlug, isPublished, displayOrder}` | WAT word sets |
| `ssb_srt_situations` | `_id`, `slug`, `title`, `category`, `difficulty`, `situationText`, `displayOrder`, `isOriginalPractice`, `provenance`, `isPublished` | `slug` (unique), `{isPublished, displayOrder}` | SRT situations |
| `ssb_sdt_sections` | `_id`, `sectionKey`, `title`, `prompt`, `guidance`, `displayOrder`, `maxChars` | `sectionKey` (unique) | SDT sections |
| `ssb_psychology_attempts` | `_id`, `userId`, `testType`, `status`, `title`, `config`, `itemKeys[]`, `totalItems`, `answeredItems`, `unansweredItems`, `totalWordCount`, `reflectionNotes`, `reflectionChecklist`, `startedAt`, `expiresAt`, `submittedAt` | `{userId, testType, startedAt: -1}`, `{userId, status, updatedAt: -1}`, `{userId, testType}` **partial unique** where `status: 'in_progress'` | TAT/WAT/SRT/SDT attempts |
| `ssb_psychology_responses` | `_id`, `attemptId`, `itemKey`, `itemOrder`, `responseText`, `structuredPayload`, `wordCount`, `isSkipped`, `savedAt` | `{attemptId, itemKey}` (unique), `{attemptId, itemOrder}` | Per-item psychology responses |
| `ssb_gto_content` | `_id`, `moduleSlug`, `slug`, `title`, `category`, `difficulty`, `summary`, `details`, `requiresVerification`, `isOriginalPractice`, `provenance`, `displayOrder`, `isPublished` | `slug` (unique), `{moduleSlug, isPublished, displayOrder}`, `{moduleSlug, category}` | GTO task prompts & obstacle definitions |
| `ssb_gto_attempts` | `_id`, `userId`, `moduleSlug`, `contentId`, `status`, `title`, `payload`, `reflectionNotes`, `selfEval`, `wordCount`, `startedAt`, `submittedAt` | `{userId, moduleSlug, updatedAt: -1}`, `{userId, moduleSlug}` **partial unique** where `status: 'in_progress'` | GTO task attempts |
| `ssb_gto_obstacle_logs` | `_id`, `userId`, `obstacleId`, `attemptDate`, `difficulty`, `completionStatus`, `performanceNotes`, `improvementTarget` | `{userId, attemptDate: -1, createdAt: -1}` | Individual obstacle practice logs |
| `ssb_piq_profiles` | `_id`, `userId`, `status`, `sections`, `completionPct`, `revisionCount`, `finalizedAt` | `userId` (unique) | Private PIQ profile (strictly user-scoped) |
| `ssb_piq_revisions` | `_id`, `piqProfileId`, `userId`, `revisionNumber`, `completionPct`, `note`, `sections` | `{piqProfileId, revisionNumber}` (unique), `{userId, createdAt: -1}` | Immutable PIQ revision snapshots |
| `ssb_interview_questions` | `_id`, `category`, `subCategory`, `setSlug`, `difficulty`, `questionText`, `guidanceNote`, `requiresVerification`, `verificationNote`, `isOriginalPractice`, `provenance`, `displayOrder`, `isPublished` | `{category, isPublished, displayOrder}`, `{setSlug, isPublished, displayOrder}` | Interview & rapid-fire question bank |
| `ssb_interview_attempts` | `_id`, `userId`, `attemptType`, `category`, `setSlug`, `status`, `title`, `questionIds[]`, `totalQuestions`, `answeredCount`, `skippedCount`, `totalWordCount`, `improvementNotes`, `selfEval`, `startedAt`, `expiresAt`, `submittedAt` | `{userId, updatedAt: -1}`, `{userId, attemptType}` **partial unique** where `status: 'in_progress'` | Interview/rapid-fire/mock attempts |
| `ssb_interview_responses` | `_id`, `attemptId`, `questionId`, `responseText`, `reasoningText`, `speakingNotes`, `isSkipped`, `wordCount`, `savedAt` | `{attemptId, questionId}` (unique) | Per-question interview responses |
| `ssb_conference_progress` | `_id`, `userId`, `checklist`, `reflectionNotes`, `postConferenceNotes`, `completionPct` | `userId` (unique) | Conference preparation checklist & notes |
| `fitness_exercises` | `_id`, `slug`, `name`, `category`, `difficulty`, `description`, `instructions`, `safetyPrecautions`, `beginnerModification`, `progressionGuidance`, `commonMistakes`, `displayOrder` | `slug` (unique), `{category, difficulty, displayOrder}` | Fitness exercise guide |
| `fitness_run_logs` | `_id`, `userId`, `runDate`, `distanceKm`, `durationSeconds`, `avgPaceMinPerKm`, `perceivedEffort`, `completionStatus`, `notes` | `{userId, runDate: -1, createdAt: -1}` | User running logs |
| `fitness_workout_plans` | `_id`, `userId`, `title`, `scheduledDate`, `targetArea`, `targetDetails`, `status`, `notes` | `{userId, scheduledDate: -1}` | User workout plans |
| `study_tasks` | `_id`, `userId`, `title`, `subject`, `topic`, `scheduledDate`, `deadline`, `priority`, `status`, `notes` | `{userId, scheduledDate: 1, status}` | Planner study tasks |
| `revision_items` | `_id`, `userId`, `topicTitle`, `subject`, `sourceModule`, `nextReviewDate`, `intervalDays`, `confidence`, `status`, `reviewCount`, `isBookmarked`, `notes` | `{userId, nextReviewDate: 1, status}` | Spaced revision queue |
| `user_notifications` | `_id`, `userId`, `title`, `message`, `notificationType`, `isRead`, `isDismissed`, `linkPath` | `{userId, isDismissed, createdAt: -1}` | User notifications |
| `platform_resources` | `_id`, `slug`, `title`, `description`, `category`, `resourceType`, `source`, `url`, `classification`, `verificationDate`, `isPublished` | `slug` (unique), `{isPublished, category, classification}` | Curated resources & CMS items |
| `admin_content_audit` | `_id`, `actorUserId`, `entityType`, `entityId`, `action`, `note` | `{createdAt: -1}` | Admin CMS audit log |
