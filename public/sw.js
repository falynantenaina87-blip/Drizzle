/* Frame's offline adapter. No API response or optional archive is cached. */
const CACHE = 'frame-offline-v2';
const CORE = ['/', '/images/aura-artwork.jpg', '/icon.svg', '/icon-192.png', '/icon-512.png', '/manifest.webmanifest'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('frame-offline-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_ASSETS') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const urls = event.data.assets.filter(url => { const parsed = new URL(url, self.location.origin); return parsed.origin === self.location.origin && !parsed.pathname.startsWith('/api/'); });
    await cache.addAll([...new Set(urls)]);
    event.source?.postMessage({ type: 'OFFLINE_READY' });
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.searchParams.has('_rsc')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request, {ignoreSearch: event.request.mode === 'navigate'});
    if (event.request.mode === 'navigate') {
      if (!self.navigator.onLine && cached) return cached;
      try {
        const response = await fetch(event.request);
        if (response.ok) { await cache.put('/', response.clone()); return response; }
        return cached || response;
      } catch { return cached || await cache.match('/') || Response.error(); }
    }
    if (cached) return cached;
    try { const response = await fetch(event.request); if (response.ok && (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/images/'))) await cache.put(event.request, response.clone()); return response; }
    catch { return Response.error(); }
  })());
});
