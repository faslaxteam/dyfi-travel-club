const STATIC = 'dyfi-static-v1';
const PAGES = 'dyfi-pages-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function put(cacheName, req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(cacheName).then((c) => c.put(req, copy));
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Trip photos from Supabase Storage: cache after first view
  if (url.hostname.endsWith('.supabase.co') && url.pathname.includes('/storage/v1/object/public/')) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => put(STATIC, req, res))));
    return;
  }

  if (url.origin !== location.origin) return;
  const p = url.pathname;

  // Never cache private or admin pages
  if (p.startsWith('/admin') || p.startsWith('/auth') || p.startsWith('/booking') || p.startsWith('/api')) return;

  // Public pages: network first, fall back to the last viewed copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => put(PAGES, req, res))
        .catch(() => caches.match(req).then((r) => r || caches.match('/'))),
    );
    return;
  }

  if (/^\/(_next\/static|icons|fonts|logo)\//.test(p)) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => put(STATIC, req, res))));
  }
});