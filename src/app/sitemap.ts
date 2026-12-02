import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { absoluteUrl, localizedPaths, sameHrefForAllLocales, type LocalizedHrefs } from '@/lib/seo/urls';
import { guides } from '@/content/guides/registry';

type SitemapEntry = { hrefs: LocalizedHrefs; priority: number; changeFrequency: 'weekly' | 'monthly' };

function staticEntries(): SitemapEntry[] {
  return [
    { hrefs: sameHrefForAllLocales('/'), priority: 1, changeFrequency: 'weekly' },
    { hrefs: sameHrefForAllLocales('/guide'), priority: 0.8, changeFrequency: 'weekly' },
    ...guides.map((guide) => ({
      hrefs: {
        tr: { pathname: '/guide/[slug]', params: { slug: guide.slugs.tr } },
        en: { pathname: '/guide/[slug]', params: { slug: guide.slugs.en } },
      } satisfies LocalizedHrefs,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    })),
    { hrefs: sameHrefForAllLocales('/about'), priority: 0.4, changeFrequency: 'monthly' },
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return staticEntries().flatMap(({ hrefs, priority, changeFrequency }) => {
    const paths = localizedPaths(hrefs);
    const languages = {
      tr: absoluteUrl(paths.tr),
      en: absoluteUrl(paths.en),
      'x-default': absoluteUrl(paths[routing.defaultLocale]),
    };
    return routing.locales.map((locale) => ({
      url: absoluteUrl(paths[locale]),
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
