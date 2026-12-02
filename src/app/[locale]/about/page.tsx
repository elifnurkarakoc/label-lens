import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { REPOSITORY_URL } from '@/lib/config';
import { openFactsSources } from '@/lib/api/sources';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { localizedPath, sameHrefForAllLocales } from '@/lib/seo/urls';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { linkClass, sectionHeadingClass } from '@/components/ui/styles';

type PageProps = { params: Promise<{ locale: Locale }> };

const sourceLabelKeys = {
  openfoodfacts: 'sourceFood',
  openbeautyfacts: 'sourceBeauty',
  openproductsfacts: 'sourceProducts',
} as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return buildPageMetadata({
    locale,
    title: t('aboutTitle'),
    description: t('aboutDescription'),
    hrefs: sameHrefForAllLocales('/about'),
  });
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const sections = [
    { id: 'privacy', title: t('About.privacyTitle'), body: t('About.privacyBody') },
    { id: 'disclaimer', title: t('About.disclaimerTitle'), body: t('About.disclaimerBody') },
    { id: 'how', title: t('About.howTitle'), body: t('About.howBody') },
  ];

  return (
    <div>
      <Breadcrumbs
        items={[
          { name: t('Breadcrumbs.home'), path: localizedPath(locale, '/') },
          { name: t('About.title'), path: localizedPath(locale, '/about') },
        ]}
      />
      <h1 className="font-display text-4xl font-extrabold uppercase">{t('About.title')}</h1>
      <p className="mt-2 text-lg">{t('About.intro')}</p>

      <section aria-labelledby="sources-heading" className="rule-thick mt-8 pt-3">
        <h2 id="sources-heading" className={sectionHeadingClass}>
          {t('About.sourcesTitle')}
        </h2>
        <p className="mt-2">{t('About.sourcesBody')}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {openFactsSources.map((source) => (
            <li key={source.id}>
              <a href={source.origin} className={linkClass} rel="noopener noreferrer">
                {t(`About.${sourceLabelKeys[source.id]}`)}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="license-heading" className="rule-thick mt-8 pt-3">
        <h2 id="license-heading" className={sectionHeadingClass}>
          {t('About.licenseTitle')}
        </h2>
        <p className="mt-2">{t('About.licenseBody')}</p>
        <p className="mt-2">
          <a href="https://opendatacommons.org/licenses/odbl/1-0/" className={linkClass} rel="noopener noreferrer">
            {t('About.licenseLink')}
          </a>
        </p>
      </section>

      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`${section.id}-heading`} className="rule-thick mt-8 pt-3">
          <h2 id={`${section.id}-heading`} className={sectionHeadingClass}>
            {section.title}
          </h2>
          <p className="mt-2">{section.body}</p>
        </section>
      ))}

      <section aria-labelledby="source-code-heading" className="rule-thick mt-8 pt-3">
        <h2 id="source-code-heading" className={sectionHeadingClass}>
          {t('About.openSourceTitle')}
        </h2>
        <p className="mt-2">
          {t('About.openSourceBody')}{' '}
          <a href={REPOSITORY_URL} className={linkClass} rel="noopener noreferrer">
            {t('About.repositoryLink')}
          </a>
        </p>
      </section>
    </div>
  );
}
