import type { Match } from '@/lib/domain';

export const verdictLevels = ['avoid', 'caution', 'no-match', 'unknown', 'empty-list'] as const;
export type VerdictLevel = (typeof verdictLevels)[number];

export type VerdictInput = {
  activeItemCount: number;
  hasContent: boolean;
  matches: Match[];
};

export function computeVerdict({ activeItemCount, hasContent, matches }: VerdictInput): VerdictLevel {
  if (activeItemCount === 0) return 'empty-list';
  if (matches.some((match) => match.effectiveSeverity === 'avoid')) return 'avoid';
  if (matches.length > 0) return 'caution';
  if (!hasContent) return 'unknown';
  return 'no-match';
}
