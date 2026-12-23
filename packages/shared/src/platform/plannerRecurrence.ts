/**
 * Pure, dependency-free, timezone-aware recurrence and date utilities
 * for the CDSIMA Study Planner. Safe for both Node.js and browser runtimes.
 */

export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const ISO_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const WEEKDAY_ORDER_MON_START = [1, 2, 3, 4, 5, 6, 0] as const;

export interface RecurrenceRuleLike {
  startDate: string;
  endDate?: string | null;
  repeatType: 'never' | 'daily' | 'weekdays' | 'weekends' | 'weekly' | 'custom';
  repeatInterval: number;
  daysOfWeek: readonly number[];
  timezone?: string;
}

export interface ZonedDateTimeResolution {
  utcIso: string;
  offsetMinutes: number;
  dstAdjusted: boolean;
}

/**
 * Validates that a string is a real Gregorian calendar date in YYYY-MM-DD format.
 * Rejects impossible dates such as 2026-02-31 or 2026-02-29 while accepting 2024-02-29.
 */
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const parts = value.split('-').map(Number);
  const year = parts[0]!;
  const month = parts[1]!;
  const day = parts[2]!;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Validates an IANA timezone identifier using the runtime's Intl database.
 */
export function isValidIanaTimezone(timezone: string): boolean {
  if (!timezone || typeof timezone !== 'string' || timezone.trim().length === 0) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone.trim() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the browser/runtime IANA timezone if valid, falling back to Asia/Kolkata.
 */
export function getDefaultTimezone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved && isValidIanaTimezone(resolved)) return resolved;
  } catch {
    // ignore
  }
  return 'Asia/Kolkata';
}

/**
 * Formats an instant as YYYY-MM-DD inside the specified IANA timezone.
 */
export function getDateInTimezone(date: Date, timeZone: string): string {
  const tz = isValidIanaTimezone(timeZone) ? timeZone : 'UTC';
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in the given IANA timezone.
 */
export function getTodayInTimezone(timeZone: string, now: Date = new Date()): string {
  return getDateInTimezone(now, timeZone);
}

/**
 * Adds a signed integer number of calendar days to a YYYY-MM-DD date string.
 * Pure calendar arithmetic — immune to local/DST shifts.
 */
export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d! + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Signed integer difference (end - start) in calendar days.
 */
export function differenceInDaysIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const startMs = Date.UTC(sy!, sm! - 1, sd!);
  const endMs = Date.UTC(ey!, em! - 1, ed!);
  return Math.round((endMs - startMs) / 86_400_000);
}

/**
 * Returns day of week for a YYYY-MM-DD date: 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 */
export function getWeekdayIso(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!)).getUTCDay();
}

/**
 * Returns the Monday (YYYY-MM-DD) of the week containing the given date.
 */
export function getMondayOfWeek(isoDate: string): string {
  const dow = getWeekdayIso(isoDate);
  const offset = dow === 0 ? -6 : 1 - dow;
  return addDaysIso(isoDate, offset);
}

/**
 * Returns the 7 consecutive YYYY-MM-DD dates from Monday through Sunday.
 */
export function getWeekDates(anyDateInWeek: string): string[] {
  const monday = getMondayOfWeek(anyDateInWeek);
  return Array.from({ length: 7 }, (_, i) => addDaysIso(monday, i));
}

export interface MonthCalendarCell {
  date: string;
  dayOfMonth: number;
  inCurrentMonth: boolean;
}

/**
 * Builds a Monday-first monthly calendar grid (always 35 or 42 cells).
 */
export function getMonthCalendarGrid(year: number, month1Based: number): MonthCalendarCell[] {
  const firstOfMonth = `${String(year).padStart(4, '0')}-${String(month1Based).padStart(2, '0')}-01`;
  const startMonday = getMondayOfWeek(firstOfMonth);
  const daysInMonth = new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
  const lastOfMonth = `${String(year).padStart(4, '0')}-${String(month1Based).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
  const lastDow = getWeekdayIso(lastOfMonth);
  const trailingDays = lastDow === 0 ? 0 : 7 - lastDow;
  const endSunday = addDaysIso(lastOfMonth, trailingDays);
  const totalCells = differenceInDaysIso(startMonday, endSunday) + 1;

  const cells: MonthCalendarCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const date = addDaysIso(startMonday, i);
    const cellMonth = Number(date.slice(5, 7));
    cells.push({
      date,
      dayOfMonth: Number(date.slice(8, 10)),
      inCurrentMonth: cellMonth === month1Based,
    });
  }
  return cells;
}

function getLocalWallParts(utcMs: number, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = formatter.formatToParts(new Date(utcMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? '0');
  const rawHour = get('hour');
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: get('minute'),
    second: get('second'),
  };
}

/**
 * Computes the UTC offset in minutes (local - UTC) for a given instant and IANA timezone.
 */
export function getTimezoneOffsetMinutes(utcMs: number, timeZone: string): number {
  const p = getLocalWallParts(utcMs, timeZone);
  const asUtcMs = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtcMs - utcMs) / 60_000);
}

/**
 * Converts a local calendar date (YYYY-MM-DD) and wall-clock time (HH:mm) in an
 * IANA timezone into a canonical UTC ISO timestamp.
 *
 * DST behaviour:
 * - Ambiguous (fall-back) local times resolve deterministically to the first (earlier) occurrence.
 * - Non-existent (spring-forward gap) local times shift forward by the gap duration to the
 *   first valid local instant after the transition and report `dstAdjusted: true`.
 */
export function localDateTimeToUtcIso(
  isoDate: string,
  hhmm: string,
  timeZone: string,
): ZonedDateTimeResolution {
  if (!isValidIsoDate(isoDate)) {
    throw new Error(`Invalid calendar date: ${isoDate}`);
  }
  if (!ISO_TIME_PATTERN.test(hhmm)) {
    throw new Error(`Invalid time: ${hhmm}`);
  }
  if (!isValidIanaTimezone(timeZone)) {
    throw new Error(`Invalid IANA timezone: ${timeZone}`);
  }

  const [year, month, day] = isoDate.split('-').map(Number);
  const [hour, minute] = hhmm.split(':').map(Number);
  const wallUtcMs = Date.UTC(year!, month! - 1, day!, hour!, minute!, 0);

  // Sample offsets around the target wall time (24h before/after covers every DST jump).
  const offsetBefore = getTimezoneOffsetMinutes(wallUtcMs - 86_400_000, timeZone);
  const offsetAfter = getTimezoneOffsetMinutes(wallUtcMs + 86_400_000, timeZone);

  const candidates = Array.from(new Set([offsetBefore, offsetAfter]))
    .sort((a, b) => b - a) // higher offset => earlier UTC instant (first occurrence in fall-back)
    .map((offset) => ({ offset, utcMs: wallUtcMs - offset * 60_000 }));

  for (const candidate of candidates) {
    const p = getLocalWallParts(candidate.utcMs, timeZone);
    if (
      p.year === year &&
      p.month === month &&
      p.day === day &&
      p.hour === hour &&
      p.minute === minute
    ) {
      return {
        utcIso: new Date(candidate.utcMs).toISOString(),
        offsetMinutes: candidate.offset,
        dstAdjusted: false,
      };
    }
  }

  // Spring-forward gap: advance by using the pre-transition offset (lands right after transition).
  const gapOffset = offsetBefore;
  const adjustedUtcMs = wallUtcMs - gapOffset * 60_000;
  const actualOffset = getTimezoneOffsetMinutes(adjustedUtcMs, timeZone);
  return {
    utcIso: new Date(adjustedUtcMs).toISOString(),
    offsetMinutes: actualOffset,
    dstAdjusted: true,
  };
}

/**
 * Generates the canonical occurrence key for a routine and local calendar date.
 */
export function computeOccurrenceKey(routineId: string, isoDate: string): string {
  return `${routineId}:${isoDate}`;
}

/**
 * Pure predicate deciding whether a recurrence rule produces an occurrence on `isoDate`
 * (interpreted in the rule's local calendar timezone).
 */
export function routineOccursOnDate(rule: RecurrenceRuleLike, isoDate: string): boolean {
  if (!isValidIsoDate(rule.startDate) || !isValidIsoDate(isoDate)) return false;
  if (rule.endDate && !isValidIsoDate(rule.endDate)) return false;
  if (!Number.isInteger(rule.repeatInterval) || rule.repeatInterval < 1) return false;

  if (isoDate < rule.startDate) return false;
  if (rule.endDate && isoDate > rule.endDate) return false;

  const daysFromStart = differenceInDaysIso(rule.startDate, isoDate);
  const startMonday = getMondayOfWeek(rule.startDate);
  const cursorMonday = getMondayOfWeek(isoDate);
  const weeksFromStart = Math.round(differenceInDaysIso(startMonday, cursorMonday) / 7);
  const weekday = getWeekdayIso(isoDate);

  switch (rule.repeatType) {
    case 'never':
      return isoDate === rule.startDate;
    case 'daily':
      return daysFromStart % rule.repeatInterval === 0;
    case 'weekdays':
      return (
        weekday >= 1 &&
        weekday <= 5 &&
        weeksFromStart % rule.repeatInterval === 0
      );
    case 'weekends':
      return (
        (weekday === 0 || weekday === 6) &&
        weeksFromStart % rule.repeatInterval === 0
      );
    case 'weekly':
      return (
        weeksFromStart % rule.repeatInterval === 0 &&
        rule.daysOfWeek.includes(weekday)
      );
    case 'custom':
      if (rule.daysOfWeek.length === 0) {
        return daysFromStart % rule.repeatInterval === 0;
      }
      return (
        weeksFromStart % rule.repeatInterval === 0 &&
        rule.daysOfWeek.includes(weekday)
      );
  }
}

/**
 * Lists all YYYY-MM-DD occurrence dates for a rule within [fromDate, toDate] inclusive.
 */
export function getOccurrenceDates(
  rule: RecurrenceRuleLike,
  fromDate: string,
  toDate: string,
): string[] {
  if (!isValidIsoDate(fromDate) || !isValidIsoDate(toDate) || fromDate > toDate) return [];
  if (!isValidIsoDate(rule.startDate)) return [];
  if (rule.endDate && !isValidIsoDate(rule.endDate)) return [];

  const first = fromDate > rule.startDate ? fromDate : rule.startDate;
  const last = rule.endDate && rule.endDate < toDate ? rule.endDate : toDate;
  if (first > last) return [];

  const dates: string[] = [];
  for (let cursor = first; cursor <= last; cursor = addDaysIso(cursor, 1)) {
    if (routineOccursOnDate(rule, cursor)) {
      dates.push(cursor);
    }
  }
  return dates;
}

export interface ProgressTaskLike {
  subject: string;
  scheduledDate: string;
  status: 'pending' | 'in_progress' | 'completed';
  routineId?: string | null;
  estimatedDurationMinutes?: number | null;
}

export interface PlannerProgressSummary {
  today: string;
  daily: { total: number; completed: number; pending: number; overdue: number; completionPct: number };
  weekly: { total: number; completed: number; pending: number; overdue: number; completionPct: number; weekStart: string; weekEnd: string };
  monthly: { total: number; completed: number; pending: number; overdue: number; completionPct: number; month: string };
  totals: { total: number; completed: number; pending: number; inProgress: number; overdue: number; plannedMinutes: number; completedMinutes: number };
  bySubject: Array<{ subject: string; total: number; completed: number; pending: number; overdue: number; completionPct: number; plannedMinutes: number; completedMinutes: number }>;
  routineConsistency: { totalRoutineTasks: number; completedRoutineTasks: number; consistencyPct: number };
}

function pct(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((completed / total) * 100);
}

/**
 * Computes real planner progress statistics strictly from database-backed tasks.
 */
export function computePlannerProgress(
  tasks: readonly ProgressTaskLike[],
  today: string,
): PlannerProgressSummary {
  const weekDates = getWeekDates(today);
  const weekStart = weekDates[0]!;
  const weekEnd = weekDates[6]!;
  const currentMonth = today.slice(0, 7);

  const isOverdue = (t: ProgressTaskLike) => t.status !== 'completed' && t.scheduledDate < today;

  const dailyTasks = tasks.filter((t) => t.scheduledDate === today);
  const weeklyTasks = tasks.filter((t) => t.scheduledDate >= weekStart && t.scheduledDate <= weekEnd);
  const monthlyTasks = tasks.filter((t) => t.scheduledDate.slice(0, 7) === currentMonth);

  const subjectMap = new Map<
    string,
    { subject: string; total: number; completed: number; pending: number; overdue: number; plannedMinutes: number; completedMinutes: number }
  >();

  let completedAll = 0;
  let inProgressAll = 0;
  let overdueAll = 0;
  let plannedMinutes = 0;
  let completedMinutes = 0;
  let totalRoutineTasks = 0;
  let completedRoutineTasks = 0;

  for (const t of tasks) {
    const mins = t.estimatedDurationMinutes ?? 0;
    plannedMinutes += mins;
    if (t.status === 'completed') {
      completedAll += 1;
      completedMinutes += mins;
    } else if (t.status === 'in_progress') {
      inProgressAll += 1;
    }
    if (isOverdue(t)) overdueAll += 1;

    if (t.routineId) {
      totalRoutineTasks += 1;
      if (t.status === 'completed') completedRoutineTasks += 1;
    }

    const entry = subjectMap.get(t.subject) ?? {
      subject: t.subject,
      total: 0,
      completed: 0,
      pending: 0,
      overdue: 0,
      plannedMinutes: 0,
      completedMinutes: 0,
    };
    entry.total += 1;
    entry.plannedMinutes += mins;
    if (t.status === 'completed') {
      entry.completed += 1;
      entry.completedMinutes += mins;
    } else {
      entry.pending += 1;
    }
    if (isOverdue(t)) entry.overdue += 1;
    subjectMap.set(t.subject, entry);
  }

  const countBucket = (list: readonly ProgressTaskLike[]) => {
    const total = list.length;
    const completed = list.filter((t) => t.status === 'completed').length;
    const overdue = list.filter(isOverdue).length;
    return {
      total,
      completed,
      pending: total - completed,
      overdue,
      completionPct: pct(completed, total),
    };
  };

  return {
    today,
    daily: countBucket(dailyTasks),
    weekly: { ...countBucket(weeklyTasks), weekStart, weekEnd },
    monthly: { ...countBucket(monthlyTasks), month: currentMonth },
    totals: {
      total: tasks.length,
      completed: completedAll,
      pending: tasks.length - completedAll,
      inProgress: inProgressAll,
      overdue: overdueAll,
      plannedMinutes,
      completedMinutes,
    },
    bySubject: [...subjectMap.values()]
      .map((s) => ({ ...s, completionPct: pct(s.completed, s.total) }))
      .sort((a, b) => b.total - a.total || a.subject.localeCompare(b.subject)),
    routineConsistency: {
      totalRoutineTasks,
      completedRoutineTasks,
      consistencyPct: pct(completedRoutineTasks, totalRoutineTasks),
    },
  };
}
