import { z } from 'zod';

import {
  DEFAULT_HABIT_COLOR,
  DEFAULT_HABIT_ICON,
  MAX_REMINDERS,
  MAX_TARGET_PER_DAY,
} from '@/configs/constants';
import type { Habit, HabitInput } from '@/types/habit';
import { TIME_RE } from '@/utils/date';

const weekday = z.number().int().min(0).max(6);

// Messages are i18n keys under `habits.errors`.
export const habitFormSchema = z.object({
  name: z.string().trim().min(1, 'nameRequired').max(80, 'nameTooLong'),
  icon: z.string().max(16),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  daysOfWeek: z.array(weekday).max(7),
  targetPerDay: z
    .number({ message: 'target' })
    .int('target')
    .min(1, 'target')
    .max(MAX_TARGET_PER_DAY, 'target'),
  reminders: z
    .array(
      z.object({
        id: z.string().optional(),
        time: z.string().regex(TIME_RE, 'time'),
      })
    )
    .max(MAX_REMINDERS),
});

export type HabitFormValues = z.infer<typeof habitFormSchema>;

export const emptyHabitForm = (): HabitFormValues => ({
  name: '',
  icon: DEFAULT_HABIT_ICON,
  color: DEFAULT_HABIT_COLOR,
  daysOfWeek: [],
  targetPerDay: 1,
  reminders: [],
});

export const habitToForm = (habit: Habit): HabitFormValues => ({
  name: habit.name,
  icon: habit.icon ?? DEFAULT_HABIT_ICON,
  color: habit.color ?? DEFAULT_HABIT_COLOR,
  daysOfWeek: [...habit.schedule.daysOfWeek].sort((a, b) => a - b),
  targetPerDay: habit.targetPerDay,
  reminders: habit.reminders.map(r => ({ id: r.id, time: r.time })),
});

/**
 * Form → API body. Reminders send no days of their own, so they follow the
 * habit's schedule; selecting all seven days is the same as "every day".
 */
export const formToHabitInput = (values: HabitFormValues): HabitInput => {
  const days = [...new Set(values.daysOfWeek)].sort((a, b) => a - b);
  return {
    name: values.name.trim(),
    icon: values.icon,
    color: values.color,
    schedule: { daysOfWeek: days.length === 7 ? [] : days },
    targetPerDay: values.targetPerDay,
    reminders: values.reminders.map(r => ({
      ...(r.id ? { id: r.id } : {}),
      time: r.time,
      daysOfWeek: [],
    })),
  };
};
