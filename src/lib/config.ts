const DEFAULT_SITE_URL = 'https://label-lens-ai.netlify.app';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(/\/+$/, '');
export const REPOSITORY_URL = 'https://github.com/elifnurkarakoc/label-lens';
export const BRAND_NAME = 'Label Lens';
export const HISTORY_LIMIT = 50;
