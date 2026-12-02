import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { linkClass } from '@/components/ui/styles';

export async function SiteFooter() {
  const t = await getTranslations('Footer');

  return (
    <footer className="mt-12 border-t-[6px] border-rule-strong">
      <div className="mx-auto max-w-3xl space-y-2 px-4 py-6 text-sm text-ink-muted">
        <p>{t('privacy')}</p>
        <p>{t('attribution')}</p>
        <p>
          <strong className="font-semibold text-ink">{t('disclaimer')}</strong>{' '}
          <Link href="/about" className={linkClass}>
            {t('aboutLink')}
          </Link>
        </p>
      </div>
    </footer>
  );
}
