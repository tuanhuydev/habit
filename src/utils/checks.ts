import type { Habit, HabitCheck } from '../types/habit';

/** `habitId|date` → count. */
export type CheckIndex = Map<string, number>;

export const checkKey = (habitId: string, date: string) => `${habitId}|${date}`;

export const indexChecks = (checks: HabitCheck[] | undefined): CheckIndex => {
  const index: CheckIndex = new Map();
  checks?.forEach(c => {
    if (c.count > 0) index.set(checkKey(c.habitId, c.date), c.count);
  });
  return index;
};

/** Returns a new list with one habit/day set to `count` (0 removes it). */
export const applyCheck = (
  checks: HabitCheck[] | undefined,
  habitId: string,
  date: string,
  count: number
): HabitCheck[] => {
  const rest = (checks ?? []).filter(
    c => !(c.habitId === habitId && c.date === date)
  );
  return count > 0 ? [...rest, { habitId, date, count }] : rest;
};

/**
 * Next count when a cell is tapped: toggles for a target of 1, otherwise
 * counts up to the target and wraps back to 0.
 */
export const nextCount = (current: number, targetPerDay: number) => {
  const target = Math.max(1, targetPerDay);
  return current >= target ? 0 : current + 1;
};

export const isDone = (count: number, habit: Pick<Habit, 'targetPerDay'>) =>
  count >= Math.max(1, habit.targetPerDay);

/** Active habits in display order. */
export const activeHabits = (habits: Habit[] | undefined) =>
  (habits ?? []).filter(h => !h.archivedAt).sort((a, b) => a.order - b.order);

/** Moves the item at `from` to `to`, returning new ids. */
export const moveId = (ids: string[], from: number, to: number) => {
  if (to < 0 || to >= ids.length || from === to) return ids;
  const next = [...ids];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};
