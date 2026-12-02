'use client';

import { useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';

function subscribe(listener: () => void) {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

export function OfflineNotice() {
  const t = useTranslations('Errors');
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <div role="status" className="border-b-2 border-ink bg-caution-bg px-4 py-2 text-sm text-caution-fg">
      <strong>{t('offlineTitle')}.</strong> {t('offlineBody')}
    </div>
  );
}
