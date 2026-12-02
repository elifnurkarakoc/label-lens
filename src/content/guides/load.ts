import 'server-only';
import type { ComponentType } from 'react';
import { z } from 'zod';
import type { Locale } from '@/i18n/routing';
import { guides, type GuideEntry } from './registry';

export const guideFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  presetId: z.string().optional(),
  updatedAt: z.coerce.date(),
});

export type GuideFrontmatter = z.infer<typeof guideFrontmatterSchema>;

type GuideModule = { default: ComponentType; frontmatter: unknown };

export type LoadedGuide = {
  entry: GuideEntry;
  slug: string;
  frontmatter: GuideFrontmatter;
  Content: ComponentType;
};

async function importGuide(locale: Locale, slug: string): Promise<GuideModule> {
  return (await import(`./${locale}/${slug}.mdx`)) as GuideModule;
}

export async function loadGuide(entry: GuideEntry, locale: Locale): Promise<LoadedGuide> {
  const slug = entry.slugs[locale];
  const guideModule = await importGuide(locale, slug);
  return {
    entry,
    slug,
    frontmatter: guideFrontmatterSchema.parse(guideModule.frontmatter),
    Content: guideModule.default,
  };
}

export async function loadAllGuides(locale: Locale): Promise<LoadedGuide[]> {
  return Promise.all(guides.map((entry) => loadGuide(entry, locale)));
}
