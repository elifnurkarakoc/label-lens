'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { WatchItem } from '@/lib/domain';
import type messages from '@messages/tr.json';
import { Link } from '@/i18n/navigation';
import { useWatchListStore } from '@/store/watch-list-store';
import { useItemLabel } from '@/components/analysis/useItemLabel';
import { guideForPreset } from '@/content/guides/registry';
import { ADDITIVES_PRESET_ID } from '@/data/presets';
import { TrashIcon } from '@/components/ui/icons';
import { linkClass } from '@/components/ui/styles';
import { Switch } from './Switch';
import { SeverityPicker } from './SeverityPicker';
import { TermEditor } from './TermEditor';

type PresetMessageId = keyof (typeof messages)['Presets'];

export function WatchItemRow({ item }: { item: WatchItem }) {
  const t = useTranslations();
  const locale = useLocale();
  const itemLabel = useItemLabel();
  const { setEnabled, setSeverity, addTerm, removeTerm, removeCustomItem } = useWatchListStore.getState();
  const label = itemLabel(item);
  const guide = item.presetId ? guideForPreset(item.presetId) : undefined;
  const isAdditives = item.presetId === ADDITIVES_PRESET_ID;

  return (
    <li className="border-b border-rule py-3 last:border-b-0">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold">{label}</h3>
          {item.presetId && (
            <p className="text-sm text-ink-muted">{t(`Presets.${item.presetId as PresetMessageId}.note`)}</p>
          )}
          {!item.presetId && (
            <p className="text-sm text-ink-muted">
              {item.categories.map((category) => t(`Categories.${category}`)).join(' · ')}
            </p>
          )}
        </div>
        <Switch checked={item.enabled} onChange={(enabled) => setEnabled(item.id, enabled)} label={t('MyList.toggleItem', { label })} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <SeverityPicker
          value={item.severity}
          onChange={(severity) => setSeverity(item.id, severity)}
          legend={`${t('MyList.severityLabel')}: ${label}`}
        />
        {guide && (
          <Link href={{ pathname: '/guide/[slug]', params: { slug: guide.slugs[locale] } }} className={`${linkClass} text-sm`}>
            {t('MyList.readGuide')}
          </Link>
        )}
        {!item.presetId && (
          <button
            type="button"
            onClick={() => removeCustomItem(item.id)}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-avoid-fg"
            aria-label={t('MyList.customDelete', { label })}
          >
            <TrashIcon size={16} />
            {t('Common.delete')}
          </button>
        )}
      </div>

      {!isAdditives && (
        <details className="group mt-2">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold underline underline-offset-4">
            {t('MyList.showTerms')} ({t('MyList.termsCount', { count: item.terms.length })})
          </summary>
          <div className="mt-2">
            <TermEditor terms={item.terms} onAdd={(term) => addTerm(item.id, term)} onRemove={(term) => removeTerm(item.id, term)} />
          </div>
        </details>
      )}
    </li>
  );
}
