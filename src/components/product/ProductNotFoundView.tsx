'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { isValidBarcode } from '@/lib/parsing/barcode';
import { contributeUrl } from '@/lib/api/sources';
import { BarcodeForm } from '@/components/home/BarcodeForm';
import { CameraIcon, ExternalIcon } from '@/components/ui/icons';
import { buttonClass } from '@/components/ui/styles';

export function ProductNotFoundView({ barcode }: { barcode: string }) {
  const t = useTranslations();
  const valid = isValidBarcode(barcode);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-extrabold uppercase">
          {valid ? t('ProductNotFound.notFoundTitle') : t('ProductNotFound.invalidTitle')}
        </h1>
        <p className="mt-2 text-lg">
          {valid ? t('ProductNotFound.notFoundBody', { barcode }) : t('ProductNotFound.invalidBody', { barcode })}
        </p>
      </div>

      {valid ? (
        <div className="space-y-4">
          <div className="label-card space-y-2 p-4">
            <p>{t('ProductNotFound.photographHint')}</p>
            <Link href="/read-label" className={buttonClass('primary', 'lg', 'w-full')}>
              <CameraIcon size={22} />
              {t('ProductNotFound.photographCta')}
            </Link>
          </div>
          <div className="space-y-2">
            <p className="text-ink-muted">{t('ProductNotFound.contributeHint')}</p>
            <a href={contributeUrl(barcode)} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'md')}>
              {t('ProductNotFound.contributeCta')}
              <ExternalIcon size={18} />
              <span className="sr-only">{t('Common.externalLink')}</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="label-card p-4">
            <BarcodeForm initialValue={barcode} autoFocus />
          </div>
          <div className="label-card space-y-2 p-4">
            <p>{t('ProductNotFound.invalidHint')}</p>
            <Link href="/read-label" className={buttonClass('primary', 'lg', 'w-full')}>
              <CameraIcon size={22} />
              {t('ProductNotFound.photographCta')}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
