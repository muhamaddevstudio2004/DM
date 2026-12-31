/* بنەما هاوبەشەکان: زمان، ئامادەکردنی مینۆ، پەیوەندی و ڕەفتاری ئەپ */
const $ = s => document.querySelector(s);
/* ئەگەر پەڕەیەکی کۆنی هەڵگیراو لەگەڵ کۆدی نوێ کرایەوە (چەند خولەکی یەکەمی دوای نوێکردنەوە)، پەڕەکە دەگەیەنێتە ئێستا */
if (!$('#sky')) {
  const sky = document.createElement('div'); sky.id = 'sky'; $('#ca').replaceWith(sky); $('#cb').remove(); $('#tabs')?.remove();
  $('#all').innerHTML = '<span class="tx"><strong data-t="all"></strong><small></small></span><span class="go"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5v15M5.5 13l6.5 6.5 6.5-6.5"/></svg></span>';
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/info.css?v=6' }));
}
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);   // هیچ ناوێک نابێت بە کۆد
const money = n => n.toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const themeColor = $('meta[name=theme-color]');
/* بارکەری وێنەکان: ئەگەر هێڵ پچڕا، خۆی دووبارە هەوڵ دەداتەوە */
const kept = new Map(), got = new Set(), coming = new Map();
function load(url) {
  if (got.has(url)) return Promise.resolve(true); if (coming.has(url)) return coming.get(url);
  const job = new Promise(done => {
    const go = n => { const m = new Image; m.onload = () => { kept.set(url, m); got.add(url); done(true) }; m.onerror = () => n < 6 ? setTimeout(go, Math.min(8000, 700 * 2 ** n), n + 1) : done(false); m.src = url };
    go(0);
  }).finally(() => coming.delete(url));
  coming.set(url, job); return job;
}
/* مۆبایلی لاواز یان دۆخی پاشەکەوتکردنی داتا */
const saver = !!navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
let lite = saver || (navigator.deviceMemory || 8) <= 3;
const state = { lang: 0, rtl: true, busy: true };
const t = k => TEXT[k][state.lang];
const smooth = calm ? 'instant' : 'smooth';

/* ڕەنگی نووسین خۆی هەڵدەبژێردرێت بەپێی تاریکی باکگراوندەکە */
function inkFor(hex) {
  const [r, g, b] = [1, 3, 5].map(i => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 });
  return .2126 * r + .7152 * g + .0722 * b > .3 ? '#3c2213' : '#ffffff';
}

/* هەموو خواردنەکان لە یەک ڕیزدا، لەگەڵ بەشەکەیان */
const CATS = MENU.filter(c => c.items.length);
const ITEMS = CATS.flatMap((c, cat) => c.items.map(m => {
  const bg = m.color || c.color, prices = [].concat(m.price);
  return { ...m, cat, bg, fg: inkFor(bg), prices, labels: m.sizes || TEXT.sizes.slice(-prices.length), scale: m.scale || 1,
    kind: m.round ? 'round' : 'flat' };
}));
const FIRST = CATS.map((c, i) => ITEMS.findIndex(m => m.cat === i));
const SHOW_TABS = CATS.length > 2;
const PLATE = 'img/food/plate.svg';                 // نیشانەی چاوەڕوانی
const file = m => encodeURIComponent(m.img), food = m => `img/food/${file(m)}.webp`, small = m => `img/food/sm/${file(m)}.webp`, thumb = m => `img/food/thumb/${file(m)}.webp`;

/* وێنەی لیست: نیشانەی چاوەڕوانی، پاشان بچووک (هەمان وێنەی شانۆ، بۆیە بێ داگرتنی زیادە)، پاشان ڕوون */
function fill(i, m, best) {
  const set = (u, sm) => { i.src = u; i.classList.remove('wait'); i.classList.toggle('sm', sm) };
  if (best && got.has(best)) return set(best, false);
  let done = false;
  load(small(m)).then(ok => { if (!done) ok ? set(small(m), true) : best || set(PLATE, false) });
  if (best) load(best).then(ok => { if (ok) { done = true; set(best, false) } });
}
const tabsHTML = active => CATS.map((c, i) => `<button data-cat="${i}" aria-current="${i === active}">${esc(c.name[state.lang])}</button>`).join('');
/* تابی چالاک دیاری دەکات و دەیهێنێتە ناوەڕاستی هێڵەکە */
function markTab(bar, i) {
  if (bar.hidden) return;
  for (const b of bar.children) b.setAttribute('aria-current', +b.dataset.cat === i);
  const b = bar.children[i]; if (!b) return;
  const r = b.getBoundingClientRect(), R = bar.getBoundingClientRect();
  bar.scrollBy({ left: r.left + r.width / 2 - R.left - R.width / 2, behavior: smooth });
}

function setLanguage(code) {
  state.lang = ['ku', 'ar', 'en'].indexOf(code); state.rtl = state.lang < 2;
  const h = document.documentElement; h.lang = ['ckb', 'ar-IQ', 'en'][state.lang]; h.dir = state.rtl ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('[data-label]').forEach(e => e.setAttribute('aria-label', t(e.dataset.label)));
  updateOpen(); if (state.ready) buildList(); refreshStage();
}

/* کراوەیە یان داخراوە، بە کاتی هەولێر */
function updateOpen() {
  const h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: CONFIG.timeZone }).format(new Date);
  const { open, close } = CONFIG.hours, yes = close > open ? h >= open && h < close : h >= open || h < close, e = $('#state');
  e.textContent = t(yes ? 'open' : 'closed'); e.classList.toggle('yes', yes);
}
setInterval(updateOpen, 60000);

/* زانیاری پەیوەندی لە config.js ـەوە */
document.querySelectorAll('[data-phone]').forEach(li => {
  const n = CONFIG.phones[li.dataset.phone]; if (!n) return li.remove();
  li.querySelector('bdi').textContent = n; li.querySelector('a').href = 'tel:+964' + n.replace(/\D/g, '').replace(/^0/, '');
});
document.querySelectorAll('[data-tiktok]').forEach(a => a.href = 'https://www.tiktok.com/@' + CONFIG.tiktok);
$('#tiktok .at').textContent = '@' + CONFIG.tiktok;
$('#maplink').href = CONFIG.map;

/* وەک ئەپ: بێ سکرۆڵی زیادە لە سەرەوە و خوارەوە، بێ دیاریکردنی نووسین */
let touchX = 0, touchY = 0;
addEventListener('touchstart', e => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY }, { passive: true });
/* مۆبایلی نوێ خۆی ئەمە بە CSS دەکات (overscroll-behavior)، بۆیە سکرۆڵ خێرا دەمێنێتەوە */
if (!CSS.supports('overscroll-behavior', 'none')) addEventListener('touchmove', e => {
  if (e.touches.length > 1 || !e.cancelable) return;
  const dx = e.touches[0].clientX - touchX, dy = e.touches[0].clientY - touchY;
  if (Math.abs(dy) < Math.abs(dx)) return;
  if (state.busy || (dy > 0 && scrollY <= 0) || (dy < 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1)) e.preventDefault();
}, { passive: false });
for (const n of ['contextmenu', 'selectstart', 'dragstart']) addEventListener(n, e => e.preventDefault());
