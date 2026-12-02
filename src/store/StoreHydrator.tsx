'use client';

import { useEffect } from 'react';
import { useWatchListStore } from './watch-list-store';
import { useHistoryStore } from './history-store';

export function StoreHydrator() {
  useEffect(() => {
    void useWatchListStore.persist.rehydrate();
    void useHistoryStore.persist.rehydrate();
  }, []);
  return null;
}
