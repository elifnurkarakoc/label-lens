'use client';

import { useMemo } from 'react';
import { hasAnalyzableContent, type AnalysisInput } from '@/lib/domain';
import { activeItemsFor, matchWatchList, type MatchResult } from '@/lib/matching/engine';
import { computeVerdict, type VerdictLevel } from '@/lib/matching/verdict';
import { useWatchListHydrated, useWatchListStore } from '@/store/watch-list-store';

export type WatchListAnalysis = {
  ready: boolean;
  result: MatchResult;
  verdict: VerdictLevel;
  activeItemCount: number;
};

const emptyResult: MatchResult = { matches: [], highlights: [], displayText: null };

export function useWatchListAnalysis(input: AnalysisInput, options: { flexible?: boolean } = {}): WatchListAnalysis {
  const ready = useWatchListHydrated();
  const items = useWatchListStore((state) => state.items);
  const flexible = options.flexible ?? false;

  return useMemo(() => {
    if (!ready) return { ready, result: emptyResult, verdict: 'unknown', activeItemCount: 0 };
    const result = matchWatchList(input, items, { flexible });
    const activeItemCount = activeItemsFor(items, input.category).length;
    const verdict = computeVerdict({ activeItemCount, hasContent: hasAnalyzableContent(input), matches: result.matches });
    return { ready, result, verdict, activeItemCount };
  }, [ready, input, items, flexible]);
}
