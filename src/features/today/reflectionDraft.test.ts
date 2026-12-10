import { describe, expect, it } from 'vitest';

import { toDraft, toInput } from './reflectionDraft';

describe('reflection draft', () => {
  it('pads goals to three slots and maps the schedule by hour', () => {
    const draft = toDraft({
      date: '2026-12-10',
      mood: 4,
      note: null,
      goals: [{ text: 'Ship', done: true }],
      schedule: [{ hour: 7, text: 'Run' }],
      quote: null,
    });
    expect(draft.goals).toHaveLength(3);
    expect(draft.goals[0]).toEqual({ text: 'Ship', done: true });
    expect(draft.schedule[7]).toBe('Run');
    expect(draft.note).toBe('');
  });

  it('starts empty without a reflection', () => {
    expect(toDraft(undefined)).toMatchObject({ mood: null, quote: '' });
  });

  it('drops empty slots and out-of-range hours', () => {
    const input = toInput({
      mood: null,
      note: '  ',
      quote: ' Keep going ',
      goals: [
        { text: '', done: true },
        { text: ' Read ', done: false },
        { text: '', done: false },
      ],
      schedule: { 9: 'Work', 6: ' Wake ', 8: '  ', 22: 'Late' },
    });
    expect(input).toEqual({
      mood: null,
      note: null,
      quote: 'Keep going',
      goals: [{ text: 'Read', done: false }],
      schedule: [
        { hour: 6, text: 'Wake' },
        { hour: 9, text: 'Work' },
      ],
    });
  });
});
