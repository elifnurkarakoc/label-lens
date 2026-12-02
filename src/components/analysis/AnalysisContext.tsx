'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { AnalysisInput } from '@/lib/domain';
import { useWatchListAnalysis, type WatchListAnalysis } from './useWatchListAnalysis';

type AnalysisContextValue = WatchListAnalysis & { input: AnalysisInput };

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export function AnalysisProvider({
  input,
  flexible,
  children,
}: {
  input: AnalysisInput;
  flexible?: boolean;
  children: ReactNode;
}) {
  const analysis = useWatchListAnalysis(input, { flexible });
  return <AnalysisContext.Provider value={{ ...analysis, input }}>{children}</AnalysisContext.Provider>;
}

export function useAnalysis(): AnalysisContextValue {
  const value = useContext(AnalysisContext);
  if (!value) throw new Error('useAnalysis must be used inside AnalysisProvider');
  return value;
}
