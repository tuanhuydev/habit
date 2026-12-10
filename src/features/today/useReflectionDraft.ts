import { useCallback, useEffect, useRef, useState } from 'react';

import { AUTOSAVE_MS } from '@/configs/constants';
import { useReflection, useSaveReflection } from '@/hooks/api/useHabits';

import { ReflectionDraft, toDraft, toInput } from './reflectionDraft';

export type SaveState = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

/**
 * Local draft of one day's reflection with a debounced autosave. A pending
 * edit is flushed right away when the date changes or the page unmounts.
 */
export const useReflectionDraft = (date: string) => {
  const { data, isLoading, isError, refetch } = useReflection(date);
  const { mutate } = useSaveReflection();
  const [draft, setDraft] = useState<{
    date: string;
    value: ReflectionDraft;
  } | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const pending = useRef<{ date: string; value: ReflectionDraft } | null>(null);

  // Load the server copy once per date; later refetches don't clobber edits.
  useEffect(() => {
    if (data && data.date === date && draft?.date !== date) {
      setDraft({ date, value: toDraft(data) });
      setSaveState('idle');
    }
  }, [data, date, draft?.date]);

  const flush = useCallback(() => {
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    setSaveState('saving');
    mutate(
      { date: next.date, data: toInput(next.value) },
      {
        onSuccess: () => {
          if (!pending.current) setSaveState('saved');
        },
        onError: () => setSaveState('error'),
      }
    );
  }, [mutate]);

  // Debounce: each edit restarts the timer.
  useEffect(() => {
    if (!pending.current) return;
    const timer = setTimeout(flush, AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [draft, flush]);

  // Switching day or leaving the page saves what is pending.
  useEffect(() => () => flush(), [date, flush]);

  const update = useCallback(
    (patch: Partial<ReflectionDraft>) => {
      setDraft(prev => {
        if (!prev || prev.date !== date) return prev;
        const next = { date, value: { ...prev.value, ...patch } };
        pending.current = next;
        return next;
      });
      setSaveState('pending');
    },
    [date]
  );

  return {
    draft: draft?.date === date ? draft.value : null,
    update,
    saveState,
    isLoading,
    isError,
    refetch,
  };
};
