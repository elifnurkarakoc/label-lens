'use client';

import { useId, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { ADDITIVES_PRESET_ID } from '@/data/presets';
import { displayECode } from '@/lib/matching/ecode';
import { useWatchListStore, type AddECodeResult } from '@/store/watch-list-store';
import { buttonClass, inputClass } from '@/components/ui/styles';
import { TermEditor } from './TermEditor';

export function ECodePanel() {
  const t = useTranslations('MyList');
  const inputId = useId();
  const hintId = useId();
  const additives = useWatchListStore((state) => state.items.find((item) => item.presetId === ADDITIVES_PRESET_ID));
  const addECode = useWatchListStore((state) => state.addECode);
  const removeTerm = useWatchListStore((state) => state.removeTerm);
  const [draft, setDraft] = useState('');
  const [result, setResult] = useState<AddECodeResult | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const outcome = addECode(draft);
    setResult(outcome);
    if (outcome.status === 'added') setDraft('');
  }

  const message =
    result?.status === 'invalid'
      ? t('ecodeInvalid')
      : result?.status === 'added'
        ? t('ecodeAdded', { code: displayECode(result.code) })
        : result?.status === 'exists'
          ? t('ecodeExists', { code: displayECode(result.code) })
          : null;

  return (
    <div className="label-card space-y-4 p-4">
      <form onSubmit={handleSubmit} noValidate className="space-y-1">
        <label htmlFor={inputId} className="block font-semibold">
          {t('ecodeLabel')}
        </label>
        <div className="flex gap-2">
          <input
            id={inputId}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="E621"
            className={`${inputClass} font-mono uppercase`}
            autoComplete="off"
            autoCapitalize="characters"
            aria-describedby={hintId}
            aria-invalid={result?.status === 'invalid'}
          />
          <button type="submit" className={buttonClass('primary', 'md', 'shrink-0')}>
            {t('ecodeAdd')}
          </button>
        </div>
        <p id={hintId} className="text-sm text-ink-muted">
          {t('ecodeHint')}
        </p>
        <p role="status" className={`min-h-5 text-sm font-semibold ${result?.status === 'invalid' ? 'text-avoid-fg' : ''}`}>
          {message}
        </p>
      </form>
      {additives && additives.terms.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide">{t('ecodeList')}</h4>
          <TermEditor
            terms={additives.terms}
            onRemove={(term) => removeTerm(additives.id, term)}
            onAdd={(term) => setResult(addECode(term))}
            monospace
          />
        </div>
      )}
    </div>
  );
}
