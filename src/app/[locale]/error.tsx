'use client';

import { useTranslations } from 'next-intl';
import { buttonClass } from '@/components/ui/styles';

export default function LocaleError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useTranslations('Errors');
  return (
    <section className="py-8" role="alert">
      <meta name="robots" content="noindex" />
      <h1 className="font-display text-4xl font-extrabold uppercase">{t('unavailableTitle')}</h1>
      <p className="mt-3 text-lg">{t('unavailableBody')}</p>
      <button type="button" onClick={() => retry()} className={buttonClass('primary', 'md', 'mt-6')}>
        {t('retry')}
      </button>
    </section>
  );
}
