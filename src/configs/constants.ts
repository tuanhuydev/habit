import { normalizeBaseUrl } from '../utils/url';

/** mfex-api base, always absolute (see normalizeBaseUrl). */
export const AUTH_URL = normalizeBaseUrl(
  process.env.APP_AUTH_URL,
  'http://localhost:8888'
);

/** Hourly schedule on the Today page, inclusive. */
export const SCHEDULE_FIRST_HOUR = 6;
export const SCHEDULE_LAST_HOUR = 21;
export const SCHEDULE_HOURS = Array.from(
  { length: SCHEDULE_LAST_HOUR - SCHEDULE_FIRST_HOUR + 1 },
  (_, i) => SCHEDULE_FIRST_HOUR + i
);

export const MAX_GOALS = 3;
export const MAX_REMINDERS = 5;
export const MAX_TARGET_PER_DAY = 50;

/** Delay before a Today-page edit is saved. */
export const AUTOSAVE_MS = 800;

/** Monday-first display order of JS weekdays (0 = Sunday). */
export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export const WEEKDAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export const HABIT_COLORS = [
  '#3B82A0',
  '#2F6B45',
  '#7FA66B',
  '#D9A441',
  '#E0865A',
  '#C8776B',
  '#A3354F',
  '#B8719F',
  '#8C7BB5',
  '#5B7DB1',
] as const;

export const DEFAULT_HABIT_COLOR = HABIT_COLORS[0];

export const HABIT_ICONS = [
  '✅',
  '💧',
  '🏃',
  '🧘',
  '📖',
  '✍️',
  '🛌',
  '🥗',
  '💪',
  '🎯',
  '🎸',
  '🌱',
  '🧹',
  '💊',
  '📵',
  '💰',
] as const;

export const DEFAULT_HABIT_ICON = HABIT_ICONS[0];
