'use client';

import { useId, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { cleanBarcodeInput, isValidBarcode } from '@/lib/parsing/barcode';
import { buttonClass, inputClass } from '@/components/ui/styles';

export function BarcodeForm({ initialValue = '', autoFocus = false }: { initialValue?: string; autoFocus?: boolean }) {
  const t = useTranslations('BarcodeForm');
  const router = useRouter();
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();
  const [value, setValue] = useState(initialValue);
  const [invalid, setInvalid] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const barcode = cleanBarcodeInput(value);
    if (!isValidBarcode(barcode)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    router.push({ pathname: '/product/[barcode]', params: { barcode } });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-1.5">
      <label htmlFor={inputId} className="block font-semibold">
        {t('label')}
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          name="barcode"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="search"
          autoFocus={autoFocus}
          placeholder={t('placeholder')}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (invalid) setInvalid(false);
          }}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${hintId} ${errorId}` : hintId}
          className={`${inputClass} font-mono tracking-wider`}
        />
        <button type="submit" className={buttonClass('secondary', 'md', 'shrink-0')}>
          {t('submit')}
        </button>
      </div>
      <p id={hintId} className="text-sm text-ink-muted">
        {t('hint')}
      </p>
      {invalid && (
        <>
          <p id={errorId} role="alert" className="text-sm font-semibold text-avoid-fg">
            {t('invalid')}
          </p>
          <p className="text-sm">
            <Link href="/read-label" className="font-semibold underline underline-offset-2">
              {t('readLabelFallback')}
            </Link>
          </p>
        </>
      )}
    </form>
  );
}
