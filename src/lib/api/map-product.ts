import type { ContentLanguage, Product } from '@/lib/domain';
import type { Locale } from '@/i18n/routing';
import type { OpenFactsProduct } from './open-facts-schema';
import { productPageUrl, type OpenFactsSourceConfig } from './sources';

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.replace(/\s+/g, ' ').trim();
  return trimmed ? trimmed : null;
}

// Open Food Facts marks allergens as `_buğday_`; keep the word, drop the markers.
const ALLERGEN_MARKUP = /_([^_]+)_/g;

function stripAllergenMarkup(value: string | null): string | null {
  return value ? value.replace(ALLERGEN_MARKUP, '$1') : value;
}

function localizedField(
  raw: OpenFactsProduct,
  field: 'product_name' | 'ingredients_text',
  locale: Locale,
): { value: string | null; language: ContentLanguage | null } {
  const preferred = clean(raw[`${field}_${locale}`]);
  if (preferred) return { value: preferred, language: locale };
  const generic = clean(raw[field]);
  if (generic) return { value: generic, language: 'original' };
  const otherLocale: Locale = locale === 'tr' ? 'en' : 'tr';
  const fallback = clean(raw[`${field}_${otherLocale}`]);
  return fallback ? { value: fallback, language: otherLocale } : { value: null, language: null };
}

function firstBrand(brands: string | null | undefined): string | null {
  return clean(brands?.split(',')[0]);
}

function toNovaGroup(value: OpenFactsProduct['nova_group']): number | null {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && parsed >= 1 && parsed <= 4 ? parsed : null;
}

function toNutriScore(value: string | null | undefined): string | null {
  const grade = value?.toLowerCase();
  return grade && /^[a-e]$/.test(grade) ? grade : null;
}

function tags(list: string[] | null | undefined): string[] {
  return (list ?? []).filter((tag) => tag.trim().length > 0);
}

export function mapOpenFactsProduct(
  raw: OpenFactsProduct,
  barcode: string,
  source: OpenFactsSourceConfig,
  locale: Locale,
): Product {
  const ingredients = localizedField(raw, 'ingredients_text', locale);
  return {
    barcode,
    category: source.category,
    source: source.id,
    sourceUrl: productPageUrl(source, barcode),
    name: localizedField(raw, 'product_name', locale).value,
    brand: firstBrand(raw.brands),
    imageUrl: clean(raw.image_front_url),
    ingredientsText: stripAllergenMarkup(ingredients.value),
    ingredientsLanguage: ingredients.language,
    tags: {
      ingredients: tags(raw.ingredients_tags),
      allergens: tags(raw.allergens_tags),
      traces: tags(raw.traces_tags),
      additives: tags(raw.additives_tags),
    },
    labels: tags(raw.labels_tags),
    novaGroup: toNovaGroup(raw.nova_group),
    nutriScoreGrade: source.category === 'food' ? toNutriScore(raw.nutriscore_grade) : null,
  };
}
