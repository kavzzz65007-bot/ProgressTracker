export const YEAR_2027 = 2027;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function formatYMD(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseYMD(ymd: string): { year: number; monthIndex: number; day: number } {
  const [y, m, d] = ymd.split('-').map(Number);
  return {
    year: y || 2027,
    monthIndex: (m || 1) - 1,
    day: d || 1,
  };
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getFirstWeekdayOfMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex, 1).getDay();
}

export function getAllDaysIn2027(): string[] {
  const days: string[] = [];
  for (let m = 0; m < 12; m++) {
    const count = getDaysInMonth(YEAR_2027, m);
    for (let d = 1; d <= count; d++) {
      days.push(formatYMD(YEAR_2027, m, d));
    }
  }
  return days;
}

/**
 * Returns the 7 dates (Sun..Sat) for the week containing `ymd`.
 */
export function getWeekDatesFor(ymd: string): string[] {
  const { year, monthIndex, day } = parseYMD(ymd);
  const base = new Date(year, monthIndex, day);
  const dayOfWeek = base.getDay();
  const start = new Date(year, monthIndex, day - dayOfWeek);
  const week: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    week.push(formatYMD(cur.getFullYear(), cur.getMonth(), cur.getDate()));
  }
  return week;
}

export function formatReadableDate(ymd: string): string {
  const { year, monthIndex, day } = parseYMD(ymd);
  const dt = new Date(year, monthIndex, day);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getRealTodayYMD(): string {
  const now = new Date();
  return formatYMD(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Returns today's date if we are currently in 2027; otherwise returns a sensible
 * active 2027 anchor date (e.g., 2027-01-01) so 2027 views always work smoothly.
 */
export function getDefault2027AnchorDate(): string {
  const today = getRealTodayYMD();
  if (today.startsWith('2027-')) {
    return today;
  }
  return '2027-01-15';
}

export function shiftYMD(ymd: string, deltaDays: number): string {
  const { year, monthIndex, day } = parseYMD(ymd);
  const dt = new Date(year, monthIndex, day + deltaDays);
  return formatYMD(dt.getFullYear(), dt.getMonth(), dt.getDate());
}
