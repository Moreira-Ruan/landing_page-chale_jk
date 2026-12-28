import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  getAvailabilitySnapshot,
  refreshAvailability,
  subscribeAvailability,
  type AvailabilityStoreState,
} from '../services/availability';

export function useAvailability(): AvailabilityStoreState & {
  refresh: (force?: boolean, maxAgeMs?: number) => Promise<AvailabilityStoreState>;
} {
  const snapshot = useSyncExternalStore(
    subscribeAvailability,
    getAvailabilitySnapshot,
    getAvailabilitySnapshot,
  );

  useEffect(() => {
    void refreshAvailability();
  }, []);

  const refresh = useCallback(
    (force = false, maxAgeMs?: number) =>
      refreshAvailability({ force, maxAgeMs }),
    [],
  );

  return {
    ...snapshot,
    refresh,
  };
}
