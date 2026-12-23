'use strict';
const ICON = {
  film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8.500 6 3.500-6 3.500z"/>',
  cust: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.800 3.500 2.700 3.500 5.500"/>', fees: '<path d="M20 11a8 8 0 0 0-14.500-3.500L3 10M3 4v6h6M4 13a8 8 0 0 0 14.500 3.500L21 14M21 20v-6h-6"/>',
  home: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>', sys: '<rect x="3" y="4" width="18" height="6" rx="1.500"/><rect x="3" y="14" width="18" height="6" rx="1.500"/><path d="M17 7h.01M17 17h.01"/>',
  rec: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>', ord: '<path d="M4 5h16v12H9l-5 4z"/><path d="M8 9h8M8 13h5"/>',
  price: '<path d="M3 12V4h8l10 10-8 8z"/><path d="M7.500 8.500h.01"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  show: '<path d="M3 5h18v11H3zM12 16v4M8 20h8"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', open: '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>',
  dash: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', wa: '<path d="M4 20l1.300-4A8 8 0 1 1 8 18.800z"/><path d="M9 9c0 3 3 6 6 6"/>',
  pin: '<path d="M9 3h6l-1 7 4 4H6l4-4zM12 14v7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.700 3 3 7 3s7-1.300 7-3V6M5 12c0 1.700 3 3 7 3s7-1.300 7-3"/>',
  del: '<path d="M9 5H4M20 5H9l7 7-7 7h11zM12 9l3 3-3 3" style="display:none"/><path d="M8 6h13v12H8l-5-6zM12 10l4 4M16 10l-4 4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', down: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', print: '<path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
};
const i = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const TABS = [['home', 'سەرەتا'], ['sys', 'سیستەمەکان'], ['rec', 'وەسڵ'], ['ord', 'داواکاری'], ['price', 'نرخەکان']];
const STATUS = { new: 'نوێ', talk: 'گفتوگۆ', work: 'کاری لەسەرە', done: 'تەواوبوو', no: 'نەکرا' };
const PAY = ['کاش', 'FIB', 'FastPay', 'ZainCash', 'هیتر'];
const MONTHS = ['کانوونی دووەم', 'شوبات', 'ئازار', 'نیسان', 'ئایار', 'حوزەیران', 'تەممووز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم'];
const V = { tab: 'home', q: '', sysKind: '', recF: 'all', ordF: 'open', priceG: 'sys', cart: new Set(), usd: false, kiosk: false, kKind: '', kPrice: false };
const H = {}; // دۆخی سێرڤەرەکان
let F = null, shot = null, toastT;

const app = $('#app'), dlg = $('#sheet');
const toast = t => { const e = $('#toast'); e.textContent = t; if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); clearTimeout(toastT); toastT = setTimeout(() => e.hidePopover(), 3200); };
const sysAll = () => Vault.list('systems').sort((a, b) => !!b.pin - !!a.pin || (a.ord ?? a.u) - (b.ord ?? b.u) || 0);
const prices = g => Vault.list('prices').filter(p => !g || p.g === g).sort((a, b) => (a.n ?? 999) - (b.n ?? 999) || a.u - b.u);
const recs = () => Vault.list('receipts').sort((a, b) => b.date.localeCompare(a.date) || b.no.localeCompare(a.no));
const ords = () => Vault.list('orders').sort((a, b) => b.at - a.at);
const rate = () => Vault.set.rate || RATE_DEFAULT;
const show = n => V.usd ? cash(Math.round(n / rate()), 'USD') : cash(n);
const btn = (a, icon, label, cls = '', data = '') => `<button type="button" class="b ${cls}" data-a="${a}" ${data}>${icon ? i(icon) : ''}${label}</button>`;
const link = (url, icon, label, cls = '') => `<a class="b ${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon ? i(icon) : ''}${label}</a>`;
const field = (f, label, o = {}) => `<label class="f ${o.cls || ''}"><span>${label}</span>${o.area ? `<textarea data-f="${f}" rows="${o.area}" placeholder="${esc(o.ph || '')}">${esc(F[f])}</textarea>`
  : o.opts ? `<select data-f="${f}">${o.opts.map(([v, t]) => `<option value="${esc(v)}" ${String(F[f] ?? '') === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`
  : `<input data-f="${f}" type="${o.type || 'text'}" ${o.mode ? `inputmode="${o.mode}"` : ''} ${o.list ? `list="${o.list}"` : ''} ${o.dir ? `dir="${o.dir}"` : ''} autocomplete="off" placeholder="${esc(o.ph || '')}" value="${esc(o.money ? (F[f] ? nf.format(F[f]) : '') : F[f])}" ${o.money ? 'data-money' : ''}>`}</label>`;
const check = (f, label) => `<label class="ck"><input type="checkbox" data-f="${f}" ${F[f] ? 'checked' : ''}><span>${label}</span></label>`;

// ═══ دامەزراندن وەک ئەپ ═══
const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (!dlg.open && Vault.state) render(); });
addEventListener('appinstalled', () => { installEvt = null; toast('ئەپەکە لەسەر شاشەکەت دانرا'); if (Vault.state && !dlg.open) render(); });
const canInstall = () => !isApp() && (installEvt || isIOS || /Android/.test(navigator.userAgent));
const hasData = () => Vault.state && (Vault.list('receipts').length || Vault.list('orders').length);
function installView() {
  F = null; const ios = `<ol class="steps"><li>لە <b>Safari</b> بیکەرەوە. لەناو ئینستاگرام یان ئەپی تر کار ناکات.</li><li>دوگمەی <b>Share</b> ${i('share')} دابگرە. ئەگەر نەتبینی، لەناو دوگمەی ••• ـە.</li><li><b>Add to Home Screen</b> هەڵبژێرە، پاشان <b>Add</b>.</li></ol>`,
    and = `<ol class="steps"><li>لە <b>Chrome</b> بیکەرەوە.</li><li>لە سەرەوە دوگمەی ⋮ دابگرە.</li><li><b>Install app</b> یان <b>Add to Home screen</b> هەڵبژێرە.</li></ol>`;
  sheet('بیکە بە ئەپ', `${isIOS ? ios : and}${isIOS ? `<p class="say">${hasData() ? '<b>پێشتر باکئەپ دابگرە.</b> لە ئایفۆن ئەپی سەر شاشە شوێنی داتای جیایە لە Safari. دوای دامەزراندن «باکئەپم هەیە» دابگرە، داتاکەت دەگەڕێتەوە.' : 'سەرەتا دایمەزرێنە، پاشان لەناو ئەپەکەدا کۆد و پینکۆد دابنێ.'}</p>` : ''}`, isIOS && hasData() ? btn('backup', 'down', 'باکئەپ دابگرە', 'pri wide') : installEvt ? btn('install', 'down', 'ئێستا دایمەزرێنە', 'pri wide') : '');
}

const segs = (names, panes) => `<div class="seg" role="tablist">${names.map((t, n) => `<button type="button" role="tab" data-a="seg" data-n="${n}" aria-selected="${!n}">${t}</button>`).join('')}</div><div class="panes">${panes.map((p, n) => `<div class="pane" role="tabpanel" ${n ? 'hidden' : ''}>${p}</div>`).join('')}</div>`;

// ═══ قوفڵ ═══
let pinBuf = '', pinFirst = '', pinBad = 0, pinWait = 0, pinBusy = false, pinDone = null;
function pinView(title, sub, foot = '') {
  return `<div class="lock"><img src="icon-192.png" width="72" height="72" alt=""><h1>${title}</h1><p id="pin-m">${sub}</p>
  <div class="dots" id="dots" role="img" aria-label="پینکۆد">${'<i></i>'.repeat(6)}</div>
  <div class="pad" dir="ltr">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}<span></span><button type="button" data-k="0">0</button><button type="button" data-k="del" aria-label="سڕینەوە">${i('del')}</button></div>${foot}</div>`;
}
function pinDraw() { $$('#dots i').forEach((d, n) => d.className = n < pinBuf.length ? 'on' : ''); }
function pinSay(t, bad) { const m = $('#pin-m'); if (!m) return; m.textContent = t; m.className = bad ? 'bad' : ''; if (bad) navigator.vibrate?.(100); }
async function pinKey(k) {
  if (pinBusy || !$('#dots')) return;
  if (k === 'del') { pinBuf = pinBuf.slice(0, -1); return pinDraw(); }
  if (Date.now() < pinWait) return pinSay(`هەوڵی زۆر درا. ${Math.ceil((pinWait - Date.now()) / 1000)} چرکەی تر هەوڵ بدەوە`, true);
  pinBuf += k; navigator.vibrate?.(8); pinDraw();
  if (pinBuf.length < 6) return;
  pinBusy = true; const p = pinBuf; await new Promise(r => setTimeout(r, 60));
  try { await pinDone(p); } finally { pinBusy = false; pinBuf = ''; pinDraw(); }
}
const pinWrong = () => { if (++pinBad % 5 === 0) pinWait = Date.now() + 30000; pinSay('پینکۆدەکە هەڵەیە، دووبارە بینووسەوە', true); };
function lockScreen() {
  document.body.className = 'locked';
  if (Vault.exists()) {
    app.innerHTML = pinView('Employee', 'پینکۆدەکەت بنووسە', `<button type="button" class="t" data-a="forgot">پینکۆدم لەبیر چووە</button>`);
    pinDone = async p => { try { await Vault.unlock(p); pinBad = 0; start(); } catch (e) { console.warn(e); pinWrong(); } };
  } else if (!SEED_SYSTEMS.length) {
    pinDone = null;
    app.innerHTML = `<div class="lock"><img src="icon-192.png" width="72" height="72" alt=""><h1>Employee</h1><p id="pin-m">ئەم بەرنامەیە تایبەتە. کۆدی خاوەن بنووسە</p>
      <input id="owner" class="own" dir="ltr" aria-label="کۆدی خاوەن" maxlength="40" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go">
      <button type="button" class="b" data-a="owner">بەردەوام بە</button>${canInstall() ? '<button type="button" class="t" data-a="installView">سەرەتا بیکە بە ئەپ</button>' : ''}<button type="button" class="t" data-a="restore">باکئەپم هەیە</button></div>`;
  } else {
    pinFirst = '';
    app.innerHTML = pinView('بەخێربێیت', 'پینکۆدێکی ٦ ژمارەیی بۆ خۆت دابنێ', `<button type="button" class="t" data-a="restore">باکئەپم هەیە</button>`);
    pinDone = async p => {
      if (!pinFirst) { if (/^(\d)\1+$/.test(p) || '01234567890'.includes(p)) return pinSay('زۆر ئاسانە. پینکۆدێکی تر هەڵبژێرە', true); pinFirst = p; return pinSay('دووبارە هەمان پینکۆد بنووسەوە'); }
      if (p !== pinFirst) { pinFirst = ''; return pinSay('یەکسان نەبوون. لە سەرەتاوە دابنێ', true); }
      await Vault.create(p); start();
    };
  }
}
addEventListener('keydown', e => { if (dlg.open && !$('#dots', dlg)) return; if (/^\d$/.test(latin(e.key))) pinKey(latin(e.key)); else if (e.key === 'Backspace') pinKey('del'); });

// ═══ شاشەی سەرەکی ═══
async function start() {
  try { await Vault.rename(); } catch (e) { console.warn(e); }
  document.body.className = ''; Vault.onRemote = () => { if (!dlg.open) render(); }; Sync.onStatus = syncDot;
  V.kiosk = sessionStorage.getItem('emp_kiosk') === '1'; render(); Sync.run(); navigator.storage?.persist?.(); const go = new URLSearchParams(location.search).get('go'); if (location.search) history.replaceState(history.state, '', location.pathname);
  if (!openDraft() && !V.kiosk) ({ rec: () => A.newRec({}), ord: () => A.newOrd({}), cust: () => A.tab({ v: 'cust' }), show: () => A.kiosk() })[go]?.();
  if (!V.kiosk) health(sysAll().filter(s => s.pin));
}
function render() {
  if (!Vault.state) return;
  if (V.kiosk) return kiosk();
  document.body.className = '';
  const y = $('main')?.scrollTop || 0, body = { home, sys, rec, ord, price, gear, cust, fees, film }[V.tab]();
  app.innerHTML = `<nav class="nav"><div class="brand"><img src="icon-192.png" width="34" height="34" alt="">Employee</div>${TABS.map(([k, t]) => `<button type="button" data-a="tab" data-v="${k}" ${V.tab === k ? 'aria-current="page"' : ''}>${i(k)}<span>${t}</span></button>`).join('')}
    ${[['cust', 'کڕیارەکان'], ['fees', 'ئابوونەکان'], ['film', 'ڤیدیۆکان']].map(([k, t]) => `<button type="button" class="wide-i" data-a="tab" data-v="${k}" ${V.tab === k ? 'aria-current="page"' : ''}>${i(k)}<span>${t}</span></button>`).join('')}
    <button type="button" class="only-wide" data-a="tab" data-v="gear" ${V.tab === 'gear' ? 'aria-current="page"' : ''}>${i('gear')}<span>ڕێکخستن</span></button></nav><main class="t-${V.tab}">${body}</main>`;
  $('main').scrollTop = y; syncDot(); if (V.tab === 'home') think();
}
const head = (t, right = '') => `<header class="hd"><h1>${t}</h1><div>${right}</div></header>`;
function syncDot() { for (const e of $$('.sync')) e.textContent = Sync.cfg ? SYNC_TXT[Sync.status] || '' : ''; }
const SYNC_TXT = { busy: 'هاوکات دەکرێت…', ok: 'هاوکاتە لەگەڵ ئامێرەکانی تر', pin: 'پینکۆدی ئامێرەکەی تر پێویستە', auth: 'دووبارە بچۆ ژوورەوە بۆ هاوکاتکردن', table: 'خشتەکە لە Supabase دروست نەکراوە', off: 'ئینتەرنێت نییە', err: 'هاوکات نەبوو، دواتر هەوڵ دەدرێتەوە' };

// تابلۆی سیستەم
const dot = s => { const h = H[s.id]; return s.supa && s.key ? `<i class="dot ${h ? (h.busy ? 'busy' : h.ok ? 'ok' : 'bad') : ''}" title="${h ? (h.busy ? 'دەپشکنرێت' : h.ok ? `کار دەکات، ${h.ms}ms` : 'وەڵام ناداتەوە') : 'نەپشکنراوە'}"></i>` : ''; };
function board(s, full) {
  const main = s.page || s.dash || s.demo;
  return `<article class="board ${full ? 'tile' : 'line'}" style="--c:${esc(s.color || '#26364D')}">
    <a class="go" ${main ? `href="${esc(main)}" target="_blank" rel="noopener noreferrer"` : ''}><span class="nm" dir="auto">${esc(s.name)}</span><span class="kd">${dot(s)}${esc(KINDS[s.kind] || '')}</span></a>
    <div class="strip">${s.dash ? `<a href="${esc(s.dash)}" target="_blank" rel="noopener noreferrer">${i('dash')}داشبۆرد</a>` : ''}${full && s.demo ? `<a href="${esc(s.demo)}" target="_blank" rel="noopener noreferrer">${i('show')}دیمۆ</a>` : ''}
    ${full ? `<button type="button" data-a="sysMore" data-id="${esc(s.id)}">${i('gear')}زیاتر</button>` : s.page ? `<button type="button" data-a="shareSys" data-id="${esc(s.id)}">${i('share')}ناردن</button>` : ''}</div></article>`;
}
const hello = () => { const h = new Date().getHours(); return h < 5 ? 'شەوت باش' : h < 12 ? 'بەیانیت باش' : h < 17 ? 'ڕۆژت باش' : h < 21 ? 'ئێوارەت باش' : 'شەوت باش'; };

const sum = o => Object.entries(o).filter(([, n]) => n).map(([c, n]) => cash(n, c)).join(' + ') || '0';
function home() {
  const m = isoDay().slice(0, 7), got = {}, left = {}, due = {};
  for (const r of recs()) if (r.kind === 'receipt') { for (const p of r.pays || []) if (p.d.startsWith(m)) got[r.cur] = (got[r.cur] || 0) + p.a; const l = totals(r).left; if (l) left[r.cur] = (left[r.cur] || 0) + l; if (r.fee?.a && r.fee.next && dayDiff(r.fee.next) <= 30) due[r.cur] = (due[r.cur] || 0) + r.fee.a; }
  const todo = attention(); try { (todo.length ? navigator.setAppBadge?.(todo.length) : navigator.clearAppBadge?.())?.catch?.(() => {}); } catch {}
  const upd = swReg?.waiting ? `<button type="button" class="inst" data-a="update">${i('down')}<span><b>وەشانی نوێ ئامادەیە</b><small>دایبگرە بۆ نوێکردنەوە، زانیارییەکانت دەمێننەوە</small></span></button>` : '';
  return `<header class="top"><div class="row"><h1>${hello()}</h1><span class="tools"><button type="button" class="tb" data-a="tab" data-v="cust">${i('cust')}کڕیارەکان</button><button type="button" class="ic" data-a="tab" data-v="gear" aria-label="ڕێکخستن">${i('gear')}</button></span></div>
    <label class="cmd"><span class="sr">چیت دەوێت؟</span><input id="cmd" type="text" enterkeyhint="go" autocomplete="off" value="${esc(V.q)}" placeholder="چیت دەوێت؟ بۆ نموونە: وەسڵ بۆ ئەحمەد ٢٥٠ هەزار مێنیو"></label>
    <div id="think"></div></header>${upd}
  <section class="boards">${sysAll().filter(s => s.pin).map(s => board(s)).join('') || `<p class="empty">هیچ سیستەمێک لێرە جێگیر نەکراوە. لە بەشی سیستەمەکان «زیاتر» دابگرە و جێگیری بکە.</p>`}</section>
  <section class="quick">${btn('newRec', 'rec', 'وەسڵ', 'pri')}${btn('newOrd', 'ord', 'داواکاری')}${btn('newQuote', 'price', 'پێشنیار')}${btn('kiosk', 'show', 'پیشاندان')}</section>
  <section class="reel"><div class="rh"><h2>ڤیدیۆکان</h2><button type="button" data-a="tab" data-v="film">هەموو ${FILMS.length} ڤیدیۆ</button></div><div class="row-x" tabindex="0" role="group" aria-label="ڤیدیۆکان">${FILMS.map(filmTile).join('')}</div></section>
  ${canInstall() ? `<button type="button" class="inst" data-a="${installEvt ? 'install' : 'installView'}">${i('down')}<span><b>بیکە بە ئەپ لەسەر شاشەی مۆبایلەکەت</b><small>خێراتر دەکرێتەوە و بێ ئینتەرنێتیش کار دەکات</small></span></button>` : ''}
  <section class="money"><button type="button" data-a="goRec" data-v="all"><small>وەرگیراوی ئەم مانگە</small><b>${sum(got)}</b></button><button type="button" data-a="goRec" data-v="debt"><small>قەرزی کڕیار</small><b class="${Object.keys(left).length ? 'bad' : ''}">${sum(left)}</b></button><button type="button" data-a="tab" data-v="fees"><small>ئابوونەی ٣٠ ڕۆژ</small><b>${sum(due)}</b></button></section>
  <section class="todo"><h2>پێویستی بە سەرنجە</h2>${todo.length ? `<ul class="list">${todo.slice(0, 20).join('')}</ul>` : '<p class="empty">ئێستا هیچ شتێک چاوەڕێت ناکات.</p>'}</section><p class="foot sync"></p>`;
}
const li = (title, sub, a, id, side = '', cls = '') => `<li><button type="button" class="li" data-a="${a}" data-id="${esc(id)}"><span class="a"><b dir="auto">${title}</b><small>${sub}</small></span><span class="z ${cls}">${side}</span></button></li>`;
const inDays = n => n < 0 ? `${-n} ڕۆژ درەنگ کەوتووە` : n === 0 ? 'ئەمڕۆ' : n === 1 ? 'سبەی' : `${n} ڕۆژی ماوە`;
const waiting = r => r.kind === 'quote' && !r.out;
function attention() {
  const out = [];
  for (const r of recs()) if (r.kind === 'receipt') {
    if (r.fee?.a && r.fee.next && dayDiff(r.fee.next) <= 14) out.push([dayDiff(r.fee.next), li(esc(r.name), 'کاتی نوێکردنەوە: ' + inDays(dayDiff(r.fee.next)), 'viewRec', r.id, cash(r.fee.a, r.cur))]);
    const l = totals(r).left; if (l) out.push([dayDiff(r.date) - 0.5, li(esc(r.name), 'قەرز لە وەسڵی ' + fmtDay(r.date), 'viewRec', r.id, cash(l, r.cur), 'bad')]);
  }
  for (const r of recs()) if (waiting(r)) { const d = -dayDiff(r.date), f = r.fu ? -dayDiff(r.fu) : 99; if (d >= 3 && d <= 30 && f >= 4) out.push([-d / 10, li(esc(r.name), `پێشنیارەکە ${d} ڕۆژە وەڵامی نییە`, 'viewRec', r.id, cash(totals(r).total, r.cur))]); }
  for (const o of ords()) if (['new', 'talk', 'work'].includes(o.st)) {
    const d = o.due ? dayDiff(o.due) : null; if (o.st === 'new' || (d !== null && d <= 7)) out.push([d ?? 0, li(esc(o.name || 'بێ ناو'), esc(svcName(o.svc)) + (d !== null ? '، ' + inDays(d) : ''), 'viewOrd', o.id, STATUS[o.st])]);
  }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const svcName = id => Vault.get('prices', id)?.t || 'سیستەمی تایبەت';

// ═══ یاریدەدەر: تێگەیشتن لە نووسین ═══
const WORDS = {
  rec: 'وەسل وسل پسوله پسوولە فاتورە فاتوره receipt invoice', quote: 'پیشنیار عەرز عرض quote ئوفەر', ord: 'داواکاری داوا تەلەب طلب order', price: 'نرخ سعر چەندە بەچەند price', dash: 'داشبورد داشبۆرد لوحة dashboard',
  cust: 'کریارەکان زەبوون زبائن customers',
  film: 'ڤیدیو ڤیدیۆ ڤیدیوکان فیدیو فيديو video',
  debt: 'قەرز قەرزەکان دەین دین debt', money: 'داهات قازانج پارە وەرگیراو', show: 'پیشان نیشان جورە جۆرە نموونە جورەکان', lock: 'قوفل داخستن lock', fee: 'نویکردنەوە تجدید ابونە',
  skip: 'بو بۆ لە و یەک من دەوێت دەویت دەویه سیستەم سیستەمی سیستەمیک نظام دروست بکە بنووسە بکەوە بکەرەوە کردنەوە نوی نوێ ی ناوی کریار مامه تکایە دانەیەک هەیە چ چی لای کەسیک دەلیت خاس خاص هەزار ملیون ملیۆن الف دینار دولار دۆلار iqd usd',
};
const SVC = {
  rest: 'خواردنگە ریستورانت ریستۆرانت مەتعەم مطعم کاشیر کاشێر چیشتخانە restaurant', menu: 'مینیو مێنیو مینو مینۆ منیو قائمە menu qr کافی کافێ', mobile: 'موبایل مۆبایل مبایل mobile', office: 'نووسینگە نوسینگە عەقار عقار خانووبەرە مەکتەب مکتب',
  site: 'ویبسایت وێبسایت سایت مالپەر ماڵپەڕ website موقع', store: 'فروشگا فرۆشگا ئونلاین متجر بوتیک بۆتیک جل جلوبەرگ مکیاج store', app: 'ئەپ ئەپی ئەپلیکەیشن تطبیق app', bot: 'بوت بۆت بۆتی تیلیگرام دیسکورد bot',
  contract: 'گریبەست گرێبەست عقد عەقد', link: 'لینک کارت بایو', shop: 'دوکان کوگا کۆگا مارکیت سوپەرمارکیت محل مخزن pos دەرمانخانە', custom: 'تایبەت کلینیک عیادە قوتابخانە مەدرەسە هوتیل هۆتێل گەراج سالون جیم نەخوشخانە خەستەخانە',
};
const toSet = s => new Set(s.split(' ').map(norm)); const W_ = Object.fromEntries(Object.entries(WORDS).map(([k, s]) => [k, toSet(s)])), S_ = Object.fromEntries(Object.entries(SVC).map(([k, s]) => [k, toSet(s)]));
const stem = w => [w, w.replace(/(ەکانی|ەکان|ەکەی|ەکەم|ەکە|یک|ی|م)$/, '')];
const inSet = (set, w) => stem(w).some(x => x.length > 1 && set.has(x)) || set.has(w);
function parse(q) {
  let t = ' ' + latin(q) + ' ', phone = '', amount = 0, cur = 'IQD'; const has = {}; let svc = '';
  t = t.replace(/(?:\+?964|0)[\s-]?7(?:[\s-]?\d){9}(?!\d)/, m => { phone = '0' + phoneIntl(m).slice(3); return ' '; });
  t = t.replace(/(\$)?\s*(\d[\d,]*(?:\.\d+)?)\s*(هەزار|هزار|الف|ملیۆن|مليون|ملیون|k|\$|دۆلار|دولار|usd)?/i, (m, d, n, u = '') => {
    amount = num(n); if (d || /\$|د[ۆو]لار|usd/i.test(u)) cur = 'USD'; else if (/^مل/.test(u)) amount *= 1e6; else if (u) amount *= 1e3; else if (amount < 1000) amount *= 1000; return ' ';
  });
  const left = [];
  for (const w of t.split(/\s+/).filter(Boolean)) {
    const n = norm(w); if (!n) continue; let used = false;
    for (const k in W_) if (inSet(W_[k], n)) { has[k] = used = true; break; }
    if (!used) for (const k in S_) if (inSet(S_[k], n)) { svc ||= k; used = true; break; }
    if (!used) left.push(w);
  }
  return { phone, amount, cur, has, svc, name: left.join(' '), n: norm(q) };
}
function findSys(q) { // «بۆ» و وشەی فەرمان لادەبرێت پاشان لەگەڵ ناوەکان دەگونجێنرێت
  const ws = norm(q).split(' ').filter(w => w.length > 1 && !['rec', 'ord', 'price', 'dash', 'show', 'skip', 'quote'].some(k => W_[k].has(w))); if (!ws.length) return [];
  return sysAll().map(s => { const h = norm(s.name + ' ' + (s.alias || '')).split(' '); return [s, ws.filter(w => h.some(x => x.startsWith(w))).length]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).filter((x, _, a) => x[1] === a[0][1]).map(x => x[0]);
}
function think() {
  const box = $('#think'); if (!box) return; const q = V.q.trim();
  if (!q) { box.innerHTML = ''; return; }
  const p = parse(q), out = [], card = (t, sub, bs) => out.push(`<div class="ans"><p><b>${t}</b>${sub ? `<br>${sub}` : ''}</p><div class="bs">${bs}</div></div>`);
  const pre = `data-pre="${esc(JSON.stringify({ name: p.name, phone: p.phone, amount: p.amount, cur: p.cur, svc: p.svc }))}"`, sv = p.svc && Vault.get('prices', p.svc);
  const desc = [p.name && `بۆ ${esc(p.name)}`, p.phone, sv && esc(sv.t), p.amount && cash(p.amount, p.cur)].filter(Boolean).join('، ');
  if (p.has.lock) card('داخستنی بەرنامە', '', btn('lock', 'lock', 'ئێستا دایبخە', 'pri'));
  if (p.has.film) out.push(`<div class="films">${FILMS.filter(f => !p.svc || f.svc === p.svc).map(filmTile).join('')}</div>`);
  if (p.has.cust) card('کڕیارەکان', `${people().length} کڕیار`, btn('tab', 'cust', 'لیستەکە بکەرەوە', 'pri', 'data-v="cust"'));
  if (p.has.rec) card('وەسڵی نوێ', desc, btn('newRec', 'rec', 'وەسڵەکە بکەرەوە', 'pri', pre));
  else if (p.has.quote) card('پێشنیاری نرخ', desc, btn('newQuote', 'price', 'پێشنیارەکە بکەرەوە', 'pri', pre));
  else if (p.has.ord) card('داواکاری نوێ', desc, btn('newOrd', 'ord', 'داواکارییەکە بکەرەوە', 'pri', pre));
  else if (p.has.debt) { const d = recs().filter(r => r.kind === 'receipt' && totals(r).left); out.push(d.length ? `<ul class="list">${d.slice(0, 8).map(recLi).join('')}</ul>` : '<p class="empty">هیچ کەسێک قەرزدارت نییە.</p>'); }
  else if (p.has.fee) { const d = recs().filter(r => r.kind === 'receipt' && r.fee?.a && r.fee.next).sort((a, b) => a.fee.next.localeCompare(b.fee.next)); out.push(d.length ? `<ul class="list">${d.slice(0, 8).map(r => li(esc(r.name), fmtDay(r.fee.next) + '، ' + inDays(dayDiff(r.fee.next)), 'viewRec', r.id, cash(r.fee.a, r.cur))).join('')}</ul>` : '<p class="empty">هیچ نوێکردنەوەیەک تۆمار نەکراوە.</p>'); if (d.length) out.push(btn('tab', 'fees', 'هەموو ئابوونەکان', '', 'data-v="fees"')); }
  else if (p.has.money) { const m = isoDay().slice(0, 7), t = {}; recs().forEach(r => (r.kind === 'receipt' ? r.pays : []).forEach(x => { if (x.d.startsWith(m)) t[r.cur] = (t[r.cur] || 0) + x.a; })); card('ئەم مانگە وەرتگرتووە', Object.entries(t).map(([c, n]) => cash(n, c)).join(' + ') || '0', btn('tab', 'rec', 'وەسڵەکان', '', 'data-v="rec"')); }
  if (!p.has.rec && !p.has.quote && !p.has.ord) {
    const ss = findSys(q).slice(0, 3); if (ss.length) out.push(`<div class="boards">${ss.map(s => board(s)).join('')}</div>`);
    if (sv) { const eg = sysAll().filter(s => s.show && s.svc === sv.id && (s.demo || s.page)); card(esc(sv.t), `${show(sv.price)}${sv.fee ? `، پاشان ${show(sv.fee)} بۆ هەر ساڵێک` : ''}`, btn('sendSvc', 'wa', 'ناردنی زانیاری', 'pri', `data-id="${sv.id}"`) + filmBtn(sv.id) + eg.slice(0, 2).map(s => link(s.demo || s.page, 'open', esc(s.name))).join('') + btn('newOrd', 'ord', 'داواکاری', '', pre)); }
    if (p.has.show && !sv) card('هەموو جۆرەکان پیشانی کڕیار بدە', 'تەنها وێنە، ڕوونکردنەوە و نموونە دەبینێت، نەک زانیاری تایبەتت', btn('kiosk', 'show', 'پیشاندان بە کڕیار', 'pri') + btn('sendAll', 'wa', 'ناردنی لیست', ''));
    if (p.has.price && !sv) card('نرخی هەموو سیستەمەکان', '', btn('tab', 'price', 'نرخەکان ببینە', 'pri', 'data-v="price"'));
    const k = norm(p.name); if (k.length > 1 || p.phone) {
      const a = people().filter(c => (k.length > 1 && norm(c.name).includes(k)) || (p.phone && c.key === phoneIntl(p.phone))).slice(0, 5); if (a.length) out.push(`<ul class="list">${a.map(custLi).join('')}</ul>`);
      if (!ss.length && !out.length) card('بۆ ' + (esc(p.name) || p.phone), 'چی دروست بکەم؟', btn('newRec', 'rec', 'وەسڵ', '', pre) + btn('newOrd', 'ord', 'داواکاری', '', pre) + btn('newQuote', 'price', 'پێشنیاری نرخ', '', pre));
    }
  }
  box.innerHTML = out.join('') || `<p class="empty">ناوی سیستەم، کڕیار یان جۆری کار بنووسە. بۆ نموونە: ئاراش، قەرز، سیستەمی خواردنگە.</p>`;
}

// ═══ سیستەمەکان ═══
function sys() {
  const all = sysAll(), used = Object.keys(KINDS).filter(k => all.some(s => s.kind === k)), list = all.filter(s => !V.sysKind || s.kind === V.sysKind);
  return head('سیستەمەکان', btn('healthAll', 'db', 'پشکنین') + btn('editSys', 'plus', 'زیادکردن', 'pri')) + chips('sysKind', [['', 'هەموو'], ...used.map(k => [k, KINDS[k]])]) + `<section class="boards two">${list.map(s => board(s, true)).join('')}</section>
  <p class="foot">خاڵی سەوز: سێرڤەرەکەی کار دەکات. سوور: وەڵام ناداتەوە.</p>`;
}
const chips = (k, list) => `<div class="chips" role="group">${list.map(([v, t]) => `<button type="button" data-a="chip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${V[k] === v}">${t}</button>`).join('')}</div>`;
async function ping(s) {
  H[s.id] = { busy: true }; const t = performance.now(), ac = new AbortController(), k = setTimeout(() => ac.abort(), 9000);
  try { const r = await fetch(s.supa + '/auth/v1/health', { headers: { apikey: s.key }, cache: 'no-store', signal: ac.signal }); H[s.id] = { ok: r.ok, code: r.status, ms: Math.round(performance.now() - t) }; } catch { H[s.id] = { ok: false }; } finally { clearTimeout(k); }
}
async function health(list) {
  if (!navigator.onLine) return; list = list.filter(s => s.supa && s.key); const jobs = list.map(ping); paintDots(); await Promise.all(jobs.map(j => j.then(paintDots))); return list;
}
function paintDots() { if (dlg.open || V.kiosk || !['home', 'sys'].includes(V.tab)) return; const y = document.activeElement?.id === 'cmd'; const map = new Map(sysAll().map(s => [s.name, s])); $$('.board').forEach(b => { const s = map.get($('.nm', b).textContent), d = $('.dot', b); if (s && d) d.outerHTML = dot(s); }); return y; }

// ═══ وەسڵ ═══
const recLi = r => { const t = totals(r); return li(esc(r.name || 'بێ ناو'), `${fmtDay(r.date)}، ${esc(r.items[0]?.t || '')}`, 'viewRec', r.id, r.kind === 'quote' ? `${cash(t.total, r.cur)}<small class="${r.out === 'won' ? 'good' : r.out ? 'bad' : ''}">${r.out === 'won' ? 'پەسەند کرا' : r.out ? 'نەیویست' : 'چاوەڕێی وەڵام'}</small>` : `${cash(t.total, r.cur)}<small class="${t.left ? 'bad' : 'good'}">${t.left ? 'ماوە ' + cash(t.left, r.cur) : 'دراوە'}</small>`); };
function rec() {
  const f = V.recF, list = recs().filter(r => f === 'all' || (f === 'quote' ? r.kind === 'quote' : r.kind === 'receipt' && (f === 'debt' ? totals(r).left : r.fee?.a)));
  return head('وەسڵ', btn('newQuote', 'price', 'پێشنیار') + btn('newRec', 'plus', 'وەسڵی نوێ', 'pri')) + chips('recF', [['all', 'هەموو'], ['debt', 'قەرزدار'], ['fee', 'نوێکردنەوە'], ['quote', 'پێشنیارەکان']])
    + (list.length ? `<ul class="list">${list.map(recLi).join('')}</ul>` : `<p class="empty">${f === 'all' ? 'هێشتا وەسڵت نییە. «وەسڵی نوێ» دابگرە، ناو و نرخ بنووسە و وەک وێنە بینێرە.' : 'لەم بەشەدا هیچ نییە.'}</p>`);
}
function nextNo(kind, date) {
  const p = (kind === 'quote' ? 'Q' : 'DM') + '-' + date.slice(2, 7).replace('-', '') + '-'; let n = 0;
  for (const r of Object.values(Vault.state.receipts)) if (r.no?.startsWith(p)) n = Math.max(n, +r.no.slice(p.length) || 0);
  return p + String(n + 1).padStart(3, '0');
}
function draft(kind, pre = {}) {
  const s = pre.svc && Vault.get('prices', pre.svc), cur = pre.cur || 'IQD', conv = n => cur === 'USD' ? Math.round(n / rate()) : n;
  return { type: 'rec', isNew: true, id: uid(), kind, date: isoDay(), name: pre.name || '', phone: pre.phone || '', cur, lang: 'ku', disc: 0, note: '', items: pre.items || [{ t: s?.t || '', q: 1, p: pre.amount || (s ? conv(s.price) : 0) }], paidNow: 0, how: PAY[0], feeA: s?.fee ? conv(s.fee) : pre.feeA || 0, feeE: 'year', feeOn: false, ord: pre.ord, renews: pre.renews, from: pre.from, pays: [] };
}
function recForm() {
  const names = [...new Map([...recs(), ...ords()].filter(r => r.name).map(r => [r.name, r])).keys()];
  sheet((F.isNew ? '' : 'گۆڕینی ') + (F.kind === 'quote' ? 'پێشنیاری نرخ' : 'وەسڵ'), segs(['بڕگەکان', 'زیاتر'], [`
    <div class="g2">${field('name', 'ناوی کڕیار', { list: 'names' })}${field('phone', 'مۆبایل', { type: 'tel', dir: 'ltr', ph: '0750 000 0000' })}</div><datalist id="names">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <div class="pick" aria-label="هەڵبژاردنی خێرا">${prices().map(p => `<button type="button" data-a="addItem" data-id="${esc(p.id)}">${esc(p.t)}</button>`).join('')}</div>
    <div id="items"></div>${btn('addItem', 'plus', 'بڕگەی دەستی', 'wide')}
    <div class="g2">${field('disc', 'داشکاندن', { mode: 'decimal', money: 1, dir: 'ltr' })}${F.isNew && F.kind === 'receipt' ? `<div class="f"><span>پارەی وەرگیراو</span><div class="join"><input data-f="paidNow" data-money inputmode="decimal" dir="ltr" autocomplete="off" aria-label="پارەی وەرگیراو" value="${F.paidNow ? nf.format(F.paidNow) : ''}"><button type="button" data-a="payAll">هەمووی</button></div></div>` : ''}</div>`, `
      <div class="g2">${field('date', 'بەروار', { type: 'date' })}${field('cur', 'دراو', { opts: [['IQD', 'دینار'], ['USD', 'دۆلار']] })}${field('lang', 'زمانی وەسڵ', { opts: [['ku', 'کوردی'], ['ar', 'عربي']] })}${F.isNew && F.kind === 'receipt' ? field('how', 'شێوازی پارەدان', { opts: PAY.map(p => [p, p]) }) : ''}</div>
      ${check('feeOn', 'نوێکردنەوەی هەیە (سێرڤەر یان ئابوونە) و بیرم بخەرەوە')}
      <div class="g2">${field('feeA', 'بڕی نوێکردنەوە', { mode: 'decimal', money: 1, dir: 'ltr' })}${field('feeE', 'هەر', { opts: [['year', 'ساڵێک'], ['month', 'مانگێک']] })}</div>
      ${field('note', 'تێبینی', { area: 2 })}`]), `<div class="tot" id="tot"></div>` + btn('saveRec', '', F.kind === 'quote' ? 'پێشنیارەکە دروست بکە' : 'وەسڵەکە دروست بکە', 'pri wide'));
  drawItems();
}
function drawItems() {
  $('#items').innerHTML = F.items.map((it, n) => `<div class="item"><input data-i="${n}" data-p="t" aria-label="ناوی بڕگە" placeholder="چی فرۆشراوە؟" value="${esc(it.t)}"><button type="button" class="ic" data-a="rmItem" data-n="${n}" aria-label="لابردنی بڕگە">${i('x')}</button>
    <input data-i="${n}" data-p="q" inputmode="decimal" dir="ltr" aria-label="دانە" value="${it.q}"><input data-i="${n}" data-p="p" data-money inputmode="decimal" dir="ltr" aria-label="نرخ" placeholder="نرخ" value="${it.p ? nf.format(it.p) : ''}"></div>`).join('');
  drawTot();
}
function drawTot() { const e = $('#tot'); if (!e || F?.type !== 'rec') return; const t = totals({ ...F, pays: F.isNew ? [{ a: F.paidNow || 0 }] : F.pays }); e.innerHTML = `<span>کۆی گشتی</span><b>${cash(t.total, F.cur)}</b>${F.kind === 'receipt' && t.total ? `<small class="${t.left ? 'bad' : 'good'}">${t.left ? 'دەمێنێت ' + cash(t.left, F.cur) : 'درا بە تەواوی'}</small>` : ''}`; }
async function viewRec(id) {
  people();
  const r = Vault.get('receipts', id); if (!r) return; F = null; shot = null; const t = totals(r), q = r.kind === 'quote';
  sheet(`${q ? 'پێشنیار' : 'وەسڵ'} ${r.no}`, `<div class="shot"><p class="empty">وێنەکە ئامادە دەکرێت…</p></div>
    <div class="acts">${btn('dlRec', 'down', 'داگرتنی وێنە')}${btn('prRec', 'print', 'چاپ / PDF')}${r.phone ? link(waLink(r.phone, receiptText(r, Vault.set)), 'wa', 'نووسین لە واتساپ') : btn('cpRec', 'copy', 'کۆپی دەق', '', `data-id="${id}"`)}
    ${q ? btn('toRec', 'rec', 'پەسەندی کرد', '', `data-id="${id}"`) : ''}${q && !r.out && r.phone ? `<a class="b" href="${esc(waLink(r.phone, followText(r)))}" target="_blank" rel="noopener noreferrer" data-a="followed" data-id="${id}">${i('wa')}بەدواداچوون</a>` : ''}${q && r.out !== 'won' ? btn('quoteNo', 'x', r.out ? 'دووبارە بیکەرەوە' : 'نەیویست', '', `data-id="${id}"`) : ''}${keyOf(r) ? btn('viewCust', 'cust', 'پەڕەی کڕیار', '', `data-id="${esc(keyOf(r))}"`) : ''}${!q && t.left ? btn('payForm', 'plus', 'پارەی نوێ وەرگیرا', '', `data-id="${id}"`) : ''}${!q && r.fee?.a ? btn('renew', 'rec', 'نوێکردنەوە', '', `data-id="${id}"`) : ''}${!q && r.phone && t.left ? link(waLink(r.phone, debtText(r, t.left)), 'wa', 'بیرخستنەوەی قەرز') : ''}${!q && r.phone && r.fee?.a && dayDiff(r.fee.next) <= 30 ? link(waLink(r.phone, feeText(r)), 'wa', 'بیرخستنەوەی نوێکردنەوە') : ''}
    ${btn('editRec', 'edit', 'گۆڕین', '', `data-id="${id}"`)}${btn('delRec', 'trash', 'سڕینەوە', 'danger', `data-id="${id}"`)}</div>
    ${r.pays?.length ? `<h3>پارەدانەکان</h3><ul class="plain">${r.pays.map(p => `<li>${fmtDay(p.d)}، ${esc(p.m)} <b>${cash(p.a, r.cur)}</b></li>`).join('')}</ul>` : ''}`, btn('shRec', 'share', 'ناردن وەک وێنە', 'pri wide'));
  dlg.dataset.rec = id;
  try { const b = await drawReceipt(r, Vault.set); if (dlg.dataset.rec !== id || !dlg.open) return; const url = URL.createObjectURL(b); shot = { file: new File([b], `${r.no}.png`, { type: 'image/png' }), url }; const s = $('.shot', dlg); if (s) s.innerHTML = `<button type="button" data-a="big" aria-label="گەورەکردنی وێنە"><img src="${url}" alt="وێنەی ${esc(r.no)}"></button>`; }
  catch (e) { console.warn(e); const s = $('.shot', dlg); if (s) s.innerHTML = '<p class="empty">وێنەکە دروست نەکرا. «نووسین لە واتساپ» بەکاربهێنە.</p>'; }
}
const debtText = (r, l) => r.lang === 'ar' ? `مرحباً ${r.name}، للتذكير: المتبقي من الوصل ${r.no} هو ${cash(l, r.cur)}. شكراً لكم.\n${Vault.set.biz}` : `سڵاو ${r.name}، بۆ بیرخستنەوە: لە وەسڵی ${r.no} بڕی ${cash(l, r.cur)} ماوە. سوپاس.\n${Vault.set.biz}`;
const followText = r => r.lang === 'ar' ? `مرحباً ${r.name}، أرسلنا لكم عرض السعر ${r.no} لـ (${r.items[0].t}) بقيمة ${cash(totals(r).total, r.cur)}. هل لديكم أي سؤال أو تعديل؟\n${Vault.set.biz}` : `سڵاو ${r.name}، پێشنیاری نرخی ${r.no} مان بۆ ناردن بۆ (${r.items[0].t}) بە ${cash(totals(r).total, r.cur)}. ئەگەر پرسیار یان گۆڕانکارییەکتان هەیە، لە خزمەتداین.\n${Vault.set.biz}`;
const feeText = r => r.lang === 'ar' ? `مرحباً ${r.name}، موعد تجديد نظامكم ${fmtDay(r.fee.next)} والمبلغ ${cash(r.fee.a, r.cur)}. شكراً لكم.\n${Vault.set.biz}` : `سڵاو ${r.name}، کاتی نوێکردنەوەی سیستەمەکەتان ${fmtDay(r.fee.next)} ـە و بڕەکەی ${cash(r.fee.a, r.cur)} ـە. سوپاس.\n${Vault.set.biz}`;
async function shareFile(file, title) {
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  save(file); toast('فایلەکە داگیرا، ئێستا دەتوانیت بینێریت'); return true;
}
function save(file) { const u = URL.createObjectURL(file), a = Object.assign(document.createElement('a'), { href: u, download: file.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('کۆپی کرا'); } catch { toast('کۆپی نەکرا. وێبگەڕەکە ڕێگەی نەدا'); } }

// ═══ کڕیارەکان ═══ (لە وەسڵ، داواکاری و خاوەنی سیستەمەکانەوە کۆدەکرێنەوە)
const okPhone = p => { const d = phoneIntl(p || ''); return d.length >= 10 ? d : ''; };
let phoneBook = {};
const keyOf = r => okPhone(r.phone) || phoneBook[norm(r.name)] || norm(r.name);
function people() {
  const all = [...recs().map(r => ['recs', r, r]), ...ords().map(o => ['ords', o, o]), ...sysAll().filter(s => s.owner || s.ownerPhone).map(s => ['syss', s, { name: s.owner || '', phone: s.ownerPhone || '' }])];
  phoneBook = {}; for (const [, , w] of all) { const n = norm(w.name), p = okPhone(w.phone); if (n && p) phoneBook[n] = phoneBook[n] && phoneBook[n] !== p ? '' : p; } // هەمان ناو بە دوو ژمارە تێکەڵ ناکرێت
  const m = new Map();
  for (const [t, x, w] of all) { const k = keyOf(w); if (!k) continue; const c = m.get(k) || { key: k, name: '', phone: '', recs: [], ords: [], syss: [], buy: {}, left: {}, last: '' }; m.set(k, c); c[t].push(x); c.name ||= w.name; c.phone ||= okPhone(w.phone) ? latin(w.phone) : '';
    const d = x.date || (x.at ? isoDay(new Date(x.at)) : ''); if (d > c.last) c.last = d; if (t === 'recs' && x.kind === 'receipt') { const q = totals(x); c.buy[x.cur] = (c.buy[x.cur] || 0) + q.total; if (q.left) c.left[x.cur] = (c.left[x.cur] || 0) + q.left; } }
  return [...m.values()].sort((a, b) => b.last.localeCompare(a.last));
}
const custLi = c => li(esc(c.name || c.phone), [c.syss.length && `${c.syss.length} سیستەم`, c.recs.some(r => r.kind === 'receipt') && `${c.recs.filter(r => r.kind === 'receipt').length} وەسڵ`, c.recs.some(r => r.kind === 'quote') && `${c.recs.filter(r => r.kind === 'quote').length} پێشنیار`, c.ords.length && `${c.ords.length} داواکاری`].filter(Boolean).join('، '), 'viewCust', c.key, Object.keys(c.left).length ? `<span class="bad">${sum(c.left)}</span><small class="bad">قەرز</small>` : `${sum(c.buy)}<small>کۆی کڕین</small>`);
function cust() {
  const q = norm(V.cq || ''), list = people().filter(c => !q || norm(c.name).includes(q) || c.key.includes(q.replace(/^0/, '')));
  return head('کڕیارەکان', btn('newRec', 'plus', 'وەسڵی نوێ', 'pri')) + `<input id="cq" class="find" type="search" aria-label="گەڕان بەناو کڕیارەکاندا" placeholder="ناو یان مۆبایل بنووسە" autocomplete="off" value="${esc(V.cq || '')}"><div id="cl">${custList(list, q)}</div>`;
}
const custList = (l, q) => l.length ? `<ul class="list">${l.map(custLi).join('')}</ul>` : `<p class="empty">${q ? 'کەس بەم ناوە نەدۆزرایەوە.' : 'هێشتا کڕیار نییە. هەر کەسێک وەسڵ یان داواکاری بۆ بکەیت، خۆکار لێرە دەردەکەوێت.'}</p>`;
const statement = c => { const o = c.recs.filter(r => r.kind === 'receipt'); return [`*${Vault.set.biz}*`, `حیسابی ${c.name}، ${fmtDay(isoDay())}`, '', ...o.slice().reverse().map(r => { const t = totals(r); return `• ${fmtDay(r.date)}، ${r.items[0].t}: ${cash(t.total, r.cur)}${t.left ? ` (ماوە ${cash(t.left, r.cur)})` : ' ✓'}`; }), '', `*کۆی ماوە: ${sum(c.left)}*`].join('\n'); };
function viewCust(key) {
  const c = people().find(x => x.key === key); if (!c) return toast('کڕیارەکە نەدۆزرایەوە'); F = null;
  const pre = `data-pre="${esc(JSON.stringify({ name: c.name, phone: c.phone }))}"`, fee = c.recs.filter(r => r.kind === 'receipt' && r.fee?.a && r.fee.next).sort((a, b) => a.fee.next.localeCompare(b.fee.next))[0], none = t => `<p class="empty">${t}</p>`;
  sheet(esc(c.name || c.phone), `<div class="money in"><div><small>کۆی کڕین</small><b>${sum(c.buy)}</b></div><div><small>قەرز</small><b class="${Object.keys(c.left).length ? 'bad' : ''}">${sum(c.left)}</b></div><div><small>نوێکردنەوە</small><b>${fee ? fmtDay(fee.fee.next) : 'نییە'}</b></div></div>
    <div class="acts">${c.phone ? link(waLink(c.phone, `سڵاو ${c.name}،\n`), 'wa', 'واتساپ') : ''}${btn('newOrd', 'ord', 'داواکاری', '', pre)}${btn('newQuote', 'price', 'پێشنیار', '', pre)}${c.recs.some(r => r.kind === 'receipt') ? (c.phone ? link(waLink(c.phone, statement(c)), 'share', 'ناردنی حیساب') : btn('cpCust', 'copy', 'کۆپی حیساب', '', `data-id="${esc(c.key)}"`)) : ''}${btn('linkSys', 'sys', 'بەستنەوەی سیستەم', '', `data-id="${esc(c.key)}"`)}</div>
    ${segs([`وەسڵ ${c.recs.length || ''}`, `سیستەم ${c.syss.length || ''}`, `داواکاری ${c.ords.length || ''}`], [c.recs.length ? `<ul class="list flat">${c.recs.map(recLi).join('')}</ul>` : none('وەسڵی نییە.'), c.syss.length ? `<ul class="list flat">${c.syss.map(s => li(esc(s.name), esc(KINDS[s.kind] || ''), 'sysMore', s.id)).join('')}</ul>` : none('هیچ سیستەمێکی پێوە نەبەستراوە. «بەستنەوەی سیستەم» دابگرە.'), c.ords.length ? `<ul class="list flat">${c.ords.map(ordLi).join('')}</ul>` : none('داواکاری نییە.')])}`, btn('newRec', 'rec', 'وەسڵ بۆ ئەم کڕیارە', 'pri wide', pre));
}

// ═══ ئابوونەکان ═══
function fees() {
  const l = recs().filter(r => r.kind === 'receipt' && r.fee?.a && r.fee.next).sort((a, b) => a.fee.next.localeCompare(b.fee.next)), year = {}, late = {}, g = new Map();
  for (const r of l) { year[r.cur] = (year[r.cur] || 0) + r.fee.a * (r.fee.every === 'month' ? 12 : 1); const od = dayDiff(r.fee.next) < 0; if (od) late[r.cur] = (late[r.cur] || 0) + r.fee.a; const k = od ? 'late' : r.fee.next.slice(0, 7); g.set(k, [...(g.get(k) || []), r]); }
  return head('ئابوونەکان') + (l.length ? `<div class="money in"><div><small>داهاتی ساڵێک</small><b>${sum(year)}</b></div><div><small>درەنگ کەوتووە</small><b class="${Object.keys(late).length ? 'bad' : ''}">${sum(late)}</b></div><div><small>ژمارەی ئابوونە</small><b>${l.length}</b></div></div>` + [...g].map(([k, rs]) => { const t = {}; rs.forEach(r => t[r.cur] = (t[r.cur] || 0) + r.fee.a); return `<h2 class="mo"><span>${k === 'late' ? 'درەنگ کەوتووە' : MONTHS[+k.slice(5) - 1] + ' ' + k.slice(0, 4)}</span><span>${sum(t)}</span></h2><ul class="list">${rs.map(r => li(esc(r.name), `${fmtDay(r.fee.next)}، ${inDays(dayDiff(r.fee.next))}`, 'viewRec', r.id, `${cash(r.fee.a, r.cur)}<small>${r.fee.every === 'month' ? 'مانگانە' : 'ساڵانە'}</small>`)).join('')}</ul>`; }).join('')
    : '<p class="empty">هێشتا ئابوونە نییە. لە دروستکردنی وەسڵدا بڕۆ «زیاتر» و «نوێکردنەوەی هەیە» هەڵبژێرە؛ لێرە کۆ دەبنەوە و پێش کاتەکە بیرت دەخاتەوە.</p>');
}

// ═══ داواکاری ═══
const ordLi = o => li(esc(o.name || 'بێ ناو'), `${esc(svcName(o.svc))}${o.due ? '، ' + inDays(dayDiff(o.due)) : ''}`, 'viewOrd', o.id, `<em class="st ${o.st}">${STATUS[o.st]}</em>`);
function ord() {
  const f = V.ordF, all = ords(), open = o => ['new', 'talk', 'work'].includes(o.st), list = all.filter(o => f === 'all' || (f === 'open' ? open(o) : o.st === f));
  return head('داواکاری', btn('newOrd', 'plus', 'داواکاری نوێ', 'pri')) + chips('ordF', [['open', 'کراوە'], ['new', 'نوێ'], ['work', 'کاری لەسەرە'], ['done', 'تەواوبوو'], ['all', 'هەموو']])
    + (list.length ? `<ul class="list">${list.map(ordLi).join('')}</ul>` : '<p class="empty">کەسێک سیستەمێکی تایبەتی دەوێت؟ «داواکاری نوێ» دابگرە؛ پرسیارە پێویستەکانت بۆ ئامادە دەکات تا هیچت لەبیر نەچێت.</p>');
}
function ordForm() {
  sheet(F.isNew ? 'داواکاری نوێ' : 'گۆڕینی داواکاری', segs(['زانیاری', 'پرسیارەکان'], [`<div class="g2">${field('name', 'ناو')}${field('phone', 'مۆبایل', { type: 'tel', dir: 'ltr', ph: '0750 000 0000' })}</div>
    ${field('svc', 'چی دەوێت؟', { opts: prices('sys').map(p => [p.id, p.t]) })}${field('text', V.kiosk ? 'چیت دەوێت؟' : 'بە وشەی خۆی چی گوت؟', { area: 3, ph: V.kiosk ? '' : 'هەرچی گوتی لێرە بینووسە' })}
    ${V.kiosk ? '' : `<div class="g2">${field('budget', 'نرخی ڕێککەوتوو', { mode: 'decimal', money: 1, dir: 'ltr' })}${field('due', 'کاتی تەواوکردن', { type: 'date' })}</div>`}`, `<div id="qs"></div>`]), btn('saveOrd', '', 'داواکارییەکە هەڵبگرە', 'pri wide'));
  drawQs();
}
function drawQs() { $('#qs').innerHTML = (Vault.get('prices', F.svc)?.q || []).map(q => `<label class="f"><span>${esc(q)}</span><input data-q="${esc(q)}" autocomplete="off" value="${esc(F.ans[q])}"></label>`).join('') || '<p class="empty">بۆ ئەم جۆرە پرسیاری ئامادە نییە.</p>'; }
function brief(o) {
  const s = Vault.get('prices', o.svc), a = Object.entries(o.ans || {}).filter(x => x[1]), miss = (s?.q || []).filter(q => !o.ans?.[q]);
  return [`پلانی سیستەم: ${svcName(o.svc)}`, `کڕیار: ${o.name || '-'}`, '', 'داواکاری کڕیار:', o.text || '-', '', ...(a.length ? ['وەڵامەکان:', ...a.map(([q, v]) => `- ${q} ${v}`), ''] : []), ...(s?.f?.length ? ['تایبەتمەندییە سەرەکییەکان:', ...s.f.map(x => '- ' + x), ''] : []), ...(o.due ? [`کاتی تەواوکردن: ${fmtDay(o.due)}`] : []), ...(miss.length ? ['', 'هێشتا نەزانراوە:', ...miss.map(q => '- ' + q)] : [])].join('\n').trim();
}
function viewOrd(id) {
  const o = Vault.get('orders', id); if (!o) return; F = null; const a = Object.entries(o.ans || {}).filter(x => x[1]);
  sheet(esc(o.name || 'داواکاری'), `<div class="chips" role="group">${Object.entries(STATUS).map(([k, t]) => `<button type="button" data-a="setSt" data-id="${id}" data-v="${k}" aria-pressed="${o.st === k}">${t}</button>`).join('')}</div>
    <dl class="kv"><div><dt>جۆر</dt><dd>${esc(svcName(o.svc))}</dd></div>${o.phone ? `<div><dt>مۆبایل</dt><dd dir="ltr">${esc(o.phone)}</dd></div>` : ''}${o.budget ? `<div><dt>نرخ</dt><dd>${cash(o.budget)}</dd></div>` : ''}${o.due ? `<div><dt>کاتی تەواوکردن</dt><dd>${fmtDay(o.due)}، ${inDays(dayDiff(o.due))}</dd></div>` : ''}</dl>
    ${o.text ? `<p class="say">${esc(o.text)}</p>` : ''}${a.length ? `<dl class="kv col">${a.map(([q, v]) => `<div><dt>${esc(q)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    <div class="acts">${o.phone ? link(waLink(o.phone, `سڵاو ${o.name}، سەبارەت بە ${svcName(o.svc)}:\n`), 'wa', 'واتساپ') : ''}${btn('cpBrief', 'copy', 'کۆپی پلانی دروستکردن', '', `data-id="${id}"`)}${btn('ordQuote', 'price', 'پێشنیاری نرخ', '', `data-id="${id}"`)}${btn('editOrd', 'edit', 'گۆڕین', '', `data-id="${id}"`)}${btn('delOrd', 'trash', 'سڕینەوە', 'danger', `data-id="${id}"`)}</div>`, btn('ordRec', 'rec', 'وەسڵ بۆ ئەم داواکارییە', 'pri wide', `data-id="${id}"`));
}

// ═══ نرخەکان ═══
const market = p => p.lo ? `${show(p.lo)} ${p.hi ? 'تا ' + show(p.hi) : 'بەرەو سەرەوە'}${p.per ? `، ${p.per}` : ''}` : '';
const near = p => { const f = n => V.usd ? show(n) : nf.format(n / 1000), u = V.usd ? '' : ' هەزار'; return p.hi ? `${f(p.lo)} تا ${f(p.hi)}${u}` : `لە ${f(p.lo)}${u} ـەوە`; };
function price() {
  const row = p => `<li class="pr ${V.cart.has(p.id) ? 'sel' : ''}"><label class="ck"><input type="checkbox" data-cart="${esc(p.id)}" ${V.cart.has(p.id) ? 'checked' : ''}><span><b>${esc(p.t)}</b>${p.lo ? `<small>بازاڕ: ${near(p)}</small>` : p.src?.length ? '' : '<small>خەمڵاندن</small>'}</span></label><span class="z">${show(p.price)}${p.fee ? `<small>+ ${show(p.fee)} ساڵانە</small>` : ''}</span><button type="button" class="ic" data-a="priceMore" data-id="${esc(p.id)}" aria-label="وردەکاری ${esc(p.t)}">${i('edit')}</button></li>`;
  return head('نرخەکان', btn('usd', '', V.usd ? 'بە دینار' : 'بە دۆلار') + btn('editPrice', 'plus', 'زیادکردن')) + chips('priceG', [['sys', 'سیستەمەکان'], ['add', 'زیادکراوەکان']]) + `<ul class="list">${prices(V.priceG).map(row).join('')}</ul>
    <p class="note">ژمارەی گەورە نرخی تۆیە و دەیگۆڕیت. نرخی بازاڕ لە ${fmtDay(PRICE_CHECKED)} لە ماڵپەڕی کۆمپانیاکانی عێراقەوە وەرگیراوە. <button type="button" class="t" data-a="setForm">$1 = ${nf.format(rate())} دینار</button></p><div id="cart">${cartBar()}</div>`;
}
const cart = () => [...V.cart].map(id => Vault.get('prices', id)).filter(Boolean);
function cartBar() { const c = cart(); if (!c.length) return ''; const s = c.reduce((a, p) => a + p.price, 0), f = c.reduce((a, p) => a + (p.fee || 0), 0); return `<div class="cart"><div><b>${show(s)}</b>${f ? `<small>+ ${show(f)} ساڵانە</small>` : `<small>${c.length} بڕگە</small>`}</div>${btn('cartGo', 'price', 'پێشنیار', '', 'data-v="quote"')}${btn('cartGo', 'rec', 'وەسڵ', 'pri', 'data-v="receipt"')}</div>`; }
function priceForm(p) {
  F = p ? { type: 'price', ...p } : { type: 'price', isNew: true, id: uid(), g: 'sys', t: '', price: 0, fee: 0, src: [], kinds: ['other'], f: [], q: [] };
  sheet(p ? esc(p.t) : 'نرخی نوێ', `${field('t', 'ناو')}<div class="g2">${field('price', 'نرخی تۆ (دینار)', { mode: 'decimal', money: 1, dir: 'ltr' })}${F.g === 'sys' ? field('fee', 'نوێکردنەوەی ساڵانە', { mode: 'decimal', money: 1, dir: 'ltr' }) : ''}</div>${p ? '' : field('g', 'بەش', { opts: [['sys', 'سیستەم'], ['add', 'زیادکراو']] })}${F.g === 'sys' ? field('d', 'ڕوونکردنەوە بۆ کڕیار', { area: 2 }) : ''}
    ${p?.lo ? `<h3>بازاڕی عێراق</h3><p>${market(p)}</p>` : ''}${p?.src?.length ? `<ul class="plain">${p.src.map(s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.n)}</a> ${esc(s.t)}</li>`).join('')}</ul>` : p ? '<p class="empty">بۆ ئەمە سەرچاوەی نرخی بازاڕ نەدۆزرایەوە؛ ژمارەکە خەمڵاندنە.</p>' : ''}
    ${p ? `<div class="acts">${p.g === 'sys' ? btn('sendSvc', 'wa', 'ناردنی زانیاری', '', `data-id="${p.id}"`) + filmBtn(p.id) : ''}${btn('delPrice', 'trash', 'سڕینەوە', 'danger', `data-id="${p.id}"`)}</div>` : ''}`, btn('savePrice', '', 'نرخەکە هەڵبگرە', 'pri wide'));
}
const svcText = p => { const eg = sysAll().filter(s => s.show && s.svc === p.id && (s.demo || s.page)); return [`*${p.t}*`, p.d, '', ...(p.f || []).map(x => '• ' + x), '', `نرخ: ${cash(p.price)}`, ...(p.fee ? [`نوێکردنەوەی ساڵانە: ${cash(p.fee)}`] : []), ...(eg.length ? ['', 'نموونە:', ...eg.map(s => `${s.name}: ${absUrl(s.demo || s.page)}`)] : []), '', `${Vault.set.biz} ${Vault.set.phone}`].join('\n'); };
const allText = () => [`*سیستەمەکانی ${Vault.set.biz}*`, '', ...prices('sys').map(p => `• ${p.t}`), '', 'نموونەی کارەکانم:', ...sysAll().filter(s => s.show && (s.demo || s.page)).map(s => `${s.name}: ${absUrl(s.demo || s.page)}`), '', `بۆ داواکاری: ${Vault.set.phone}`].join('\n');

// ═══ ڤیدیۆکان ═══
const filmBtn = svc => { const f = FILMS.find(x => x.svc === svc && (svc !== 'custom' || x.id === 'custom')); return f ? btn('filmView', 'film', 'ڤیدیۆ', '', `data-id="${f.id}"`) : ''; };
const filmTile = f => `<button type="button" class="film" data-a="filmView" data-id="${f.id}"><img src="videos/${f.id}.jpg" alt="" loading="lazy" width="270" height="480"><span>${f.t}</span></button>`;
function film() { return head('ڤیدیۆکان') + `<p class="note">ڤیدیۆیەک هەڵبژێرە، پاشان لە واتساپ بۆ خاوەن کار بینێرە.</p><div class="films">${FILMS.map(filmTile).join('')}</div>`; }
let filmFile = null;
async function filmView(id) {
  const f = FILMS.find(x => x.id === id), src = `videos/${id}.mp4`; F = null; filmFile = null;
  sheet(f.t, `<video class="vid" src="${src}" poster="videos/${id}.jpg" controls playsinline autoplay preload="auto"></video>`, V.kiosk ? btn('newOrd', 'ord', 'داوای بکە', 'pri wide', `data-pre='${JSON.stringify({ svc: f.svc })}'`)
    : `<div class="fb">${btn('filmSend', 'wa', 'ئامادە دەبێت…', 'pri', `data-id="${id}" disabled`)}${btn('filmLink', 'copy', 'لینک', '', `data-id="${id}"`)}${btn('filmSave', 'down', 'داگرتن', '', `data-id="${id}"`)}</div>`);
  if (V.kiosk) return; const b = $('[data-a=filmSend]', dlg), url = absUrl(new URL(src, location.href).pathname); let ok = false;
  try { const r = await fetch(src); if (r.ok) { const x = new File([await r.blob()], `DevMuhamad-${id}.mp4`, { type: 'video/mp4' }); ok = !!navigator.canShare?.({ files: [x] }); if (b?.isConnected) filmFile = x; } } catch {}
  if (b?.isConnected) { b.disabled = false; b.lastChild.textContent = ok ? 'ناردنی ڤیدیۆ' : 'ناردنی لینک'; b.dataset.url = url; b.dataset.ok = ok ? '1' : ''; }
}

// ═══ پیشاندان بە کڕیار ═══
function kiosk() {
  document.body.className = 'kiosk'; const list = prices('sys').filter(p => !V.kKind || p.kinds?.includes(V.kKind));
  app.innerHTML = `<header class="khd"><div><b>${esc(Vault.set.biz)}</b><span dir="ltr">${esc(Vault.set.phone)}</span></div><button type="button" class="ic" data-a="kOut" aria-label="گەڕانەوە بۆ Employee">${i('lock')}</button></header>
  <main><h1>کارەکەت چییە؟</h1>${chips('kKind', [['', 'هەمووی'], ...Object.entries(KINDS)])}<section class="svcs">${list.map(p => { const eg = sysAll().filter(s => s.show && s.svc === p.id && (s.demo || s.page)); return `<article class="svc">${p.img ? `<img src="/img/${esc(p.img)}.webp" alt="" loading="lazy" width="768" height="512">` : ''}<div><h2>${esc(p.t)}</h2><p>${esc(p.d || '')}</p>${p.f?.length ? `<ul>${p.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${V.kPrice ? `<p class="kp">${show(p.price)}${p.fee ? ` <small>+ ${show(p.fee)} ساڵانە</small>` : ''}</p>` : ''}
    <div class="bs">${btn('newOrd', 'ord', 'داوای بکە', 'pri', `data-pre='${esc(JSON.stringify({ svc: p.id }))}'`)}${filmBtn(p.id)}${eg.map(s => link(s.demo || s.page, 'open', 'نموونە: ' + esc(s.name))).join('')}</div></div></article>`; }).join('')}</section></main>`;
}

// ═══ ڕێکخستن ═══
const setRow = (a, icon, t, sub) => `<li><button type="button" class="li" data-a="${a}">${i(icon)}<span class="a"><b>${t}</b><small>${sub}</small></span></button></li>`;
function gear() {
  const L = Vault.state.local, h = { 0: 'هەر جارێک', 1: '١ کاتژمێر', 12: '١٢ کاتژمێر', 168: '٧ ڕۆژ' }[Vault.set.hours];
  return head('ڕێکخستن') + `<ul class="list set">${canInstall() ? setRow('installView', 'down', 'بیکە بە ئەپ', 'لەسەر شاشەی مۆبایلەکەت دایبنێ') : ''}${setRow('setForm', 'rec', 'زانیاری سەر وەسڵ و دۆلار', `${esc(Vault.set.biz)}، $1 = ${nf.format(rate())}`)}${setRow('backupView', 'down', 'باکئەپ', L.backup ? 'دوا جار: ' + fmtDay(L.backup) : '<span class="bad">هێشتا باکئەپت نییە</span>')}${setRow('syncView', 'db', 'هاوکاتکردنی ئامێرەکان', L.sync ? `<span class="sync">${esc(L.sync.email)}</span>` : 'نەبەستراوەتەوە')}${setRow('newPin', 'edit', 'گۆڕینی پینکۆد', 'خۆکار دادەخرێت دوای: ' + h)}
    <li><label class="li sw">${i('show')}<span class="a"><b>نرخ لە پیشاندان بە کڕیار</b><small>کڕیار نرخەکانت ببینێت</small></span><input type="checkbox" role="switch" data-kprice ${Vault.set.kPrice ? 'checked' : ''}></label></li>${setRow('lock', 'lock', 'ئێستا دایبخە', 'جاری داهاتوو پینکۆد دەوێت')}${setRow('update', 'down', 'پشکنینی وەشانی نوێ', `وەشانی ${VER}`)}</ul>`;
}
function setForm() {
  F = { type: 'set', ...Vault.set };
  sheet('زانیاری سەر وەسڵ و دۆلار', `<div class="g2">${field('biz', 'ناوی کار')}${field('phone', 'مۆبایل', { type: 'tel', dir: 'ltr' })}${field('rate', '$1 بە دینار', { mode: 'decimal', money: 1, dir: 'ltr' })}${field('hours', 'خۆکار دابخرێت دوای', { opts: [[0, 'هەر جارێک'], [1, '١ کاتژمێر'], [12, '١٢ کاتژمێر'], [168, '٧ ڕۆژ']] })}</div><p class="note">نرخی دۆلار دوا جار لە ${fmtDay(Vault.set.rateDay)} نوێ کراوەتەوە.</p>`, btn('saveSet', '', 'هەڵیبگرە', 'pri wide'));
}
function backupView() { F = null; sheet('باکئەپ', '<p class="note">وەسڵ و داواکارییەکانت تەنها لەم ئامێرەدا هەڵدەگیرێن. ئەگەر مۆبایلەکە بگۆڕیت یان داتای وێبگەڕ بسڕیتەوە، بە باکئەپ دەیانگەڕێنیتەوە.</p>', `<div class="two-b">${btn('restore', 'share', 'گەڕاندنەوە')}${btn('backup', 'down', 'باکئەپ دابگرە', 'pri')}</div>`); }
function syncView() {
  const c = Sync.cfg; if (!c) return A.syncForm(); F = null;
  sheet('هاوکاتکردنی ئامێرەکان', `<dl class="kv"><div><dt>ئیمەیڵ</dt><dd dir="ltr">${esc(c.email)}</dd></div><div><dt>دۆخ</dt><dd class="sync"></dd></div></dl>`, `<div class="two-b">${btn('syncOff', 'x', 'پچڕاندن')}${btn('syncNow', 'db', 'ئێستا هاوکاتی بکە', 'pri')}</div>`); syncDot();
}
function sysForm(s) {
  F = s ? { type: 'sys', supaUrl: s.supa, ...s } : { type: 'sys', isNew: true, id: uid(), name: '', kind: 'food', svc: 'menu', color: '#26364D', show: false, pin: false, supaUrl: '' };
  sheet(s ? 'گۆڕینی سیستەم' : 'سیستەمی نوێ', segs(['سەرەکی', 'Supabase', 'زیاتر'], [`${field('name', 'ناوی سیستەم')}<div class="g2">${field('kind', 'بۆ کێیە؟', { opts: Object.entries(KINDS) })}${field('svc', 'جۆری سیستەم', { opts: prices('sys').map(p => [p.id, p.t]) })}</div>
    ${field('page', 'لینکی سیستەم', { dir: 'ltr', ph: '/folder/ یان https://…' })}${field('dash', 'لینکی داشبۆرد', { dir: 'ltr' })}${field('demo', 'لینکی دیمۆ', { dir: 'ltr' })}`, `${field('paste', 'هەمووی پێکەوە پەیست بکە', { area: 2, dir: 'ltr', ph: 'URL و Key بە خۆی جیا دەکاتەوە' })}${field('supaUrl', 'Project URL', { dir: 'ltr', ph: 'https://xxxx.supabase.co' })}${field('key', 'Publishable / anon key', { dir: 'ltr', ph: 'sb_publishable_…' })}${field('mail', 'ئیمەیڵی بەڕێوەبەر', { dir: 'ltr' })}
    <p class="note">کلیلی secret و service_role و وشەی نهێنی لێرە مەنووسە؛ ئەوانە لە بەرنامەی پارێزەری وشەی نهێنیدا هەڵبگرە.</p>`, `<div class="g2">${field('owner', 'ناوی خاوەنەکەی')}${field('ownerPhone', 'مۆبایل', { type: 'tel', dir: 'ltr' })}</div>${field('memo', 'تێبینی بۆ خۆت', { area: 2 })}${field('alias', 'ناوی تر بۆ گەڕان', { ph: 'ئاراش، ارش' })}${field('color', 'ڕەنگی تابلۆ', { type: 'color' })}
    ${check('pin', 'لە سەرەتا جێگیری بکە')}${check('show', 'وەک نموونە پیشانی کڕیار بدرێت')}`]), btn('saveSys', '', 'سیستەمەکە هەڵبگرە', 'pri wide'));
}
function sysMore(s) {
  F = null; const h = H[s.id], ref = supaRef(s.supa);
  sheet(esc(s.name), `<div class="acts">${s.page ? link(s.page, 'open', 'کردنەوەی سیستەم') : ''}${s.dash ? link(s.dash, 'dash', 'داشبۆرد') : ''}${s.demo ? link(s.demo, 'show', 'دیمۆ') : ''}${s.page || s.demo ? btn('shareSys', 'share', 'ناردنی لینک', '', `data-id="${s.id}"`) : ''}${s.ownerPhone ? link(waLink(s.ownerPhone, ''), 'wa', 'خاوەنەکەی') : ''}${s.svc ? filmBtn(s.svc) : ''}${btn('pinSys', 'pin', s.pin ? 'لە سەرەتا لایبە' : 'لە سەرەتا جێگیری بکە', '', `data-id="${s.id}"`)}</div>
    <h3>Supabase</h3>${s.supa ? `<dl class="kv"><div><dt>Project</dt><dd dir="ltr">${esc(ref)}</dd></div><div><dt>Key</dt><dd dir="ltr">${s.key ? esc(s.key.slice(0, 22)) + '…' : 'نەنووسراوە'}</dd></div>${s.mail ? `<div><dt>ئیمەیڵ</dt><dd dir="ltr">${esc(s.mail)}</dd></div>` : ''}<div><dt>سێرڤەر</dt><dd id="hs">${h ? hTxt(h) : 'نەپشکنراوە'}</dd></div></dl><div class="acts">${link(`https://supabase.com/dashboard/project/${ref}`, 'db', 'کردنەوە لە Supabase')}${s.key ? btn('pingOne', 'dash', 'پشکنینی سێرڤەر', '', `data-id="${s.id}"`) + btn('cpSupa', 'copy', 'کۆپی URL و Key', '', `data-id="${s.id}"`) : ''}</div>` : '<p class="empty">زانیاری Supabase نەنووسراوە. «گۆڕین» دابگرە و بینووسە.</p>'}
    ${s.owner || s.memo ? `<h3>تێبینی</h3><p class="say">${esc([s.owner, s.memo].filter(Boolean).join('\n'))}</p>` : ''}<div class="acts">${btn('delSys', 'trash', 'لابردن لە لیست', 'danger', `data-id="${s.id}"`)}</div>`, btn('editSys', 'edit', 'گۆڕین', 'pri wide', `data-id="${s.id}"`));
}
const hTxt = h => h.busy ? 'دەپشکنرێت…' : h.ok ? `کار دەکات (${h.ms}ms)` : h.code ? `کێشەی هەیە (کۆدی ${h.code})` : 'وەڵام ناداتەوە؛ لەوانەیە پڕۆژەکە وەستێنرابێت';

// ═══ پەنجەرە ═══
// ئەگەر لە ناوەڕاستی نووسیندا ئەپەکە بەجێ بهێڵیت، نووسینەکەت (کۆدکراو) هەڵدەگیرێت
function keepDraft() { if (dlg.open && dlg.dataset.dirty && !V.kiosk && ['rec', 'ord'].includes(F?.type)) { Vault.state.local.draft = structuredClone(F); Vault.save(); } }
function dropDraft() { if (Vault.state?.local.draft) { delete Vault.state.local.draft; Vault.save(); } }
function openDraft() { const d = Vault.state.local.draft; if (!d || V.kiosk) return false; F = structuredClone(d); d.type === 'rec' ? recForm() : ordForm(); dlg.dataset.dirty = '1'; toast('لەو شوێنەوە درێژەی پێ بدە کە وازت لێ هێنا'); return true; }
let closeT = 0;
function sheet(title, body, foot = '') {
  clearTimeout(closeT); dlg.classList.remove('closing'); dlg.style.transform = ''; dropDraft();
  delete dlg.dataset.rec; dlg.dataset.dirty = ''; if (shot) { URL.revokeObjectURL(shot.url); shot = null; }
  dlg.innerHTML = `<div class="sh"><header><i class="grab"></i><h2 id="sheet-t">${title}</h2><button type="button" class="ic" data-a="close" aria-label="داخستن">${i('x')}</button></header><div class="bd">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
  if (!dlg.open) dlg.showModal(); $('.bd', dlg).scrollTop = 0;
}
async function closeSheet(force) {
  if (!dlg.open || dlg.classList.contains('closing')) return;
  if (!force && dlg.dataset.dirty && !await ask('هەڵنەگیراوە', 'ئەوەی نووسیوتە لەدەست دەچێت. دابخرێت؟', 'دایبخە', 'بگەڕێوە')) { dlg.style.transform = ''; return; }
  dlg.dataset.dirty = ''; delete dlg.dataset.rec; dropDraft(); F = null; if (Vault.state) pinDone = null; document.activeElement?.blur?.(); dlg.classList.add('closing');
  closeT = setTimeout(() => { dlg.classList.remove('closing'); dlg.style.transform = ''; dlg.close(); dlg.innerHTML = ''; }, 170);
  render();
}
dlg.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
dlg.addEventListener('click', e => { if (e.target === dlg) closeSheet(); });
// پرسیاری دڵنیابوونەوە، لە جیاتی پەنجەرەی وێبگەڕ
const askBox = $('#ask'); let askEnd = null;
const ask = (title, text, yes, no = 'نەخێر') => new Promise(ok => {
  askBox.innerHTML = `<h2 id="ask-t">${title}</h2><p>${text}</p><div class="two-b"><button type="button" class="b" data-r="0">${no}</button><button type="button" class="b red" data-r="1">${yes}</button></div>`;
  askEnd = v => { askEnd = null; askBox.close(); ok(v); }; askBox.showModal();
});
askBox.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b || e.target === askBox) askEnd?.(b?.dataset.r === '1'); });
askBox.addEventListener('cancel', e => { e.preventDefault(); askEnd?.(false); });
// ڕاکێشان بۆ خوارەوە مۆدەلەکە دادەخات
let drag = null;
dlg.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target.closest('.sh > header') && !e.target.closest('button')) drag = { y: e.clientY, t: Date.now(), d: 0, id: e.pointerId }; });
addEventListener('pointermove', e => { if (drag?.id !== e.pointerId) return; drag.d = Math.max(0, e.clientY - drag.y); dlg.style.transition = 'none'; dlg.style.transform = `translateY(${drag.d}px)`; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (drag?.id !== e.pointerId) return; const { d, t } = drag; drag = null; dlg.style.transition = ''; if (n === 'pointerup' && (d > 110 || (d > 40 && Date.now() - t < 220))) closeSheet(); else dlg.style.transform = ''; });
// دوگمەی گەڕانەوەی مۆبایل: یەکەم مۆدەل دادەخات، پاشان دەچێتەوە سەرەتا
const guard = () => { if (!history.state?.g) history.pushState({ g: 1 }, ''); };
addEventListener('pointerdown', guard, { passive: true });
addEventListener('popstate', () => {
  if (askEnd) { askEnd(false); return guard(); } if (dlg.open) { closeSheet(); return guard(); }
  if (V.kiosk) return guard(); if (Vault.state && V.tab !== 'home') { V.tab = 'home'; render(); $('main').scrollTop = 0; return guard(); }
  history.back();
});
// بێ زووم، و مۆدەل هەمیشە لەسەر کیبۆردەکە دەوەستێت
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
let tallest = 0, wide = 0;
function fit() {
  const v = visualViewport; if (!v) return; if (wide !== innerWidth) { wide = innerWidth; tallest = 0; } tallest = Math.max(tallest, v.height);
  const r = document.documentElement; r.style.setProperty('--vh', v.height + 'px'); r.style.setProperty('--kb', Math.max(0, innerHeight - v.height - v.offsetTop) + 'px'); r.classList.toggle('kb', v.height < tallest * 0.78);
}
visualViewport?.addEventListener('resize', fit); visualViewport?.addEventListener('scroll', fit); fit();
addEventListener('focusin', e => { if (e.target.matches('.bd input,.bd textarea')) setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 280); });
const askPin = (title, sub, done) => { sheet(title, pinView('', sub)); $('.lock h1', dlg).remove(); $('.lock img', dlg).remove(); pinBuf = ''; pinDone = done; };

document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'cmd') { V.q = t.value; return think(); }
  if (t.id === 'cq') { V.cq = t.value; const q = norm(t.value); $('#cl').innerHTML = custList(people().filter(c => !q || norm(c.name).includes(q) || c.key.includes(q.replace(/^0/, ''))), q); return; }
  if (t.matches('[data-money]')) { const raw = latin(t.value).replace(/[^\d.]/g, ''), end = t.value.length - t.selectionEnd; if (raw && !raw.endsWith('.') && !/\.\d*0$/.test(raw)) { t.value = nf.format(+raw); const p = Math.max(0, t.value.length - end); t.setSelectionRange(p, p); } }
  if (!F) return; if (dlg.open) dlg.dataset.dirty = '1';
  if (t.dataset.f) { const k = t.dataset.f; F[k] = t.type === 'checkbox' ? t.checked : 'money' in t.dataset ? num(t.value) : t.value; if (k === 'paste') paste(t.value); if (k === 'cur' || k === 'disc' || k === 'paidNow') drawTot(); if (k === 'svc' && F.type === 'ord') drawQs(); if (k === 'lang') { const [a, b] = F.lang === 'ar' ? ['t', 'ar'] : ['ar', 't']; F.items.forEach(x => { const p = prices().find(p => p[a] && p[a] === x.t); if (p?.[b]) x.t = p[b]; }); drawItems(); } if (k === 'feeA' && F.feeA && !F.feeOn) { F.feeOn = true; $('[data-f=feeOn]').checked = true; } }
  else if (t.dataset.p) { const it = F.items[t.dataset.i]; it[t.dataset.p] = t.dataset.p === 't' ? t.value : num(t.value); drawTot(); }
  else if (t.dataset.q) F.ans[t.dataset.q] = t.value;
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.dataset.cart) { t.checked ? V.cart.add(t.dataset.cart) : V.cart.delete(t.dataset.cart); t.closest('.pr').classList.toggle('sel', t.checked); $('#cart').innerHTML = cartBar(); }
  if ('kprice' in t.dataset) await Vault.put('settings', { ...Vault.set, kPrice: t.checked });
});
function paste(v) { const u = cleanSupa((/https:\/\/[a-z0-9]{20}\.supabase\.co/.exec(v) || [])[0]), k = (/sb_publishable_[\w-]+|eyJ[\w-]+\.[\w-]+\.[\w-]+/.exec(v) || [])[0]; const put = (f, x) => { if (x) { F[f] = x; $(`[data-f=${f}]`).value = x; } }; put('supaUrl', u); if (k && !isSecretKey(k)) put('key', k); put('mail', (/[\w.+-]+@[\w-]+\.[\w.]+/.exec(v) || [])[0]); if (/sb_secret_/.test(v) || (k && isSecretKey(k))) toast('کلیلی نهێنی وەرناگیرێت. تەنها publishable / anon'); }
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'owner') $('[data-a=owner]').click(); if (e.key === 'Enter' && e.target.id === 'cmd') { e.preventDefault(); if (parse(V.q).has.dash && $('#think .strip a')) return $('#think .strip a').click(); $('#think .b.pri, #think .board .go, #think .li, #think .b')?.click(); } });
document.addEventListener('click', e => {
  const k = e.target.closest('[data-k]'); if (k && k.closest('.pad')) return pinKey(k.dataset.k);
  const b = e.target.closest('[data-a]'); if (!b || !A[b.dataset.a]) return;
  if (b.busy) return; b.busy = true; // دوو جار داگرتن دوو تۆمار دروست ناکات
  Promise.resolve().then(() => A[b.dataset.a](b.dataset, b)).finally(() => { b.busy = false; }).catch(x => { console.error(x); toast(x?.name === 'QuotaExceededError' ? 'شوێنی هەڵگرتن پڕ بووە' : 'نەکرا، دووبارە هەوڵ بدەوە'); });
});
const preOf = d => d.pre ? JSON.parse(d.pre) : {};
const strip = ({ type, isNew, paste, ...r }) => r;

const A = {
  update: async () => { document.activeElement?.blur(); if (!swReg) return toast('نوێکردنەوە لەم وێبگەڕەدا کار ناکات'); if (!swReg.waiting) { try { await swReg.update(); } catch { return toast('ئینتەرنێت نییە'); } const w = swReg.installing; if (w) { toast('وەشانی نوێ دادەبەزێت…'); await new Promise(r => w.addEventListener('statechange', () => w.state !== 'installing' && r())); } } if (swReg.waiting) applyUpdate(); else toast('ئەمە نوێترین وەشانە'); },
  tab: d => { V.tab = d.v; F = null; render(); $('main').scrollTop = 0; }, chip: (d, b) => { V[d.k] = d.v; const x = b.parentNode.scrollLeft; render(); const c = $('main .chips'); if (c) c.scrollLeft = x; }, close: () => closeSheet(), seg: (d, b) => { $$('[data-a=seg]', dlg).forEach(x => x.setAttribute('aria-selected', x === b)); $$('.pane', dlg).forEach((p, n) => p.hidden = n !== +d.n); $('.bd', dlg).scrollTop = 0; },
  lock: () => Vault.lock(),
  installView: () => installView(),
  install: async () => { if (!installEvt) return installView(); const e = installEvt; installEvt = null; await e.prompt(); closeSheet(true); },
  owner: async (d, b) => {
    const code = $('#owner').value.replace(/\s/g, '').toLowerCase(); if (!code) return pinSay('کۆدەکە بنووسە', true);
    b.disabled = true; pinSay('چاوەڕێ بە…');
    try { const x = await open_(await deriveKey(code, SEED_BOX.salt), SEED_BOX); SEED_SYSTEMS = x.s; SEED_PRICES = x.p; } catch { b.disabled = false; return pinSay('کۆدەکە هەڵەیە', true); }
    lockScreen();
  },
  forgot: async () => { if (await ask('پینکۆدەکە ناگەڕێتەوە', 'دەتوانیت هەموو داتای ئەم ئامێرە بسڕیتەوە و لە سەرەتاوە دەست پێ بکەیت. باکئەپەکانت دەمێننەوە.', 'بیسڕەوە') && await ask('دڵنیایت؟', 'هەموو وەسڵ و داواکارییەکانی ئەم ئامێرە دەسڕێنەوە و ناگەڕێنەوە.', 'بەڵێ، بیسڕەوە')) { localStorage.removeItem(Vault.KEY); lockScreen(); } },
  newRec: d => { F = draft('receipt', preOf(d)); recForm(); }, newQuote: d => { F = draft('quote', preOf(d)); recForm(); },
  addItem: d => { const p = d.id && Vault.get('prices', d.id), conv = n => F.cur === 'USD' ? Math.round(n / rate()) : n, it = p ? { t: F.lang === 'ar' && p.ar ? p.ar : p.t, q: 1, p: conv(p.price) } : { t: '', q: 1, p: 0 }, blank = F.items.findIndex(x => !x.t && !x.p); if (p && blank >= 0) F.items[blank] = it; else F.items.push(it); if (p?.fee && !F.feeOn) { F.feeA = conv(p.fee); $('[data-f=feeA]').value = nf.format(F.feeA); } dlg.dataset.dirty = '1'; drawItems(); if (!p) $('#items .item:last-child input').focus(); },
  rmItem: d => { F.items.splice(+d.n, 1); if (!F.items.length) F.items.push({ t: '', q: 1, p: 0 }); drawItems(); },
  payAll: () => { F.paidNow = totals(F).total; $('[data-f=paidNow]').value = nf.format(F.paidNow); drawTot(); },
  saveRec: async (d, b) => {
    const items = F.items.filter(x => x.t.trim() || x.p); if (!F.name.trim()) { $('[data-f=name]').focus(); return toast('ناوی کڕیار بنووسە'); } if (!items.length || !totals({ ...F, items }).sub) return toast('لانیکەم یەک بڕگە و نرخەکەی بنووسە'); if (!F.date) return toast('بەروار دیاری بکە');
    const T = totals({ ...F, items }); if (F.paidNow > T.total) return toast('پارەی وەرگیراو لە کۆی گشتی زیاترە');
    b.disabled = true; const { paidNow, how, feeOn, feeA, feeE, renews, from, ord, ...r } = strip(F), old = Vault.get('receipts', r.id);
    r.items = items.map(x => ({ ...x, t: x.t.trim() || 'بڕگە', q: x.q || 1 })); r.name = r.name.trim(); r.no ||= nextNo(r.kind, r.date);
    if (F.isNew) r.pays = paidNow ? [{ d: r.date, a: paidNow, m: how }] : [];
    r.fee = feeOn && feeA ? { a: feeA, every: feeE, next: old?.fee?.next && old.fee.every === feeE ? old.fee.next : addPeriod(r.date, feeE) } : null; if (ord) r.ord = ord;
    await Vault.put('receipts', r); V.q = '';
    if (renews) { const o = Vault.get('receipts', renews); if (o?.fee) await Vault.put('receipts', { ...o, fee: { ...o.fee, next: addPeriod(o.fee.next, o.fee.every) } }); }
    if (from) { const o = Vault.get('receipts', from); if (o) await Vault.put('receipts', { ...o, out: 'won' }); }
    viewRec(r.id);
  },
  viewRec: d => viewRec(d.id), editRec: d => { const r = Vault.get('receipts', d.id); F = { type: 'rec', ...structuredClone(r), feeOn: !!r.fee, feeA: r.fee?.a || 0, feeE: r.fee?.every || 'year' }; recForm(); },
  delRec: async d => { if (await ask('سڕینەوەی وەسڵ', 'ئەم وەسڵە بۆ هەمیشە بسڕدرێتەوە؟', 'بیسڕەوە')) { await Vault.del('receipts', d.id); closeSheet(true); toast('سڕایەوە'); } },
  big: (d, b) => b.closest('.shot').classList.toggle('full'),
  shRec: () => shot ? shareFile(shot.file, shot.file.name) : toast('وێنەکە هێشتا ئامادە نییە'), dlRec: () => shot ? (isIOS && isApp() ? shareFile(shot.file, shot.file.name) : save(shot.file)) : toast('وێنەکە هێشتا ئامادە نییە'),
  prRec: () => { if (!shot) return toast('وێنەکە هێشتا ئامادە نییە'); $('#print')?.remove(); const p = Object.assign(document.createElement('img'), { id: 'print', src: shot.url }); p.onload = () => { print(); }; document.body.append(p); },
  cpCust: d => copy(statement(people().find(c => c.key === d.id))),
  cpRec: d => copy(receiptText(Vault.get('receipts', d.id), Vault.set)),
  toRec: d => { const r = Vault.get('receipts', d.id); F = { ...draft('receipt', { name: r.name, phone: r.phone, cur: r.cur, items: structuredClone(r.items), ord: r.ord, from: r.id }), disc: r.disc, lang: r.lang, note: r.note, feeOn: !!r.fee, feeA: r.fee?.a || 0, feeE: r.fee?.every || 'year' }; recForm(); },
  followed: async d => { await Vault.put('receipts', { ...Vault.get('receipts', d.id), fu: isoDay() }); toast('تۆمار کرا. ٤ ڕۆژی تر بیرت دەخاتەوە'); },
  quoteNo: async d => { const r = Vault.get('receipts', d.id); await Vault.put('receipts', { ...r, out: r.out ? '' : 'lost' }); viewRec(d.id); },
  goRec: d => { V.recF = d.v; A.tab({ v: 'rec' }); }, viewCust: d => viewCust(d.id),
  linkSys: d => { const c = people().find(x => x.key === d.id); F = null; sheet('کام سیستەم هی ئەوە؟', `<ul class="list flat">${sysAll().map(s => li(esc(s.name), s.owner || s.ownerPhone ? 'خاوەن: ' + esc(s.owner || s.ownerPhone) : 'خاوەنی نەنووسراوە', 'linkTo', s.id)).join('')}</ul>`); dlg.dataset.cust = JSON.stringify({ name: c.name, phone: c.phone }); },
  linkTo: async d => { const c = JSON.parse(dlg.dataset.cust), s = Vault.get('systems', d.id); if ((s.owner || s.ownerPhone) && !await ask('خاوەنەکەی بگۆڕدرێت؟', `${esc(s.name)} ئێستا بە ناوی ${esc(s.owner || s.ownerPhone)} ـەوەیە.`, 'بیگۆڕە')) return; await Vault.put('systems', { ...s, ord: s.ord ?? s.u, owner: c.name, ownerPhone: c.phone }); const k = keyOf(c); viewCust(k); toast('بەسترایەوە'); },
  payForm: d => { const r = Vault.get('receipts', d.id); F = { type: 'pay', id: r.id, a: totals(r).left, d: isoDay(), m: PAY[0] }; sheet('پارەی نوێ وەرگیرا', `<p>${esc(r.name)}، ماوە ${cash(F.a, r.cur)}</p><div class="g2">${field('a', 'بڕ', { mode: 'decimal', money: 1, dir: 'ltr' })}${field('m', 'شێواز', { opts: PAY.map(p => [p, p]) })}${field('d', 'بەروار', { type: 'date' })}</div>`, btn('savePay', '', 'پارەکە تۆمار بکە', 'pri wide')); },
  savePay: async () => { const r = structuredClone(Vault.get('receipts', F.id)); if (!F.a) return toast('بڕی پارەکە بنووسە'); if (F.a > totals(r).left) return toast('لە بڕی ماوە زیاترە'); r.pays.push({ d: F.d || isoDay(), a: F.a, m: F.m }); await Vault.put('receipts', r); viewRec(r.id); },
  renew: d => { const r = Vault.get('receipts', d.id), L = RL[r.lang] || RL.ku; F = { ...draft('receipt', { name: r.name, phone: r.phone, cur: r.cur, items: [{ t: `${L.fee[r.fee.every]}: ${r.items[0].t}`, q: 1, p: r.fee.a }], renews: r.id }), lang: r.lang }; recForm(); },

  newOrd: d => { const p = preOf(d); F = { type: 'ord', isNew: true, id: uid(), at: Date.now(), st: 'new', name: p.name || '', phone: p.phone || '', svc: p.svc || 'custom', text: '', ans: {}, budget: p.cur === 'USD' ? p.amount * rate() : p.amount || 0, due: '' }; ordForm(); },
  editOrd: d => { F = { type: 'ord', ...structuredClone(Vault.get('orders', d.id)) }; F.ans ||= {}; ordForm(); },
  saveOrd: async (d, b) => { if (!F.name.trim() && !F.phone.trim()) { $('[data-f=name]').focus(); return toast('ناو یان مۆبایل بنووسە'); } b.disabled = true; const o = strip(F); await Vault.put('orders', o); V.q = ''; if (V.kiosk) { closeSheet(true); return toast('سوپاس، داواکارییەکەت هەڵگیرا'); } viewOrd(o.id); },
  viewOrd: d => viewOrd(d.id), setSt: async d => { await Vault.put('orders', { ...Vault.get('orders', d.id), st: d.v }); viewOrd(d.id); }, delOrd: async d => { if (await ask('سڕینەوەی داواکاری', 'ئەم داواکارییە بۆ هەمیشە بسڕدرێتەوە؟', 'بیسڕەوە')) { await Vault.del('orders', d.id); closeSheet(true); toast('سڕایەوە'); } },
  cpBrief: d => copy(brief(Vault.get('orders', d.id))), ordRec: d => A.fromOrd(d.id, 'receipt'), ordQuote: d => A.fromOrd(d.id, 'quote'),
  fromOrd: (id, kind) => { const o = Vault.get('orders', id); F = draft(kind, { name: o.name, phone: o.phone, svc: o.svc, amount: o.budget, ord: id }); recForm(); },

  usd: () => { V.usd = !V.usd; render(); }, priceMore: d => priceForm(Vault.get('prices', d.id)), editPrice: () => priceForm(),
  savePrice: async () => { if (!F.t.trim() || !F.price) return toast('ناو و نرخ بنووسە'); await Vault.put('prices', strip(F)); closeSheet(true); toast('نرخەکە هەڵگیرا'); }, delPrice: async d => { if (await ask('سڕینەوەی نرخ', 'لە لیستی نرخ بسڕدرێتەوە؟', 'بیسڕەوە')) { await Vault.del('prices', d.id); V.cart.delete(d.id); closeSheet(true); } },
  cartGo: d => { const c = cart(), cur = V.usd ? 'USD' : 'IQD', cv = n => V.usd ? Math.round(n / rate()) : n, fee = c.reduce((a, p) => a + (p.fee || 0), 0); F = { ...draft(d.v, { cur, items: c.map(p => ({ t: p.t, q: 1, p: cv(p.price) })) }), feeOn: !!fee, feeA: cv(fee) }; V.cart.clear(); recForm(); },
  sendSvc: d => shareText(svcText(Vault.get('prices', d.id))), sendAll: () => shareText(allText()), shareSys: d => { const s = Vault.get('systems', d.id); shareText(`${s.name}\n${absUrl(s.page || s.demo)}`); },

  filmView: d => filmView(d.id), filmLink: d => copy(absUrl(new URL(`videos/${d.id}.mp4`, location.href).pathname)),
  filmSave: d => filmFile ? (isIOS && isApp() ? shareFile(filmFile, filmFile.name) : save(filmFile)) : toast('ڤیدیۆکە هێشتا دادەبەزێت، چەند چرکەیەک چاوەڕێ بکە'),
  filmSend: async d => { if (d.ok && filmFile) { $('.vid', dlg)?.pause(); try { return await navigator.share({ files: [filmFile] }); } catch (e) { if (e.name === 'AbortError') return; } } const f = FILMS.find(x => x.id === d.id); window.open(waLink('', `${f.t}\n${d.url}\n\n${Vault.set.biz} ${Vault.set.phone}`), '_blank', 'noopener'); },
  kiosk: () => { V.kiosk = true; V.kKind = ''; V.kPrice = !!Vault.set.kPrice; sessionStorage.setItem('emp_kiosk', '1'); render(); },
  kOut: () => askPin('گەڕانەوە', 'پینکۆدەکەت بنووسە', async p => { if (await Vault.check(p)) { V.kiosk = false; sessionStorage.removeItem('emp_kiosk'); closeSheet(true); } else pinWrong(); }),

  editSys: d => sysForm(d.id && Vault.get('systems', d.id)), sysMore: d => sysMore(Vault.get('systems', d.id)),
  saveSys: async () => {
    if (!F.name.trim()) return toast('ناوی سیستەم بنووسە'); const s = strip(F);
    for (const [k, t] of [['page', 'لینکی سیستەم'], ['dash', 'لینکی داشبۆرد'], ['demo', 'لینکی دیمۆ']]) { const v = safeUrl(s[k]); if (s[k]?.trim() && !v) return toast(`${t} دروست نییە. بە / یان https دەست پێ بکات`); s[k] = v; }
    s.supa = cleanSupa(s.supaUrl); if (s.supaUrl?.trim() && !s.supa) return toast('Project URL دروست نییە. وەک: https://xxxx.supabase.co'); s.key = (s.key || '').trim(); if (s.key && isSecretKey(s.key)) return toast('ئەمە کلیلی نهێنییە. تەنها publishable / anon بنووسە'); if (!/^#[0-9a-f]{6}$/i.test(s.color)) s.color = '#26364D';
    delete s.supaUrl; s.ord ??= Vault.get('systems', s.id)?.u || Date.now(); delete H[s.id]; await Vault.put('systems', s); closeSheet(true); toast('سیستەمەکە هەڵگیرا'); health([s]);
  },
  pinSys: async d => { const s = Vault.get('systems', d.id); await Vault.put('systems', { ...s, ord: s.ord ?? s.u, pin: !s.pin }); closeSheet(true); }, delSys: async d => { if (await ask('لابردن لە لیست', 'تەنها لەم لیستە لادەبرێت، خودی سیستەمەکە دەمێنێتەوە. لابدرێت؟', 'لایبە')) { await Vault.del('systems', d.id); closeSheet(true); } },
  pingOne: async d => { const s = Vault.get('systems', d.id), p = ping(s); $('#hs').textContent = hTxt(H[s.id]); await p; if ($('#hs')) $('#hs').textContent = hTxt(H[s.id]); }, cpSupa: d => { const s = Vault.get('systems', d.id); copy(`${s.supa}\n${s.key}`); },
  healthAll: async () => { if (!navigator.onLine) return toast('ئینتەرنێت نییە'); const l = await health(sysAll()), bad = l.filter(s => !H[s.id].ok); toast(bad.length ? `${bad.length} سێرڤەر وەڵام ناداتەوە: ${bad.map(s => s.name).join('، ')}` : `هەر ${l.length} سێرڤەرەکە کار دەکەن`); },

  setForm: () => setForm(), backupView: () => backupView(), syncView: () => syncView(),
  saveSet: async () => { const s = strip(F); if (s.rate < 500 || s.rate > 5000) return toast('نرخی دۆلار بۆ یەک دۆلار بنووسە، وەک 1,680'); s.hours = +s.hours; if (s.rate !== Vault.set.rate) s.rateDay = isoDay(); await Vault.put('settings', s); await Vault.remember(); closeSheet(true); toast('هەڵگیرا'); },
  backup: async () => { await Vault.queue; const day = isoDay(); const done = await shareFile(new File([localStorage.getItem(Vault.KEY)], `employee-backup-${day}.json`, { type: 'application/json' }), 'Employee backup'); if (!done) return; Vault.state.local.backup = day; await Vault.save(); closeSheet(true); },
  restore: () => { const f = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' }); f.onchange = async () => { let v; try { v = JSON.parse(await f.files[0].text()); if (!v.salt || !v.iv || !v.data) throw 0; } catch { return toast('ئەم فایلە باکئەپی Employee نییە'); }
      if (!Vault.state) { localStorage.setItem(Vault.KEY, JSON.stringify(v)); lockScreen(); return pinSay('پینکۆدی باکئەپەکە بنووسە'); }
      askPin('گەڕاندنەوەی باکئەپ', 'پینکۆدی باکئەپەکە بنووسە', async p => { let s; try { s = await open_(await deriveKey(p, v.salt), v); } catch { return pinWrong(); } mergeInto(Vault.state, s); await Vault.save(); Sync.soon(); closeSheet(true); toast('باکئەپەکە گەڕێنرایەوە'); }); }; f.click(); },
  newPin: () => askPin('گۆڕینی پینکۆد', 'پینکۆدی ئێستات بنووسە', async p => { if (!await Vault.check(p)) return pinWrong(); let a = ''; pinSay('پینکۆدی نوێ بنووسە'); pinDone = async n => { if (!a) { if (/^(\d)\1+$/.test(n) || '01234567890'.includes(n)) return pinSay('زۆر ئاسانە. پینکۆدێکی تر هەڵبژێرە', true); a = n; return pinSay('دووبارە هەمان پینکۆدی نوێ بنووسەوە'); } if (a !== n) { a = ''; return pinSay('یەکسان نەبوون. دووبارە پینکۆدی نوێ بنووسە', true); } await Vault.changePin(n); closeSheet(true); toast('پینکۆد گۆڕدرا'); }; }),
  syncForm: () => { F = { type: 'sync', url: '', key: '', email: '', pw: '' }; sheet('بەستنەوە بە Supabase', `<ol class="steps"><li>لە پڕۆژەیەکی خۆت، SQL Editor بکەرەوە و ئەم کۆدە پەیست بکە. ${btn('cpSql', 'copy', 'کۆپی SQL')}</li><li>لە Authentication، Users، Add user: ئیمەیڵ و وشەی نهێنی دابنێ.</li><li>هەمان زانیاری لێرە بنووسە.</li></ol>${field('url', 'Project URL', { dir: 'ltr' })}${field('key', 'Publishable key', { dir: 'ltr' })}${field('email', 'ئیمەیڵ', { type: 'email', dir: 'ltr' })}${field('pw', 'وشەی نهێنی', { type: 'password', dir: 'ltr' })}<p class="note">وشەی نهێنی هەڵناگیرێت.</p>`, btn('syncGo', '', 'بیبەستەوە', 'pri wide')); },
  cpSql: async () => copy(await (await fetch('setup.sql')).text()),
  syncGo: async (d, b) => { const url = cleanSupa(F.url), key = F.key.trim(); if (!url || !key || !F.email || !F.pw) return toast('هەموو خانەکان پڕ بکەرەوە'); if (isSecretKey(key)) return toast('ئەمە کلیلی نهێنییە. تەنها publishable / anon بنووسە'); b.disabled = true; try { await Sync.connect(url, key, F.email.trim(), F.pw); } catch (e) { b.disabled = false; return toast(e.auth ? 'ئیمەیڵ، وشەی نهێنی یان کلیلەکە هەڵەیە' : 'پەیوەندی نەکرا. URL و ئینتەرنێت بپشکنە'); } closeSheet(true); await A.syncNow(); },
  syncNow: async () => { await Sync.run(); if (Sync.needPin) return askPin('پینکۆدی ئامێرەکەی تر', 'ئەو پینکۆدە بنووسە کە لە ئامێرەکەی تر داتناوە. لەمەودوا هەر ئەوە بۆ هەردووکیانە', async p => { await Sync.run(p); if (Sync.needPin) pinWrong(); else { closeSheet(true); toast(SYNC_TXT[Sync.status]); } }); toast(SYNC_TXT[Sync.status] || ''); render(); },
  syncOff: async () => { if (await ask('پچڕاندنی هاوکاتکردن', 'داتای ئەم ئامێرە دەمێنێتەوە، تەنها هاوکاتکردن دەوەستێت. بیپچڕێنم؟', 'بیپچڕێنە')) { delete Vault.state.local.sync; Sync.token = ''; Sync.exp = 0; Sync.needPin = false; await Vault.save(); closeSheet(true); } },
};
async function shareText(t) { if (navigator.share) { try { return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } } window.open(waLink('', t), '_blank', 'noopener'); }
addEventListener('afterprint', () => $('#print')?.remove());
addEventListener('online', () => Vault.state && Sync.run());
let away = 0, today = isoDay();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { away = Date.now(); if (Vault.state) keepDraft(); return applyUpdate(); }
  swReg?.update().catch(() => {}); if (!Vault.state) return;
  const h = Vault.set.hours; if (h ? Date.now() > Vault.exp : Date.now() - away > 60000) return V.kiosk ? null : Vault.lock();
  if (today !== isoDay()) { today = isoDay(); if (!dlg.open) render(); } Sync.soon();
});
addEventListener('pagehide', () => { if (Vault.state) keepDraft(); });
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input,textarea,select')) scrollTo(0, 0); }, 60));
// وەشانی نوێ خۆی دادەبەزێت و کاتێک کارت بە ئەپەکە نییە دەگۆڕدرێت
let swReg = null, reloading = false;
const idle = () => !dlg.open && !askEnd && !V.kiosk && !document.activeElement?.matches('input,textarea');
function applyUpdate() { if (swReg?.waiting && idle()) swReg.waiting.postMessage('go'); }
async function initSW() {
  if (!('serviceWorker' in navigator)) return; const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloading) return; if (!idle()) return; reloading = true; Vault.queue.catch(() => {}).then(() => location.reload()); });
  try { swReg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch { return; }
  const watch = w => w?.addEventListener('statechange', () => { if (w.state !== 'installed' || !had) return; if (!Vault.state) applyUpdate(); else if (V.tab === 'home' && idle()) render(); }); // لە شاشەی قوفڵدا دەستبەجێ
  watch(swReg.installing); swReg.addEventListener('updatefound', () => watch(swReg.installing)); if (!Vault.state || Date.now() - boot < 3000) applyUpdate();
}
const boot = Date.now(), VER = 11; // هەمان ژمارەی V لە sw.js

(async () => {
  if (top !== self) { document.documentElement.hidden = true; return; }
  initSW();
  if (!crypto.subtle) { app.innerHTML = '<p class="empty">ئەم پەڕەیە تەنها لە https کار دەکات.</p>'; return; }
  if (Vault.exists() && await Vault.resume()) start(); else lockScreen();
})();
