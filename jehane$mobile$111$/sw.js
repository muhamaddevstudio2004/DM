const CACHE_NAME = 'mstore-mobile-4.0.0';
const ASSETS = ['./', './index.html', './login.html', './config.js?v=4.0.0', './login.css?v=4.0.0', './login.js?v=4.0.0', './demo.js?v=4.0.0', './manifest.json', './style.css?v=4.0.0', './app.js?v=4.0.0', './invoices.js?v=4.0.0', './icon_192.png', './icon_512.png'];
const LIBS = ['cdn.jsdelivr.net', 'unpkg.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
});

self.addEventListener('activate', e => {
  // تەنها کاشی ئەم ئەپە: پڕۆژەکانی تر لەسەر هەمان دۆمەینن
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('mstore-mobile-') && k !== CACHE_NAME).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

const save = (req, res) => {
  if (res && (res.status === 200 || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(CACHE_NAME).then(c => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === self.location.origin) {
    // کۆدی ئەپەکە: یەکەم جار ئینتەرنێت (هەمیشە نوێترین)، ئەگەر نەبوو کاش
    e.respondWith(fetch(e.request).then(res => save(e.request, res)).catch(() =>
      caches.match(e.request).then(c => c || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
  } else if (LIBS.includes(url.hostname)) {
    // کتێبخانەکان: کاش یەکەم جار، و لە پشتەوە نوێ دەکرێنەوە
    e.respondWith(caches.match(e.request).then(c => {
      const net = fetch(e.request).then(res => save(e.request, res));
      if (c) { net.catch(() => {}); return c; }
      return net;
    }));
  }
});
