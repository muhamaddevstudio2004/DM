// تەنها فایلەکانی خودی بەرنامەکە کاش دەکات: تۆڕ یەکەم جار، بێ ئینتەرنێت لە کاشەوە
const C = 'employee-v4', FILES = ['./', 'app.css', 'data.js', 'core.js', 'receipt.js', 'app.js', 'app.webmanifest', 'icon-192.png', 'fonts/Vazirmatn-arabic.woff2', 'fonts/Vazirmatn-latin.woff2', '/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('employee-') && k !== C) await caches.delete(k); await clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (u.pathname.endsWith('.woff2') || u.pathname.startsWith('/img/')) { const hit = await c.match(e.request); if (hit) return hit; }
    try {
      const r = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(no, 4000))]);
      if (r.ok && r.status === 200) c.put(e.request, r.clone());
      return r;
    } catch { return (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request); }
  })());
});
