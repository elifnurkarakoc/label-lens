export const categories = ['food', 'beauty', 'household', 'clothing'] as const;
export type Category = (typeof categories)[number];
export type BarcodeCategory = Exclude<Category, 'clothing'>;

export type Severity = 'avoid' | 'caution';

export type WatchItem = {
  id: string;
  presetId?: string;
  presetVersion?: number;
  customLabel?: string;
  terms: string[];
  excludeTerms?: string[];
  removedPresetTerms?: string[];
  tags: string[];
  categories: Category[];
  severity: Severity;
  enabled: boolean;
};

export type MatchSource = 'ingredients' | 'tag' | 'traces';

export type Match = {
  item: WatchItem;
  /** Terms found in the ingredient text, as written there. */
  matchedTerms: string[];
  /** Open Facts taxonomy tags that matched, e.g. `en:milk`. */
  matchedTags: string[];
  source: MatchSource;
  effectiveSeverity: Severity;
};

export type TextRange = { start: number; end: number };

export type Highlight = TextRange & { severity: Severity; source: MatchSource };

export type ProductTags = {
  ingredients: string[];
  allergens: string[];
  traces: string[];
  additives: string[];
};

export type AnalysisInput = {
  category: Category;
  text: string | null;
  tags: ProductTags;
};

export const emptyProductTags: ProductTags = { ingredients: [], allergens: [], traces: [], additives: [] };

export type ContentLanguage = 'tr' | 'en' | 'original';

export type OpenFactsSource = 'openfoodfacts' | 'openbeautyfacts' | 'openproductsfacts';

export type Product = {
  barcode: string;
  category: BarcodeCategory;
  source: OpenFactsSource;
  sourceUrl: string;
  name: string | null;
  brand: string | null;
  imageUrl: string | null;
  ingredientsText: string | null;
  ingredientsLanguage: ContentLanguage | null;
  tags: ProductTags;
  labels: string[];
  novaGroup: number | null;
  nutriScoreGrade: string | null;
};

export function hasAnalyzableContent(input: Pick<AnalysisInput, 'text' | 'tags'>): boolean {
  const hasText = Boolean(input.text && input.text.trim().length > 0);
  const tagCount =
    input.tags.ingredients.length + input.tags.allergens.length + input.tags.traces.length + input.tags.additives.length;
  return hasText || tagCount > 0;
}
