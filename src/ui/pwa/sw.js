// The static builder assigns a cache version from the deployed files.
// tools/ui-smoke.mjs verifies that every browser module is listed here and exists.
const CACHE_VERSION = '60280dd4a420746e0b4ad394ea9fc7bb828e55d5b280cbc2e1ef1bf39511ec9f';
const DOMAIN = ['evidence', 'vital-signs', 'tal-score', 'triage', 'bronchiolitis-pathway', 'sbo-pathway', 'airway-clearance', 'oxygen-therapy', 'discharge', 'clinical-guidance', 'clinical-signs', 'encounter-report'];
const PRECACHE = [
  './', './index.html', './styles.css', './app.js', './pages.js', './composition-root.js', './manifest.webmanifest',
  './images/images.json', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  '../../application/services/assessment-service/main.js',
  '../../infrastructure/adapters/web-storage-adapter/main.js',
  ...DOMAIN.map((d) => `../../core/domain/${d}/main.js`),
  '../../core/domain/evidence/claims-index.js'
];

if (typeof self !== 'undefined' && self.addEventListener) {
  const scope = self.registration.scope;
  const prefix = `kine-urgencia|${scope}|`;
  const cacheName = `${prefix}${CACHE_VERSION}`;
  const shell = new URL('./index.html', scope).href;
  const installRequest = (path) => new Request(new URL(path, scope), { cache: 'reload' });

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(PRECACHE.map(installRequest));
      const registry = await (await cache.match(new URL('./images/images.json', scope))).json();
      await Promise.all(registry.images.filter((image) => image.status === 'ready')
        .map((image) => cache.add(installRequest(image.path)).catch(() => null)));
      await self.skipWaiting();
    })());
  });
  self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== cacheName)
        .map((key) => caches.delete(key)));
      await self.clients.claim();
    })());
  });
  self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      const hit = await cache.match(request);
      if (hit) return hit;
      const url = new URL(request.url);
      url.search = '';
      try {
        return await fetch(request);
      } catch {
        if (request.mode === 'navigate' && (url.href === scope || url.href === shell)) {
          return await cache.match(shell) || Response.error();
        }
        return Response.error();
      }
    })());
  });
}
