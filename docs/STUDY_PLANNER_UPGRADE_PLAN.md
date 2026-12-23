# CDSIMA Study Planner Upgrade

## Goal

Upgrade the existing authenticated study-task planner into a personal productivity planner with three interchangeable planning modes:

1. Daily custom planning.
2. Weekly Monday-Sunday planning.
3. Reusable daily and weekly routine templates with recurrence.

The planner must remain user-scoped, use the existing Express/MongoDB architecture, and preserve existing study-task records.

## Confirmed product decisions

- All three planning modes are supported.
- Unfinished tasks are never silently moved. They remain pending on their original date until the user chooses whether to reschedule.
- Editing a generated occurrence must offer: this occurrence only, this and future occurrences, or the saved template.
- A one-day exception must not mutate the source weekly routine.
- All dates and times are interpreted in the user's configured IANA timezone (default to the browser/account timezone); store canonical timestamps where an actual instant is needed.

## User experience

### Planner navigation

- My Day: selected date's tasks, quick add, completion and pending counts.
- My Week: Monday-Sunday timetable with per-day task lists and time blocks.
- All Tasks: searchable/filterable task list (subject, status, priority, date).
- My Routines: create, edit, duplicate, pause, and archive routine templates.
- Calendar: month/week/day views.
- Progress: completion rate and planned/completed study time by subject and date range.

### Task editor

Fields:
- Title (required), subject, topic, description/notes.
- Date, optional start time and end time.
- Priority: low, medium, high.
- Optional deadline.
- Repeat: never, daily, weekdays, weekends, weekly selected days, or custom interval/end date.
- Optional estimated duration.
- Save as routine/template.

### Routine application

- Daily routine templates can be applied to a selected date or configured to recur.
- Weekly templates define independent schedules for each weekday.
- Applying a template creates dated task occurrences; it must be idempotent so repeated application cannot create duplicates.
- Each generated task stores its template/occurrence identity and original recurrence metadata.
- Editing one occurrence creates an exception and does not rewrite the template.
- Template edits can be applied to future occurrences only after explicit user selection.
- Pausing/deleting a template does not delete historical or completed occurrences.

### Unfinished tasks

- At a date rollover, tasks remain on their original date with pending/overdue status.
- Show a review prompt with actions: reschedule selected task(s), reschedule all pending tasks, or keep on original date.
- Never auto-reschedule without explicit confirmation.
- Completed tasks are immutable to recurrence generation and never duplicated.

## Data model proposal

Keep existing StudyTask fields and add optional backward-compatible fields:
- startAt, endAt, estimatedMinutes, timezone
- templateId, occurrenceKey, isException
- recurrenceSnapshot (minimal immutable rule snapshot for audit/debug)

Add a user-owned StudyRoutine collection:
- _id, userId, name, kind (daily | weekly)
- timezone, isActive, startDate, endDate
- daysOfWeek, recurrenceRule
- items[] with task content, subject, priority, start/end time, estimated duration
- createdAt, updatedAt

Add unique indexes:
- Routine occurrence identity: user + template + occurrenceKey.
- Routine ownership/query indexes: user + active + startDate.
- Task queries: user + scheduledDate + status.

All API queries and mutations must include authenticated user ID. Validate all request bodies with shared Zod schemas.

## API proposal

- GET /api/platform/planner/routines
- POST /api/platform/planner/routines
- PATCH /api/platform/planner/routines/:id
- DELETE /api/platform/planner/routines/:id (archive/deactivate; do not erase history)
- POST /api/platform/planner/routines/:id/apply (selected date or date range; idempotent)
- POST /api/platform/planner/tasks/:id/reschedule
- Extend task create/update with optional time and duration fields.

Keep current task endpoints compatible with existing clients and records.

## Implementation sequence

1. Shared Zod schemas and DTOs; Mongo models and indexes.
2. Repository methods and authenticated API routes.
3. Planner API client methods.
4. Daily task editor and My Day view.
5. Weekly timetable and calendar navigation.
6. Routine template editor, recurrence generation and duplicate protection.
7. Unfinished-task review/reschedule flow.
8. Progress summaries and responsive/mobile polish.
9. Tests, typecheck, lint, build, API integration checks, and regression audit.

## Acceptance criteria

- Existing task records load and can still be completed/deleted.
- A user cannot read or mutate another user's tasks or routines.
- A task can be created, edited, completed, deleted, and rescheduled.
- Daily and weekly templates can be saved and applied.
- Daily, weekdays, weekends, selected weekdays and bounded recurrence work in the selected timezone.
- Applying the same template/date twice does not duplicate tasks.
- A one-off occurrence edit does not modify the template or other dates.
- Template changes affect future occurrences only after explicit confirmation.
- Unfinished tasks remain on their original date until the user confirms rescheduling.
- Completed occurrences are not recreated.
- UI works on desktop and mobile and respects the existing CDSIMA theme system.
- Automated tests cover recurrence boundaries, DST/timezone behavior, duplicate generation, ownership, and task lifecycle.
