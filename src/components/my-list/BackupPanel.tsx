'use client';

import { useId, useState, type ChangeEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useWatchListStore } from '@/store/watch-list-store';
import { buttonClass } from '@/components/ui/styles';

const EXPORT_FILE_NAME = 'label-lens-list.json';

function downloadJson(data: unknown, fileName: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function BackupPanel() {
  const t = useTranslations('MyList');
  const fileInputId = useId();
  const exportList = useWatchListStore((state) => state.exportList);
  const importList = useWatchListStore((state) => state.importList);
  const [status, setStatus] = useState<'success' | 'error' | null>(null);

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setStatus(importList(JSON.parse(await file.text())) ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-ink-muted">{t('backupIntro')}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => downloadJson(exportList(), EXPORT_FILE_NAME)} className={buttonClass('secondary', 'md')}>
          {t('export')}
        </button>
        <label htmlFor={fileInputId} className={buttonClass('secondary', 'md', 'cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus')}>
          {t('import')}
          <input id={fileInputId} type="file" accept="application/json,.json" onChange={handleImport} className="sr-only" />
        </label>
      </div>
      <p role="status" className={`min-h-5 text-sm font-semibold ${status === 'error' ? 'text-avoid-fg' : ''}`}>
        {status === 'success' ? t('importSuccess') : status === 'error' ? t('importError') : null}
      </p>
    </div>
  );
}
