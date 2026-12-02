'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Category } from '@/lib/domain';
import type { VerdictLevel } from '@/lib/matching/verdict';
import { HISTORY_LIMIT } from '@/lib/config';
import { useHasHydrated } from './hydration';

const STORAGE_KEY = 'label-lens:history';

export type HistoryEntry = {
  id: string;
  kind: 'product' | 'label';
  category: Category;
  barcode?: string;
  name?: string | null;
  brand?: string | null;
  excerpt?: string;
  verdict: VerdictLevel;
  checkedAt: number;
};

type HistoryState = {
  entries: HistoryEntry[];
  record: (entry: Omit<HistoryEntry, 'id' | 'checkedAt'>) => void;
  clear: () => void;
};

function hashText(text: string): string {
  let hash = 0;
  for (let index = 0; index < text.length; index++) hash = (hash * 31 + text.charCodeAt(index)) | 0;
  return (hash >>> 0).toString(36);
}

function entryId(entry: Omit<HistoryEntry, 'id' | 'checkedAt'>): string {
  if (entry.kind === 'product' && entry.barcode) return `product:${entry.barcode}`;
  return `label:${entry.category}:${hashText(entry.excerpt ?? String(Date.now()))}`;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      entries: [],
      record: (entry) =>
        set((state) => {
          const id = entryId(entry);
          const withoutDuplicate = state.entries.filter((existing) => existing.id !== id);
          return { entries: [{ ...entry, id, checkedAt: Date.now() }, ...withoutDuplicate].slice(0, HISTORY_LIMIT) };
        }),
      clear: () => set({ entries: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ entries: state.entries }),
    },
  ),
);

export function useHistoryHydrated(): boolean {
  return useHasHydrated(useHistoryStore.persist);
}
