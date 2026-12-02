import { BRAND_NAME, REPOSITORY_URL } from '@/lib/config';
import { absoluteUrl } from './urls';

export type JsonLdObject = Record<string, unknown>;

export type BreadcrumbItem = { name: string; path: string };

export function websiteJsonLd(params: { locale: string; homePath: string; description: string }): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${absoluteUrl(params.homePath)}#website`,
    name: BRAND_NAME,
    url: absoluteUrl(params.homePath),
    inLanguage: params.locale,
    description: params.description,
  };
}

export function webApplicationJsonLd(params: { locale: string; homePath: string; description: string; alternateName: string }): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: BRAND_NAME,
    alternateName: params.alternateName,
    url: absoluteUrl(params.homePath),
    inLanguage: params.locale,
    description: params.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript. Camera access is optional.',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    sameAs: [REPOSITORY_URL],
  };
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd(params: {
  title: string;
  description: string;
  path: string;
  locale: string;
  updatedAt: Date;
  imagePath: string;
}): JsonLdObject {
  const isoDate = params.updatedAt.toISOString();
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    inLanguage: params.locale,
    mainEntityOfPage: absoluteUrl(params.path),
    url: absoluteUrl(params.path),
    image: absoluteUrl(params.imagePath),
    datePublished: isoDate,
    dateModified: isoDate,
    author: { '@type': 'Organization', name: BRAND_NAME, url: absoluteUrl('/') },
    publisher: { '@type': 'Organization', name: BRAND_NAME, url: absoluteUrl('/') },
  };
}

export function serializeJsonLd(data: JsonLdObject | JsonLdObject[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
