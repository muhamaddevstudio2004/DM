/* مینۆ لەسەر مۆبایل دەهێڵێتەوە، بۆ هێڵی خاو و بێ ئینتەرنێت.
   پەڕە و کۆد: دەستبەجێ لە مۆبایلەکەوە، و لە پشتەوە نوێ دەبنەوە بۆ جاری داهاتوو. وەشانی نوێ تەنها کاتێک جێی کۆنەکە دەگرێتەوە کە هەموو فایلەکانی گەیشتبن.
   وێنە و فۆنت: دەستبەجێ لە مۆبایلەکەوە. نرخ و ناوەکان لێرە هەڵناگیرێن: js/boot.js هەمیشە داوای نوێترین دەکات و کۆپی دوایین جار دەهێڵێتەوە. */
const CACHE = 'menu-' + SLUG + '-1', DAY = 864e5, PANEL = SLUG === 'panel', SCOPE = new URL('./', self.location).href, SHARED = new URL('/menu-app/', self.location).href;
const PHOTOS = 'https://ofhecgnugfphvripfapj.supabase.co/storage/v1/object/public/menu/';
const CODE = ['base', 'intro', 'stage', 'info', 'burger', 'menu', 'contact', 'picks'].map(f => 'css/' + f + '.css').concat(['page', 'text', 'deal', 'app', 'picks', 'stage', 'list', 'burger', 'intro', 'preload'].map(f => 'js/' + f + '.js'));
const START = PANEL ? [SCOPE] : [SCOPE, SHARED + 'js/boot.js', SHARED + 'js/shell.js'];
const plain = u => u.split(/[?#]/)[0].replace(/index\.html$/, '');
const mine = u => u.startsWith(SCOPE) || u.startsWith(SHARED) || u.startsWith(PHOTOS) || PANEL && u.startsWith(self.location.origin) && /\/img\/brand\/[^/]+$/.test(u);
const cors = u => u.startsWith(PHOTOS) ? { mode: 'cors', credentials: 'omit' } : {};
const box = () => caches.open(CACHE);
const save = async (key, res) => { if (res && res.ok && res.status === 200) await (await box()).put(key, res.clone()); return res };
const find = async key => (await box()).match(key);

/* فایلەکانی کە پەڕەیەک پێویستی پێیانە: یەکەم ئەوان، پاشان خودی پەڕەکە */
async function keepWhole(key, res) {
  const c = await box(), text = await res.clone().text(), v = /var V = (\d+)/.exec(text);
  const need = v ? CODE.map(f => SHARED + f + '?v=' + v[1]) : [...text.matchAll(/(?:src|href)="([^"]+\?v=\d+)"/g)].map(m => new URL(m[1], key).href).filter(mine);
  for (const u of need) if (!await c.match(u)) { const r = await fetch(u); if (!r.ok) throw Error(u); await c.put(u, r) }
  await c.put(key, res);
}
const renew = async key => { const r = await fetch(key, { cache: 'no-cache' }); if (r.ok) await keepWhole(key, r.clone()); return r };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.all(START.map(u => fetch(u).then(r => r.ok && keepWhole(u, r)))).catch(() => {})) });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('menu-' + SLUG + '-') && n !== CACHE || n.startsWith(SLUG + '-')) await caches.delete(n);
  await self.clients.claim();
})()));
/* پەڕەکە دەڵێت چی بەکارهێناوە؛ ئەوەی هێشتا لێرە نییە زیاد دەکرێت */
self.addEventListener('message', e => {
  const list = (e.data && e.data.keep || []).filter(u => mine(u) && !START.includes(plain(u)) && !/\.mp4/.test(u)).slice(0, 400);
  e.waitUntil((async () => { const c = await box(); for (const u of list) try { if (!await c.match(u)) await save(u, await fetch(u, cors(u))) } catch {} })());
});
self.addEventListener('fetch', e => {
  const req = e.request, url = req.url;
  if (req.method !== 'GET' || req.headers.has('range') || /\.mp4$/.test(url) || !mine(url) || (!PANEL && url.startsWith(SHARED + 'panel/'))) return;
  const page = req.mode === 'navigate' || /\/js\/(boot|shell)\.js$/.test(url), key = page ? plain(url) : url;
  if (page) {
    const net = fetch(url, { cache: 'no-cache' }); e.waitUntil(net.then(r => r.ok && keepWhole(key, r.clone())).catch(() => {}));
    e.respondWith((async () => {
      const hit = await find(key); if (!hit) return (await net).clone();
      return PANEL ? Promise.race([net.then(r => r.ok ? r.clone() : hit, () => hit), new Promise(r => setTimeout(r, 1500, hit))]) : hit;
    })());
    return;
  }
  const photo = url.startsWith(PHOTOS), fixed = photo || /\?v=\d+$/.test(url) || /\.woff2$/.test(url);
  if (fixed || /\.(webp|svg|png|jpg|wasm)(\?|$)/.test(url)) {
    e.respondWith(find(url).then(hit => {
      if (!hit) return fetch(photo ? url : req, cors(url)).then(r => save(url, r));
      if (!fixed && Date.now() - Date.parse(hit.headers.get('date') || 0) > DAY) e.waitUntil(fetch(url, { cache: 'no-cache' }).then(r => save(url, r)).catch(() => {}));
      return hit;
    }));
    return;
  }
  e.respondWith(fetch(req).then(r => save(url, r)).catch(async x => { const hit = await find(url); if (hit) return hit; throw x }));      // menu.json
});
