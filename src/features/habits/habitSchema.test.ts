import { describe, expect, it } from 'vitest';

import {
  emptyHabitForm,
  formToHabitInput,
  habitFormSchema,
} from './habitSchema';

describe('habit form schema', () => {
  it('accepts a minimal habit', () => {
    const parsed = habitFormSchema.safeParse({
      ...emptyHabitForm(),
      name: 'Read',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects a blank name, bad target and bad reminder time', () => {
    const parsed = habitFormSchema.safeParse({
      ...emptyHabitForm(),
      name: '  ',
      targetPerDay: 0,
      reminders: [{ time: '25:00' }],
    });
    expect(parsed.success).toBe(false);
    const messages = parsed.error?.issues.map(i => i.message);
    expect(messages).toEqual(
      expect.arrayContaining(['nameRequired', 'target', 'time'])
    );
  });

  it('maps the form to the API body', () => {
    const input = formToHabitInput({
      ...emptyHabitForm(),
      name: ' Run ',
      daysOfWeek: [5, 1, 3, 1],
      reminders: [{ id: 'r1', time: '07:30' }, { time: '18:00' }],
    });
    expect(input).toMatchObject({
      name: 'Run',
      schedule: { daysOfWeek: [1, 3, 5] },
      reminders: [
        { id: 'r1', time: '07:30', daysOfWeek: [] },
        { time: '18:00', daysOfWeek: [] },
      ],
    });
  });

  it('sends all seven days as every day', () => {
    const input = formToHabitInput({
      ...emptyHabitForm(),
      name: 'Water',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    });
    expect(input.schedule).toEqual({ daysOfWeek: [] });
  });
});
