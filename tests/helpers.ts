import type { AnalysisInput, Category, ProductTags, Severity, WatchItem } from '@/lib/domain';
import { emptyProductTags } from '@/lib/domain';

export function watchItem(overrides: Partial<WatchItem> & Pick<WatchItem, 'terms'>): WatchItem {
  return {
    id: overrides.id ?? `item-${overrides.terms.join('-')}`,
    tags: [],
    categories: ['food'],
    severity: 'avoid' as Severity,
    enabled: true,
    ...overrides,
  };
}

export function foodInput(text: string | null, tags: Partial<ProductTags> = {}, category: Category = 'food'): AnalysisInput {
  return { category, text, tags: { ...emptyProductTags, ...tags } };
}
