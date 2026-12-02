import NextLink from 'next/link';
import { getTranslations } from 'next-intl/server';
import { breadcrumbJsonLd, type BreadcrumbItem } from '@/lib/seo/json-ld';
import { JsonLd } from './JsonLd';

export async function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const t = await getTranslations('Breadcrumbs');
  const lastIndex = items.length - 1;

  return (
    <>
      <nav aria-label={t('label')} className="mb-4 text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-x-1">
          {items.map((item, index) => (
            <li key={item.path} className="flex items-center gap-x-1">
              {index === lastIndex ? (
                <span aria-current="page" className="line-clamp-1 font-semibold text-ink">{item.name}</span>
              ) : (
                <>
                  <NextLink href={item.path} className="underline underline-offset-4">{item.name}</NextLink>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(items)} />
    </>
  );
}
