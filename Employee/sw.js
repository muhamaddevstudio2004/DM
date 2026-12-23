// هەموو فایلەکان پێکەوە دادەگیرێن و پێکەوە دەگۆڕدرێن، بۆیە هەرگیز وەشانی کۆن و نوێ تێکەڵ نابن.
// بۆ هەر گۆڕانکارییەک لە فایلەکان، ژمارەی V زیاد بکە.
const V = 11, C = 'employee-v' + V, IMG = 'employee-img2';
const FILES = ['./', 'app.css', 'data.js', 'films.js', 'core.js', 'receipt.js', 'app.js', 'app.webmanifest', 'setup.sql', 'icon-192.png', 'icon-180.png', 'fonts/Vazirmatn-arabic.woff2', 'fonts/Vazirmatn-latin.woff2', '/icon-192.png'];
const abs = f => new URL(f, self.location).href;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  await Promise.all(FILES.map(async f => { const r = await fetch(abs(f) + '?v=' + V, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(abs(f), r); }));
})()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('employee-') && k !== C && k !== IMG) await caches.delete(k); await clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp4')) return; // ڤیدیۆ ڕاستەوخۆ لە تۆڕەوە
  const home = new URL('./', self.location).pathname;
  e.respondWith((async () => {
    const page = e.request.mode === 'navigate' && (u.pathname === home || u.pathname === home + 'index.html');
    const hit = await (await caches.open(C)).match(page ? abs('./') : e.request, { ignoreSearch: true });
    if (hit) return hit;
    if (!u.pathname.startsWith('/img/') && !u.pathname.endsWith('.jpg')) return fetch(e.request);
    const c = await caches.open(IMG), old = await c.match(e.request); if (old) return old;
    const r = await fetch(e.request); if (r.status === 200) c.put(e.request, r.clone()); return r;
  })());
});
