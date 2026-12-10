import { getShellService } from '../hooks/useShellService';
import type { AppStorage, ShellStorageService } from '../types/shell';

/**
 * h@bit's slice of the shell `mfex:storage` object. Low-value UI prefs only;
 * this is user-editable, so never derive auth/permission decisions from it.
 */
export interface HabitPrefs {
  activeTab: number;
  showArchived: boolean;
}

/** Today, Month, Habits. */
export const TAB_COUNT = 3;

const DEFAULTS: HabitPrefs = { activeTab: 0, showArchived: false };

let grant: string | undefined;
let handle: AppStorage<HabitPrefs> | undefined;

/** Called once with the grant the shell passes to <App storageGrant=... />. */
export function initStorage(storageGrant: string | undefined): void {
  if (storageGrant && storageGrant !== grant) {
    grant = storageGrant;
    handle = undefined;
  }
}

/** In-memory stand-in for standalone runs or an older shell. */
function memoryStorage(): AppStorage<HabitPrefs> {
  let state = { ...DEFAULTS };
  const listeners = new Set<(s: HabitPrefs) => void>();
  const emit = () => listeners.forEach(cb => cb({ ...state }));
  return {
    get: ((key?: keyof HabitPrefs) =>
      key === undefined
        ? { ...state }
        : state[key]) as AppStorage<HabitPrefs>['get'],
    set: (key, value) => {
      state = { ...state, [key]: value };
      emit();
    },
    update: patch => {
      state = { ...state, ...patch };
      emit();
    },
    remove: key => {
      state = { ...state, [key]: DEFAULTS[key] };
      emit();
    },
    clear: () => {
      state = { ...DEFAULTS };
      emit();
    },
    subscribe: cb => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

export function getStorage(tabCount = TAB_COUNT): AppStorage<HabitPrefs> {
  if (handle) return handle;
  const registry =
    typeof window === 'undefined' ? undefined : window.__SHELL_SERVICES__;
  const service =
    registry && registry.has?.('storage') !== false
      ? getShellService<ShellStorageService>('storage')
      : null;
  handle =
    service && grant
      ? service.forApp<HabitPrefs>('habit', grant, {
          schema: {
            activeTab: { type: 'int', min: 0, max: tabCount - 1 },
            showArchived: { type: 'bool' },
          },
          defaults: DEFAULTS,
        })
      : memoryStorage();
  return handle;
}
