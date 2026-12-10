import { useEffect, useState } from 'react';

import { browserTimeZone, localDate } from '@/utils/date';

import { useSettings } from './api/useHabits';

/** The user's timezone: saved setting, else the browser's. */
export const useTimeZone = () => {
  const { data } = useSettings();
  return data?.timezone || browserTimeZone();
};

/** Today's `YYYY-MM-DD` in the user's timezone; rolls over at midnight. */
export const useToday = () => {
  const timeZone = useTimeZone();
  const [today, setToday] = useState(() => localDate(new Date(), timeZone));

  useEffect(() => {
    const tick = () => setToday(localDate(new Date(), timeZone));
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, [timeZone]);

  return today;
};
