import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { NotFoundContent } from '@/components/layout/NotFoundContent';
import { buttonClass } from '@/components/ui/styles';

export default async function LocaleNotFound() {
  const t = await getTranslations('NotFound');
  return (
    <NotFoundContent
      fallback={
        <section className="py-10">
          <h1 className="font-display text-4xl font-extrabold uppercase">{t('title')}</h1>
          <p className="mt-3 text-lg">{t('body')}</p>
          <Link href="/" className={buttonClass('primary', 'md', 'mt-6')}>
            {t('home')}
          </Link>
        </section>
      }
    />
  );
}
