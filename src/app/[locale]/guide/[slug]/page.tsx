import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { articleJsonLd } from '@/lib/seo/json-ld';
import { ogImagePath } from '@/lib/seo/og';
import { localizedPath, type LocalizedHrefs } from '@/lib/seo/urls';
import { findGuideBySlug, guides, type GuideEntry } from '@/content/guides/registry';
import { loadGuide } from '@/content/guides/load';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { JsonLd } from '@/components/layout/JsonLd';
import { AddPresetButton } from '@/components/guide/AddPresetButton';
import { ArrowRightIcon } from '@/components/ui/icons';
import { sectionHeadingClass } from '@/components/ui/styles';

type PageProps = { params: Promise<{ locale: Locale; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => guides.map((guide) => ({ locale, slug: guide.slugs[locale] })));
}

function guideHrefs(entry: GuideEntry): LocalizedHrefs {
  return {
    tr: { pathname: '/guide/[slug]', params: { slug: entry.slugs.tr } },
    en: { pathname: '/guide/[slug]', params: { slug: entry.slugs.en } },
  };
}

function findEntryOrNotFound(locale: Locale, slug: string): GuideEntry {
  const entry = findGuideBySlug(locale, slug);
  if (!entry) notFound();
  return entry;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const entry = findEntryOrNotFound(locale, slug);
  const guide = await loadGuide(entry, locale);
  const og = await getTranslations({ locale, namespace: 'Og' });
  return buildPageMetadata({
    locale,
    title: guide.frontmatter.title,
    description: guide.frontmatter.description,
    hrefs: guideHrefs(entry),
    type: 'article',
    ogImage: { kind: 'guide', title: guide.frontmatter.title, kicker: og('guideKicker') },
  });
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const entry = findEntryOrNotFound(locale, slug);
  const guide = await loadGuide(entry, locale);
  const t = await getTranslations();
  const format = await getFormatter();
  const og = await getTranslations('Og');
  const path = localizedPath(locale, guideHrefs(entry)[locale]);
  const others = await Promise.all(guides.filter((other) => other.id !== entry.id).map((other) => loadGuide(other, locale)));
  const { Content, frontmatter } = guide;
  const disclaimer = [
    t('Guide.disclaimerNotMedical'),
    entry.hideDoctorAdvice ? null : t('Guide.disclaimerDoctor'),
    t('Guide.disclaimerLabelsVary'),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article>
      <Breadcrumbs
        items={[
          { name: t('Breadcrumbs.home'), path: localizedPath(locale, '/') },
          { name: t('Guide.title'), path: localizedPath(locale, '/guide') },
          { name: frontmatter.title, path },
        ]}
      />
      <JsonLd
        data={articleJsonLd({
          title: frontmatter.title,
          description: frontmatter.description,
          path,
          locale,
          updatedAt: frontmatter.updatedAt,
          imagePath: ogImagePath({ kind: 'guide', title: frontmatter.title, kicker: og('guideKicker'), locale }),
        })}
      />
      <header className="border-b-[6px] border-rule-strong pb-3">
        <h1 className="font-display text-4xl leading-[0.95] font-extrabold uppercase">{frontmatter.title}</h1>
        <p className="mt-2 text-lg">{frontmatter.description}</p>
        <time dateTime={frontmatter.updatedAt.toISOString()} className="mt-2 block text-sm text-ink-muted">
          {t('Guide.updated', { date: format.dateTime(frontmatter.updatedAt, { dateStyle: 'long' }) })}
        </time>
      </header>

      {frontmatter.presetId && (
        <div className="mt-4">
          <AddPresetButton presetId={frontmatter.presetId} />
        </div>
      )}

      <div className="prose-label mt-4">
        <Content />
      </div>

      <aside className="mt-8 rounded-[var(--radius-label)] border-2 border-dashed border-rule p-4 text-sm">
        <p>{disclaimer}</p>
      </aside>

      <section aria-labelledby="related-heading" className="rule-thick mt-8 pt-3">
        <h2 id="related-heading" className={sectionHeadingClass}>
          {t('Guide.relatedTitle')}
        </h2>
        <ul className="mt-2 divide-y divide-rule">
          {others.map((other) => (
            <li key={other.entry.id}>
              <Link
                href={{ pathname: '/guide/[slug]', params: { slug: other.slug } }}
                className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold hover:underline underline-offset-4"
              >
                <span>{other.frontmatter.title}</span>
                <ArrowRightIcon size={18} className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
