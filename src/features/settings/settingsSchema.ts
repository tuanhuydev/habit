import { z } from 'zod';

import type { HabitSettings } from '@/types/habit';
import { browserTimeZone, TIME_RE } from '@/utils/date';

export const isValidTimeZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

// Messages are i18n keys under `settings` / `habits.errors`.
export const settingsSchema = z.object({
  timezone: z.string().refine(isValidTimeZone, 'timezoneRequired'),
  reminderEnabled: z.boolean(),
  reminderTime: z.string().regex(TIME_RE, 'time'),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;

/** The API's default timezone, used until the user picks one. */
export const SERVER_DEFAULT_TIMEZONE = 'UTC';

/**
 * True while settings still hold the server default and the device is
 * elsewhere: the app then saves the device's timezone once (see
 * `useSyncTimezone`).
 */
export const needsTimezoneSync = (
  settings: HabitSettings | undefined,
  deviceZone = browserTimeZone()
) =>
  !!settings &&
  settings.timezone === SERVER_DEFAULT_TIMEZONE &&
  deviceZone !== SERVER_DEFAULT_TIMEZONE &&
  isValidTimeZone(deviceZone);

/** Settings → form; the server default reads as the device's timezone. */
export const settingsToForm = (
  settings: HabitSettings | undefined,
  deviceZone = browserTimeZone()
): SettingsFormValues => ({
  timezone:
    !settings?.timezone || needsTimezoneSync(settings, deviceZone)
      ? deviceZone
      : settings.timezone,
  reminderEnabled: settings?.reflectionReminder.enabled ?? false,
  reminderTime: settings?.reflectionReminder.time ?? '21:00',
});

export const formToSettings = (
  values: SettingsFormValues
): Partial<HabitSettings> => ({
  timezone: values.timezone,
  reflectionReminder: {
    enabled: values.reminderEnabled,
    time: values.reminderTime,
  },
});

/** IANA zones the browser knows, with the current one guaranteed present. */
export const timeZoneOptions = (current: string) => {
  const intl = Intl as typeof Intl & {
    supportedValuesOf?: (key: 'timeZone') => string[];
  };
  const zones = intl.supportedValuesOf?.('timeZone') ?? [];
  return zones.includes(current) ? zones : [current, ...zones];
};
