'use client';

import { useTranslations } from 'next-intl';
import type { Category, Match } from '@/lib/domain';
import type { VerdictLevel } from '@/lib/matching/verdict';
import { Link } from '@/i18n/navigation';
import { AvoidIcon, CautionIcon } from '@/components/ui/icons';
import { buttonClass, linkClass } from '@/components/ui/styles';
import { severityChipClass, verdictIcons, verdictStyles } from './verdict-styles';
import { useItemLabel } from './useItemLabel';

const MAX_SUMMARY_TERMS = 6;

export const VERDICT_MIN_HEIGHT = 'min-h-[10.5rem]';

type VerdictCardProps = {
  ready: boolean;
  level: VerdictLevel;
  matches: Match[];
  activeItemCount: number;
  category: Category;
  showPhotographCta?: boolean;
};

/**
 * Terms for the summary line: what was found in the ingredient text, or the
 * item's own (localized) label when only a taxonomy tag such as `en:milk` matched.
 */
function summaryTerms(matches: Match[], itemLabel: (item: Match['item']) => string): string {
  const terms = Array.from(
    new Set(matches.flatMap((match) => (match.matchedTerms.length > 0 ? match.matchedTerms : [itemLabel(match.item)]))),
  );
  const shown = terms.slice(0, MAX_SUMMARY_TERMS).join(', ');
  return terms.length > MAX_SUMMARY_TERMS ? `${shown}, …` : shown;
}

function VerdictSkeleton({ label }: { label: string }) {
  return (
    <div className={`label-card ${VERDICT_MIN_HEIGHT} flex flex-col gap-3 p-4`} aria-busy="true">
      <span className="sr-only">{label}</span>
      <div className="skeleton h-9 w-2/3" />
      <div className="skeleton h-5 w-full" />
      <div className="skeleton h-5 w-4/5" />
    </div>
  );
}

function MatchList({ matches }: { matches: Match[] }) {
  const t = useTranslations();
  const itemLabel = useItemLabel();
  return (
    <ul className="mt-3 flex flex-wrap gap-2" aria-label={t('Verdict.matchesTitle')}>
      {matches.map((match) => {
        const SeverityIcon = match.effectiveSeverity === 'avoid' ? AvoidIcon : CautionIcon;
        return (
          <li
            key={match.item.id}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-sm font-semibold ${severityChipClass[match.effectiveSeverity]}`}
          >
            <SeverityIcon size={16} />
            <span>{itemLabel(match.item)}</span>
            <span className="sr-only">: {t(`Severity.${match.effectiveSeverity}`)}</span>
            {match.source === 'traces' && <span className="font-normal">· {t('Verdict.traces')}</span>}
            {match.source === 'tag' && <span className="font-normal">· {t('Verdict.viaTag')}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function VerdictBody({ level, matches, activeItemCount, showPhotographCta }: Omit<VerdictCardProps, 'ready' | 'category'> & { category?: Category }) {
  const t = useTranslations('Verdict');
  const itemLabel = useItemLabel();

  if (level === 'avoid' || level === 'caution') {
    return (
      <>
        <p className="text-lg font-semibold">{t('summary', { count: matches.length, terms: summaryTerms(matches, itemLabel) })}</p>
        <MatchList matches={matches} />
      </>
    );
  }
  if (level === 'no-match') {
    return (
      <>
        <p className="text-base font-medium">{t('noMatchDetail', { count: activeItemCount })}</p>
        <p className="mt-1 text-sm">{t('noMatchCaveat')}</p>
      </>
    );
  }
  if (level === 'unknown') {
    return (
      <>
        <p className="text-base font-medium">{t('unknownDetail')}</p>
        {showPhotographCta && (
          <Link href="/read-label" className={buttonClass('primary', 'md', 'mt-3')}>
            {t('photographCta')}
          </Link>
        )}
      </>
    );
  }
  return (
    <>
      <p className="text-base font-medium">{t('emptyListDetail')}</p>
      <Link href="/my-list" className={buttonClass('primary', 'md', 'mt-3')}>
        {t('emptyListCta')}
      </Link>
    </>
  );
}

function VerdictContent({ level, ...rest }: Omit<VerdictCardProps, 'ready'>) {
  const t = useTranslations('Verdict');
  const style = verdictStyles[level];
  const Icon = verdictIcons[level];
  return (
    <div className={`label-card animate-verdict relative overflow-hidden ${VERDICT_MIN_HEIGHT} ${style.container}`}>
      <div className={`absolute inset-y-0 left-0 w-2 ${style.band}`} aria-hidden="true" />
      <div className="py-4 pr-4 pl-6">
        <p className={`flex items-center gap-2 font-display text-4xl leading-none font-extrabold uppercase ${style.text}`}>
          <Icon size={34} />
          <span>{t(`title.${level}`)}</span>
        </p>
        <div className="mt-3">
          <VerdictBody level={level} {...rest} />
        </div>
        {level !== 'empty-list' && (
          <p className="mt-3 text-sm">
            <Link href="/my-list" className={linkClass}>
              {t('editList')}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export function VerdictCard({ ready, ...props }: VerdictCardProps) {
  const t = useTranslations('Verdict');
  return (
    <section aria-label={t('regionLabel')} aria-live="polite" className={VERDICT_MIN_HEIGHT}>
      {ready ? <VerdictContent key={props.level} {...props} /> : <VerdictSkeleton label={t('loading')} />}
      {props.category === 'clothing' && <p className="mt-3 text-sm text-ink-muted">{t('clothingNote')}</p>}
    </section>
  );
}
