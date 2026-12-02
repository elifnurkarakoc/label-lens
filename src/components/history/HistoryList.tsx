'use client';

import { useFormatter, useNow, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useHistoryHydrated, useHistoryStore, type HistoryEntry } from '@/store/history-store';
import { verdictIcons, verdictStyles } from '@/components/analysis/verdict-styles';
import { sectionHeadingClass } from '@/components/ui/styles';

const SKELETON_ROWS = 2;
const RELATIVE_TIME_REFRESH_MS = 60_000;

function EntryTitle({ entry }: { entry: HistoryEntry }) {
  const t = useTranslations('History');
  if (entry.kind === 'product') return <>{entry.name ?? t('unnamed')}</>;
  return <>{entry.category === 'clothing' ? t('clothingEntry') : t('labelEntry')}</>;
}

function EntryRow({ entry }: { entry: HistoryEntry }) {
  const t = useTranslations();
  const format = useFormatter();
  const now = useNow({ updateInterval: RELATIVE_TIME_REFRESH_MS });
  const Icon = verdictIcons[entry.verdict];
  const style = verdictStyles[entry.verdict];
  const content = (
    <>
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${style.container} ${style.text}`}>
        <Icon size={20} />
        <span className="sr-only">{t(`Verdict.title.${entry.verdict}`)}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">
          <EntryTitle entry={entry} />
        </span>
        <span className="block truncate text-sm text-ink-muted">
          {[entry.brand, t(`Categories.${entry.category}`), entry.excerpt].filter(Boolean).join(' · ')}
        </span>
      </span>
      <time className="shrink-0 text-xs text-ink-muted" dateTime={new Date(entry.checkedAt).toISOString()}>
        {format.relativeTime(entry.checkedAt, now)}
      </time>
    </>
  );
  const rowClass = 'flex min-h-14 items-center gap-3 py-2';

  return (
    <li className="border-b border-rule last:border-b-0">
      {entry.kind === 'product' && entry.barcode ? (
        <Link href={{ pathname: '/product/[barcode]', params: { barcode: entry.barcode } }} className={`${rowClass} hover:bg-paper-deep`}>
          {content}
        </Link>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
    </li>
  );
}

export function HistoryList({ limit }: { limit?: number }) {
  const t = useTranslations('History');
  const hydrated = useHistoryHydrated();
  const entries = useHistoryStore((state) => state.entries);
  const clear = useHistoryStore((state) => state.clear);
  const visible = limit ? entries.slice(0, limit) : entries;

  return (
    <section aria-labelledby="history-heading" className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="history-heading" className={sectionHeadingClass}>
          {t('title')}
        </h2>
        {hydrated && entries.length > 0 && (
          <button type="button" onClick={clear} className="min-h-11 text-sm underline underline-offset-4">
            {t('clear')}
          </button>
        )}
      </div>
      {!hydrated ? (
        <div className="space-y-2" aria-hidden="true">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <div key={index} className="skeleton h-14" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="text-ink-muted">{t('empty')}</p>
      ) : (
        <ul aria-label={t('listLabel')}>
          {visible.map((entry) => (
            <EntryRow key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </section>
  );
}
