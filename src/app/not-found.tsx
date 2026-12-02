import { getTranslations } from 'next-intl/server';
import { defaultLocale } from '@/i18n/routing';
import { fontVariables } from '@/components/layout/fonts';
import { buttonClass } from '@/components/ui/styles';

export default async function RootNotFound() {
  const t = await getTranslations({ locale: defaultLocale, namespace: 'NotFound' });
  return (
    <html lang={defaultLocale} className={fontVariables}>
      <body>
        <main className="mx-auto max-w-xl px-4 py-16">
          <h1 className="font-display text-4xl font-extrabold uppercase">{t('title')}</h1>
          <p className="mt-3">{t('body')}</p>
          <a href={`/${defaultLocale}`} className={buttonClass('primary', 'md', 'mt-6')}>
            {t('home')}
          </a>
        </main>
      </body>
    </html>
  );
}
