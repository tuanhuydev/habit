import { useEffect, useRef } from 'react';

import { needsTimezoneSync } from '@/features/settings/settingsSchema';
import { browserTimeZone } from '@/utils/date';

import { useSaveSettings, useSettings } from './api/useHabits';

/**
 * mfex-api defaults settings to UTC. On first load, if they still say UTC
 * and the device is elsewhere, save the device's timezone once so "today"
 * and reminders follow the user's day.
 */
export const useSyncTimezone = () => {
  const { data: settings } = useSettings();
  const { mutate } = useSaveSettings();
  const done = useRef(false);

  useEffect(() => {
    if (done.current || !settings) return;
    done.current = true;
    const timezone = browserTimeZone();
    if (needsTimezoneSync(settings, timezone)) mutate({ timezone });
  }, [settings, mutate]);
};
