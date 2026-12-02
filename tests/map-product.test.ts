import { describe, expect, it } from 'vitest';
import { mapOpenFactsProduct } from '@/lib/api/map-product';
import type { OpenFactsProduct } from '@/lib/api/open-facts-schema';
import { openFactsSources } from '@/lib/api/sources';

const food = openFactsSources[0]!;

function map(raw: Partial<OpenFactsProduct>) {
  return mapOpenFactsProduct(raw as OpenFactsProduct, '8695077010827', food, 'tr');
}

describe('mapOpenFactsProduct', () => {
  it('drops Open Food Facts allergen markup from the ingredient text', () => {
    const product = map({ ingredients_text_tr: 'Tam _buğday_ unu, içme suyu, _gluten_, maya' });
    expect(product.ingredientsText).toBe('Tam buğday unu, içme suyu, gluten, maya');
  });

  it('keeps underscores that are not paired markup', () => {
    expect(map({ ingredients_text_tr: 'şeker, E_330' }).ingredientsText).toBe('şeker, E_330');
  });
});
