import 'server-only';
import { cache } from 'react';
import type { Product } from '@/lib/domain';
import type { Locale } from '@/i18n/routing';
import { REPOSITORY_URL } from '@/lib/config';
import { isValidBarcode } from '@/lib/parsing/barcode';
import { OPEN_FACTS_FIELDS, openFactsResponseSchema, type OpenFactsProduct } from './open-facts-schema';
import { mapOpenFactsProduct } from './map-product';
import { openFactsSources, type OpenFactsSourceConfig } from './sources';

export const FOUND_REVALIDATE_SECONDS = 86_400;
export const NOT_FOUND_REVALIDATE_SECONDS = 3_600;

const USER_AGENT = `LabelLens/1.0 (+${REPOSITORY_URL})`;
const REQUEST_TIMEOUT_MS = 8_000;

export class UpstreamUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UpstreamUnavailableError';
  }
}

export type ProductLookup =
  | { status: 'invalid-barcode' }
  | { status: 'not-found' }
  | { status: 'found'; product: Product };

type SourceResult = { kind: 'found'; raw: OpenFactsProduct } | { kind: 'missing' } | { kind: 'failed'; reason: string };

function productApiUrl(source: OpenFactsSourceConfig, barcode: string): string {
  return `${source.origin}/api/v2/product/${barcode}?fields=${OPEN_FACTS_FIELDS.join(',')}`;
}

async function requestSource(
  source: OpenFactsSourceConfig,
  barcode: string,
  revalidate: number,
): Promise<SourceResult> {
  try {
    const response = await fetch(productApiUrl(source, barcode), {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      next: { revalidate, tags: [`product:${barcode}`] },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.status === 404) return { kind: 'missing' };
    if (!response.ok) return { kind: 'failed', reason: `${source.id} responded ${response.status}` };
    const parsed = openFactsResponseSchema.safeParse(await response.json());
    if (!parsed.success) return { kind: 'failed', reason: `${source.id} returned an unexpected payload` };
    return parsed.data.status === 1 && parsed.data.product ? { kind: 'found', raw: parsed.data.product } : { kind: 'missing' };
  } catch (error) {
    return { kind: 'failed', reason: `${source.id} unreachable: ${error instanceof Error ? error.message : 'unknown'}` };
  }
}

async function shortenNotFoundCacheLifetime(barcode: string): Promise<void> {
  const [primary] = openFactsSources;
  if (primary) await requestSource(primary, barcode, NOT_FOUND_REVALIDATE_SECONDS);
}

async function lookupProductUncached(barcode: string, locale: Locale): Promise<ProductLookup> {
  if (!isValidBarcode(barcode)) return { status: 'invalid-barcode' };

  const failures: string[] = [];
  for (const source of openFactsSources) {
    const result = await requestSource(source, barcode, FOUND_REVALIDATE_SECONDS);
    if (result.kind === 'found') {
      return { status: 'found', product: mapOpenFactsProduct(result.raw, barcode, source, locale) };
    }
    if (result.kind === 'failed') failures.push(result.reason);
  }

  if (failures.length > 0) throw new UpstreamUnavailableError(failures.join('; '));
  await shortenNotFoundCacheLifetime(barcode);
  return { status: 'not-found' };
}

export const lookupProduct = cache(lookupProductUncached);
