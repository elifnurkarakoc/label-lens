'use client';

import { useId, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { CloseIcon } from '@/components/ui/icons';
import { buttonClass, inputClass } from '@/components/ui/styles';
import { parseTermList } from '@/lib/matching/presets';

type TermEditorProps = {
  terms: string[];
  onAdd: (term: string) => void;
  onRemove: (term: string) => void;
  monospace?: boolean;
};

export function TermEditor({ terms, onAdd, onRemove, monospace = false }: TermEditorProps) {
  const t = useTranslations('MyList');
  const inputId = useId();
  const [draft, setDraft] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    parseTermList(draft).forEach(onAdd);
    setDraft('');
  }

  return (
    <div className="space-y-3">
      {terms.length === 0 ? (
        <p className="text-sm text-ink-muted">{t('noTerms')}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5" aria-label={t('termsLabel')}>
          {terms.map((term) => (
            <li key={term} className="inline-flex items-center rounded-full border border-rule bg-paper pl-3 text-sm">
              <span className={monospace ? 'font-mono uppercase' : ''}>{term}</span>
              <button
                type="button"
                onClick={() => onRemove(term)}
                className="inline-flex size-9 items-center justify-center rounded-full hover:bg-paper-deep"
                aria-label={t('removeTerm', { term })}
              >
                <CloseIcon size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor={inputId} className="sr-only">
          {t('addTermLabel')}
        </label>
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t('addTermPlaceholder')}
          className={inputClass}
          autoComplete="off"
        />
        <button type="submit" className={buttonClass('secondary', 'md', 'shrink-0')} disabled={draft.trim().length === 0}>
          {t('addTerm')}
        </button>
      </form>
    </div>
  );
}
