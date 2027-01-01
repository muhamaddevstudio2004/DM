/* پەنێلەکە هەرگیز لەناو وێبێکی تردا ناکرێتەوە، بۆ ئەوەی کەس بە فێڵ دوگمەکانی پێ لێنەدات */
if (window.top !== window.self) { document.body.textContent = ''; throw new Error('framed') }
/* ئامرازە هاوبەشەکانی پەنێل */
const $ = (s, e = document) => e.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const params = new URLSearchParams(location.search), hash = new URLSearchParams(location.hash.slice(1));
const SLUG = /^[a-z0-9][a-z0-9-]{1,30}$/.test(params.get('r') || '') ? params.get('r') : '';
const APP = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;      // لە ئایکۆنی سەر شاشەوە کراوەتەوە
const ENGINE = new URL('../', location.href).href, SITE = new URL('../../', location.href).href;
const keep = {
  get(k, box = localStorage) { try { return JSON.parse(box.getItem(k)) } catch { return null } },
  set(k, v, box = localStorage) { try { box.setItem(k, JSON.stringify(v)); return true } catch { return false } },
  drop(k, box = localStorage) { try { box.removeItem(k) } catch {} }
};
const copyOf = x => JSON.parse(JSON.stringify(x)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const newId = (n = 10) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const number = n => Number(n).toLocaleString('en-US');
const money = p => [].concat(p).map(number).join(' / ');
/* ژمارەی کوردی و عەرەبی دەبنە 0–9 */
const digits = s => String(s).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776);
const priceOf = s => { const d = digits(s).replace(/\D/g, ''); return d ? +d : NaN };
const day = (d = new Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baghdad' }).format(d);
const workday = () => day(new Date(Date.now() - 5 * 36e5));
const when = t => { const d = new Date(t), T = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baghdad', hour: '2-digit', minute: '2-digit' }).format(d), n = Math.round((Date.parse(day()) - Date.parse(day(d))) / 864e5); return n === 0 ? `ئەمڕۆ ${T}` : n === 1 ? `دوێنێ ${T}` : `${day(d)} ${T}` };
const size = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(b ? 1 : 0, Math.round(b / 1024)) + ' KB';

/* ───── ڕەنگ: هەمان یاسای js/boot.js ───── */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { a = rgb(a); b = rgb(b); return hex(a.map((x, i) => x + (b[i] - x) * k)) };
const light = h => { const c = rgb(h).map(c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] };
const inkOf = t => { let k = t[2]; for (let i = 0; i < 12 && light(k) > .045; i++) k = mix(k, '#000000', .2); return k };
const onColor = (h, t) => light(h) > .3 ? inkOf(t) : '#ffffff';
function useTheme(t) { const s = document.documentElement.style, k = inkOf(t); for (const [n, v] of Object.entries({ hot: t[0], main: t[1], ink: k, night: mix(k, '#000000', .5), 'on-hot': onColor(t[0], t), 'on-main': onColor(t[1], t) })) s.setProperty('--' + n, v); t.forEach((c, i) => s.setProperty('--c' + i, c)); $('meta[name=theme-color]').content = mix(k, '#000000', .5) }

/* ستایلی خواردنگە: '' فاست فوود، 'grill' ڕێستۆرانت */
const lookOf = o => o?.look === 'grill' || !o?.look && o?.media === 'kebab' ? 'grill' : '';
const lookClass = k => document.documentElement.classList.toggle('grill', k === 'grill');

/* ───── ئایکۆن ───── */
const ICON = {
  back: 'm9 5 7 7-7 7', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6 6 18', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', food: 'M4 11a8 8 0 0 1 16 0zM3.5 14.5h17M5 18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2', info: 'M4 10.5 12 4l8 6.5V20h-5.5v-5h-5v5H4z', stats: 'M5 20v-7M12 20V5M19 20v-10', more: 'M12 7v5.3l3.4 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', link: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1-1', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2', camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 10.2a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6', undo: 'M8 5 4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3', share: 'M12 15V4M8 7.5 12 3.5l4 4M7 11H5v9.5h14V11h-2', tag: 'M4 4h8l8.5 8.5-8 8L4 12zM8.2 8.2h.01', out: 'M14 4h5v16h-5M4 12h10M10 8l4 4-4 4', key: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11 12.2 20 4M16.5 7.2l3 3', film: 'M3.5 6h12v12h-12zM15.5 10.5l5-3v9l-5-3'
};
const icon = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

/* ───── نامەی کورت، و پەنجەرەی خوارەوە ───── */
let toastT;
function toast(text, act, run) {
  const e = $('#toast'); clearTimeout(toastT); e.innerHTML = `<span>${esc(text)}</span>${act ? `<button>${esc(act)}</button>` : ''}`; e.classList.add('on');
  const top = [...document.querySelectorAll('dialog[open]')].pop(); (top || document.body).append(e);
  if (act) $('button', e).onclick = () => { e.classList.remove('on'); run() };
  toastT = setTimeout(() => e.classList.remove('on'), act ? 7000 : 3200);
}
/* پەنجەرە: open(html, ready) → دایەلۆگ. داخستن بە ✕، بە Escape، یان بە دەستلێدان لە دەرەوەی */
function sheet(title, html, cls = '') {
  $('#toast').classList.remove('on'); const d = document.createElement('dialog'); d.className = 'sheet ' + cls;
  d.innerHTML = `<header><h2>${esc(title)}</h2><button class="round" data-close aria-label="داخستن">${icon('close')}</button></header><div class="body">${html}</div>`;
  document.body.append(d); d.showModal(); if (net.off) net.raise(); guard(); pull(d); document.documentElement.classList.add('still');
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close() });
  d.addEventListener('close', () => { const t = $('#toast', d); if (t) document.body.append(t); d.remove(); if (!$('dialog[open]')) document.documentElement.classList.remove('still') });
  return d;
}
/* گەڕانەوەی مۆبایل (دوگمە یان ڕاکێشان لە لێوارەوە): پەنجەرەکە دادەخات، نەک ئەپەکە */
let guarded = false;
function guard() { if (!guarded) { guarded = true; history.pushState({ g: 1 }, '') } }
addEventListener('popstate', () => { guarded = false; const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) { d.close(); if ($('dialog[open]')) guard(); return } if (window.stepBack?.()) return });
/* ڕاکێشانی پەنجەرە بۆ خوارەوە دایدەخات */
function pull(d) {
  const h = $('header', d); let y0 = null, y = 0;
  h.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; y = 0; d.style.transition = 'none' }, { passive: true });
  h.addEventListener('touchmove', e => { if (y0 === null) return; y = Math.max(0, e.touches[0].clientY - y0); d.style.transform = `translateY(${y}px)` }, { passive: true });
  h.addEventListener('touchend', () => { y0 = null; d.style.transition = 'transform .22s'; if (y > 90) { d.style.transform = 'translateY(100%)'; setTimeout(() => d.close(), 180) } else d.style.transform = '' });
}
function ask(title, text, yes, danger) {
  return new Promise(done => {
    const d = sheet(title, `<p class="say">${esc(text)}</p><div class="two"><button class="big ${danger ? 'danger' : 'go'}" data-yes>${esc(yes)}</button><button class="big soft" data-close>نەخێر</button></div>`, 'small');
    let ok = false; $('[data-yes]', d).onclick = () => { ok = true; d.close() }; d.addEventListener('close', () => done(ok));
  });
}
/* دوگمە تا کارەکە تەواو دەبێت قفڵ دەبێت */
async function busy(b, job) {
  if (b.disabled) return; b.disabled = true; b.classList.add('busy');
  try { return await job() } catch (e) { toast(sayError(e)) } finally { b.disabled = false; b.classList.remove('busy') }
}
async function copyText(t) { try { await navigator.clipboard.writeText(t) } catch { const a = document.createElement('textarea'); a.value = t; ($('dialog[open]:last-of-type') || document.body).append(a); a.select(); document.execCommand('copy'); a.remove() } }
function download(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000) }

const ERRORS = {
  offline: 'ئینتەرنێت نییە. کە گەڕایەوە دووبارە هەوڵ بدەرەوە', slow: 'هێڵی ئینتەرنێت زۆر خاوە. دووبارە هەوڵ بدەرەوە', invalid_credentials: 'وشەی نهێنی هەڵەیە', over_request_rate_limit: 'زۆر هەوڵت دا. پێنج خولەک چاوەڕێ بکە', mfa_verification_failed: 'کۆدەکە هەڵەیە. کۆدی نوێ بنووسە',
  same_password: 'ئەمە هەمان وشەی نهێنی کۆنە', weak_password: 'وشەی نهێنی لاوازە: لانیکەم 10 پیت، و ناوی خواردنگەکەی تێدا نەبێت', bad_link: 'ئەم لینکە بەکارهاتووە یان بەسەرچووە', bad_email: 'ئیمەیڵەکە دروست نییە', email_exists: 'ئەم ئیمەیڵە پێشتر هەیە',
  not_allowed: 'مۆڵەتت نییە. دووبارە بچۆرە ژوورەوە', signed_out: 'دووبارە بچۆرە ژوورەوە', changed_elsewhere: 'مینۆکە لە شوێنێکی تر گۆڕدراوە', bad_price: 'نرخێک دروست نییە', bad_item_name: 'خواردنێک ناوی کوردی نییە', bad_image: 'وێنەیەک دروست نییە', bad_contact: 'ژمارە، نەخشە یان کاتێک دروست نییە', bad_name: 'ناوی خواردنگەکە دروست نییە', bad_cats: 'بەشێک ناوی نییە', bad_font: 'ئەم فۆنتە بەکار نایەت. فایلێکی TTF یان OTF هەڵبژێرە کە پیتە کوردییەکانی هەبێت', bad_offer: 'ئۆفەرێک دروست نییە: نرخەکەی دەبێت لە نرخی ئاسایی کەمتر بێت', no_items: 'لانیکەم یەک خواردن پێویستە',
  folder_taken: 'ئەم لینکە پێشتر بەکارهاتووە. ناوێکی تر بنووسە', bad_folder: 'لینک دەبێت دوو وشەی ئینگلیزی بێت بە - لە نێوانیان، وەک Kawa-Kebab', name_differs: 'ناوەکە وەک خۆی نەنووسرا'
};
const sayError = e => ERRORS[e?.code] || ERRORS[e?.message] || (console.error(e), 'سەرکەوتوو نەبوو. دووبارە هەوڵ بدەرەوە');

/* ───── وەک ئەپ لەسەر شاشەی مۆبایل ───── */
{ const l = document.createElement('link'); l.rel = 'manifest'; l.href = SLUG ? `../apps/${SLUG}.webmanifest` : 'dev.webmanifest'; document.head.append(l) }
function appIcon(url, name) { let l = $('link[rel=apple-touch-icon]'); if (!l) { l = document.createElement('link'); l.rel = 'apple-touch-icon'; document.head.append(l) } l.href = url; let m = $('meta[name=apple-mobile-web-app-title]'); if (!m) { m = document.createElement('meta'); m.name = 'apple-mobile-web-app-title'; document.head.append(m) } m.content = name }
let installer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e });
async function installSheet() {
  if (installer) { const p = installer; installer = null; p.prompt(); return }
  const ios = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document;
  sheet('بیخە سەر شاشەی مۆبایل', `<p class="say">وەک ئەپێک دەکرێتەوە: بە ئایکۆنی خۆی، بێ هێڵی ناونیشان.</p><ol class="steps">${ios ? '<li>لە خوارەوەی Safari دوگمەی <b dir="ltr">•••</b> لێبدە، پاشان <b dir="ltr">Share</b>.</li><li><b dir="ltr">Add to Home Screen</b> هەڵبژێرە.</li><li><b dir="ltr">Add</b> لێبدە.</li>' : '<li>لە سەرەوەی وێبگەڕەکە دوگمەی <b dir="ltr">⋮</b> لێبدە.</li><li><b dir="ltr">Add to Home screen</b> یان <b dir="ltr">Install app</b> هەڵبژێرە.</li>'}</ol><p class="hint">یەکەم جار لەناو ئەپەکە دووبارە پاسۆردەکەت دەنووسیت. دوای ئەوە پێویست ناکات.</p><div class="stick"><button class="big go" data-close>باشە</button></div>`);
}
const installCard = () => APP || keep.get('menu-app-later') ? '' : `<div class="install"><button data-do="install"><strong>وەک ئەپ بەکاریبهێنە</strong><span>بیخە سەر شاشەی مۆبایلەکەت</span></button><button class="round" data-do="later" aria-label="داخستن">${icon('close', 18)}</button></div>`;
for (const n of ['contextmenu', 'dragstart']) addEventListener(n, e => { if (!e.target.closest('input,textarea,pre,.link-box')) e.preventDefault() });
