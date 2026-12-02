import type { AnalysisInput, Highlight, Match, MatchSource, Severity, TextRange, WatchItem } from '@/lib/domain';
import { foldingsFor, normalizeText, toDisplayForm } from './normalize';
import { findTermOccurrences, uniqueRanges } from './occurrences';
import { findTraceRanges, isInsideRanges } from './traces';

export type MatchOptions = { flexible?: boolean };

export type MatchResult = {
  matches: Match[];
  highlights: Highlight[];
  displayText: string | null;
};

type TextOccurrence = TextRange & { traces: boolean };

type ItemEvidence = {
  item: WatchItem;
  occurrences: TextOccurrence[];
  tagHits: string[];
  traceTagHits: string[];
};

export function isItemActiveFor(item: WatchItem, category: AnalysisInput['category']): boolean {
  return item.enabled && item.categories.includes(category);
}

export function activeItemsFor(items: WatchItem[], category: AnalysisInput['category']): WatchItem[] {
  return items.filter((item) => isItemActiveFor(item, category));
}

function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}

function findTextOccurrences(text: string, item: WatchItem, flexible: boolean): TextOccurrence[] {
  const traceRanges = findTraceRanges(text);
  const rules = { excludeTerms: item.excludeTerms ?? [] };
  const ranges = foldingsFor(flexible).flatMap((folding) => {
    const normalized = normalizeText(text, folding);
    return item.terms.flatMap((term) => findTermOccurrences(normalized, folding, term, rules));
  });
  return uniqueRanges(ranges).map((range) => ({ ...range, traces: isInsideRanges(range, traceRanges) }));
}

function intersectTags(itemTags: string[], productTags: string[]): string[] {
  const productTagSet = new Set(productTags.map(normalizeTag));
  return itemTags.map(normalizeTag).filter((tag) => productTagSet.has(tag));
}

function collectEvidence(input: AnalysisInput, item: WatchItem, flexible: boolean): ItemEvidence {
  const { tags } = input;
  return {
    item,
    occurrences: input.text ? findTextOccurrences(input.text, item, flexible) : [],
    tagHits: intersectTags(item.tags, [...tags.ingredients, ...tags.allergens, ...tags.additives]),
    traceTagHits: intersectTags(item.tags, tags.traces),
  };
}

function strongestSource(evidence: ItemEvidence): MatchSource | null {
  if (evidence.occurrences.some((occurrence) => !occurrence.traces)) return 'ingredients';
  if (evidence.tagHits.length > 0) return 'tag';
  if (evidence.occurrences.length > 0 || evidence.traceTagHits.length > 0) return 'traces';
  return null;
}

export function tagToTerm(tag: string): string {
  return tag.replace(/^[a-z]{2}:/, '').replace(/-/g, ' ');
}

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values));
}

function matchedTermsFor(evidence: ItemEvidence, source: MatchSource, text: string): string[] {
  const relevantOccurrences = evidence.occurrences.filter((occurrence) => source === 'traces' || !occurrence.traces);
  const fromText = relevantOccurrences.map((occurrence) =>
    text.slice(occurrence.start, occurrence.end).toLocaleLowerCase('tr'),
  );
  const relevantTags = source === 'traces' ? evidence.traceTagHits : evidence.tagHits;
  const fromTags = source === 'ingredients' ? [] : relevantTags.map(tagToTerm);
  return uniqueStrings([...fromText, ...fromTags]);
}

export function effectiveSeverityFor(source: MatchSource, severity: Severity): Severity {
  return source === 'traces' ? 'caution' : severity;
}

function toMatch(evidence: ItemEvidence, text: string): Match | null {
  const source = strongestSource(evidence);
  if (!source) return null;
  return {
    item: evidence.item,
    matchedTerms: matchedTermsFor(evidence, source, text),
    source,
    effectiveSeverity: effectiveSeverityFor(source, evidence.item.severity),
  };
}

function toHighlights(evidence: ItemEvidence): Highlight[] {
  return evidence.occurrences.map((occurrence) => {
    const source: MatchSource = occurrence.traces ? 'traces' : 'ingredients';
    return {
      start: occurrence.start,
      end: occurrence.end,
      source,
      severity: effectiveSeverityFor(source, evidence.item.severity),
    };
  });
}

function severityRank(severity: Severity): number {
  return severity === 'avoid' ? 2 : 1;
}

export function mergeHighlights(highlights: Highlight[]): Highlight[] {
  const sorted = [...highlights].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: Highlight[] = [];
  for (const highlight of sorted) {
    const previous = merged.at(-1);
    if (previous && highlight.start < previous.end) {
      previous.end = Math.max(previous.end, highlight.end);
      if (severityRank(highlight.severity) > severityRank(previous.severity)) {
        previous.severity = highlight.severity;
        previous.source = highlight.source;
      }
    } else {
      merged.push({ ...highlight });
    }
  }
  return merged;
}

function sortMatches(matches: Match[]): Match[] {
  return [...matches].sort(
    (a, b) => severityRank(b.effectiveSeverity) - severityRank(a.effectiveSeverity),
  );
}

export function matchWatchList(input: AnalysisInput, items: WatchItem[], options: MatchOptions = {}): MatchResult {
  const displayText = input.text ? toDisplayForm(input.text) : null;
  const evidence = activeItemsFor(items, input.category).map((item) =>
    collectEvidence({ ...input, text: displayText }, item, options.flexible ?? false),
  );
  const matches = evidence
    .map((itemEvidence) => toMatch(itemEvidence, displayText ?? ''))
    .filter((match): match is Match => match !== null);
  return {
    matches: sortMatches(matches),
    highlights: mergeHighlights(evidence.flatMap(toHighlights)),
    displayText,
  };
}
