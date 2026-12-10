import { describe, expect, it } from 'vitest';

import {
  formToSettings,
  settingsSchema,
  settingsToForm,
} from './settingsSchema';

const saved = {
  timezone: 'Asia/Ho_Chi_Minh',
  reflectionReminder: { enabled: true, time: '21:30' },
};

describe('settings form', () => {
  it('defaults the timezone to the device until settings are saved', () => {
    expect(settingsToForm(undefined, 'Europe/Paris').timezone).toBe(
      'Europe/Paris'
    );
    expect(
      settingsToForm({ ...saved, updatedAt: null }, 'Europe/Paris').timezone
    ).toBe('Europe/Paris');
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
