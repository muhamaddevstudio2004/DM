/* Studio Academic — service worker (V5.6)
   Makes the app open fast and work without internet, without ever showing an old version:
   - the page itself: always asked from the server first; the saved copy is used only when the
     internet is off or very slow;
   - studio.js, studio-report/seminar/poster/cv/admin.js and .css (?v=…): kept after the first visit (a new version has a new address, so it is fetched fresh);
   - codes.js (?v=…): the saved copy of the same version opens at once and is refreshed in the background;
     a new version (new ?v=) is asked from the server first, and an older copy is used only offline;
   - the PDF libraries and the fonts (served from this site, /fonts/): kept after the first download;
   - everything else (Supabase, image search, AI, any upload or POST): never touched. */
"use strict";
var CORE = "sa-core-1", LIB = "sa-lib-1", FONT = "sa-font-1", KEEP = [CORE, LIB, FONT];

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { if (k.indexOf("sa-") === 0 && KEEP.indexOf(k) < 0) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).catch(function () {}));
});

function okRes(r) { return !!r && r.ok && r.status === 200 && r.type !== "opaqueredirect"; }
function put(name, key, r) { return caches.open(name).then(function (c) { return c.put(key, r); }).catch(function () {}); }
function match(name, key) { return caches.open(name).then(function (c) { return c.match(key); }).catch(function () { return undefined; }); }

/* server first; the saved copy only when the server does not answer (offline) or is very slow */
function netFirst(req, name, key, ms) {
  return new Promise(function (resolve, reject) {
    var done = false, timer = 0;
    function finish(r) { if (!done) { done = true; clearTimeout(timer); resolve(r); } }
    var net = fetch(req).then(function (r) {
      if (okRes(r)) put(name, key, r.clone());
      return r;
    });
    net.then(finish, function (err) {
      match(name, key).then(function (c) { if (c) finish(c); else if (!done) { done = true; reject(err); } });
    });
    timer = setTimeout(function () {
      match(name, key).then(function (c) { if (c) finish(c); });
    }, ms);
  });
}
/* saved copy first (addresses that never change their content) */
function cacheFirst(req, name, cleanSame) {
  return match(name, req).then(function (c) {
    if (c) return c;
    return fetch(req).then(function (r) {
      if (okRes(r)) {
        var cp = r.clone();
        caches.open(name).then(function (cache) {
          return cache.put(req, cp).then(function () {
            if (!cleanSame) return;
            /* only the newest copy of each studio file is kept */
            var u = new URL(req.url);
            return cache.keys().then(function (ks) {
              return Promise.all(ks.map(function (k) { var x = new URL(k.url); if (x.pathname === u.pathname && x.search !== u.search) return cache.delete(k); }));
            });
          });
        }).catch(function () {});
      }
      return r;
    });
  });
}
/* the saved copy at once, refreshed in the background for next time */
function swr(req, name) {
  return match(name, req).then(function (c) {
    var net = fetch(req).then(function (r) { if (okRes(r) || r.type === "opaque") put(name, req, r.clone()); return r; });
    if (c) { net.catch(function () {}); return c; }
    return net;
  });
}

/* codes.js: the same version opens at once from the saved copy (refreshed in the background for next time);
   a version not saved yet comes from the server, and the last saved copy is used only when the server does not answer */
function codesJs(req, key) {
  return match(CORE, req).then(function (c) {
    var net = fetch(req).then(function (r) {
      if (okRes(r)) {
        var a = r.clone(), b = r.clone();
        caches.open(CORE).then(function (cache) {
          return cache.keys().then(function (ks) {
            var u = new URL(req.url);
            return Promise.all(ks.map(function (k) { var x = new URL(k.url); if (x.pathname === u.pathname && x.search && x.search !== u.search) return cache.delete(k); }));
          }).then(function () { return Promise.all([cache.put(req, a), cache.put(key, b)]); });
        }).catch(function () {});
      }
      return r;
    });
    if (c) { net.catch(function () {}); return c; }
    return new Promise(function (resolve, reject) {
      var done = false;
      function finish(r) { if (!done) { done = true; clearTimeout(t); resolve(r); } }
      var t = setTimeout(function () { match(CORE, key).then(function (o) { if (o) finish(o); }); }, 3500);
      net.then(finish, function (err) { match(CORE, key).then(function (o) { if (o) finish(o); else if (!done) { done = true; clearTimeout(t); reject(err); } }); });
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u;
  try { u = new URL(req.url); } catch (x) { return; }
  if (u.origin === self.location.origin) {
    if (req.mode === "navigate") {
      e.respondWith(netFirst(req, CORE, new Request(u.origin + u.pathname), 2500));
      return;
    }
    var p = u.pathname;
    if (/\/studio(-report|-seminar|-poster|-cv|-admin)?\.(js|css)$/.test(p) && /[?&]v=/.test(u.search)) { e.respondWith(cacheFirst(req, CORE, true)); return; }
    if (/\/codes\.js$/.test(p)) { e.respondWith(codesJs(req, new Request(u.origin + p))); return; }
    if (/\/AcademicReportBuilder\/fonts\/[^\/]+\.(woff2|css)$/.test(p)) { e.respondWith(cacheFirst(req, FONT, false)); return; }
    if (/\/(manifest\.json|icon[^\/]*\.png|apple-touch-icon[^\/]*\.png)$/.test(p)) { e.respondWith(swr(req, CORE)); return; }
    return;
  }
  if (u.hostname === "cdnjs.cloudflare.com" && /\/ajax\/libs\/(jspdf|html2canvas)\/\d/.test(u.pathname)) { e.respondWith(cacheFirst(req, LIB, false)); return; }
  if (u.hostname === "fonts.gstatic.com") { e.respondWith(cacheFirst(req, FONT, false)); return; }
  if (u.hostname === "fonts.googleapis.com") { e.respondWith(swr(req, FONT)); return; }
});
