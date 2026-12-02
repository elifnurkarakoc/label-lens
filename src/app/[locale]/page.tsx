import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { sameHrefForAllLocales } from '@/lib/seo/urls';
import { loadAllGuides } from '@/content/guides/load';
import { BarcodeForm } from '@/components/home/BarcodeForm';
import { HistoryList } from '@/components/history/HistoryList';
import { BarcodeIcon, LabelIcon, ArrowRightIcon } from '@/components/ui/icons';
import { buttonClass, eyebrowClass, linkClass, sectionHeadingClass } from '@/components/ui/styles';

type PageProps = { params: Promise<{ locale: Locale }> };

const HOME_HISTORY_LIMIT = 5;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  const brand = await getTranslations({ locale, namespace: 'Brand' });
  return buildPageMetadata({
    locale,
    title: t('homeTitle'),
    absoluteTitle: true,
    description: t('homeDescription'),
    hrefs: sameHrefForAllLocales('/'),
    ogImage: { kind: 'site', title: brand('name'), subtitle: brand('tagline') },
  });
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');
  const guides = await loadAllGuides(locale);

  const steps = [
    { title: t('stepListTitle'), body: t('stepListBody') },
    { title: t('stepScanTitle'), body: t('stepScanBody') },
    { title: t('stepVerdictTitle'), body: t('stepVerdictBody') },
  ];
  const scannable = [t('categoryFood'), t('categoryBeauty'), t('categoryHousehold'), t('categoryClothing')];

  return (
    <div className="space-y-10 pb-28">
      <section className="space-y-3">
        <h1 className="font-display text-4xl leading-[0.95] font-extrabold uppercase sm:text-5xl">{t('title')}</h1>
        <p className="text-lg leading-relaxed">{t('intro')}</p>
      </section>

      <section aria-labelledby="manual-heading" className="label-card space-y-3 p-4">
        <h2 id="manual-heading" className={eyebrowClass}>
          {t('manualTitle')}
        </h2>
        <BarcodeForm />
      </section>

      <HistoryList limit={HOME_HISTORY_LIMIT} />

      <section aria-labelledby="how-heading" className="rule-thick pt-3">
        <h2 id="how-heading" className={sectionHeadingClass}>
          {t('howTitle')}
        </h2>
        <ol className="mt-3 space-y-4">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-xl font-extrabold" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3 className="font-bold">{step.title}</h3>
                <p className="text-ink-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="categories-heading" className="rule-thick pt-3">
        <h2 id="categories-heading" className={sectionHeadingClass}>
          {t('categoriesTitle')}
        </h2>
        <ul className="mt-3 divide-y divide-rule">
          {scannable.map((line) => (
            <li key={line} className="py-2">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="guides-heading" className="rule-thick pt-3">
        <h2 id="guides-heading" className={sectionHeadingClass}>
          {t('guidesTitle')}
        </h2>
        <p className="mt-1 text-ink-muted">{t('guidesIntro')}</p>
        <ul className="mt-3 divide-y divide-rule">
          {guides.map((guide) => (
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
        <Link href="/guide" className={`${linkClass} mt-2 inline-block`}>
          {t('allGuides')}
        </Link>
      </section>

      <section aria-labelledby="privacy-heading" className="rule-thick pt-3">
        <h2 id="privacy-heading" className={sectionHeadingClass}>
          {t('privacyTitle')}
        </h2>
        <p className="mt-2">{t('privacyBody')}</p>
      </section>

      <nav
        aria-label={t('actionsLabel')}
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-paper/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur"
      >
        <div className="mx-auto flex max-w-3xl gap-2">
          <Link href="/scan" className={buttonClass('primary', 'lg', 'min-w-0 flex-[5] whitespace-nowrap px-2 text-base')}>
            <BarcodeIcon size={24} className="shrink-0" />
            {t('scanCta')}
          </Link>
          <Link href="/read-label" className={buttonClass('secondary', 'lg', 'min-w-0 flex-[4] whitespace-nowrap px-2 text-base')}>
            <LabelIcon size={20} className="shrink-0" />
            {t('readLabelCta')}
          </Link>
        </div>
      </nav>
    </div>
  );
}
