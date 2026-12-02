import type { Metadata } from 'next';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { localizedPath, sameHrefForAllLocales } from '@/lib/seo/urls';
import { loadAllGuides } from '@/content/guides/load';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ArrowRightIcon } from '@/components/ui/icons';

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  const og = await getTranslations({ locale, namespace: 'Og' });
  return buildPageMetadata({
    locale,
    title: t('guideTitle'),
    description: t('guideDescription'),
    hrefs: sameHrefForAllLocales('/guide'),
    ogImage: { kind: 'guide', title: t('guideTitle'), kicker: og('guideKicker') },
  });
}

export default async function GuideIndexPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const format = await getFormatter();
  const guides = await loadAllGuides(locale);

  return (
    <div>
      <Breadcrumbs
        items={[
          { name: t('Breadcrumbs.home'), path: localizedPath(locale, '/') },
          { name: t('Guide.title'), path: localizedPath(locale, '/guide') },
        ]}
      />
      <h1 className="font-display text-4xl font-extrabold uppercase">{t('Guide.title')}</h1>
      <p className="mt-2 text-lg">{t('Guide.intro')}</p>
      <ul className="mt-6 space-y-3">
        {guides.map((guide) => (
          <li key={guide.entry.id}>
            <article className="label-card p-4">
              <h2 className="text-xl font-bold">
                <Link href={{ pathname: '/guide/[slug]', params: { slug: guide.slug } }} className="hover:underline underline-offset-4">
                  {guide.frontmatter.title}
                </Link>
              </h2>
              <p className="mt-1 text-ink-muted">{guide.frontmatter.description}</p>
              <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                <time dateTime={guide.frontmatter.updatedAt.toISOString()} className="text-ink-muted">
                  {t('Guide.updated', { date: format.dateTime(guide.frontmatter.updatedAt, { dateStyle: 'medium' }) })}
                </time>
                <Link
                  href={{ pathname: '/guide/[slug]', params: { slug: guide.slug } }}
                  className="inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4"
                  aria-hidden="true"
                  tabIndex={-1}
                >
                  {t('Guide.readMore')}
                  <ArrowRightIcon size={16} />
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
