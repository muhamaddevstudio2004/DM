// کاشی ئەپ: لاپەڕە و وێنەکان دەستبەجێ لە ئامێرەوە دێن و لە پشتەوە نوێ دەبنەوە.
// هەرگیز داتای داتابەیس (داواکاری، نرخ، چوونەژوورەوە) کاش ناکات.
const SHELL = 'manaqish-shell-v2', IMAGES = 'manaqish-img-v1', MAX_IMAGES = 150;
const BASE = new URL('./', self.location).pathname;

self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.add(new Request('./', { cache: 'reload' })))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('manaqish-') && k !== SHELL && k !== IMAGES) await caches.delete(k);
  await self.clients.claim();
})()));

const get = url => fetch(url, { mode: 'cors', credentials: 'omit' });

async function cacheFirst(name, req) {
  const c = await caches.open(name), hit = await c.match(req.url);
  if (hit) return hit;
  let res;
  try { res = await get(req.url); } catch (e) { return fetch(req); }
  if (res.ok) {
    try {
      await c.put(req.url, res.clone());
      if (name === IMAGES) { const k = await c.keys(); for (const old of k.slice(0, Math.max(0, k.length - MAX_IMAGES))) await c.delete(old); }
    } catch (e) { /* شوێن نەماوە */ }
  }
  return res;
}
async function staleWhileRevalidate(e, key, load) {
  const c = await caches.open(SHELL), hit = await c.match(key);
  const fresh = load().then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
  if (!hit) return fresh;
  e.waitUntil(fresh.catch(() => {}));
  return hit;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    // تەنها لاپەڕەی مینۆ؛ داشبۆرد هەمیشە ڕاستەوخۆ لە تۆڕەوە دێت
    if (req.mode === 'navigate' && (u.pathname === BASE || u.pathname === BASE + 'index.html'))
      e.respondWith(staleWhileRevalidate(e, BASE, () => fetch(BASE, { cache: 'no-cache' })));
    return;
  }
  if (u.pathname.includes('/storage/v1/object/public/menu-images/')) return e.respondWith(cacheFirst(IMAGES, req));
  if (u.hostname === 'fonts.gstatic.com' || u.hostname === 'cdn.jsdelivr.net') return e.respondWith(cacheFirst(SHELL, req));
  if (u.hostname === 'fonts.googleapis.com') return e.respondWith(staleWhileRevalidate(e, req.url, () => get(req.url)));
});
