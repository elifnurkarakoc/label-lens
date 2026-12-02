'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ProductNotFoundView } from '@/components/product/ProductNotFoundView';

const PRODUCT_PATH = /^\/(?:tr|en)\/(?:urun|product)\/([^/]+)\/?$/;

function barcodeFromPath(pathname: string | null): string | null {
  const encoded = pathname ? PRODUCT_PATH.exec(pathname)?.[1] : undefined;
  if (!encoded) return null;
  try {
    return decodeURIComponent(encoded);
  } catch {
    return encoded;
  }
}

export function NotFoundContent({ fallback }: { fallback: ReactNode }) {
  const barcode = barcodeFromPath(usePathname());
  return barcode === null ? fallback : <ProductNotFoundView barcode={barcode} />;
}
