/* هەڵگرتنی فایلەکان لەسەر مۆبایل، بۆ کردنەوەی خێرا لە جاری دووەم.
   کۆد: هەمیشە نوێترین لە ئینتەرنێتەوە، تەنها ئەگەر هێڵ نەبوو یان خاو بوو ئەوەی هەڵگیراوە.
   وێنە و فۆنت: دەستبەجێ لە مۆبایلەکەوە. نرخ و ناوەکان لێرە هەڵناگیرێن (js/boot.js خۆی دەیکات). */
const CACHE = 'menu-' + SLUG + '-1', DAY = 864e5, SCOPE = new URL('./', self.location).href, SHARED = new URL('../menu-app/', self.location).href;
const PHOTOS = 'https://ofhecgnugfphvripfapj.supabase.co/storage/v1/object/public/menu/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('menu-' + SLUG + '-') && n !== CACHE || n.startsWith(SLUG + '-')).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const save = async (req, res) => { if (res && (res.ok || res.type === 'opaque')) await (await caches.open(CACHE)).put(req, res.clone()); return res };
const find = async req => (await caches.open(CACHE)).match(req);
self.addEventListener('fetch', e => {
  const req = e.request, url = req.url;
  if (req.method !== 'GET' || req.headers.has('range') || /\.mp4$/.test(url) || /\/panel\//.test(url)) return;
  const font = /^https:\/\/fonts\.(gstatic|googleapis)\.com\//.test(url), photo = url.startsWith(PHOTOS);
  if (!font && !photo && !url.startsWith(SCOPE) && !url.startsWith(SHARED)) return;
  if (font || photo || /\.(webp|svg|png|jpg)(\?|$)/.test(url)) {
    e.respondWith(find(req).then(hit => {
      if (!hit) return (photo ? fetch(url, { mode: 'cors', credentials: 'omit' }) : fetch(req)).then(r => save(req, r));
      const age = Date.now() - Date.parse(hit.headers.get('date') || 0);
      if (!font && !photo && age > DAY) e.waitUntil(fetch(req, { cache: 'no-cache' }).then(r => save(req, r)).catch(() => {}));      // وێنەی بارکراو هەرگیز ناگۆڕێت: وێنەی نوێ ناوێکی نوێی هەیە
      return hit;
    }));
    return;
  }
  const net = fetch(url, { cache: 'no-cache' }).then(r => save(req, r));
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const hit = await find(req); if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(r, 2500, hit))]);
  })());
});
