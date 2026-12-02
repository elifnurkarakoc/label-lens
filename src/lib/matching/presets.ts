import type { WatchItem } from '@/lib/domain';
import type { Preset } from '@/data/presets';

function presetItemId(presetId: string): string {
  return `preset:${presetId}`;
}

function union(...lists: string[][]): string[] {
  return Array.from(new Set(lists.flat()));
}

function withoutRemoved(values: string[], removed: string[] = []): string[] {
  const removedSet = new Set(removed);
  return values.filter((value) => !removedSet.has(value));
}

export function createPresetItem(preset: Preset): WatchItem {
  return {
    id: presetItemId(preset.id),
    presetId: preset.id,
    presetVersion: preset.version,
    terms: [...preset.terms],
    excludeTerms: [...(preset.excludeTerms ?? [])],
    removedPresetTerms: [],
    tags: [...preset.tags],
    categories: [...preset.categories],
    severity: preset.defaultSeverity,
    enabled: false,
  };
}

export function upgradePresetItem(item: WatchItem, preset: Preset): WatchItem {
  if ((item.presetVersion ?? 0) >= preset.version) return item;
  const removed = item.removedPresetTerms ?? [];
  return {
    ...item,
    presetVersion: preset.version,
    terms: union(item.terms, withoutRemoved(preset.terms, removed)),
    excludeTerms: union(item.excludeTerms ?? [], preset.excludeTerms ?? []),
    tags: union(item.tags, withoutRemoved(preset.tags, removed)),
  };
}

export function mergeWithPresets(stored: WatchItem[], presetList: Preset[]): WatchItem[] {
  const merged = stored.map((item) => {
    const preset = item.presetId ? presetList.find((candidate) => candidate.id === item.presetId) : undefined;
    return preset ? upgradePresetItem(item, preset) : item;
  });
  const missing = presetList
    .filter((preset) => !stored.some((item) => item.presetId === preset.id))
    .map(createPresetItem);
  return [...merged, ...missing];
}

export function parseTermList(input: string): string[] {
  return union(
    input
      .split(/[,;\n]/)
      .map((term) => term.trim().replace(/\s+/g, ' '))
      .filter((term) => term.length > 0),
  );
}
