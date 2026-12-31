/* بنەما هاوبەشەکان: زمان، ئامادەکردنی مینۆ، پەیوەندی و ڕەفتاری ئەپ */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);   // هیچ ناوێک نابێت بە کۆد
const money = n => n.toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const themeColor = $('meta[name=theme-color]');
/* ڕەنگی سەرەوەی وێبگەڕ. سافاری نوێ (iOS 26) سەیری theme-color ناکات: ڕەنگی توخمێکی جێگیر لە لێواری سەرەوە وەردەگرێت، بۆیە هێڵێکی باریکی هەمان ڕەنگ دادەنێین */
const tint = CSS.supports('-webkit-touch-callout', 'none') ? document.body.appendChild(Object.assign(document.createElement('div'), { id: 'tint' })) : null;
function tintTop(c) { if (themeColor.content !== c) themeColor.content = c; if (tint) tint.style.backgroundColor = c }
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
const COLORS = DATA.theme, PALETTE = paletteOf(COLORS), NIGHT = PALETTE.night;
const inkFor = hex => light(hex) > .3 ? PALETTE.ink : '#ffffff';

/* «ئەمڕۆ نەماوە»: ڕۆژەکە لە 5ی بەیانی دەگۆڕێت، بۆیە بەیانی خۆی دەگەڕێتەوە */
const workday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baghdad' }).format(Date.now() - 5 * 36e5);
const onMenu = m => !(m.hide || (m.off && m.off >= workday()));

/* هەموو خواردنەکان لە یەک ڕیزدا، لەگەڵ بەشەکەیان */
let CATS = DATA.cats.map(c => ({ ...c, items: c.items.filter(onMenu) })).filter(c => c.items.length);
if (!CATS.length) CATS = DATA.cats.filter(c => c.items.length);
const make = (m, bg) => { const prices = [].concat(m.price); return { ...m, name: three(m.name), bg, fg: inkFor(bg), prices, labels: sizeNames(m), scale: m.scale || 1,
  round: m.shape === 'round', tall: m.shape === 'tall', kind: m.shape === 'round' ? 'round' : 'flat' } };
const DISHES = CATS.flatMap((c, cat) => c.items.map((m, i) => ({ ...make(m, COLORS[m.color] || COLORS[0]), cat, ord: i })));
/* ───── ئۆفەرەکان: یەکەم لەسەر شانۆ و لە لیستدا. نرخی کۆن هەمیشە نرخی ڕاستەقینەی مینۆکەیە.
   ئەگەر کاتەکەی بەسەرچوو، یان خواردنێکی ناوی ئەمڕۆ نەمابوو، خۆی دیار نامێنێت ───── */
const DEALS = (DATA.offers || []).map(o => readOffer(o, id => DISHES.find(m => m.id === id), workday())).filter(d => !d.why).map(d => {
  const deal = { was: d.was, till: d.till, save: d.save, tag: d.o.kind === 'pack' ? TEXT.pack : d.off > 0 ? Array(3).fill(`-${d.off}%`) : TEXT.offer };
  return d.o.kind === 'cut' ? { ...d.m, also: d.m.cat, prices: d.now, deal } : { ...make({ ...d.o, name: d.name }, COLORS[d.o.color] || COLORS[0]), pack: true, inside: d.inside, deal };
});
if (DEALS.length) CATS = [{ id: 'offers', name: TEXT.offers, items: DEALS, deals: true }, ...CATS];
const shift = DEALS.length ? 1 : 0, taken = new Set(DEALS.filter(m => m.also !== undefined).map(m => m.id));
/* هەر خواردنێک یەک جار لەسەر شانۆیە؛ ئەوەی داشکانی هەیە دێتە پێشەوە و لە لیستدا لە بەشی خۆیشی دەمێنێتەوە */
const ITEMS = [...DEALS.map(m => ({ ...m, cat: 0, ...(m.also === undefined ? {} : { also: m.also + 1 }) })), ...DISHES.filter(m => !taken.has(m.id)).map(m => ({ ...m, cat: m.cat + shift }))];
const inCat = k => ITEMS.map((m, i) => [m, i]).filter(([m]) => m.cat === k || m.also === k).sort(([a], [b]) => k || !shift ? a.ord - b.ord : 0);
CATS.forEach(c => c.name = three(c.name));
const FIRST = CATS.map((c, i) => inCat(i)[0][1]);
const SHOW_TABS = CATS.length > 2, BURGER = DATA.options?.burger !== false, VIDEO = DATA.options?.video !== false;
const PLATE = ENGINE + 'img/food/plate.svg';                 // نیشانەی چاوەڕوانی
const food = m => imageURL(m.img, 'l'), small = m => imageURL(m.img, 's'), thumb = m => imageURL(m.img, 't');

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
  const h = document.documentElement; if (code === 'en') h.classList.add('has-en'); h.lang = ['ckb', 'ar-IQ', 'en'][state.lang]; h.dir = state.rtl ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('[data-label]').forEach(e => e.setAttribute('aria-label', t(e.dataset.label)));
  updateOpen(); if (state.ready) buildList(); refreshStage();
}

/* کراوەیە یان داخراوە، بە کاتی هەولێر */
const minutes = hm => hm.split(':').reduce((h, m) => h * 60 + +m, 0);
function updateOpen() {
  if (!$('#state')) return;
  const now = minutes(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Baghdad' }).format(new Date));
  const open = minutes(place.open), close = minutes(place.close), yes = open === close || (close > open ? now >= open && now < close : now >= open || now < close), e = $('#state');
  e.textContent = t(yes ? 'open' : 'closed'); e.classList.toggle('yes', yes);
}
setInterval(updateOpen, 60000);

/* پەیوەندی: ئەوەی بەتاڵ بێت دیار نابێت */
$('#rowlist').insertAdjacentHTML('afterbegin', place.phones.map(n => `<li><span class="ic"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 2.8 9.4 2l2.1 5-2.2 1.9a13 13 0 0 0 5.8 5.8L17 12.5l5 2.1-.8 2.8c-.4 1.5-1.7 2.6-3.3 2.6C10.2 20 4 13.8 4 6.1c0-1.6 1.1-2.9 2.6-3.3z"/></svg></span><div><small data-t="phone"></small><strong class="num${n.length > 13 ? ' long' : ''}"><bdi dir="ltr">${esc(n)}</bdi></strong></div><a class="btn" href="${esc(telOf(n))}" data-t="call"></a></li>`).join(''));
const facebook = /^https:\/\/(www\.|m\.|web\.)?facebook\.com\/[^\s"<>]+$/i.test(place.facebook || '') ? place.facebook : '';
if (place.tiktok) {
  document.querySelectorAll('[data-tiktok]').forEach(a => a.href = 'https://www.tiktok.com/@' + place.tiktok);
  $('#tiktok .at').textContent = '@' + place.tiktok; $('#tiktok .at').style.setProperty('--len', Math.max(9, place.tiktok.length + 1));
  if (facebook) $('#tiktok .tkin').insertAdjacentHTML('beforeend', `<a class="btn" data-t="facebookOpen" href="${esc(facebook)}" target="_blank" rel="noopener noreferrer"></a>`);
} else if (facebook) {      // تەنها فەیسبووک: هەمان بەش، بە نیشانە و ڕەنگی فەیسبووک
  $('#tiktok').classList.add('fb'); document.querySelectorAll('[data-tiktok]').forEach(a => a.href = facebook); $('#quick .tt').textContent = 'Facebook';
  Object.assign($('#tiktok .tk'), { alt: 'Facebook' }).dataset.src = ENGINE + 'img/brand/facebook.webp';
  $('#tiktok h2').dataset.t = 'facebook'; $('#tiktok .at').dataset.t = 'slogan1'; $('#tiktok .btn').dataset.t = 'facebookOpen';
} else { $('#quick .tt').remove(); $('#tiktok').classList.add('bare') }
if (/^https:\/\//.test(place.map)) $('#maplink').href = place.map; else $('#maplink').remove();
if (!place.street[0] && !$('#maplink')) $('#place').remove();
if (!place.phones.length) $('#tocontact').remove();
if (place.anytime) $('#state').closest('li').remove();      // هێشتا کاتی کارکردن نەزانراوە
if (!BURGER) $('#open').hidden = true;
/* لۆگۆ و دوو خواردنی لێواری کۆتایی */
document.querySelectorAll('img.logo,#home img').forEach(i => { const u = logoURL(DATA); if (i.getAttribute('src') !== u) i.src = u });
/* لە کۆتاییدا دادەبەزن (preload.js)، بۆ ئەوەی ڕێگا لە خواردنەکان نەگرن */
function edgePictures() { const one = ITEMS.find(m => m.round) || ITEMS[0], two = ITEMS.find(m => !m.round && !m.tall && m !== one) || ITEMS[ITEMS.length - 1]; for (const [q, m] of [['.peek.one', one], ['.peek.two', two]]) { const i = $(q); if (!i.src) i.src = food(m) } const t = $('.tk'); if (t && !t.src) t.src = t.dataset.src }

/* «Developed» سێ جار لەسەر یەک: دەرگای پەنێل. پاراستنی ڕاستەقینە لە چوونەژوورەوەکەیە، نەک لێرە */
{ let n = 0, last = 0; $('#credit span').addEventListener('click', e => { n = e.timeStamp - last < 700 ? n + 1 : 1; last = e.timeStamp; if (n === 3 && !PREVIEW) location.href = ENGINE + 'panel/?r=' + SLUG }) }

/* ئامار: تەنها ژمارە، بێ هیچ زانیارییەکی کەسی */
const seen = new Set(), told = new Set(); let dwell;
const quiet = PREVIEW || store.get('menu-staff') === true;
const report = body => { if (!quiet) fetch(SB + '/rest/v1/rpc/hit', { method: 'POST', keepalive: true, headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ s: SLUG, ...body }) }).catch(() => {}) };
function looked(m) { clearTimeout(dwell); dwell = setTimeout(() => state.busy || scrollY > innerHeight / 2 || seen.add(m.id), 1200) }
let counted = false;
function countVisit() { if (counted) return; counted = true; const k = 'menu-day:' + SLUG, d = workday(), fresh = store.get(k) !== d; store.set(k, d); report({ fresh }) }
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; const now = [...seen].filter(i => !told.has(i)).slice(0, 60); now.forEach(i => told.add(i)); if (now.length) report({ seen: now }) });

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
