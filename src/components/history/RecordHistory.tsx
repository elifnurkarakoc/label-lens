'use client';

import { useEffect, useRef } from 'react';
import { useHistoryHydrated, useHistoryStore, type HistoryEntry } from '@/store/history-store';
import { useAnalysis } from '@/components/analysis/AnalysisContext';

type RecordableEntry = Omit<HistoryEntry, 'id' | 'checkedAt' | 'verdict'>;

export function RecordHistory({ entry }: { entry: RecordableEntry }) {
  const { ready, verdict } = useAnalysis();
  const record = useHistoryStore((state) => state.record);
  const historyReady = useHistoryHydrated();
  const recordedVerdict = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || !historyReady) return;
    if (recordedVerdict.current === verdict) return;
    recordedVerdict.current = verdict;
    record({ ...entry, verdict });
  }, [ready, historyReady, verdict, entry, record]);

  return null;
}
