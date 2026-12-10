/**
 * Calendar-day helpers on `YYYY-MM-DD` strings. All maths runs in UTC so the
 * browser's own timezone never shifts a day; "today" comes from the user's
 * IANA timezone via Intl.
 */

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const DAY_MS = 24 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, '0');

const toUtc = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

const fromUtc = (ms: number) => {
  const dt = new Date(ms);
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
};

/** Today's date in `timeZone` (falls back to the browser zone if invalid). */
export function localDate(now: Date, timeZone?: string): string {
  try {
    // en-CA formats as YYYY-MM-DD.
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
}

export const addDays = (date: string, days: number) =>
  fromUtc(toUtc(date) + days * DAY_MS);

/** 0 = Sunday … 6 = Saturday. */
export const dayOfWeek = (date: string) => new Date(toUtc(date)).getUTCDay();

/** `YYYY-MM` of a date. */
export const monthOf = (date: string) => date.slice(0, 7);

export const addMonths = (month: string, delta: number) => {
  const [y, m] = month.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}`;
};

export const daysInMonth = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

/** First and last day of a `YYYY-MM` month. */
export const monthRange = (month: string) => ({
  from: `${month}-01`,
  to: `${month}-${pad(daysInMonth(month))}`,
});

export const monthDays = (month: string) =>
  Array.from(
    { length: daysInMonth(month) },
    (_, i) => `${month}-${pad(i + 1)}`
  );

/** An empty schedule means every day. */
export const isScheduledOn = (daysOfWeek: number[], date: string) =>
  daysOfWeek.length === 0 || daysOfWeek.includes(dayOfWeek(date));

export const isInRange = (date: string, from: string, to: string) =>
  date >= from && date <= to;

/** Browser IANA timezone, e.g. Asia/Ho_Chi_Minh. */
export const browserTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

export const formatDate = (
  date: string,
  locale: string,
  options: Intl.DateTimeFormatOptions
) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(
    new Date(toUtc(date))
  );
