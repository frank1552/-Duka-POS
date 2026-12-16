// App shell is cached so the app opens with no connection.
// Static files: stale-while-revalidate. /api calls always go to the network.
const V = 'duka-mxq41hlp';
const SHELL = ["/","/icon.svg","/index.html","/js/config/countries.js","/js/db.js","/js/export.js","/js/i18n/en.js","/js/i18n/es.js","/js/i18n/fr.js","/js/i18n/index.js","/js/i18n/pt.js","/js/i18n/sw.js","/js/main.js","/js/money.js","/js/receipt.js","/js/scan.js","/js/state.js","/js/sync.js","/js/utils.js","/js/views/credit.js","/js/views/report.js","/js/views/sell.js","/js/views/settings.js","/js/views/stock.js","/manifest.webmanifest","/styles.css"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api')) return;
  e.respondWith(caches.open(V).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => cached);
    return cached || fresh;
  }));
});
