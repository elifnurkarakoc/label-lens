import { Barlow_Condensed, Inter, JetBrains_Mono } from 'next/font/google';

export const displayFont = Barlow_Condensed({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-display-family',
});

export const bodyFont = Inter({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-body-family',
});

export const monoFont = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600'],
  display: 'swap',
  variable: '--font-mono-family',
});

export const fontVariables = [displayFont.variable, bodyFont.variable, monoFont.variable].join(' ');
