import type { Metadata } from 'next';
import { BRAND_NAME } from '@/lib/config';
import { defaultLocale, type Locale } from '@/i18n/routing';
import { absoluteUrl, localizedPaths, type LocalizedHrefs } from './urls';
import { OG_IMAGE_SIZE, ogImagePath, type OgImageParams } from './og';

const OPEN_GRAPH_LOCALES: Record<Locale, string> = { tr: 'tr_TR', en: 'en_US' };

export type PageMetadataInput = {
  locale: Locale;
  title: string;
  description: string;
  hrefs: LocalizedHrefs;
  noindex?: boolean;
  absoluteTitle?: boolean;
  ogImage?: Omit<OgImageParams, 'locale'>;
  type?: 'website' | 'article';
};

export function buildAlternates(locale: Locale, hrefs: LocalizedHrefs): NonNullable<Metadata['alternates']> {
  const paths = localizedPaths(hrefs);
  return {
    canonical: absoluteUrl(paths[locale]),
    languages: {
      tr: absoluteUrl(paths.tr),
      en: absoluteUrl(paths.en),
      'x-default': absoluteUrl(paths[defaultLocale]),
    },
  };
}

export function robotsFor(noindex: boolean): Metadata['robots'] {
  return noindex ? { index: false, follow: true } : { index: true, follow: true };
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const alternates = buildAlternates(input.locale, input.hrefs);
  const canonicalUrl = absoluteUrl(localizedPaths(input.hrefs)[input.locale]);
  const ogImage = absoluteUrl(
    ogImagePath({ kind: 'site', title: BRAND_NAME, ...input.ogImage, locale: input.locale }),
  );
  const fullTitle = input.absoluteTitle ? input.title : `${input.title} | ${BRAND_NAME}`;
  const otherLocales = (Object.keys(OPEN_GRAPH_LOCALES) as Locale[]).filter((locale) => locale !== input.locale);

  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: input.description,
    alternates,
    robots: robotsFor(input.noindex ?? false),
    openGraph: {
      type: input.type ?? 'website',
      siteName: BRAND_NAME,
      title: fullTitle,
      description: input.description,
      url: canonicalUrl,
      locale: OPEN_GRAPH_LOCALES[input.locale],
      alternateLocale: otherLocales.map((locale) => OPEN_GRAPH_LOCALES[locale]),
      images: [{ url: ogImage, ...OG_IMAGE_SIZE, alt: fullTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: input.description,
      images: [ogImage],
    },
  };
}
