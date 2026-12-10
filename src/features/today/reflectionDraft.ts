import {
  MAX_GOALS,
  SCHEDULE_FIRST_HOUR,
  SCHEDULE_LAST_HOUR,
} from '@/configs/constants';
import type {
  Reflection,
  ReflectionGoal,
  ReflectionInput,
} from '@/types/habit';

/** Editable shape of a day: always three goal slots and one text per hour. */
export interface ReflectionDraft {
  mood: number | null;
  note: string;
  goals: ReflectionGoal[];
  schedule: Record<number, string>;
  quote: string;
}

export const toDraft = (reflection?: Reflection | null): ReflectionDraft => {
  const goals = (reflection?.goals ?? []).slice(0, MAX_GOALS);
  while (goals.length < MAX_GOALS) goals.push({ text: '', done: false });
  const schedule: Record<number, string> = {};
  reflection?.schedule.forEach(slot => {
    schedule[slot.hour] = slot.text;
  });
  return {
    mood: reflection?.mood ?? null,
    note: reflection?.note ?? '',
    goals,
    schedule,
    quote: reflection?.quote ?? '',
  };
};

/** Draft → PUT body. Empty slots are left out; empty text becomes null. */
export const toInput = (draft: ReflectionDraft): ReflectionInput => ({
  mood: draft.mood,
  note: draft.note.trim() ? draft.note : null,
  quote: draft.quote.trim() ? draft.quote.trim() : null,
  goals: draft.goals
    .filter(g => g.text.trim())
    .map(g => ({ text: g.text.trim(), done: g.done })),
  schedule: Object.entries(draft.schedule)
    .map(([hour, text]) => ({ hour: Number(hour), text: text.trim() }))
    .filter(
      s =>
        s.text && s.hour >= SCHEDULE_FIRST_HOUR && s.hour <= SCHEDULE_LAST_HOUR
    )
    .sort((a, b) => a.hour - b.hour),
});
