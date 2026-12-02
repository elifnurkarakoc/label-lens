import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { sameHrefForAllLocales } from '@/lib/seo/urls';
import { LabelReader } from '@/components/read-label/LabelReader';

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return buildPageMetadata({
    locale,
    title: t('readLabelTitle'),
    description: t('readLabelDescription'),
    hrefs: sameHrefForAllLocales('/read-label'),
    noindex: true,
  });
}

export default async function ReadLabelPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('ReadLabel');
  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl font-extrabold uppercase">{t('title')}</h1>
      <p className="text-lg">{t('intro')}</p>
      <LabelReader />
    </div>
  );
}
