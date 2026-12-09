import type { Category } from '@/lib/domain';
import type { Locale } from '@/i18n/routing';

export type GuideEntry = {
  id: string;
  slugs: Record<Locale, string>;
  presetId?: string;
  categories: Category[];
  hideDoctorAdvice?: boolean;
};

export const guides: GuideEntry[] = [
  {
    id: 'gluten',
    slugs: { tr: 'gluten-etikette-hangi-adlarla-gecer', en: 'gluten-on-ingredient-labels' },
    presetId: 'gluten',
    categories: ['food'],
  },
  {
    id: 'iodine',
    slugs: { tr: 'iyot-ve-deniz-yosunu-etiketleri', en: 'iodine-and-seaweed-on-labels' },
    presetId: 'high-iodine',
    categories: ['food'],
  },
  {
    id: 'soy',
    slugs: { tr: 'soya-icerigini-tanima', en: 'spotting-soy-ingredients' },
    presetId: 'soy',
    categories: ['food'],
  },
  {
    id: 'cosmetic-preservatives',
    slugs: { tr: 'paraben-ftalat-triklosan', en: 'parabens-phthalates-triclosan' },
    presetId: 'paraben',
    categories: ['beauty', 'household'],
  },
  {
    id: 'e-numbers',
    slugs: { tr: 'e-kodlari-nasil-okunur', en: 'how-to-read-e-numbers' },
    categories: ['food'],
  },
  {
    id: 'clothing-labels',
    slugs: { tr: 'kiyafet-etiketi-nasil-okunur', en: 'how-to-read-clothing-labels' },
    presetId: 'synthetic-fibers',
    categories: ['clothing'],
    hideDoctorAdvice: true,
  },
];

export function findGuideBySlug(locale: Locale, slug: string): GuideEntry | undefined {
  return guides.find((guide) => guide.slugs[locale] === slug);
}

export function translateGuideSlug(slug: string, from: Locale, to: Locale): string | undefined {
  return findGuideBySlug(from, slug)?.slugs[to];
}

export function guidesForCategory(category: Category): GuideEntry[] {
  return guides.filter((guide) => guide.categories.includes(category));
}

export function guideForPreset(presetId: string): GuideEntry | undefined {
  return guides.find((guide) => guide.presetId === presetId);
}
