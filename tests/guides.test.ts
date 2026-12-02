import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { guides } from '@/content/guides/registry';
import { locales } from '@/i18n/routing';
import { findPreset } from '@/data/presets';

const guidesDir = fileURLToPath(new URL('../src/content/guides/', import.meta.url));

function guidePath(locale: string, slug: string): string {
  return `${guidesDir}${locale}/${slug}.mdx`;
}

function readFrontmatter(path: string): Record<string, string> {
  const block = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, 'utf8'))?.[1] ?? '';
  return Object.fromEntries(
    block
      .split('\n')
      .map((line) => /^(\w+):\s*(.*)$/.exec(line))
      .filter((match): match is RegExpExecArray => match !== null)
      .map((match) => [match[1], match[2]]),
  );
}

describe('guides', () => {
  it.each(guides.flatMap((guide) => locales.map((locale) => [guide.id, locale, guide.slugs[locale]] as const)))(
    '%s has a %s file for slug %s',
    (_id, locale, slug) => {
      expect(existsSync(guidePath(locale, slug))).toBe(true);
    },
  );

  it.each(guides.flatMap((guide) => locales.map((locale) => [guide, locale] as const)))(
    'frontmatter of %# matches the registry',
    (guide, locale) => {
      const frontmatter = readFrontmatter(guidePath(locale, guide.slugs[locale]));
      expect(frontmatter.title).toBeTruthy();
      expect(frontmatter.description).toBeTruthy();
      expect(Number.isNaN(Date.parse(frontmatter.updatedAt ?? ''))).toBe(false);
      expect(frontmatter.presetId).toBe(guide.presetId);
    },
  );

  it('only references existing presets', () => {
    guides.filter((guide) => guide.presetId).forEach((guide) => expect(findPreset(guide.presetId ?? '')).toBeDefined());
  });

  it('uses unique slugs per locale', () => {
    locales.forEach((locale) => {
      const slugs = guides.map((guide) => guide.slugs[locale]);
      expect(new Set(slugs).size).toBe(slugs.length);
    });
  });
});
