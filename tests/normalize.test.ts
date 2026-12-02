import { describe, expect, it } from 'vitest';
import { normalizeText } from '@/lib/matching/normalize';
import { matchWatchList } from '@/lib/matching/engine';
import { foodInput, watchItem } from './helpers';

describe('normalizeText', () => {
  it('lowercases Turkish dotted and dotless I correctly in Turkish folding', () => {
    expect(normalizeText('İÇERİK ISPANAK', 'turkish').value).toBe('içerik ıspanak');
  });

  it('keeps English uppercase text matchable through the English folding', () => {
    expect(normalizeText('INGREDIENTS: WHEAT FLOUR, MILK', 'english').value).toBe('ingredients wheat flour milk');
    expect(normalizeText('MILK', 'turkish').value).toBe('mılk');
  });

  it('composes decomposed characters with NFC', () => {
    const decomposed = 'buğday';
    expect(normalizeText(decomposed, 'turkish').value).toBe('buğday');
  });

  it('treats punctuation, underscores, asterisks and parentheses as boundaries', () => {
    expect(normalizeText('_buğday_ unu*, (soya)  lesitini.', 'turkish').value).toBe('buğday unu soya lesitini');
  });

  it('does not fold accents outside flexible mode', () => {
    expect(normalizeText('şeker', 'turkish').value).toBe('şeker');
    expect(normalizeText('şeker', 'flexible').value).toBe('seker');
  });

  it('maps normalized positions back to the original text', () => {
    const text = 'Un, _BUĞDAY_ nişastası';
    const normalized = normalizeText(text, 'turkish');
    const start = normalized.value.indexOf('buğday');
    expect(text.slice(normalized.sourceStart[start], normalized.sourceEnd[start + 5])).toBe('BUĞDAY');
  });
});

describe('case-insensitive matching across languages', () => {
  it('matches English uppercase ingredient lists', () => {
    const result = matchWatchList(foodInput('INGREDIENTS: WHEAT FLOUR, SUGAR'), [watchItem({ terms: ['wheat'] })]);
    expect(result.matches).toHaveLength(1);
  });

  it('matches Turkish uppercase text with dotted capitals', () => {
    const result = matchWatchList(foodInput('İÇİNDEKİLER: SÜT TOZU'), [watchItem({ terms: ['süt tozu'] })]);
    expect(result.matches[0]?.matchedTerms).toEqual(['süt tozu']);
  });

  it('matches capital I in English words such as MILK', () => {
    const result = matchWatchList(foodInput('SKIMMED MILK POWDER'), [watchItem({ terms: ['milk'] })]);
    expect(result.matches).toHaveLength(1);
  });

  it('uses flexible matching only when enabled', () => {
    const items = [watchItem({ terms: ['buğday'] })];
    expect(matchWatchList(foodInput('bugday unu'), items).matches).toHaveLength(0);
    expect(matchWatchList(foodInput('bugday unu'), items, { flexible: true }).matches).toHaveLength(1);
  });
});
