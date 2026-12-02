import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { hasAnalyzableContent, type AnalysisInput, type Product } from '@/lib/domain';
import { lookupProduct } from '@/lib/api/products';
import { contributeUrl, sourceDisplayNames } from '@/lib/api/sources';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { localizedPath, sameHrefForAllLocales } from '@/lib/seo/urls';
import { summarizeText } from '@/lib/parsing/ingredients';
import { guidesForCategory } from '@/content/guides/registry';
import { loadGuide } from '@/content/guides/load';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { AnalysisProvider } from '@/components/analysis/AnalysisContext';
import { AnalysisText, AnalysisVerdict } from '@/components/analysis/AnalysisPanels';
import { RecordHistory } from '@/components/history/RecordHistory';
import { TagList } from '@/components/product/TagList';
import { formatAdditive, formatTag } from '@/components/product/format';
import { ArrowRightIcon, BarcodeIcon, CameraIcon, ExternalIcon } from '@/components/ui/icons';
import { buttonClass, linkClass, sectionHeadingClass } from '@/components/ui/styles';

export const revalidate = 86400;

type PageProps = { params: Promise<{ locale: Locale; barcode: string }> };

const META_DESCRIPTION_LENGTH = 155;
const IMAGE_SIZE = 112;

export function generateStaticParams() {
  return [];
}

async function loadProductOrNotFound(barcode: string, locale: Locale): Promise<Product> {
  const lookup = await lookupProduct(barcode, locale);
  if (lookup.status !== 'found') notFound();
  return lookup.product;
}

function productHref(barcode: string) {
  return { pathname: '/product/[barcode]', params: { barcode } } as const;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, barcode } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  const lookup = await lookupProduct(barcode, locale);
  if (lookup.status !== 'found') return { title: t('productNotFoundTitle'), robots: { index: false, follow: true } };

  const { product } = lookup;
  const productT = await getTranslations({ locale, namespace: 'Product' });
  const categoryT = await getTranslations({ locale, namespace: 'Categories' });
  const name = product.name ?? productT('unnamed');
  const title = product.brand ? t('productTitle', { name, brand: product.brand }) : t('productTitleNoBrand', { name });
  const description = product.ingredientsText
    ? summarizeText(t('productDescriptionPrefix', { text: product.ingredientsText }), META_DESCRIPTION_LENGTH)
    : summarizeText(t('productDescriptionFallback', { name }), META_DESCRIPTION_LENGTH);
  const og = await getTranslations({ locale, namespace: 'Og' });

  return buildPageMetadata({
    locale,
    title,
    description,
    hrefs: sameHrefForAllLocales(productHref(barcode)),
    noindex: !hasAnalyzableContent({ text: product.ingredientsText, tags: product.tags }),
    ogImage: {
      kind: 'product',
      title: name,
      subtitle: [product.brand, categoryT(product.category)].filter(Boolean).join(' · '),
      kicker: og('productKicker'),
    },
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { locale, barcode } = await params;
  setRequestLocale(locale);
  const product = await loadProductOrNotFound(barcode, locale);
  const t = await getTranslations();

  const name = product.name ?? t('Product.unnamed');
  const sourceName = sourceDisplayNames[product.source];
  const input: AnalysisInput = { category: product.category, text: product.ingredientsText, tags: product.tags };
  const hasContent = hasAnalyzableContent(input);
  const relatedGuides = await Promise.all(guidesForCategory(product.category).map((entry) => loadGuide(entry, locale)));

  return (
    <article>
      <Breadcrumbs
        items={[
          { name: t('Breadcrumbs.home'), path: localizedPath(locale, '/') },
          { name, path: localizedPath(locale, productHref(barcode)) },
        ]}
      />

      <AnalysisProvider input={input}>
        <header className="flex items-start gap-4">
          <div className="label-card flex size-28 shrink-0 items-center justify-center overflow-hidden bg-white p-1">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={t('Product.imageAlt', { name })}
                width={IMAGE_SIZE}
                height={IMAGE_SIZE}
                sizes={`${IMAGE_SIZE}px`}
                className="size-full object-contain"
                priority
              />
            ) : (
              <span className="px-1 text-center text-xs text-ink-muted">{t('Product.noImage')}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-muted">{t(`Categories.${product.category}`)}</p>
            <h1 className="font-display text-3xl leading-tight font-extrabold break-words">{name}</h1>
            {product.brand && <p className="text-lg">{product.brand}</p>}
            <p className="mt-1 font-mono text-sm text-ink-muted">
              <span className="sr-only">{t('Product.barcodeLabel')}: </span>
              {barcode}
            </p>
          </div>
        </header>

        <div className="mt-5">
          <AnalysisVerdict showPhotographCta={!hasContent} />
        </div>

        <RecordHistory
          entry={{ kind: 'product', barcode, category: product.category, name: product.name, brand: product.brand }}
        />

        {!hasContent && (
          <section className="label-card mt-5 space-y-2 p-4" aria-labelledby="unknown-heading">
            <h2 id="unknown-heading" className="text-lg font-bold">
              {t('Product.unknownTitle')}
            </h2>
            <p>{t('Product.unknownBody')}</p>
            <Link href="/read-label" className={buttonClass('primary', 'md')}>
              <CameraIcon size={20} />
              {t('Verdict.photographCta')}
            </Link>
          </section>
        )}

        <section className="label-card mt-5 p-4" aria-labelledby="ingredients-heading">
          <h2 id="ingredients-heading" className="border-b-[6px] border-rule-strong pb-1 font-display text-3xl font-extrabold uppercase">
            {t('Product.ingredientsTitle')}
          </h2>
          <div className="py-3">
            {product.ingredientsText ? (
              <>
                <AnalysisText text={product.ingredientsText} />
                {product.ingredientsLanguage && (
                  <p className="mt-2 text-xs text-ink-muted">{t(`Product.textLanguage.${product.ingredientsLanguage}`)}</p>
                )}
              </>
            ) : (
              <p className="text-ink-muted">{t('Product.noIngredients')}</p>
            )}
          </div>
          <TagList title={t('Product.allergensTitle')} items={product.tags.allergens.map(formatTag)} emptyLabel={t('Product.noneListed')} />
          <TagList title={t('Product.tracesTitle')} items={product.tags.traces.map(formatTag)} emptyLabel={t('Product.noneListed')} />
          <TagList
            title={t('Product.additivesTitle')}
            items={product.tags.additives.map(formatAdditive)}
            emptyLabel={t('Product.noneListed')}
            monospace
          />
          {product.category === 'food' && (product.novaGroup || product.nutriScoreGrade) && (
            <div className="border-t border-rule py-2.5">
              <h3 className="text-sm font-bold uppercase tracking-wide">{t('Product.processingTitle')}</h3>
              <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                {product.novaGroup && (
                  <>
                    <dt className="font-semibold">{t('Product.novaLabel')}</dt>
                    <dd>
                      {product.novaGroup} · {t(`Product.nova.${String(product.novaGroup) as '1' | '2' | '3' | '4'}`)}
                    </dd>
                  </>
                )}
                {product.nutriScoreGrade && (
                  <>
                    <dt className="font-semibold">{t('Product.nutriScoreLabel')}</dt>
                    <dd className="font-mono uppercase">{product.nutriScoreGrade}</dd>
                  </>
                )}
              </dl>
            </div>
          )}
        </section>
      </AnalysisProvider>

      <section className="mt-6 space-y-2 text-sm" aria-labelledby="source-heading">
        <h2 id="source-heading" className="font-bold uppercase tracking-wide">
          {t('Product.sourceTitle')}
        </h2>
        <p>
          <a href={product.sourceUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex items-center gap-1`}>
            {t('Product.sourceLink', { source: sourceName })}
            <ExternalIcon size={14} />
            <span className="sr-only">{t('Common.externalLink')}</span>
          </a>
        </p>
        <p className="text-ink-muted">{t('Product.attribution', { source: sourceName })}</p>
        {!hasContent && (
          <p>
            <a href={contributeUrl(barcode)} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {t('Product.improveLink', { source: sourceName })}
            </a>
          </p>
        )}
      </section>

      {relatedGuides.length > 0 && (
        <section className="rule-thick mt-8 pt-3" aria-labelledby="context-heading">
          <h2 id="context-heading" className={sectionHeadingClass}>
            {t('Product.contextTitle')}
          </h2>
          <ul className="mt-2 divide-y divide-rule">
            {relatedGuides.map((guide) => (
              <li key={guide.entry.id}>
                <Link
                  href={{ pathname: '/guide/[slug]', params: { slug: guide.slug } }}
                  className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold hover:underline underline-offset-4"
                >
                  <span>{guide.frontmatter.title}</span>
                  <ArrowRightIcon size={18} className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/scan" className={buttonClass('secondary', 'lg', 'mt-8 w-full')}>
        <BarcodeIcon size={24} />
        {t('Product.scanAnother')}
      </Link>
    </article>
  );
}
