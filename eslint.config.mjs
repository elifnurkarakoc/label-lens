import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  ...nextVitals,
  ...nextTypescript,
  { ignores: ['.next/**', '.netlify/**', 'node_modules/**', 'public/sw.js', 'next-env.d.ts', 'docs/**', 'coverage/**'] },
];

export default config;
