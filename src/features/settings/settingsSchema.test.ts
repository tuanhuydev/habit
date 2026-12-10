import { describe, expect, it } from 'vitest';

import {
  formToSettings,
  needsTimezoneSync,
  settingsSchema,
  settingsToForm,
} from './settingsSchema';

const saved = {
  timezone: 'Asia/Ho_Chi_Minh',
  reflectionReminder: { enabled: true, time: '21:30' },
};
const serverDefault = {
  timezone: 'UTC',
  reflectionReminder: { enabled: false, time: '21:00' },
};

describe('settings', () => {
  it('syncs the device timezone only over the UTC default', () => {
    expect(needsTimezoneSync(serverDefault, 'Europe/Paris')).toBe(true);
    expect(needsTimezoneSync(serverDefault, 'UTC')).toBe(false);
    expect(needsTimezoneSync(saved, 'Europe/Paris')).toBe(false);
    expect(needsTimezoneSync(undefined, 'Europe/Paris')).toBe(false);
  });

  it('shows the device timezone over the server default', () => {
    expect(settingsToForm(undefined, 'Europe/Paris').timezone).toBe(
      'Europe/Paris'
    );
    expect(settingsToForm(serverDefault, 'Europe/Paris').timezone).toBe(
      'Europe/Paris'
    );
  });

  it('keeps a saved timezone', () => {
    expect(settingsToForm(saved, 'Europe/Paris')).toEqual({
      timezone: 'Asia/Ho_Chi_Minh',
      reminderEnabled: true,
      reminderTime: '21:30',
    });
  });

  it('validates the timezone and time', () => {
    const bad = settingsSchema.safeParse({
      timezone: 'Mars/Olympus',
      reminderEnabled: true,
      reminderTime: '9pm',
    });
    expect(bad.success).toBe(false);
    expect(settingsSchema.safeParse(settingsToForm(saved)).success).toBe(true);
  });

  it('maps the form to the API body', () => {
    expect(formToSettings(settingsToForm(saved))).toEqual(saved);
  });
});
