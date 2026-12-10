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

/**
 * Settings → form. Until the user has saved settings (`updatedAt: null`),
 * the timezone defaults to the browser's.
 */
export const settingsToForm = (
  settings: HabitSettings | undefined,
  deviceZone = browserTimeZone()
): SettingsFormValues => ({
  timezone:
    !settings || settings.updatedAt === null || !settings.timezone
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
