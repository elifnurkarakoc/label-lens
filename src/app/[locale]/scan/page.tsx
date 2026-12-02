import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { sameHrefForAllLocales } from '@/lib/seo/urls';
import { BarcodeScanner } from '@/components/scan/BarcodeScanner';

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return buildPageMetadata({
    locale,
    title: t('scanTitle'),
    description: t('scanDescription'),
    hrefs: sameHrefForAllLocales('/scan'),
    noindex: true,
  });
}

export default async function ScanPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <BarcodeScanner />;
}
