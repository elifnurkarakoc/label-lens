'use client';

import { useTranslations } from 'next-intl';
import type messages from '@messages/tr.json';
import { Link } from '@/i18n/navigation';
import { useWatchListHydrated, useWatchListStore } from '@/store/watch-list-store';
import { ClearIcon, PlusIcon } from '@/components/ui/icons';
import { buttonClass, linkClass } from '@/components/ui/styles';

type PresetMessageId = keyof (typeof messages)['Presets'];

export function AddPresetButton({ presetId }: { presetId: string }) {
  const t = useTranslations('Guide');
  const presetT = useTranslations('Presets');
  const preset = presetT(`${presetId as PresetMessageId}.label`);
  const hydrated = useWatchListHydrated();
  const enabled = useWatchListStore((state) => state.items.some((item) => item.presetId === presetId && item.enabled));
  const enablePreset = useWatchListStore((state) => state.enablePreset);

  return (
    <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
      {!hydrated ? (
        <div className="skeleton h-12 w-56" aria-hidden="true" />
      ) : enabled ? (
        <p className="inline-flex min-h-12 items-center gap-2 font-bold text-clear-fg">
          <ClearIcon size={22} />
          {t('inList', { preset })}
        </p>
      ) : (
        <button type="button" onClick={() => enablePreset(presetId)} className={buttonClass('primary', 'md')}>
          <PlusIcon size={18} />
          {t('addToList', { preset })}
        </button>
      )}
      <Link href="/my-list" className={linkClass}>
        {t('manageList')}
      </Link>
    </div>
  );
}
