'use client';

import { useId, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { categories, type Category, type Severity } from '@/lib/domain';
import { parseTermList } from '@/lib/matching/presets';
import { useWatchListStore } from '@/store/watch-list-store';
import { PlusIcon } from '@/components/ui/icons';
import { buttonClass, inputClass } from '@/components/ui/styles';
import { SeverityPicker } from './SeverityPicker';

export function CustomItemForm() {
  const t = useTranslations();
  const addCustomItem = useWatchListStore((state) => state.addCustomItem);
  const labelId = useId();
  const termsId = useId();
  const errorId = useId();
  const [label, setLabel] = useState('');
  const [terms, setTerms] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(['food']);
  const [severity, setSeverity] = useState<Severity>('avoid');
  const [invalid, setInvalid] = useState(false);

  function toggleCategory(category: Category) {
    setSelectedCategories((current) =>
      current.includes(category) ? current.filter((existing) => existing !== category) : [...current, category],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedTerms = parseTermList(terms);
    const trimmedLabel = label.trim();
    if (!trimmedLabel || parsedTerms.length === 0 || selectedCategories.length === 0) {
      setInvalid(true);
      return;
    }
    addCustomItem({ label: trimmedLabel, terms: parsedTerms, categories: selectedCategories, severity });
    setLabel('');
    setTerms('');
    setInvalid(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="label-card space-y-4 p-4" aria-describedby={invalid ? errorId : undefined}>
      <div className="space-y-1">
        <label htmlFor={labelId} className="block font-semibold">
          {t('MyList.customLabel')}
        </label>
        <input
          id={labelId}
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder={t('MyList.customLabelPlaceholder')}
          className={inputClass}
          autoComplete="off"
        />
      </div>
      <div className="space-y-1">
        <label htmlFor={termsId} className="block font-semibold">
          {t('MyList.customTerms')}
        </label>
        <input
          id={termsId}
          value={terms}
          onChange={(event) => setTerms(event.target.value)}
          placeholder={t('MyList.customTermsPlaceholder')}
          className={inputClass}
          autoComplete="off"
        />
      </div>
      <fieldset>
        <legend className="font-semibold">{t('MyList.customCategories')}</legend>
        <div className="mt-1 flex flex-wrap gap-x-4">
          {categories.map((category) => (
            <label key={category} className="inline-flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => toggleCategory(category)}
                className="size-5 accent-[var(--ink)]"
              />
              {t(`Categories.${category}`)}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <p className="font-semibold" aria-hidden="true">
          {t('MyList.customSeverity')}
        </p>
        <SeverityPicker value={severity} onChange={setSeverity} legend={t('MyList.customSeverity')} />
      </div>
      {invalid && (
        <p id={errorId} role="alert" className="text-sm font-semibold text-avoid-fg">
          {t('MyList.customInvalid')}
        </p>
      )}
      <button type="submit" className={buttonClass('primary', 'md')}>
        <PlusIcon size={18} />
        {t('MyList.customAdd')}
      </button>
    </form>
  );
}
