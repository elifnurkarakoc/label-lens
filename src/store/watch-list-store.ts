'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { z } from 'zod';
import { categories, type Category, type Severity, type WatchItem } from '@/lib/domain';
import { ADDITIVES_PRESET_ID, findPreset, presets } from '@/data/presets';
import { mergeWithPresets } from '@/lib/matching/presets';
import { normalizeECode } from '@/lib/matching/ecode';
import { useHasHydrated } from './hydration';

const STORAGE_KEY = 'label-lens:watch-list';
const STORAGE_VERSION = 1;

export const watchItemSchema = z.object({
  id: z.string().min(1),
  presetId: z.string().optional(),
  presetVersion: z.number().int().optional(),
  customLabel: z.string().optional(),
  terms: z.array(z.string()),
  excludeTerms: z.array(z.string()).optional(),
  removedPresetTerms: z.array(z.string()).optional(),
  tags: z.array(z.string()),
  categories: z.array(z.enum(categories)).min(1),
  severity: z.enum(['avoid', 'caution']),
  enabled: z.boolean(),
});

export const watchListExportSchema = z.object({
  app: z.literal('label-lens'),
  version: z.number().int(),
  items: z.array(watchItemSchema),
});

export type WatchListExport = z.infer<typeof watchListExportSchema>;

export type AddECodeResult = { status: 'added' | 'exists'; code: string } | { status: 'invalid' };

export type NewCustomItem = { label: string; terms: string[]; categories: Category[]; severity: Severity };

type WatchListState = {
  items: WatchItem[];
  setEnabled: (id: string, enabled: boolean) => void;
  setSeverity: (id: string, severity: Severity) => void;
  addTerm: (id: string, term: string) => void;
  removeTerm: (id: string, term: string) => void;
  addCustomItem: (item: NewCustomItem) => void;
  removeCustomItem: (id: string) => void;
  addECode: (input: string) => AddECodeResult;
  enablePreset: (presetId: string) => void;
  exportList: () => WatchListExport;
  importList: (data: unknown) => boolean;
};

function updateItem(items: WatchItem[], id: string, update: (item: WatchItem) => WatchItem): WatchItem[] {
  return items.map((item) => (item.id === id ? update(item) : item));
}

function isPresetTerm(item: WatchItem, term: string): boolean {
  const preset = item.presetId ? findPreset(item.presetId) : undefined;
  return Boolean(preset?.terms.includes(term));
}

function createCustomId(): string {
  return `custom:${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
}

function initialItems(): WatchItem[] {
  return mergeWithPresets([], presets);
}

export const useWatchListStore = create<WatchListState>()(
  persist(
    (set, get) => ({
      items: initialItems(),

      setEnabled: (id, enabled) => set((state) => ({ items: updateItem(state.items, id, (item) => ({ ...item, enabled })) })),

      setSeverity: (id, severity) =>
        set((state) => ({ items: updateItem(state.items, id, (item) => ({ ...item, severity })) })),

      addTerm: (id, term) => {
        const cleaned = term.trim().replace(/\s+/g, ' ');
        if (!cleaned) return;
        set((state) => ({
          items: updateItem(state.items, id, (item) => ({
            ...item,
            terms: item.terms.includes(cleaned) ? item.terms : [...item.terms, cleaned],
            removedPresetTerms: (item.removedPresetTerms ?? []).filter((removed) => removed !== cleaned),
          })),
        }));
      },

      removeTerm: (id, term) =>
        set((state) => ({
          items: updateItem(state.items, id, (item) => {
            const tagForTerm = normalizeECode(term)?.tag;
            return {
              ...item,
              terms: item.terms.filter((existing) => existing !== term),
              tags: tagForTerm && item.presetId === ADDITIVES_PRESET_ID ? item.tags.filter((tag) => tag !== tagForTerm) : item.tags,
              removedPresetTerms: isPresetTerm(item, term)
                ? Array.from(new Set([...(item.removedPresetTerms ?? []), term]))
                : item.removedPresetTerms,
            };
          }),
        })),

      addCustomItem: ({ label, terms, categories: itemCategories, severity }) =>
        set((state) => ({
          items: [
            ...state.items,
            {
              id: createCustomId(),
              customLabel: label.trim(),
              terms,
              tags: [],
              categories: itemCategories,
              severity,
              enabled: true,
            },
          ],
        })),

      removeCustomItem: (id) =>
        set((state) => ({ items: state.items.filter((item) => item.id !== id || Boolean(item.presetId)) })),

      addECode: (input) => {
        const normalized = normalizeECode(input);
        if (!normalized) return { status: 'invalid' };
        const additivesItem = get().items.find((item) => item.presetId === ADDITIVES_PRESET_ID);
        if (!additivesItem) return { status: 'invalid' };
        if (additivesItem.terms.includes(normalized.term)) return { status: 'exists', code: normalized.term };
        set((state) => ({
          items: updateItem(state.items, additivesItem.id, (item) => ({
            ...item,
            enabled: true,
            terms: [...item.terms, normalized.term],
            tags: Array.from(new Set([...item.tags, normalized.tag])),
          })),
        }));
        return { status: 'added', code: normalized.term };
      },

      enablePreset: (presetId) =>
        set((state) => ({
          items: state.items.map((item) => (item.presetId === presetId ? { ...item, enabled: true } : item)),
        })),

      exportList: () => ({ app: 'label-lens', version: STORAGE_VERSION, items: get().items }),

      importList: (data) => {
        const parsed = watchListExportSchema.safeParse(data);
        if (!parsed.success) return false;
        set({ items: mergeWithPresets(parsed.data.items, presets) });
        return true;
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
      merge: (persisted, current) => {
        const parsed = z.object({ items: z.array(watchItemSchema) }).safeParse(persisted);
        const storedItems = parsed.success ? parsed.data.items : [];
        return { ...current, items: mergeWithPresets(storedItems, presets) };
      },
    },
  ),
);

export function useWatchListHydrated(): boolean {
  return useHasHydrated(useWatchListStore.persist);
}
