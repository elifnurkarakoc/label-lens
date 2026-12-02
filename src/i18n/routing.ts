import { defineRouting } from 'next-intl/routing';

export const locales = ['tr', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'tr';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export const pathnames = {
  '/': '/',
  '/product/[barcode]': { tr: '/urun/[barcode]', en: '/product/[barcode]' },
  '/guide': { tr: '/rehber', en: '/guide' },
  '/guide/[slug]': { tr: '/rehber/[slug]', en: '/guide/[slug]' },
  '/about': { tr: '/hakkinda', en: '/about' },
  '/scan': { tr: '/tara', en: '/scan' },
  '/read-label': { tr: '/etiket-oku', en: '/read-label' },
  '/my-list': { tr: '/listem', en: '/my-list' },
} as const;

export type AppPathname = keyof typeof pathnames;

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
  pathnames,
  localeCookie: { maxAge: ONE_YEAR_IN_SECONDS },
  alternateLinks: false,
});

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
