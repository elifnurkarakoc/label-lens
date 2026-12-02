import type { TextRange } from '@/lib/domain';
import { normalizeTerm, type CaseFolding, type NormalizedText } from './normalize';

const SHORT_TERM_MAX_LENGTH = 3;

export type TermRules = {
  excludeTerms: string[];
};

function isWordStart(value: string, index: number): boolean {
  return index === 0 || value[index - 1] === ' ';
}

function isWordEnd(value: string, index: number): boolean {
  return index >= value.length || value[index] === ' ';
}

function requiresWholeWord(normalizedTerm: string): boolean {
  return Array.from(normalizedTerm).length <= SHORT_TERM_MAX_LENGTH;
}

type NormalizedRange = { start: number; end: number };

function findWordStartPositions(value: string, normalizedTerm: string): NormalizedRange[] {
  const positions: NormalizedRange[] = [];
  let index = value.indexOf(normalizedTerm);
  while (index !== -1) {
    if (isWordStart(value, index)) positions.push({ start: index, end: index + normalizedTerm.length });
    index = value.indexOf(normalizedTerm, index + 1);
  }
  return positions;
}

function isCoveredBy(range: NormalizedRange, covers: NormalizedRange[]): boolean {
  return covers.some((cover) => range.start >= cover.start && range.end <= cover.end);
}

function toSourceRange(text: NormalizedText, start: number, end: number): TextRange {
  return { start: text.sourceStart[start] ?? 0, end: text.sourceEnd[end - 1] ?? 0 };
}

export function findNormalizedOccurrences(
  text: NormalizedText,
  normalizedTerm: string,
  normalizedExcludes: string[] = [],
): TextRange[] {
  if (normalizedTerm.length === 0) return [];
  const wholeWord = requiresWholeWord(normalizedTerm);
  const excludedRanges = normalizedExcludes
    .filter((excluded) => excluded.length > 0)
    .flatMap((excluded) => findWordStartPositions(text.value, excluded));

  return findWordStartPositions(text.value, normalizedTerm)
    .filter((range) => !wholeWord || isWordEnd(text.value, range.end))
    .filter((range) => !isCoveredBy(range, excludedRanges))
    .map((range) => toSourceRange(text, range.start, range.end));
}

export function findTermOccurrences(
  text: NormalizedText,
  folding: CaseFolding,
  term: string,
  rules: TermRules = { excludeTerms: [] },
): TextRange[] {
  const normalizedTerm = normalizeTerm(term, folding);
  const normalizedExcludes = rules.excludeTerms.map((excluded) => normalizeTerm(excluded, folding));
  return findNormalizedOccurrences(text, normalizedTerm, normalizedExcludes);
}

export function uniqueRanges(ranges: TextRange[]): TextRange[] {
  const seen = new Set<string>();
  return ranges.filter((range) => {
    const key = `${range.start}:${range.end}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
