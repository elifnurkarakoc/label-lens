import { describe, expect, it } from 'vitest';
import { normalizeECode } from '@/lib/matching/ecode';

describe('normalizeECode', () => {
  it.each(['E621', 'e621', 'E 621', 'E-621', 'e-621', ' E621 '])('normalizes %s', (input) => {
    expect(normalizeECode(input)).toEqual({ term: 'e621', tag: 'en:e621' });
  });

  it('keeps letter suffixes', () => {
    expect(normalizeECode('E150a')).toEqual({ term: 'e150a', tag: 'en:e150a' });
  });

  it('keeps roman numeral sub-classes', () => {
    expect(normalizeECode('E322(i)')).toEqual({ term: 'e322i', tag: 'en:e322i' });
  });

  it.each(['621', 'E62', 'monosodium glutamate', 'E12345', ''])('rejects %s', (input) => {
    expect(normalizeECode(input)).toBeNull();
  });
});
