/* یەکەم فایل، لە <head>: ڕەنگەکان، شێوازەکان و زانیاری مینۆکە ئامادە دەکات.
   هەموو خواردنگەکان هەمان ئەم کۆدە بەکاردەهێنن؛ هەر یەکەیان تەنها فۆڵدەرێکی بچووکی هەیە.
   V لە هەموو نوێکردنەوەیەکی کۆددا یەک زیاد بکە. */
var V = 15, SB = 'https://ofhecgnugfphvripfapj.supabase.co', KEY = 'sb_publishable_IqUQU18Em6HtuB7f8fpIDg_WHXxNzqt';
var ENGINE = document.currentScript.src.replace(/js\/boot\.js.*$/, ''), HTML = document.documentElement;
/* پیشاندانی پەنێل (panel/preview.html) هەمان کۆدە، بەڵام زانیاری بڵاونەکراوە لە مۆبایلی خاوەنکارەوە دەخوێنێتەوە */
var OPEN = 'open' in HTML.dataset;      // menu-app/open: لینکی خواردنگەیەک کە فۆڵدەرەکەی هێشتا دروست نەبووە
var PREVIEW = !HTML.dataset.slug && !OPEN, SLUG = HTML.dataset.slug || (/[?&]r=([a-z0-9-]+)/.exec(location.search) || [])[1], LOOK, DATA;
var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }, drop: function (k) { try { localStorage.removeItem(k) } catch (e) {} } };

/* ───── ڕەنگەکان: چوار ڕەنگی خواردنگەکە، ئەوانی تر لێیانەوە دروست دەبن ───── */
function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) }) }
function mix(a, b, k) { a = rgb(a); b = rgb(b); return '#' + a.map(function (x, i) { return Math.round(x + (b[i] - x) * k).toString(16).padStart(2, '0') }).join('') }
function light(h) { var c = rgb(h).map(function (c) { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4) }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] }
function paletteOf(t) {
  var ink = t[2]; for (var i = 0; i < 12 && light(ink) > .045; i++) ink = mix(ink, '#000000', .2);      // نووسین هەمیشە بە ڕوونی دەخوێنرێتەوە
  var on = function (h) { return light(h) > .3 ? ink : '#ffffff' };
  return { orange: t[0], teal: t[1], amber: t[3], ink: ink, night: mix(ink, '#000000', .5), paper: mix(t[0], '#ffffff', .93), 'on-orange': on(t[0]), 'on-teal': on(t[1]), 'on-amber': on(t[3]) };
}
function useTheme(t) {
  var p = paletteOf(t); for (var k in p) HTML.style.setProperty('--' + k, p[k]);
  document.querySelector('meta[name=theme-color]').content = t[1]; return p;
}
/* وێنە: lib/ ـیەکان لەگەڵ کۆدەکەن، ئەوانی تر خاوەنکار بارکردوون */
function imageURL(ref, size) {
  if (/^lib\//.test(ref)) return ENGINE + 'img/food/' + { l: '', s: 'sm/', b: 'soft/', t: 'thumb/' }[size] + ref.slice(4) + '.webp';
  return SB + '/storage/v1/object/public/menu/' + ref + (size ? '/' + size + '.webp' : '');
}
var logoURL = function (d) { return /^lib\//.test(d.logo) ? ENGINE + 'img/brand/' + d.logo.slice(4) + '.svg' : d.logo ? imageURL(d.logo) : d._logo || HTML.dataset.logo };

/* ستایل و ڤیدیۆی هەر خواردنگەیەک (options):
   look: '' فاست فوود، 'grill' ڕێستۆرانت و کەبابخانە (css/grill.css)
   intro: ڤیدیۆی سەرەتا کە گەشەپێدەر باری کردووە. ئەگەر نەبوو، media (فۆڵدەرێک لە media/) یان ڤیدیۆی ئامادەی ستایلەکە */
var FILMS = { kebab: 28 };      // ئامادەکراوەکان، و ژمارەی وێنەکانی بەشی سکرۆڵ
var lookOf = function (o) { o = o || {}; var g = o.look === 'grill' || !o.look && o.media === 'kebab', own = /^[0-9a-f-]{36}\/[a-z0-9]{6,20}$/;
  return { look: g ? 'grill' : '', media: FILMS[o.media] ? o.media : g ? 'kebab' : '', intro: own.test(o.intro || '') ? o.intro : '', scroll: own.test(o.scroll || '') && o.frames >= 8 && o.frames <= 60 ? o.scroll : '' } };
var PUBLIC = SB + '/storage/v1/object/public/';
var introFile = function (k, poster) { return LOOK.intro ? PUBLIC + (poster ? 'menu/' + LOOK.intro + '/p.webp' : 'films/' + LOOK.intro + '.mp4') : ENGINE + (LOOK.media ? 'media/' + LOOK.media : 'video') + '/intro-' + k + (poster ? '.webp' : '.mp4') };
/* ڕووی یەکەم: لە دوایین سەردانەوە، یان لەوەی لە فۆڵدەرەکەدا نووسراوە */
(function () {
  var D = HTML.dataset, draft = PREVIEW && store.get('menu-draft:' + SLUG); if (draft) { LOOK = { name: draft.name, slogan: draft.slogan, theme: draft.theme, video: false, logo: logoURL(draft), films: lookOf(draft.options) } }
  var own = { name: [D.name], slogan: [D.slogan], theme: D.theme.split(','), video: D.video !== '0', logo: D.logo, films: lookOf({ look: D.look, media: D.media, intro: D.intro }) };
  LOOK = LOOK || (!PREVIEW && store.get('menu-look:' + SLUG)) || own; useTheme(LOOK.theme);
  var css = ['base', 'intro', 'stage', 'info', 'burger', 'menu', 'contact', 'picks'].map(function (f) { return '<link rel="stylesheet" href="' + ENGINE + 'css/' + f + '.css?v=' + V + '">' }).join('');
  var f = LOOK.films || own.films; LOOK.look = f.look; LOOK.media = f.media; LOOK.intro = f.intro;
  if (LOOK.look) css += '<link rel="stylesheet" href="' + ENGINE + 'css/' + LOOK.look + '.css?v=' + V + '">';
  var pre = SCRIPTS().concat(ENGINE + 'js/page.js?v=' + V).map(function (u) { return '<link rel="preload" as="script" href="' + u + '">' }).join('');
  document.write(css + pre);
})();
function SCRIPTS() { return ['text', 'deal', 'app', 'picks', 'stage', 'list', 'burger', 'intro', 'preload'].map(function (f) { return ENGINE + 'js/' + f + '.js?v=' + V }) }

/* هێڵی خراپ: شێوازێک کە نەهات دووبارە هەوڵی بۆ دەدرێتەوە */
addEventListener('error', function (e) {
  var l = e.target; if (!l || l.tagName !== 'LINK' || l.rel !== 'stylesheet') return; var n = +(l.dataset.n || 0); if (n > 6) return;
  setTimeout(function () { var k = document.createElement('link'); k.rel = 'stylesheet'; k.href = l.href; k.dataset.n = n + 1; l.after(k); l.remove() }, 500 * Math.pow(1.7, n));
}, true);
function script(u, n) {
  return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = function () { s.remove(); n > 7 ? no() : setTimeout(function () { script(u, (n || 0) + 1).then(ok, no) }, Math.min(6000, 500 * Math.pow(1.7, n || 0))) }; document.head.append(s) });
}

/* ───── زانیاری مینۆ: ئینتەرنێت ← دوایین سەردان ← کۆپی ناو فۆڵدەرەکە ───── */
var EARLY = null, tapped, whenTapped = new Promise(function (r) { tapped = r });
var wait = function (ms, v) { return new Promise(function (r) { setTimeout(r, ms, v) }) };
var menuReady = (async function () {
  if (PREVIEW) return store.get('menu-draft:' + SLUG);
  var saved = store.get('menu-data:' + SLUG), state = 'none';
  var net = fetch(SB + '/rest/v1/rpc/menu?s=' + SLUG, { headers: { apikey: KEY } }).then(function (r) { if (!r.ok) throw r.status; return r.json() }).then(function (j) {
    state = j && j.status || 'gone';
    if (state === 'active' && j.data && j.data.cats) { store.set('menu-data:' + SLUG, j.data); return j.data }
    if (state === 'active') throw 0;
    store.drop('menu-data:' + SLUG); return { off: state, phones: (j && j.phones) || [] };
  });
  net.catch(function () {});
  /* چاوەڕێی نوێترین نرخ دەکات؛ تەنها ئەگەر هێڵ خراپ بوو، ئەوەی هەڵگیراوە بەکاردێت */
  var copy = OPEN || saved ? null : wait(2000).then(function () { return fetch('menu.json') }).then(function (r) { return r.ok ? r.json() : null }).catch(function () {});      // لە پشتەوە ئامادە دەکرێت ئەگەر هێڵ خاو بوو
  var d = await Promise.race([net, whenTapped.then(function () { return wait(saved ? 700 : 1500) }), wait(saved ? 3500 : 6000)]).catch(function () {});
  if (d) return d;
  if (saved && saved.cats) return saved;
  d = copy && await copy; if (d && d.cats) return d;
  if (!OPEN) try { d = await (await fetch('menu.json')).json() } catch (e) {}
  return d && d.cats ? d : net;                       // بێ هیچ کۆپییەک: چاوەڕێی ئینتەرنێت دەکات
})();
menuReady.then(function (d) {
  if (!d) return;
  if (d.off) return closedPage(d);
  DATA = d; useTheme(d.theme);
  /* ستایلەکە لە دوایین سەردانەوە گۆڕدراوە، یان ئەمە یەکەم سەردانە */
  var f = lookOf(d.options), old = document.querySelector('link[href*="/css/grill.css"]');
  if (f.look && !old) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = ENGINE + 'css/' + f.look + '.css?v=' + V; document.head.append(l) } else if (!f.look && old) old.remove();
  LOOK.look = f.look; LOOK.media = f.media; LOOK.intro = f.intro;
  if (!PREVIEW) store.set('menu-look:' + SLUG, { name: d.name, slogan: d.slogan, theme: d.theme, video: !d.options || d.options.video !== false, films: lookOf(d.options), logo: new URL(logoURL(d), location.href).href });
  var go = async function () { for (var u of SCRIPTS()) await script(u) };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
}, function () { var e = document.querySelector('#langs'); if (e) e.classList.add('offline') });

/* خواردنگەکە ڕاگیراوە یان نەماوە */
function closedPage(d) {
  store.drop('menu-look:' + SLUG);
  var show = function () {
    var v = document.querySelector('#intro video'); if (v) v.remove();
    var l = document.querySelector('#langs'), box = document.createElement('div'); box.id = 'closed';
    [['ckb', 'ئەم مینۆیە ئێستا بەردەست نییە'], ['ar', 'هذا المنيو مو متوفر هسه'], ['en', 'This menu is not available right now']].forEach(function (x) { var p = document.createElement('p'); p.lang = x[0]; p.dir = x[0] === 'en' ? 'ltr' : 'rtl'; p.textContent = x[1]; box.append(p) });
    d.phones.forEach(function (n) { var a = document.createElement('a'); a.href = telOf(n); a.dir = 'ltr'; a.textContent = n; box.append(a) });
    l.replaceWith(box);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', show) : show();
}
function telOf(n) { var k = String(n).replace(/[^\d+]/g, ''); return 'tel:' + (k[0] === '+' ? k : '+964' + k.replace(/^00964|^964|^0/, '')) }
