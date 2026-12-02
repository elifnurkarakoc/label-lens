import { describe, expect, it } from 'vitest';
import { parseFibers } from '@/lib/parsing/fibers';
import { detectCertifications } from '@/lib/parsing/certifications';

function summary(text: string) {
  return parseFibers(text).fibers.map(({ key, percent }) => [key, percent]);
}

describe('parseFibers', () => {
  it('parses Turkish percent-first labels', () => {
    expect(summary('%95 pamuk, %5 elastan')).toEqual([['cotton', 95], ['elastane', 5]]);
  });

  it('parses English percent-first labels', () => {
    expect(summary('95% cotton 5% elastane')).toEqual([['cotton', 95], ['elastane', 5]]);
  });

  it('parses name-first labels', () => {
    expect(summary('pamuk %95 elastan %5')).toEqual([['cotton', 95], ['elastane', 5]]);
    expect(summary('Cotton 60%, Polyester 40%')).toEqual([['cotton', 60], ['polyester', 40]]);
  });

  it('parses spaced percent signs and other languages', () => {
    expect(summary('95 % baumwolle 5 % elasthan')).toEqual([['cotton', 95], ['elastane', 5]]);
  });

  it('handles mixed languages on one label', () => {
    const result = parseFibers('%70 pamuk / cotton / baumwolle %30 polyester');
    expect(result.fibers.map((fiber) => fiber.key)).toEqual(['cotton', 'polyester']);
    expect(result.total).toBe(100);
  });

  it('parses decimals with commas', () => {
    expect(summary('%97,5 viskon %2,5 elastan')).toEqual([['viscose', 97.5], ['elastane', 2.5]]);
  });

  it('repairs common OCR digit errors', () => {
    expect(summary('1OO% COTTON')).toEqual([['cotton', 100]]);
    expect(summary('%9S polyester\n%5 elastan')).toEqual([['polyester', 95], ['elastane', 5]]);
  });

  it('survives noisy OCR text', () => {
    const noisy = 'MADE IN TURKEY | %80  POLYAMİD ,, %20 ELASTAN ~~ 30°C';
    expect(summary(noisy)).toEqual([['polyamide', 80], ['elastane', 20]]);
  });

  it('flags totals that do not add up to 100', () => {
    const result = parseFibers('%60 pamuk %20 polyester');
    expect(result.total).toBe(80);
    expect(result.isComplete).toBe(false);
  });

  it('accepts multi-part labels that sum to whole hundreds', () => {
    const result = parseFibers('Dış: %100 polyester. Astar: %100 pamuk');
    expect(result.isComplete).toBe(true);
  });

  it('returns no fibers for unrelated text', () => {
    expect(parseFibers('30°C yıkayın, ütülemeyin').fibers).toEqual([]);
  });
});

describe('detectCertifications', () => {
  it('finds OEKO-TEX, GOTS and organic badges', () => {
    expect(detectCertifications('OEKO-TEX Standard 100, GOTS, %100 organik pamuk')).toEqual(['oeko-tex', 'gots', 'organic']);
  });

  it('returns nothing when there are no certifications', () => {
    expect(detectCertifications('%100 pamuk')).toEqual([]);
  });
});
