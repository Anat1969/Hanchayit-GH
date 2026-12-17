// שירות עבודה: דף מהרשת (עם גיבוי מהמטמון), נכסים ותמונות מהמטמון.
const V = 'hanchayit-v1';
const ROOT = new URL('./', self.location).href;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.add(ROOT)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((x) => { const c = x.clone(); caches.open(V).then((k) => k.put(ROOT, c)); return x; }).catch(() => caches.match(ROOT)));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((x) => { if (x.ok) { const c = x.clone(); caches.open(V).then((k) => k.put(r, c)); } return x; })));
});
