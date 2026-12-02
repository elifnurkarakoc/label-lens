'use client';

import { useTranslations } from 'next-intl';
import type { WatchItem } from '@/lib/domain';
import type messages from '@messages/tr.json';

type PresetMessageId = keyof (typeof messages)['Presets'];

export function useItemLabel(): (item: WatchItem) => string {
  const t = useTranslations('Presets');
  return (item) => {
    if (item.customLabel) return item.customLabel;
    if (item.presetId) return t(`${item.presetId as PresetMessageId}.label`);
    return item.terms[0] ?? item.id;
  };
}
