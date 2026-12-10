import { describe, expect, it } from 'vitest';

import {
  addDays,
  addMonths,
  dayOfWeek,
  daysInMonth,
  isScheduledOn,
  localDate,
  monthDays,
  monthRange,
} from './date';

describe('date utils', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('adds months and wraps the year', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });

  it('knows month lengths', () => {
    expect(daysInMonth('2026-02')).toBe(28);
    expect(daysInMonth('2028-02')).toBe(29);
    expect(daysInMonth('2026-12')).toBe(31);
    expect(monthRange('2026-04')).toEqual({
      from: '2026-04-01',
      to: '2026-04-30',
    });
    expect(monthDays('2026-02')).toHaveLength(28);
  });

  it('uses JS weekdays (0 = Sunday)', () => {
    expect(dayOfWeek('2026-12-13')).toBe(0);
    expect(dayOfWeek('2026-12-14')).toBe(1);
  });

  it('treats an empty schedule as every day', () => {
    expect(isScheduledOn([], '2026-12-13')).toBe(true);
    expect(isScheduledOn([1, 3, 5], '2026-12-13')).toBe(false);
    expect(isScheduledOn([1, 3, 5], '2026-12-14')).toBe(true);
  });

  it('computes today in the given timezone', () => {
    const now = new Date('2026-12-10T20:00:00Z');
    expect(localDate(now, 'Asia/Ho_Chi_Minh')).toBe('2026-12-11');
    expect(localDate(now, 'America/Los_Angeles')).toBe('2026-12-10');
  });
});
