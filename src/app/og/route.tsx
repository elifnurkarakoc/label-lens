import { ImageResponse } from 'next/og';
import { BRAND_NAME } from '@/lib/config';
import { OG_IMAGE_SIZE } from '@/lib/seo/og';

const PAPER = '#fbf8f1';
const INK = '#1b1a17';
const MUTED = '#57534a';
const CACHE_SECONDS = 60 * 60 * 24 * 7;
const TAGLINES: Record<string, string> = { tr: 'İçerik Dedektifi', en: 'Ingredient Detective' };

async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(cssUrl)).text();
    const fontUrl = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!fontUrl) return null;
    const response = await fetch(fontUrl);
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

function readParam(params: URLSearchParams, key: string, maxLength: number): string {
  return (params.get(key) ?? '').slice(0, maxLength);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const locale = params.get('locale') === 'en' ? 'en' : 'tr';
  const upper = (value: string) => value.toLocaleUpperCase(locale);
  const rawTitle = readParam(params, 'title', 120) || BRAND_NAME;
  const title = params.get('kind') === 'product' ? rawTitle : upper(rawTitle);
  const subtitle = readParam(params, 'subtitle', 120);
  const kicker = upper(readParam(params, 'kicker', 40));
  const tagline = upper(TAGLINES[locale] ?? '');
  const brand = upper(BRAND_NAME);
  const titleSize = title.length > 48 ? 64 : title.length > 20 ? 84 : 104;

  const displayText = `${brand}${title}`;
  const bodyText = `${tagline}${kicker}${subtitle}0123456789`;
  const [displayFont, bodyFont] = await Promise.all([
    loadGoogleFont('Barlow Condensed', 800, displayText),
    loadGoogleFont('Inter', 600, bodyText),
  ]);
  const fonts = [
    ...(displayFont ? [{ name: 'Display', data: displayFont, weight: 800 as const, style: 'normal' as const }] : []),
    ...(bodyFont ? [{ name: 'Body', data: bodyFont, weight: 600 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: PAPER, padding: 40 }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            border: `6px solid ${INK}`,
            borderRadius: 12,
            padding: '36px 48px',
            color: INK,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Display', fontSize: 64, fontWeight: 800, letterSpacing: -1 }}>{brand}</span>
            <span style={{ fontFamily: 'Body', fontSize: 28, color: MUTED, letterSpacing: 4 }}>{tagline}</span>
          </div>
          <div style={{ height: 16, background: INK, marginTop: 12, marginBottom: 28 }} />
          {kicker && (
            <span style={{ fontFamily: 'Body', fontSize: 30, color: MUTED, letterSpacing: 4 }}>{kicker}</span>
          )}
          <span
            style={{
              fontFamily: 'Display',
              fontSize: titleSize,
              fontWeight: 800,
              lineHeight: 0.95,
              marginTop: 8,
            }}
          >
            {title}
          </span>
          {subtitle && <span style={{ fontFamily: 'Body', fontSize: 36, marginTop: 20 }}>{subtitle}</span>}
          <div style={{ flex: 1, minHeight: 24 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ height: 3, background: INK }} />
            <div style={{ height: 3, background: INK, width: '70%' }} />
            <div style={{ height: 3, background: INK, width: '45%' }} />
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: fonts.length > 0 ? fonts : undefined,
      headers: { 'Cache-Control': `public, max-age=${CACHE_SECONDS}, s-maxage=${CACHE_SECONDS}, immutable` },
    },
  );
}
