import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { BRAND_NAME, SITE_URL } from '@/lib/config';
import { fontVariables } from '@/components/layout/fonts';
import { themeBootstrapScript } from '@/components/layout/theme';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { JsonLd } from '@/components/layout/JsonLd';
import { ServiceWorkerRegistrar } from '@/components/pwa/ServiceWorkerRegistrar';
import { OfflineNotice } from '@/components/pwa/OfflineNotice';
import { StoreHydrator } from '@/store/StoreHydrator';
import { webApplicationJsonLd, websiteJsonLd } from '@/lib/seo/json-ld';
import { localizedPath } from '@/lib/seo/urls';

type LayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf8f1' },
    { media: '(prefers-color-scheme: dark)', color: '#14130f' },
  ],
};

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: 'Metadata' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('homeTitle'), template: `%s | ${BRAND_NAME}` },
    description: t('siteDescription'),
    applicationName: BRAND_NAME,
    manifest: `/manifests/${locale}`,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '32x32' },
        { url: '/icons/icon.svg', type: 'image/svg+xml' },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
    },
    appleWebApp: { capable: true, title: BRAND_NAME, statusBarStyle: 'default' },
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'Common' });
  const metadata = await getTranslations({ locale, namespace: 'Metadata' });
  const brand = await getTranslations({ locale, namespace: 'Brand' });
  const homePath = localizedPath(locale, '/');
  const description = metadata('siteDescription');

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider>
          <OfflineNotice />
          <SiteHeader />
          <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-8">
            {children}
          </main>
          <SiteFooter />
          <StoreHydrator />
          <ServiceWorkerRegistrar />
        </NextIntlClientProvider>
        <JsonLd
          data={[
            websiteJsonLd({ locale, homePath, description }),
            webApplicationJsonLd({ locale, homePath, description, alternateName: `${BRAND_NAME}: ${brand('tagline')}` }),
          ]}
        />
      </body>
    </html>
  );
}
