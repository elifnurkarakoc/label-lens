import type { TextRange } from '@/lib/domain';
import { normalizeText, type CaseFolding } from './normalize';
import { findTermOccurrences, uniqueRanges } from './occurrences';

const FORWARD_MARKERS = ['eser miktarda', 'iz miktarda', 'may contain', 'traces of', 'produced in a facility', 'içerebilir'];
const BACKWARD_MARKERS = ['içerebilir'];
const LEAD_IN_MARKERS = ['eser miktarda', 'iz miktarda'];
const SENTENCE_END = /[.;!?\n\r]/;
const BACKWARD_BOUNDARY = /[.;!?:\n\r]/;
const MARKER_FOLDINGS: CaseFolding[] = ['turkish', 'english'];

function isDecimalPoint(text: string, index: number): boolean {
  return text[index] === '.' && /\d/.test(text[index - 1] ?? '') && /\d/.test(text[index + 1] ?? '');
}

function findSentenceEnd(text: string, from: number): number {
  for (let index = from; index < text.length; index++) {
    if (SENTENCE_END.test(text[index] ?? '') && !isDecimalPoint(text, index)) return index;
  }
  return text.length;
}

function findSentenceStart(text: string, before: number): number {
  for (let index = before - 1; index >= 0; index--) {
    if (BACKWARD_BOUNDARY.test(text[index] ?? '') && !isDecimalPoint(text, index)) return index + 1;
  }
  return 0;
}

/**
 * Start of the traces scope that ends with a backward marker ("... içerebilir").
 * Inside the current sentence, an "eser/iz miktarda" lead-in opens the scope;
 * otherwise only the text after the last comma counts, so a comma-separated
 * ingredient list is never swallowed into traces.
 */
function findBackwardScopeStart(text: string, before: number, leadIns: TextRange[]): number {
  const sentenceStart = findSentenceStart(text, before);
  const leadIn = leadIns.find((range) => range.start >= sentenceStart && range.end <= before);
  if (leadIn) return leadIn.start;
  const lastComma = text.lastIndexOf(',', before - 1);
  return Math.max(sentenceStart, lastComma + 1);
}

function markerOccurrences(source: string, markers: string[]): TextRange[] {
  const ranges = MARKER_FOLDINGS.flatMap((folding) => {
    const normalized = normalizeText(source, folding);
    return markers.flatMap((marker) => findTermOccurrences(normalized, folding, marker));
  });
  return uniqueRanges(ranges);
}

export function findTraceRanges(text: string): TextRange[] {
  const source = text.normalize('NFC');
  const forward = markerOccurrences(source, FORWARD_MARKERS).map((marker) => ({
    start: marker.start,
    end: findSentenceEnd(source, marker.end),
  }));
  const leadIns = markerOccurrences(source, LEAD_IN_MARKERS);
  const backward = markerOccurrences(source, BACKWARD_MARKERS).map((marker) => ({
    start: findBackwardScopeStart(source, marker.start, leadIns),
    end: marker.end,
  }));
  return [...forward, ...backward];
}

export function isInsideRanges(range: TextRange, ranges: TextRange[]): boolean {
  return ranges.some((container) => range.start >= container.start && range.end <= container.end);
}
