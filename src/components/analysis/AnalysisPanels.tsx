'use client';

import { useTranslations } from 'next-intl';
import { useAnalysis } from './AnalysisContext';
import { VerdictCard } from './VerdictCard';
import { HighlightedText } from './HighlightedText';

export function AnalysisVerdict({ showPhotographCta = false }: { showPhotographCta?: boolean }) {
  const { ready, verdict, result, activeItemCount, input } = useAnalysis();
  return (
    <VerdictCard
      ready={ready}
      level={verdict}
      matches={result.matches}
      activeItemCount={activeItemCount}
      category={input.category}
      showPhotographCta={showPhotographCta}
    />
  );
}

export function AnalysisText({ text }: { text: string }) {
  const t = useTranslations('Highlight');
  const { result } = useAnalysis();
  const highlights = result.displayText === text.normalize('NFC') ? result.highlights : [];
  return (
    <>
      <HighlightedText text={text.normalize('NFC')} highlights={highlights} />
      {highlights.length > 0 && <p className="mt-2 text-xs text-ink-muted">{t('legend')}</p>}
    </>
  );
}
