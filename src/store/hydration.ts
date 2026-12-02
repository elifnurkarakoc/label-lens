'use client';

import { useSyncExternalStore } from 'react';

type PersistApi = {
  hasHydrated: () => boolean;
  onFinishHydration: (listener: () => void) => () => void;
};

const notHydrated = () => false;
const subscribeToNothing = () => () => undefined;

export function useHasHydrated(persist: PersistApi | undefined): boolean {
  return useSyncExternalStore(
    persist?.onFinishHydration ?? subscribeToNothing,
    persist?.hasHydrated ?? notHydrated,
    notHydrated,
  );
}
