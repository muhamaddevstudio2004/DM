/* Linkbio service worker: keeps the app files on the phone so pages open fast,
   even with slow internet. Live data (Supabase API, login) is never stored here. */
const CACHE = 'linkbio-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('linkbio-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

const keep = res => res && (res.ok || res.type === 'opaque');
async function cacheFirst(req) {
  const c = await caches.open(CACHE), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (keep(res)) c.put(req, res.clone()).catch(() => {});
  return res;
}
async function fresh(req, ms) {
  /* newest from the internet, but if it is slow use the saved copy */
  const c = await caches.open(CACHE);
  /* ask the server if there is a newer copy (GitHub otherwise keeps an old one for 10 minutes) */
  const net = fetch(req, { cache: 'no-cache' }).then(res => { if (keep(res)) c.put(req, res.clone()).catch(() => {}); return res; });
  const saved = await c.match(req);
  if (!saved) return net;
  const slow = new Promise(r => setTimeout(() => r(saved), ms));
  return Promise.race([net.catch(() => saved), slow]);
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  const own = u.origin === location.origin && u.pathname.startsWith('/Linkbio/');
  /* Supabase: only public photos are kept (their links change when the photo changes) */
  if (u.hostname.endsWith('.supabase.co')) {
    if (u.pathname.startsWith('/storage/v1/object/public/avatars/') && u.searchParams.has('v')) e.respondWith(cacheFirst(r));
    return;
  }
  if (u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'i.ytimg.com') return e.respondWith(cacheFirst(r));
  if (!own) return;
  if (r.mode === 'navigate') return e.respondWith(fresh(r, 2500));
  if (u.searchParams.has('v') || /\.(png|ico|webmanifest)$/.test(u.pathname)) return e.respondWith(cacheFirst(r));
  e.respondWith(fresh(r, 2500));
});
