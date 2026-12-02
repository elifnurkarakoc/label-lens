import { describe, expect, it } from 'vitest';
import type { Preset } from '@/data/presets';
import { presets } from '@/data/presets';
import { createPresetItem, mergeWithPresets, parseTermList } from '@/lib/matching/presets';

const basePreset: Preset = {
  id: 'sample',
  version: 1,
  categories: ['food'],
  defaultSeverity: 'caution',
  terms: ['alpha', 'beta'],
  tags: ['en:alpha'],
};

describe('mergeWithPresets', () => {
  it('creates disabled items for every preset by default', () => {
    const items = mergeWithPresets([], presets);
    expect(items).toHaveLength(presets.length);
    expect(items.every((item) => !item.enabled)).toBe(true);
  });

  it('keeps user terms and adds terms introduced by a newer preset version', () => {
    const stored = { ...createPresetItem(basePreset), enabled: true, severity: 'avoid' as const, terms: ['alpha', 'beta', 'custom'] };
    const upgraded: Preset = { ...basePreset, version: 2, terms: ['alpha', 'beta', 'gamma'] };
    const [merged] = mergeWithPresets([stored], [upgraded]);
    expect(merged?.terms).toEqual(['alpha', 'beta', 'custom', 'gamma']);
    expect(merged).toMatchObject({ enabled: true, severity: 'avoid', presetVersion: 2 });
  });

  it('does not bring back terms the user removed', () => {
    const stored = { ...createPresetItem(basePreset), terms: ['alpha'], removedPresetTerms: ['beta'] };
    const upgraded: Preset = { ...basePreset, version: 2, terms: ['alpha', 'beta', 'gamma'] };
    const [merged] = mergeWithPresets([stored], [upgraded]);
    expect(merged?.terms).toEqual(['alpha', 'gamma']);
  });

  it('leaves items untouched when the preset version is unchanged', () => {
    const stored = { ...createPresetItem(basePreset), terms: ['alpha'] };
    const [merged] = mergeWithPresets([stored], [basePreset]);
    expect(merged).toBe(stored);
  });

  it('keeps custom items', () => {
    const custom = { id: 'custom-1', customLabel: 'Fıstık', terms: ['fıstık'], tags: [], categories: ['food' as const], severity: 'avoid' as const, enabled: true };
    const merged = mergeWithPresets([custom], [basePreset]);
    expect(merged).toContainEqual(custom);
    expect(merged).toHaveLength(2);
  });
});

describe('parseTermList', () => {
  it('splits comma separated synonyms and removes duplicates', () => {
    expect(parseTermList('fıstık,  yer fıstığı , peanut, fıstık')).toEqual(['fıstık', 'yer fıstığı', 'peanut']);
  });
});
