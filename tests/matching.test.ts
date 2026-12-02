import { describe, expect, it } from 'vitest';
import { matchWatchList } from '@/lib/matching/engine';
import { computeVerdict } from '@/lib/matching/verdict';
import { findPreset } from '@/data/presets';
import { createPresetItem } from '@/lib/matching/presets';
import { hasAnalyzableContent } from '@/lib/domain';
import { foodInput, watchItem } from './helpers';

function enabledPreset(id: string) {
  const preset = findPreset(id);
  if (!preset) throw new Error(`missing preset ${id}`);
  return { ...createPresetItem(preset), enabled: true };
}

describe('word boundaries', () => {
  const gluten = enabledPreset('gluten');

  it('matches a term at the start of a word', () => {
    expect(matchWatchList(foodInput('buğday unu, şeker'), [gluten]).matches).toHaveLength(1);
  });

  it('allows Turkish suffixes after the term', () => {
    const result = matchWatchList(foodInput('buğdayın kepeği'), [gluten]);
    expect(result.matches[0]?.matchedTerms).toEqual(['buğday']);
  });

  it('does not match a term in the middle of a word', () => {
    const result = matchWatchList(foodInput('karabuğday'), [watchItem({ terms: ['buğday'] })]);
    expect(result.matches).toHaveLength(0);
  });

  it('ignores malt inside maltodextrin through excludeTerms', () => {
    expect(matchWatchList(foodInput('şeker, maltodekstrin'), [gluten]).matches).toHaveLength(0);
    expect(matchWatchList(foodInput('sugar, maltodextrin'), [gluten]).matches).toHaveLength(0);
    expect(matchWatchList(foodInput('arpa maltı'), [gluten]).matches).toHaveLength(1);
  });

  it('honours exclude terms that contain the term later in the phrase', () => {
    const lactose = enabledPreset('lactose');
    expect(matchWatchList(foodInput('sugar, cocoa butter'), [lactose]).matches).toHaveLength(0);
    expect(matchWatchList(foodInput('laktozsuz süt'), [lactose]).matches[0]?.matchedTerms).toEqual(['süt']);
  });

  it('matches multi-word terms as a whole', () => {
    const item = watchItem({ terms: ['soya lesitini'] });
    expect(matchWatchList(foodInput('emülgatör (soya lesitini)'), [item]).matches).toHaveLength(1);
    expect(matchWatchList(foodInput('soya yağı, ayçiçek lesitini'), [item]).matches).toHaveLength(0);
  });

  it('requires whole words for very short terms', () => {
    const item = watchItem({ terms: ['soy'], categories: ['food'] });
    expect(matchWatchList(foodInput('soy sauce'), [item]).matches).toHaveLength(1);
    expect(matchWatchList(foodInput('soyulmuş domates'), [item]).matches).toHaveLength(0);
  });
});

describe('traces', () => {
  const item = watchItem({ terms: ['süt', 'milk', 'fındık'], severity: 'avoid' });

  it('marks matches after "may contain" as traces and lowers severity', () => {
    const result = matchWatchList(foodInput('Sugar, cocoa. May contain milk.'), [item]);
    expect(result.matches[0]).toMatchObject({ source: 'traces', effectiveSeverity: 'caution' });
  });

  it('marks Turkish "eser miktarda ... içerebilir" sentences as traces', () => {
    const result = matchWatchList(foodInput('Şeker, kakao. Eser miktarda süt içerebilir.'), [item]);
    expect(result.matches[0]).toMatchObject({ source: 'traces', effectiveSeverity: 'caution' });
  });

  it('treats the clause before "içerebilir" as traces', () => {
    const result = matchWatchList(foodInput('Şeker, kakao yağı. Fındık içerebilir.'), [item]);
    expect(result.matches[0]?.source).toBe('traces');
  });

  it('ends the traces scope at the next sentence', () => {
    const result = matchWatchList(foodInput('Traces of nuts. Whole milk powder.'), [item]);
    expect(result.matches[0]).toMatchObject({ source: 'ingredients', effectiveSeverity: 'avoid' });
  });

  it('prefers a real ingredient over a traces occurrence', () => {
    const result = matchWatchList(foodInput('Süt tozu, şeker. Süt içerebilir.'), [item]);
    expect(result.matches[0]).toMatchObject({ source: 'ingredients', effectiveSeverity: 'avoid' });
  });

  it('uses traces tags with caution severity', () => {
    const tagged = watchItem({ terms: [], tags: ['en:milk'], severity: 'avoid' });
    const result = matchWatchList(foodInput(null, { traces: ['en:milk'] }), [tagged]);
    expect(result.matches[0]).toMatchObject({ source: 'traces', effectiveSeverity: 'caution' });
  });

  describe('"içerebilir" scope', () => {
    const wheat = watchItem({ id: 'wheat', terms: ['buğday'], severity: 'avoid' });
    const milk = watchItem({ id: 'milk', terms: ['süt'], severity: 'avoid' });
    const hazelnut = watchItem({ id: 'hazelnut', terms: ['fındık'], severity: 'avoid' });
    const items = [wheat, milk, hazelnut];

    function sources(text: string) {
      const { matches } = matchWatchList(foodInput(text), items);
      return Object.fromEntries(matches.map((match) => [match.item.id, match.source]));
    }

    it('only treats the part after the last comma as traces', () => {
      expect(sources('Buğday unu, şeker, kakao, fındık içerebilir.')).toEqual({ wheat: 'ingredients', hazelnut: 'traces' });
    });

    it('treats a new sentence before "içerebilir" as traces', () => {
      expect(sources('Buğday unu, şeker. Süt ve fındık içerebilir.')).toEqual({
        wheat: 'ingredients',
        milk: 'traces',
        hazelnut: 'traces',
      });
    });

    it('treats everything after "eser miktarda" as traces', () => {
      expect(sources('Buğday unu, şeker. Eser miktarda süt, fındık içerebilir.')).toEqual({
        wheat: 'ingredients',
        milk: 'traces',
        hazelnut: 'traces',
      });
    });

    it('never marks a comma list after "İçindekiler:" as traces', () => {
      expect(sources('İçindekiler: buğday unu, şeker, süt tozu, fındık içerebilir.')).toEqual({
        wheat: 'ingredients',
        milk: 'ingredients',
        hazelnut: 'traces',
      });
    });

    it('handles upper-case Turkish text with dotted İ', () => {
      expect(sources('İÇİNDEKİLER: BUĞDAY UNU, ŞEKER')).toEqual({ wheat: 'ingredients' });
      expect(sources('İÇİNDEKİLER: BUĞDAY UNU, ŞEKER, FINDIK İÇEREBİLİR.')).toEqual({
        wheat: 'ingredients',
        hazelnut: 'traces',
      });
    });
  });

  it('highlights traces occurrences as caution', () => {
    const result = matchWatchList(foodInput('Kakao. May contain milk.'), [item]);
    expect(result.highlights).toEqual([{ start: 19, end: 23, severity: 'caution', source: 'traces' }]);
  });
});

describe('tags and categories', () => {
  it('matches Open Food Facts taxonomy tags', () => {
    const item = watchItem({ terms: [], tags: ['en:gluten'] });
    const result = matchWatchList(foodInput('', { allergens: ['en:gluten'] }), [item]);
    expect(result.matches[0]).toMatchObject({ source: 'tag', matchedTerms: [], matchedTags: ['en:gluten'] });
  });

  it('matches additive tags for E-numbers', () => {
    const item = watchItem({ terms: ['e621'], tags: ['en:e621'], severity: 'caution' });
    const result = matchWatchList(foodInput(null, { additives: ['en:e621'] }), [item]);
    expect(result.matches[0]?.source).toBe('tag');
  });

  it('skips items for other categories and disabled items', () => {
    const beautyOnly = watchItem({ terms: ['parfum'], categories: ['beauty'] });
    const disabled = watchItem({ terms: ['şeker'], enabled: false });
    expect(matchWatchList(foodInput('şeker, parfum'), [beautyOnly, disabled]).matches).toHaveLength(0);
    expect(
      matchWatchList(foodInput('aqua, parfum', {}, 'beauty'), [beautyOnly]).matches,
    ).toHaveLength(1);
  });
});

describe('computeVerdict', () => {
  const avoidItem = watchItem({ terms: ['buğday'], severity: 'avoid' });
  const cautionItem = watchItem({ terms: ['soya'], severity: 'caution' });

  function verdictFor(text: string | null, items = [avoidItem, cautionItem]) {
    const input = foodInput(text);
    const { matches } = matchWatchList(input, items);
    const activeItemCount = items.filter((item) => item.enabled).length;
    return computeVerdict({ activeItemCount, hasContent: hasAnalyzableContent(input), matches });
  }

  it('returns avoid when an avoid item matches', () => {
    expect(verdictFor('buğday unu, soya')).toBe('avoid');
  });

  it('returns caution when only caution items match', () => {
    expect(verdictFor('pirinç, soya')).toBe('caution');
  });

  it('returns caution when an avoid item only appears as traces', () => {
    expect(verdictFor('Pirinç. Buğday içerebilir.')).toBe('caution');
  });

  it('returns no-match when content exists without matches', () => {
    expect(verdictFor('pirinç, tuz')).toBe('no-match');
  });

  it('returns unknown without content', () => {
    expect(verdictFor(null)).toBe('unknown');
    expect(verdictFor('   ')).toBe('unknown');
  });

  it('returns empty-list without active items', () => {
    expect(verdictFor('buğday', [{ ...avoidItem, enabled: false }])).toBe('empty-list');
  });
});

describe('real product: 8695077010827 (Tam Buğday Unlu Ekmek)', () => {
  // ingredients_text_tr from Open Food Facts, fetched 2026-12-02. Tags are left empty
  // on purpose so the verdict relies on the Turkish text alone.
  const text =
    'Tam _buğday_ unu, içme suyu, _gluten_, _buğday_ kırması, maya, _buğday_ ekşisi, tuz, ' +
    'koruyucular (kalsiyum propiyonat, sorbik asit), antioksidan (askorbik asit)';

  it('flags gluten as an ingredient from the Turkish text only', () => {
    const gluten = enabledPreset('gluten');
    const result = matchWatchList(foodInput(text), [gluten]);
    expect(result.matches[0]).toMatchObject({ source: 'ingredients', effectiveSeverity: 'avoid' });
    expect(result.matches[0]?.matchedTerms).toEqual(expect.arrayContaining(['buğday', 'gluten']));
    expect(result.highlights.every((highlight) => highlight.source === 'ingredients')).toBe(true);
    expect(computeVerdict({ activeItemCount: 1, hasContent: true, matches: result.matches })).toBe('avoid');
  });
});

describe('matched terms and tags', () => {
  it('keeps taxonomy tags out of the text terms', () => {
    const lactose = enabledPreset('lactose');
    const result = matchWatchList(foodInput('Tam buğday unu, tuz', { traces: ['en:milk'] }), [lactose]);
    expect(result.matches[0]).toMatchObject({ source: 'traces', matchedTerms: [], matchedTags: ['en:milk'] });
  });
});
