/* دڵ و قاپ: میوانەکە ئەوانەی حەزی لێیانە دیاری دەکات، دەچنە سەر قاپەکەی، و کە کاپتن هات پیشانی دەدات.
   هیچ شتێک نانێردرێت: تەنها لەسەر ئەم مۆبایلەیە و بۆ ئەمڕۆ (5ی بەیانی خۆی پاک دەبێتەوە) */
const PICKS = DATA.options?.likes !== false, HEART = 'M12 21C5.6 16.2 2.3 12.7 2.3 8.7 2.3 5.6 4.7 3.3 7.6 3.3c1.8 0 3.4.9 4.4 2.3 1-1.4 2.6-2.3 4.4-2.3 2.9 0 5.3 2.3 5.3 5.4 0 4-3.3 7.5-9.7 12.3z';
const heartSVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART}"/></svg>`;
const svg = (d, w = 2.6) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const PKEY = 'menu-picks:' + SLUG, itemOf = id => ITEMS.find(m => m.id === id);
/* [{id, n: چەند دانە, s: قەبارە}] */
let picks = (() => { const k = PICKS && store.get(PKEY); return k && k.d === workday() && Array.isArray(k.l) ? k.l.filter(p => itemOf(p.id)).map(p => ({ id: p.id, n: Math.max(1, Math.min(20, p.n | 0)), s: Math.max(0, Math.min(itemOf(p.id).prices.length - 1, p.s | 0)) })) : [] })();
const picked = id => picks.some(p => p.id === id), pieces = () => picks.reduce((s, p) => s + p.n, 0), sum = () => picks.reduce((s, p) => s + p.n * itemOf(p.id).prices[p.s], 0);

const plate = $('#plate'), ticket = $('#ticket');
if (!PICKS) { plate.remove(); ticket.remove() }
const likeHTML = (m, L) => PICKS ? `<button class="like" data-like="${esc(m.id)}" aria-pressed="${picked(m.id)}" aria-label="${esc(t('like'))}، ${esc(m.name[L])}">${heartSVG}</button>` : '';

/* شوێنی خواردنەکان لەسەر قاپەکە: لە 1 تا 5، هیچیان ناکەونە سەر یەک. [ناوەڕاستی x، ناوەڕاستی y، گەورەیی] بە لەسەدا */
const ring = (n, R, size, from = -90) => Array.from({ length: n }, (_, i) => { const a = (from + i * 360 / n) * Math.PI / 180; return [50 + R * Math.cos(a), 50 + R * Math.sin(a), size] });
const SEATS = [[], [[50, 50, 94]], [[26, 50, 49], [74, 50, 49]], ring(3, 27.5, 48), ring(4, 31, 44, -135), ring(5, 34, 40.5)];
const plated = new Map;      // id → وێنەکەی سەر قاپەکە
function layPlate() {
  const on = plate.querySelector('.on'), last = picks.slice(-5), seats = SEATS[last.length], at = ([x, y, z], k = 1) => `translate(${(x - z * k / 2).toFixed(1)}%,${(y - z * k / 2).toFixed(1)}%) scale(${(z * k / 100).toFixed(3)})`;
  for (const [id, e] of plated) if (!last.some(p => p.id === id)) { plated.delete(id); e.style.opacity = 0; setTimeout(() => e.remove(), 260) }
  last.forEach((p, i) => {
    let e = plated.get(p.id); if (!e) { e = new Image; e.alt = ''; e.src = thumb(itemOf(p.id)); e.style.transform = at(seats[i], .2); on.append(e); plated.set(p.id, e); e.getBoundingClientRect() }
    e.style.transform = at(seats[i]);
  });
}
/* هەموو دڵەکان و قاپەکە لەگەڵ لیستەکە یەک دەخات */
function syncPicks() {
  if (!PICKS) return;
  store.set(PKEY, { d: workday(), l: picks });
  for (const b of document.querySelectorAll('.like')) b.setAttribute('aria-pressed', picked(b.dataset.like));
  const n = pieces(); HTML.classList.toggle('plated', n > 0); plate.inert = !n; layPlate();
  plate.querySelector('.n').textContent = n; plate.setAttribute('aria-label', `${t('picks')}: ${n}`);
}
const pop = (e, k = 1.28) => calm || e.animate([{ transform: 'scale(1)' }, { transform: `scale(${2 - k})`, offset: .2 }, { transform: `scale(${k})`, offset: .55 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
/* نووسینێکی کورت لە تەنیشت قاپەکە، تەنها جاری یەکەم: دەڵێت بۆچییە */
let sayT; function say(words, ms) { const e = plate.querySelector('.say'); e.textContent = words; plate.classList.add('says'); clearTimeout(sayT); sayT = setTimeout(() => plate.classList.remove('says'), ms) }

/* ───── دڵە گەورەکە: وەک تیکتۆک و ئینستاگرام ─────
   پێشتر لەسەر کانڤاس کێشراوە و لەناو پەڕەکەدایە، بۆیە لە کاتی لێداندا هیچ شتێک دروست ناکرێت: تەنها دەجووڵێت (transform و opacity)، ئەوەش کاری GPU ـە و ناوەستێت */
const HS = 150, hearts = []; let turnH = 0;
function makeHearts() {
  if (!PICKS || calm || hearts.length) return; const k = Math.min(3, devicePixelRatio || 1), shape = new Path2D(HEART), c0 = document.createElement('canvas'); c0.width = c0.height = HS * k;
  const x = c0.getContext('2d'), z = HS * k / 24 * .78; x.translate(HS * k * .11, HS * k * .095); x.scale(z, z);
  const g = x.createLinearGradient(5, 3, 18, 21); g.addColorStop(0, '#ff5a76'); g.addColorStop(.45, '#fe2c55'); g.addColorStop(1, '#e3103f');
  x.shadowColor = 'rgba(60,4,16,.42)'; x.shadowBlur = 12 * k; x.shadowOffsetY = 5 * k; x.fillStyle = g; x.fill(shape); x.shadowColor = 'transparent';
  x.save(); x.clip(shape); const h = x.createRadialGradient(7.2, 7, 0, 7.2, 7, 6); h.addColorStop(0, 'rgba(255,255,255,.2)'); h.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = h; x.fillRect(0, 0, 24, 24); x.restore();
  for (let i = 0; i < 4; i++) { const c = document.createElement('canvas'); c.width = c.height = HS * k; c.className = 'big-heart'; c.getContext('2d').drawImage(c0, 0, 0); document.body.append(c); hearts.push(c) }
}
/* to: بۆ کوێ بچێت. ئەگەر نەبوو، بەرز دەبێتەوە و دەڕوات */
function bigHeart(x, y, to, size = 1) {
  makeHearts(); const e = hearts[turnH++ % hearts.length]; if (!e) return Promise.resolve(); e.getAnimations().forEach(a => a.cancel()); const id = e.turn = turnH; e.classList.add('on'); // تەنها لە کاتی جووڵەدا هەیە، ئەگینا هەموو فرەیمێک قورستر دەکات
  const r = Math.round(Math.random() * 40 - 20), X = x - HS / 2, Y = y - HS / 2, T = (dx, dy, s, a = r) => `translate3d(${(X + dx).toFixed(1)}px,${(Y + dy).toFixed(1)}px,0) rotate(${a}deg) scale(${(s * size).toFixed(3)})`, out = 'cubic-bezier(.2,.8,.3,1)', io = 'ease-in-out';
  const pops = (end) => [{ offset: 0, transform: T(0, 0, .25), opacity: 0, easing: out }, { offset: 90 / end, transform: T(0, 0, 1.22), opacity: 1, easing: io }, { offset: 190 / end, transform: T(0, 0, .9), opacity: 1, easing: io }, { offset: 280 / end, transform: T(0, 0, 1.05), opacity: 1, easing: io }, { offset: 360 / end, transform: T(0, 0, 1), opacity: 1 }];
  const all = to ? 900 : 1000, f = to ? [...pops(all), { offset: 470 / all, transform: T(0, 0, 1), opacity: 1, easing: 'cubic-bezier(.4,0,1,.7)' }, { offset: .8, transform: T((to.x - x) * .38, (to.y - y) * .34, .74, r / 2), opacity: 1, easing: 'cubic-bezier(.3,.3,.7,1)' }, { offset: 1, transform: T(to.x - x, to.y - y, .16, 0), opacity: .9 }]
    : [...pops(all), { offset: .58, transform: T(0, 0, 1), opacity: 1, easing: 'cubic-bezier(.4,0,.9,.6)' }, { offset: 1, transform: T(0, -120, 1.5, r * 1.4), opacity: 0 }];
  return e.animate(f, { duration: all, fill: 'forwards' }).finished.catch(() => {}).then(() => { if (e.turn === id) e.classList.remove('on') });
}
const middle = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } };
/* قاپەکە هێشتا دەرنەکەوتووە؟ شوێنەکەی هەر دەزانرێت، چونکە لە ناوەڕاستی خۆیەوە گەورە دەبێت */
function like(m, x, y, size = 1) {
  if (picked(m.id)) return bigHeart(x, y, null, size); const first = !picks.length;
  picks.push({ id: m.id, n: 1, s: m.prices.length > 1 ? sizeIndex(m) : 0 }); navigator.vibrate?.(12); store.set('menu-heart', 9); endHint();
  for (const b of document.querySelectorAll('.like')) if (b.dataset.like === m.id) b.setAttribute('aria-pressed', true);
  HTML.classList.add('plated');
  bigHeart(x, y, middle(plate), size).then(() => { syncPicks(); if (!picks.length) return; pop(plate.querySelector('.on'), 1.16); if (first) say(t('plateHint'), 5200) });
}
function unlike(id) { picks = picks.filter(p => p.id !== id); plate.classList.remove('says'); syncPicks() }

/* ───── دوو جار لێدان لە شانۆ ─────
   لە ساتی دەستلێدانی دووەمدا کار دەکات، نەک دوای هەڵگرتنی پەنجە. پەنجەی ڕاستەقینە کەمێک دەجووڵێت، بۆیە هەتا 12px هەر بە لێدان دادەنرێت.
   لێدان لە خواردنی تەنیشت هەر دەیهێنێتە ناوەڕاست. لێدانی زیاتر لەسەر یەک: هەر جارێک دڵێک، وەک تیکتۆک */
if (PICKS) {
  let one = null, run = 0;
  const near = (e, q) => Math.hypot(e.clientX - q.x, e.clientY - q.y);
  addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary || !e.target.closest('#rail') || state.busy) return;
    if (one?.tap && e.timeStamp - one.up < 330 && near(e, one) < 60) { one = { x: e.clientX, y: e.clientY, down: e.timeStamp, used: true }; return like(itemAt(shown), e.clientX, e.clientY) }
    one = { x: e.clientX, y: e.clientY, down: e.timeStamp, aside: beside(e) };
  }, true);
  addEventListener('pointerup', e => { if (!one || !e.isPrimary) return; if (!one.aside && e.timeStamp - one.down < 320 && near(e, one) < 12) Object.assign(one, { tap: true, up: e.timeStamp }); else one = null }, true);
  addEventListener('pointercancel', () => one = null, true);
}
/* بە کیبۆرد: Enter */
if (PICKS) $('#rail').addEventListener('keydown', e => { if (e.key === 'Enter') { const m = itemAt(shown); picked(m.id) ? unlike(m.id) : like(m, innerWidth / 2, innerHeight / 3) } });

/* فێرکردن بەبێ دوگمە: پەنجەیەک دوو جار لێدەدات و دڵێک دەردەکەوێت. زۆرترین 3 سەردان، تا یەکەم دڵ */
let hintT = []; const endHint = () => { hintT.forEach(clearTimeout); hintT = []; const h = $('#hint'); if (h) { h.classList.add('off'); setTimeout(() => h.remove(), 350) } };
function heartHint() {
  const seen = store.get('menu-heart') | 0; if (!PICKS) return; setTimeout(makeHearts, 900); if (picks.length || seen > 2) return;
  hintT = [setTimeout(() => {
    if (state.busy || scrollY > 40 || picks.length || running || $('#hint')) return; store.set('menu-heart', seen + 1);
    const e = document.createElement('div'), S0 = stage.getBoundingClientRect(); e.id = 'hint'; e.innerHTML = `<i></i><p>${esc(t('likeHint'))}</p>`; e.style.left = cx + 'px'; e.style.top = cy + 'px'; e.style.setProperty('--d', Math.min(S * .47, info.offsetTop - cy - 24 > 0 && !wide ? info.offsetTop - cy - 24 : S * .47) + 'px'); stage.append(e);
    if (!calm) { const i = e.firstChild; [350, 620].forEach(d => i.animate([{ transform: 'scale(.35)', opacity: 0 }, { transform: 'scale(.62)', opacity: .95, offset: .3 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 420, delay: d, easing: 'ease-out' })); hintT.push(setTimeout(() => bigHeart(cx + S0.left, cy + S0.top, null, .8), 760)) }
    hintT.push(setTimeout(endHint, 4600));
  }, 1900)];
}

/* ───── لیستەکە بۆ کاپتن ───── */
let undo = null, undoT, awake = null;
function drawTicket() {
  const L = state.lang, n = pieces();
  $('#rowsT').innerHTML = picks.map(p => { const m = itemOf(p.id), many = m.prices.length > 1; return `<li data-id="${esc(p.id)}"><img src="${esc(thumb(m))}" alt="" width="60" height="60"><div class="who"><strong>${esc(m.name[L])}</strong>${L && m.name[0] !== m.name[L] ? `<small lang="ckb" dir="rtl">${esc(m.name[0])}</small>` : ''}${m.inside ? `<small>${esc(m.inside[L])}</small>` : ''}<em>${money(m.prices[p.s])} ${t('currency')}</em></div><span class="count" dir="ltr"><button data-d="-1" aria-label="${esc(t('less'))}">${p.n > 1 ? svg('M6 12h12') : svg('M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7', 2.1)}</button><b>${p.n}</b><button data-d="1" aria-label="${esc(t('more'))}">${svg('M12 6v12M6 12h12')}</button></span>${many ? `<span class="sizes">${m.labels.map((w, k) => `<button data-s="${k}" aria-pressed="${k === p.s}">${esc(w[L])}</button>`).join('')}</span>` : ''}</li>` }).join('');
  $('#sum b').textContent = money(sum()); $('#sum small').textContent = `${n} ${t(n === 1 ? 'piece' : 'pieces')}`; ticket.classList.toggle('none', !picks.length); $('#undo').hidden = !undo;
}
function changed(before) { undo = before; clearTimeout(undoT); if (before) undoT = setTimeout(() => { undo = null; $('#undo').hidden = true; if (!picks.length && ticket.open) closeTicket() }, 5000); syncPicks(); drawTicket() }
function openTicket() {
  undo = null; plate.classList.remove('says'); drawTicket(); if (ticket.open) return; ticket.showModal(); $('#rowsT').scrollTop = 0; try { history.pushState({ ticket: 1 }, '') } catch {}
  navigator.wakeLock?.request('screen').then(k => { if (ticket.open) awake = k; else k.release() }).catch(() => {});      // تا کاپتن دێت شاشەکە ناکوژێتەوە
}
const closeTicket = () => { if (history.state?.ticket) history.back(); else ticket.close() };
if (PICKS) {
  plate.onclick = openTicket; addEventListener('popstate', () => ticket.open && ticket.close());
  ticket.addEventListener('close', () => { awake?.release().catch(() => {}); awake = null; if (history.state?.ticket) history.back() });
  ticket.addEventListener('cancel', e => { e.preventDefault(); closeTicket() });
  ticket.addEventListener('click', e => {
    if (e.target === ticket) return closeTicket(); const b = e.target.closest('button'); if (!b) return; const was = JSON.parse(JSON.stringify(picks));
    if (b.id === 'shut') return closeTicket(); if (b.id === 'undo') { picks = undo || picks; return changed(null) } if (b.id === 'clear') { picks = []; return changed(was) }
    const p = picks.find(p => p.id === b.closest('li')?.dataset.id); if (!p) return;
    if (b.dataset.s) p.s = +b.dataset.s; else p.n = Math.min(20, p.n + +b.dataset.d); if (p.n < 1) { picks = picks.filter(q => q !== p); return changed(was) }
    const at = `li[data-id="${p.id}"] [${b.dataset.s ? `data-s="${b.dataset.s}"` : `data-d="${b.dataset.d}"`}]`; changed(null); $('#rowsT ' + at)?.focus({ preventScroll: true });
  });
}
