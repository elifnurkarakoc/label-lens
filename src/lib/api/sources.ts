import type { BarcodeCategory, OpenFactsSource } from '@/lib/domain';

export type OpenFactsSourceConfig = {
  id: OpenFactsSource;
  category: BarcodeCategory;
  origin: string;
};

export const openFactsSources: OpenFactsSourceConfig[] = [
  { id: 'openfoodfacts', category: 'food', origin: 'https://world.openfoodfacts.org' },
  { id: 'openbeautyfacts', category: 'beauty', origin: 'https://world.openbeautyfacts.org' },
  { id: 'openproductsfacts', category: 'household', origin: 'https://world.openproductsfacts.org' },
];

export const sourceDisplayNames: Record<OpenFactsSource, string> = {
  openfoodfacts: 'Open Food Facts',
  openbeautyfacts: 'Open Beauty Facts',
  openproductsfacts: 'Open Products Facts',
};

export function productPageUrl(source: OpenFactsSourceConfig, barcode: string): string {
  return `${source.origin}/product/${barcode}`;
}

export function contributeUrl(barcode: string): string {
  return `https://world.openfoodfacts.org/cgi/product.pl?type=add&code=${barcode}`;
}
