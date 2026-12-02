'use client';

import { useId, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { emptyProductTags, type AnalysisInput, type BarcodeCategory } from '@/lib/domain';
import { parseFibers } from '@/lib/parsing/fibers';
import { detectCertifications } from '@/lib/parsing/certifications';
import { summarizeText } from '@/lib/parsing/ingredients';
import { AnalysisProvider } from '@/components/analysis/AnalysisContext';
import { AnalysisText, AnalysisVerdict } from '@/components/analysis/AnalysisPanels';
import { RecordHistory } from '@/components/history/RecordHistory';
import { CameraIcon, UploadIcon } from '@/components/ui/icons';
import { buttonClass, inputClass, sectionHeadingClass } from '@/components/ui/styles';
import { Switch } from '@/components/my-list/Switch';
import { useOcr, type OcrState } from './useOcr';
import { FiberResults } from './FiberResults';

type LabelMode = 'ingredients' | 'clothing';

const barcodeCategories: BarcodeCategory[] = ['food', 'beauty', 'household'];
const HISTORY_EXCERPT_LENGTH = 60;

type Submission = { id: number; input: AnalysisInput; flexible: boolean };

function OcrStatus({ state }: { state: OcrState }) {
  const t = useTranslations('ReadLabel');
  if (state.status === 'idle' || state.status === 'done') return null;
  if (state.status === 'error' || state.status === 'empty') {
    return (
      <p role="alert" className="font-semibold text-avoid-fg">
        {state.status === 'error' ? t('ocrError') : t('ocrEmpty')}
      </p>
    );
  }
  const progress = state.status === 'recognizing' ? state.progress : 0;
  return (
    <div role="status" className="space-y-1">
      <p className="font-semibold">{state.status === 'loading' ? t('ocrLoading') : t('ocrProgress', { percent: progress })}</p>
      <progress value={progress} max={100} className="h-2 w-full accent-[var(--ink)]" aria-hidden="true" />
    </div>
  );
}

function ClothingResult({ text }: { text: string }) {
  const parsed = useMemo(() => parseFibers(text), [text]);
  const certifications = useMemo(() => detectCertifications(text), [text]);
  return <FiberResults parsed={parsed} certifications={certifications} />;
}

export function LabelReader() {
  const t = useTranslations();
  const textId = useId();
  const hintId = useId();
  const cameraInputId = useId();
  const uploadInputId = useId();
  const { state: ocrState, recognize } = useOcr();
  const [mode, setMode] = useState<LabelMode>('ingredients');
  const [category, setCategory] = useState<BarcodeCategory>('food');
  const [text, setText] = useState('');
  const [flexible, setFlexible] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const busy = ocrState.status === 'loading' || ocrState.status === 'recognizing';

  function submit(nextText: string) {
    const trimmed = nextText.trim();
    if (!trimmed) return;
    setSubmission((previous) => ({
      id: (previous?.id ?? 0) + 1,
      flexible,
      input: { category: mode === 'clothing' ? 'clothing' : category, text: trimmed, tags: emptyProductTags },
    }));
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const recognized = await recognize(file);
    if (recognized) {
      setText(recognized);
      submit(recognized);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(text);
  }

  function changeMode(nextMode: LabelMode) {
    setMode(nextMode);
    setSubmission(null);
  }

  const modes: { value: LabelMode; label: string; hint: string }[] = [
    { value: 'ingredients', label: t('ReadLabel.modeIngredients'), hint: t('ReadLabel.modeIngredientsHint') },
    { value: 'clothing', label: t('ReadLabel.modeClothing'), hint: t('ReadLabel.modeClothingHint') },
  ];

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 font-bold">{t('ReadLabel.modeLabel')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {modes.map((option) => (
            <label
              key={option.value}
              className={`flex min-h-16 cursor-pointer flex-col justify-center rounded-[var(--radius-label)] border-2 p-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus ${
                mode === option.value ? 'border-ink bg-ink text-paper' : 'border-rule bg-card'
              }`}
            >
              <input
                type="radio"
                name="label-mode"
                value={option.value}
                checked={mode === option.value}
                onChange={() => changeMode(option.value)}
                className="sr-only"
              />
              <span className="font-bold leading-tight">{option.label}</span>
              <span className={`text-xs ${mode === option.value ? 'opacity-80' : 'text-ink-muted'}`}>{option.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {mode === 'ingredients' && (
        <fieldset>
          <legend className="mb-1 font-bold">{t('ReadLabel.categoryLabel')}</legend>
          <div className="flex flex-wrap gap-2">
            {barcodeCategories.map((option) => (
              <label
                key={option}
                className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 px-4 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus ${
                  category === option ? 'border-ink bg-ink text-paper' : 'border-rule'
                }`}
              >
                <input
                  type="radio"
                  name="label-category"
                  value={option}
                  checked={category === option}
                  onChange={() => setCategory(option)}
                  className="sr-only"
                />
                {t(`Categories.${option}`)}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <label htmlFor={cameraInputId} className={buttonClass('primary', 'lg', `cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus ${busy ? 'pointer-events-none opacity-50' : ''}`)}>
            <CameraIcon size={22} />
            {t('ReadLabel.takePhoto')}
            <input id={cameraInputId} type="file" accept="image/*" capture="environment" onChange={handleFile} disabled={busy} className="sr-only" />
          </label>
          <label htmlFor={uploadInputId} className={buttonClass('secondary', 'lg', `cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus ${busy ? 'pointer-events-none opacity-50' : ''}`)}>
            <UploadIcon size={22} />
            {t('ReadLabel.uploadPhoto')}
            <input id={uploadInputId} type="file" accept="image/*" onChange={handleFile} disabled={busy} className="sr-only" />
          </label>
        </div>
        <p className="text-sm text-ink-muted">{t('ReadLabel.photoTip')}</p>
        <OcrStatus state={ocrState} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label htmlFor={textId} className="block font-bold">
            {t('ReadLabel.textLabel')}
          </label>
          <p id={hintId} className="text-sm text-ink-muted">
            {t('ReadLabel.textHint')}
          </p>
          <textarea
            id={textId}
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            aria-describedby={hintId}
            placeholder={mode === 'clothing' ? t('ReadLabel.clothingPlaceholder') : t('ReadLabel.textPlaceholder')}
            className={`${inputClass} min-h-36 leading-relaxed`}
          />
        </div>
        <div className="flex items-start gap-2">
          <Switch checked={flexible} onChange={setFlexible} label={t('ReadLabel.flexibleLabel')} />
          <div className="pt-2.5">
            <p className="font-semibold" aria-hidden="true">
              {t('ReadLabel.flexibleLabel')}
            </p>
            <p className="text-sm text-ink-muted">{t('ReadLabel.flexibleHint')}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" className={buttonClass('primary', 'md', 'flex-1')} disabled={busy || text.trim().length === 0}>
            {t('ReadLabel.analyze')}
          </button>
          <button
            type="button"
            onClick={() => {
              setText('');
              setSubmission(null);
            }}
            className={buttonClass('ghost', 'md')}
          >
            {t('ReadLabel.clear')}
          </button>
        </div>
      </form>

      {submission && (
        <AnalysisProvider key={submission.id} input={submission.input} flexible={submission.flexible}>
          <section aria-labelledby="result-heading" className="rule-thick space-y-4 pt-3">
            <h2 id="result-heading" className={sectionHeadingClass}>
              {t('ReadLabel.resultTitle')}
            </h2>
            <AnalysisVerdict />
            {submission.input.category === 'clothing' && <ClothingResult text={submission.input.text ?? ''} />}
            <div className="label-card p-4">
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide">{t('ReadLabel.analyzedTextTitle')}</h3>
              <AnalysisText text={submission.input.text ?? ''} />
            </div>
            <RecordHistory
              entry={{
                kind: 'label',
                category: submission.input.category,
                excerpt: summarizeText(submission.input.text ?? '', HISTORY_EXCERPT_LENGTH),
              }}
            />
          </section>
        </AnalysisProvider>
      )}
    </div>
  );
}
