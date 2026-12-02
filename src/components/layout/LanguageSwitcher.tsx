'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { locales, type AppPathname, type Locale } from '@/i18n/routing';
import { translateGuideSlug } from '@/content/guides/registry';

type RouteParams = Record<string, string | string[] | undefined>;

function hrefFor(pathname: AppPathname, params: RouteParams, from: Locale, to: Locale) {
  if (typeof params.barcode === 'string') {
    return { pathname: '/product/[barcode]', params: { barcode: params.barcode } } as const;
  }
  if (typeof params.slug === 'string') {
    const slug = translateGuideSlug(params.slug, from, to);
    return slug ? ({ pathname: '/guide/[slug]', params: { slug } } as const) : ({ pathname: '/guide' } as const);
  }
  return { pathname } as { pathname: Exclude<AppPathname, '/product/[barcode]' | '/guide/[slug]'> };
}

export function LanguageSwitcher() {
  const t = useTranslations('LanguageSwitcher');
  const currentLocale = useLocale();
  const pathname = usePathname();
  const params = useParams<RouteParams>();

  return (
    <nav aria-label={t('label')} className="flex items-center rounded-[var(--radius-label)] border-2 border-ink text-sm font-bold">
      {locales.map((locale) => {
        const isCurrent = locale === currentLocale;
        const name = locale === 'tr' ? t('trName') : t('enName');
        const short = locale === 'tr' ? t('tr') : t('en');
        return isCurrent ? (
          <span key={locale} aria-current="true" className="flex min-h-10 min-w-11 items-center justify-center bg-ink px-2 text-paper">
            <abbr title={name} className="no-underline">{short}</abbr>
          </span>
        ) : (
          <Link
            key={locale}
            href={hrefFor(pathname, params, currentLocale, locale)}
            locale={locale}
            hrefLang={locale}
            lang={locale}
            className="flex min-h-10 min-w-11 items-center justify-center px-2 hover:bg-paper-deep"
            aria-label={name}
          >
            {short}
          </Link>
        );
      })}
    </nav>
  );
}
