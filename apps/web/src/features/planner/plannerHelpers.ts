import {
  getDefaultTimezone,
  isValidIanaTimezone,
  type PlannerRoutineDTO,
  type PlannerSubject,
  type StudyTaskDTO,
  type TaskPriority,
  type TaskStatus,
} from '@cdsima/shared';

export const SUBJECT_LABELS: Record<PlannerSubject, string> = {
  english: 'English',
  gk: 'General Knowledge',
  mathematics: 'Mathematics',
  current_affairs: 'Current Affairs',
  defence_awareness: 'Defence Awareness',
  ssb: 'SSB Prep',
  fitness: 'Fitness',
  interview: 'Interview',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export const PRIORITY_BADGE_TONE: Record<TaskPriority, 'neutral' | 'saffron' | 'danger'> = {
  low: 'neutral',
  medium: 'saffron',
  high: 'danger',
};

export const STATUS_BADGE_TONE: Record<TaskStatus, 'neutral' | 'info' | 'olive'> = {
  pending: 'neutral',
  in_progress: 'info',
  completed: 'olive',
};

export const PRIORITY_RAIL_COLOR: Record<TaskPriority, string> = {
  high: 'var(--status-danger-icon)',
  medium: 'var(--accent-secondary)',
  low: 'var(--border-strong)',
};

export const REPEAT_LABELS: Record<PlannerRoutineDTO['repeatType'], string> = {
  never: 'Once (no repeat)',
  daily: 'Daily',
  weekdays: 'Weekdays (Mon–Fri)',
  weekends: 'Weekends (Sat–Sun)',
  weekly: 'Weekly on selected days',
  custom: 'Custom interval',
};

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
] as const;

export function getSelectableTimezones(current?: string): string[] {
  const def = getDefaultTimezone();
  const set = new Set<string>([def, ...COMMON_TIMEZONES]);
  if (current && isValidIanaTimezone(current)) set.add(current);
  return [...set];
}

export function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonthHeading(year: number, month1Based: number): string {
  const dt = new Date(Date.UTC(year, month1Based - 1, 1));
  return dt.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDurationMinutes(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatTaskTimeRange(task: Pick<StudyTaskDTO, 'startTime' | 'endTime'>): string {
  if (task.startTime && task.endTime) return `${task.startTime} – ${task.endTime}`;
  if (task.startTime) return `${task.startTime}`;
  return 'Anytime';
}

export function formatRoutineScheduleSummary(routine: PlannerRoutineDTO): string {
  const base = REPEAT_LABELS[routine.repeatType];
  if (routine.repeatType === 'weekly' && routine.daysOfWeek.length > 0) {
    const days = [...routine.daysOfWeek]
      .sort((a, b) => a - b)
      .map((d) => WEEKDAY_SHORT[d] ?? String(d))
      .join(', ');
    return routine.repeatInterval > 1
      ? `Every ${routine.repeatInterval} wks (${days})`
      : `Weekly (${days})`;
  }
  if (routine.repeatType === 'daily' && routine.repeatInterval > 1) {
    return `Every ${routine.repeatInterval} days`;
  }
  if (routine.repeatType === 'custom') {
    if (routine.daysOfWeek.length > 0) {
      const days = [...routine.daysOfWeek]
        .sort((a, b) => a - b)
        .map((d) => WEEKDAY_SHORT[d] ?? String(d))
        .join(', ');
      return `Every ${routine.repeatInterval} wks (${days})`;
    }
    return `Every ${routine.repeatInterval} days`;
  }
  return base;
}

export const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all duration-150 focus:border-[var(--accent-secondary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/25';

export const LABEL_CLASS =
  'block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5';
