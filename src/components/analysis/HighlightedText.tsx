'use client';

import { useTranslations } from 'next-intl';
import type { Highlight } from '@/lib/domain';
import { highlightClass } from './verdict-styles';

type Segment = { text: string; highlight?: Highlight };

function toSegments(text: string, highlights: Highlight[]): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;
  for (const highlight of highlights) {
    if (highlight.start > cursor) segments.push({ text: text.slice(cursor, highlight.start) });
    segments.push({ text: text.slice(highlight.start, highlight.end), highlight });
    cursor = highlight.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

export function HighlightedText({ text, highlights, className = '' }: { text: string; highlights: Highlight[]; className?: string }) {
  const t = useTranslations('Highlight');
  return (
    <p className={`whitespace-pre-line leading-relaxed ${className}`}>
      {toSegments(text, highlights).map((segment, index) =>
        segment.highlight ? (
          <mark
            key={index}
            className={`rounded-sm px-0.5 font-semibold underline decoration-[3px] underline-offset-[3px] ${highlightClass[segment.highlight.severity]}`}
          >
            {segment.text}
            <span className="sr-only"> ({t(segment.highlight.severity)})</span>
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </p>
  );
}
