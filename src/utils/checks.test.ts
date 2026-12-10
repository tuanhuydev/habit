import { describe, expect, it } from 'vitest';

import type { Habit } from '../types/habit';

import {
  activeHabits,
  applyCheck,
  checkKey,
  indexChecks,
  moveId,
  nextCount,
} from './checks';

const habit = (id: string, order: number, archivedAt: string | null = null) =>
  ({ id, order, archivedAt }) as Habit;

describe('check helpers', () => {
  it('cycles counts up to the target and back to 0', () => {
    expect(nextCount(0, 1)).toBe(1);
    expect(nextCount(1, 1)).toBe(0);
    expect(nextCount(1, 3)).toBe(2);
    expect(nextCount(3, 3)).toBe(0);
    expect(nextCount(0, 0)).toBe(1);
  });

  it('sets, replaces and removes a check', () => {
    const one = applyCheck([], 'h1', '2026-12-01', 1);
    expect(one).toEqual([{ habitId: 'h1', date: '2026-12-01', count: 1 }]);
    const two = applyCheck(one, 'h1', '2026-12-01', 2);
    expect(two).toEqual([{ habitId: 'h1', date: '2026-12-01', count: 2 }]);
    expect(applyCheck(two, 'h1', '2026-12-01', 0)).toEqual([]);
  });

  it('indexes positive counts only', () => {
    const index = indexChecks([
      { habitId: 'a', date: '2026-12-01', count: 2 },
      { habitId: 'b', date: '2026-12-01', count: 0 },
    ]);
    expect(index.get(checkKey('a', '2026-12-01'))).toBe(2);
    expect(index.has(checkKey('b', '2026-12-01'))).toBe(false);
  });

  it('sorts active habits and drops archived ones', () => {
    const list = activeHabits([
      habit('b', 2),
      habit('a', 1),
      habit('c', 0, '2026-12-01T00:00:00Z'),
    ]);
    expect(list.map(h => h.id)).toEqual(['a', 'b']);
  });

  it('moves ids within bounds', () => {
    expect(moveId(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveId(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'c', 'b']);
    expect(moveId(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
  });
});
