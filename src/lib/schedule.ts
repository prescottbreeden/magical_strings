/**
 * Schedule helpers: turn the free-form date/time strings in events.toml into
 * real instants in Pacific Time, so "is this show over?" is answered correctly
 * no matter where the visitor is.
 *
 * Handles every time format currently in the data:
 *   "3:00pm", "7:30pm", "3pm - 8pm", "10 - 11:30am", "10:30am-12:00pm",
 *   "6:00pm PST", "9am - 8pm"
 */

export const TIME_ZONE = 'America/Los_Angeles';

/** When a show has no end time, assume it runs this long. */
const DEFAULT_DURATION_MS = 2.5 * 60 * 60 * 1000;

interface ClockTime {
  hour: number; // 1-12 as written
  minute: number;
  meridiem?: 'am' | 'pm';
}

const TOKEN = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i;

function parseToken(raw: string): ClockTime | null {
  const m = raw.trim().match(TOKEN);
  if (!m) return null;
  return {
    hour: Number(m[1]),
    minute: m[2] ? Number(m[2]) : 0,
    meridiem: m[3]?.toLowerCase() as ClockTime['meridiem'],
  };
}

function to24(t: ClockTime, meridiem: 'am' | 'pm'): number {
  return (t.hour % 12) + (meridiem === 'pm' ? 12 : 0);
}

export interface ParsedTimeRange {
  start: { hour: number; minute: number };
  end?: { hour: number; minute: number };
}

/**
 * Parse a time or time range. A missing am/pm is borrowed from the other half
 * of the range; if neither half has one, it is assumed to be pm (concerts).
 */
export function parseTimeRange(time: string): ParsedTimeRange | null {
  const cleaned = time.toLowerCase().replace(/\b(pst|pdt|pt)\b/g, '');
  const [startRaw, endRaw] = cleaned.split(/\s*[-–]\s*/);
  const start = parseToken(startRaw ?? '');
  if (!start) return null;
  const end = endRaw ? parseToken(endRaw) : null;

  const endMer = end?.meridiem ?? start.meridiem ?? 'pm';
  let startMer = start.meridiem ?? endMer;
  // "11 - 1pm" means 11am, not 11pm.
  if (!start.meridiem && end && to24(start, startMer) > to24(end, endMer)) {
    startMer = 'am';
  }

  return {
    start: { hour: to24(start, startMer), minute: start.minute },
    end: end ? { hour: to24(end, endMer), minute: end.minute } : undefined,
  };
}

/** Offset (ms) of `timeZone` from UTC at the given instant. */
function zoneOffsetMs(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(utcMs));
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second')
  );
  return asUtc - utcMs;
}

/** Wall-clock time in `timeZone` → Date. DST-aware. */
export function zonedTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone = TIME_ZONE
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  let utc = guess - zoneOffsetMs(guess, timeZone);
  utc = guess - zoneOffsetMs(utc, timeZone);
  return new Date(utc);
}

/** "12/6/2026" → [2026, 12, 6] */
export function parseDate(date: string): [number, number, number] | null {
  const m = date.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  return [Number(m[3]), Number(m[1]), Number(m[2])];
}

export interface Window {
  start: Date;
  end: Date;
}

/** Start/end instants for a performance's date + time strings. */
export function performanceWindow(date: string, time: string): Window | null {
  const ymd = parseDate(date);
  if (!ymd) return null;
  const range = parseTimeRange(time) ?? {
    start: { hour: 19, minute: 0 },
  };
  const start = zonedTime(...ymd, range.start.hour, range.start.minute);
  let end = range.end
    ? zonedTime(...ymd, range.end.hour, range.end.minute)
    : new Date(start.getTime() + DEFAULT_DURATION_MS);
  if (end <= start) end = new Date(start.getTime() + DEFAULT_DURATION_MS);
  return { start, end };
}

/** "3:00pm PST" → "3:00 PM" */
export function displayTime(time: string): string {
  return time
    .replace(/\s*\b(pst|pdt|pt)\b/gi, '')
    .replace(/\s*(am|pm)\b/gi, (_, m: string) => ` ${m.toUpperCase()}`)
    .replace(/\s*[-–]\s*/g, ' – ')
    .trim();
}

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...opts });

export const formatLongDate = (d: Date) =>
  fmt({
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);

export const dateParts = (d: Date) => ({
  weekday: fmt({ weekday: 'short' }).format(d),
  month: fmt({ month: 'short' }).format(d),
  day: fmt({ day: 'numeric' }).format(d),
  year: fmt({ year: 'numeric' }).format(d),
});
