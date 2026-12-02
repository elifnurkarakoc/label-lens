const CACHE_VERSION = 'v1';
const SHELL_CACHE = `label-lens-shell-${CACHE_VERSION}`;
const STATIC_CACHE = `label-lens-static-${CACHE_VERSION}`;
const PAGE_CACHE = `label-lens-pages-${CACHE_VERSION}`;
const LOCALES = ['tr', 'en'];
const DEFAULT_LOCALE = 'tr';
const SHELL_URLS = [
  ...LOCALES.map((locale) => `/${locale}`),
  ...LOCALES.map((locale) => `/manifests/${locale}`),
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/favicon.ico',
];
const STATIC_ASSET_PATTERN = /\/_next\/static\/[^"'\s)]+/g;
const MAX_PAGE_ENTRIES = 60;

async function collectShellAssets(cache) {
  const assets = new Set();
  for (const locale of LOCALES) {
    const response = await cache.match(`/${locale}`);
    if (!response) continue;
    const html = await response.clone().text();
    for (const match of html.matchAll(STATIC_ASSET_PATTERN)) assets.add(match[0]);
  }
  return [...assets];
}

async function precacheShell() {
  const shell = await caches.open(SHELL_CACHE);
  await shell.addAll(SHELL_URLS);
  const assets = await collectShellAssets(shell);
  const staticCache = await caches.open(STATIC_CACHE);
  await Promise.allSettled(assets.map((asset) => staticCache.add(asset)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  const current = new Set([SHELL_CACHE, STATIC_CACHE, PAGE_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !current.has(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

function localeFromPath(pathname) {
  const segment = pathname.split('/')[1];
  return LOCALES.includes(segment) ? segment : DEFAULT_LOCALE;
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - maxEntries)).map((key) => cache.delete(key)));
}

async function networkFirstPage(request) {
  try {
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') {
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(request, response.clone());
      void trimCache(PAGE_CACHE, MAX_PAGE_ENTRIES);
    }
    return response;
  } catch (error) {
    const cached = (await caches.match(request)) ?? (await caches.match(`/${localeFromPath(new URL(request.url).pathname)}`));
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) void cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached ?? network;
}

function isRscRequest(request, url) {
  return request.headers.get('RSC') === '1' || url.searchParams.has('_rsc');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isRscRequest(request, url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
    return;
  }
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }
  if (url.pathname.startsWith('/icons/') || url.pathname.startsWith('/manifests/') || url.pathname === '/favicon.ico') {
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
  }
});
