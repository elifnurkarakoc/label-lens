import { SITE_URL } from '@/lib/config';
import { getPathname } from '@/i18n/navigation';
import { locales, type Locale } from '@/i18n/routing';

type Href = Parameters<typeof getPathname>[0]['href'];

export type LocalizedHrefs = Record<Locale, Href>;

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function localizedPath(locale: Locale, href: Href): string {
  return getPathname({ locale, href });
}

export function sameHrefForAllLocales(href: Href): LocalizedHrefs {
  return Object.fromEntries(locales.map((locale) => [locale, href])) as LocalizedHrefs;
}

export function localizedPaths(hrefs: LocalizedHrefs): Record<Locale, string> {
  return Object.fromEntries(locales.map((locale) => [locale, localizedPath(locale, hrefs[locale])])) as Record<
    Locale,
    string
  >;
}
