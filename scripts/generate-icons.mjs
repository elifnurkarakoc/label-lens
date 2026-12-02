import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { ImageResponse } from 'next/og.js';

const ICON_DIR = new URL('../public/icons/', import.meta.url);
const PUBLIC_DIR = new URL('../public/', import.meta.url);
const BACKGROUND = '#1b1a17';

async function renderPng(svgDataUrl, size, padding) {
  const inner = size - padding * 2;
  const element = createElement(
    'div',
    { style: { width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', background: padding ? BACKGROUND : 'transparent' } },
    createElement('img', { src: svgDataUrl, width: inner, height: inner }),
  );
  const response = new ImageResponse(element, { width: size, height: size });
  return Buffer.from(await response.arrayBuffer());
}

function buildIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size, 0);
  entry.writeUInt8(size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(header.length + entry.length, 12);
  return Buffer.concat([header, entry, png]);
}

const svg = await readFile(new URL('icon.svg', ICON_DIR));
const dataUrl = `data:image/svg+xml;base64,${svg.toString('base64')}`;

const outputs = [
  ['icon-192.png', 192, 0],
  ['icon-512.png', 512, 0],
  ['icon-maskable-512.png', 512, 56],
  ['apple-touch-icon.png', 180, 12],
];

for (const [name, size, padding] of outputs) {
  await writeFile(new URL(name, ICON_DIR), await renderPng(dataUrl, size, padding));
}
await writeFile(new URL('favicon.ico', PUBLIC_DIR), buildIco(await renderPng(dataUrl, 32, 0), 32));
console.log('icons generated');
