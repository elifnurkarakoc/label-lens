import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { sameHrefForAllLocales } from '@/lib/seo/urls';
import { MyListManager } from '@/components/my-list/MyListManager';

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return buildPageMetadata({
    locale,
    title: t('myListTitle'),
    description: t('myListDescription'),
    hrefs: sameHrefForAllLocales('/my-list'),
    noindex: true,
  });
}

export default async function MyListPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('MyList');
  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl font-extrabold uppercase">{t('title')}</h1>
      <p className="text-lg">{t('intro')}</p>
      <MyListManager />
    </div>
  );
}
