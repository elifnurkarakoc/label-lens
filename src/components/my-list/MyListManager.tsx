'use client';

import { useTranslations } from 'next-intl';
import type { Category, WatchItem } from '@/lib/domain';
import { useWatchListHydrated, useWatchListStore } from '@/store/watch-list-store';
import { ADDITIVES_PRESET_ID } from '@/data/presets';
import { HistoryList } from '@/components/history/HistoryList';
import { sectionHeadingClass } from '@/components/ui/styles';
import { WatchItemRow } from './WatchItemRow';
import { CustomItemForm } from './CustomItemForm';
import { ECodePanel } from './ECodePanel';
import { BackupPanel } from './BackupPanel';

type PresetGroup = { key: string; categories: Category[]; items: WatchItem[] };

function groupPresets(items: WatchItem[]): PresetGroup[] {
  const groups = new Map<string, PresetGroup>();
  for (const item of items.filter((candidate) => candidate.presetId)) {
    const key = [...item.categories].sort().join('+');
    const group = groups.get(key) ?? { key, categories: item.categories, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  return Array.from(groups.values());
}

function ListSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="skeleton h-20" />
      ))}
    </div>
  );
}

export function MyListManager() {
  const t = useTranslations();
  const hydrated = useWatchListHydrated();
  const items = useWatchListStore((state) => state.items);
  const activeCount = items.filter((item) => item.enabled).length;
  const customItems = items.filter((item) => !item.presetId);

  if (!hydrated) return <ListSkeleton />;

  return (
    <div className="space-y-10">
      <p role="status" className="inline-block rounded-full border-2 border-ink px-3 py-1 text-sm font-bold">
        {t('MyList.activeCount', { count: activeCount })}
      </p>

      <section aria-labelledby="presets-heading" className="space-y-6">
        <h2 id="presets-heading" className={sectionHeadingClass}>
          {t('MyList.presetsTitle')}
        </h2>
        {groupPresets(items).map((group) => (
          <div key={group.key} className="label-card px-4 py-2">
            <h3 className="border-b-[6px] border-rule-strong py-1 font-display text-xl font-extrabold uppercase">
              {group.categories.map((category) => t(`Categories.${category}`)).join(' · ')}
            </h3>
            <ul>
              {group.items.map((item) => (
                <WatchItemRow key={item.id} item={item} />
              ))}
            </ul>
            {group.items.some((item) => item.presetId === ADDITIVES_PRESET_ID) && (
              <section aria-labelledby="ecode-heading" className="my-3 space-y-2">
                <h3 id="ecode-heading" className="text-lg font-bold">
                  {t('MyList.ecodeTitle')}
                </h3>
                <ECodePanel />
              </section>
            )}
          </div>
        ))}
      </section>

      <section aria-labelledby="custom-heading" className="space-y-4">
        <h2 id="custom-heading" className={sectionHeadingClass}>
          {t('MyList.customTitle')}
        </h2>
        <p className="text-ink-muted">{t('MyList.customIntro')}</p>
        {customItems.length === 0 ? (
          <p>{t('MyList.customEmpty')}</p>
        ) : (
          <ul className="label-card px-4 py-1">
            {customItems.map((item) => (
              <WatchItemRow key={item.id} item={item} />
            ))}
          </ul>
        )}
        <CustomItemForm />
      </section>

      <section aria-labelledby="backup-heading" className="space-y-3">
        <h2 id="backup-heading" className={sectionHeadingClass}>
          {t('MyList.backupTitle')}
        </h2>
        <BackupPanel />
      </section>

      <HistoryList />
    </div>
  );
}
