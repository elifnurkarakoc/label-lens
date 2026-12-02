export type OgImageKind = 'product' | 'guide' | 'site';

export type OgImageParams = {
  kind: OgImageKind;
  title: string;
  subtitle?: string;
  kicker?: string;
  locale: string;
};

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export function ogImagePath(params: OgImageParams): string {
  const search = new URLSearchParams();
  search.set('kind', params.kind);
  search.set('title', params.title.slice(0, 120));
  search.set('locale', params.locale);
  if (params.subtitle) search.set('subtitle', params.subtitle.slice(0, 120));
  if (params.kicker) search.set('kicker', params.kicker.slice(0, 40));
  return `/og?${search.toString()}`;
}
