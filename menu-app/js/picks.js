/* دڵ و قاپ: میوانەکە ئەوانەی حەزی لێیانە دیاری دەکات، دەچنە سەر قاپەکەی، و کە کاپتن هات پیشانی دەدات.
   هیچ شتێک نانێردرێت: تەنها لەسەر ئەم مۆبایلەیە و بۆ ئەمڕۆ (5ی بەیانی خۆی پاک دەبێتەوە) */
const PICKS = DATA.options?.likes !== false, HEART = 'M12 21C5.6 16.2 2.3 12.7 2.3 8.7 2.3 5.6 4.7 3.3 7.6 3.3c1.8 0 3.4.9 4.4 2.3 1-1.4 2.6-2.3 4.4-2.3 2.9 0 5.3 2.3 5.3 5.4 0 4-3.3 7.5-9.7 12.3z';
const heartSVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART}"/></svg>`;
const svg = (d, w = 2.6) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const PKEY = 'menu-picks:' + SLUG, itemOf = id => ITEMS.find(m => m.id === id);
/* [{id, n: چەند دانە, s: قەبارە}] */
let picks = (() => { const k = PICKS && store.get(PKEY); return k && k.d === workday() && Array.isArray(k.l) ? k.l.filter(p => itemOf(p.id)).map(p => ({ id: p.id, n: Math.max(1, Math.min(20, p.n | 0)), s: Math.max(0, Math.min(itemOf(p.id).prices.length - 1, p.s | 0)) })) : [] })();
const picked = id => picks.some(p => p.id === id), pieces = () => picks.reduce((s, p) => s + p.n, 0), sum = () => picks.reduce((s, p) => s + p.n * itemOf(p.id).prices[p.s], 0);

const heart = $('#heart'), plate = $('#plate'), ticket = $('#ticket');
if (!PICKS) { heart.remove(); plate.remove(); ticket.remove() }
heart.innerHTML = heartSVG;
const likeHTML = (m, L) => PICKS ? `<button class="like" data-like="${esc(m.id)}" aria-pressed="${picked(m.id)}" aria-label="${esc(t('like'))}، ${esc(m.name[L])}">${heartSVG}</button>` : '';

/* هەموو دڵەکان و قاپەکە لەگەڵ لیستەکە یەک دەخات */
function syncPicks() {
  if (!PICKS) return;
  store.set(PKEY, { d: workday(), l: picks });
  if (shown !== null) heart.setAttribute('aria-pressed', picked(itemAt(shown).id));
  for (const b of document.querySelectorAll('.like')) b.setAttribute('aria-pressed', picked(b.dataset.like));
  const n = pieces(), last = picks.slice(-3); HTML.classList.toggle('plated', n > 0); plate.inert = !n;
  const on = plate.querySelector('.on'), key = last.map(p => p.id).join(); if (on.dataset.k !== key) { on.dataset.k = key; on.dataset.n = last.length; on.innerHTML = last.map(p => `<img src="${esc(thumb(itemOf(p.id)))}" alt="">`).join('') }
  plate.querySelector('.n').textContent = n; plate.setAttribute('aria-label', `${t('picks')}: ${n}`);
}
const pop = (e, k = 1.28) => calm || e.animate([{ transform: 'scale(1)' }, { transform: `scale(${2 - k})`, offset: .2 }, { transform: `scale(${k})`, offset: .55 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
/* نووسینێکی کورت لە تەنیشت قاپەکە: تەنها جاری یەکەم، دەڵێت بۆچییە */
let sayT; function say(words, ms) { const e = plate.querySelector('.say'); e.textContent = words; plate.classList.add('says'); clearTimeout(sayT); sayT = setTimeout(() => plate.classList.remove('says'), ms) }

/* خواردنەکە لە شوێنی خۆیەوە بە کەوانەیەک دەفڕێت بۆ سەر قاپەکە */
function fly(m, from) {
  if (calm || !from || !got.has(thumb(m)) && !got.has(small(m))) return Promise.resolve();
  const a = from.getBoundingClientRect(), b = plate.querySelector('.on').getBoundingClientRect(), w = Math.min(a.width, 320), box = document.createElement('i'), i = new Image; if (!a.width || !b.width) return Promise.resolve();
  i.src = got.has(thumb(m)) ? thumb(m) : small(m); i.alt = ''; box.className = 'fly'; box.style.cssText = `width:${w}px;height:${w}px;left:${a.left + a.width / 2 - w / 2}px;top:${a.top + a.height / 2 - w / 2}px`; box.append(i); document.body.append(box);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, up = Math.min(90, 40 + Math.abs(dy) * .12), o = { duration: 620, fill: 'forwards' };
  box.animate([{ transform: 'none' }, { transform: `translateX(${dx}px)` }], { ...o, easing: 'cubic-bezier(.45,.05,.55,.95)' });
  return i.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: `translateY(${-up}px) scale(.8)`, offset: .3, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translateY(${dy}px) scale(${(b.width * .7 / w).toFixed(3)})` }], o).finished.catch(() => {}).then(() => box.remove());
}
function like(m, from) {
  if (picked(m.id)) return; const first = !picks.length;
  picks.push({ id: m.id, n: 1, s: m.prices.length > 1 ? sizeIndex(m) : 0 }); navigator.vibrate?.(12); store.set('menu-heart', true); $('#hint')?.remove();
  /* دڵەکە دەستبەجێ سوور دەبێت؛ قاپەکە کاتێک نوێ دەبێتەوە کە خواردنەکە دەگات */
  if (shown !== null && itemAt(shown).id === m.id) heart.setAttribute('aria-pressed', true); for (const b of document.querySelectorAll('.like')) if (b.dataset.like === m.id) b.setAttribute('aria-pressed', true);
  store.set(PKEY, { d: workday(), l: picks }); if (first) HTML.classList.add('plated');
  fly(m, from).then(() => { syncPicks(); if (!picks.length) return; pop(plate.querySelector('.on'), 1.14); if (first) say(t('plateHint'), 5200) });
}
function unlike(id) { picks = picks.filter(p => p.id !== id); plate.classList.remove('says'); syncPicks() }

/* شانۆ: دوگمەی دڵ، یان دوو جار لێدان لە هەر شوێنێک (دوو جار هەرگیز لای نابات) */
const dishNow = () => slots.find(s => s.j === shown)?.el;
heart.onclick = () => { const m = itemAt(shown); pop(heart.firstChild); picked(m.id) ? unlike(m.id) : like(m, dishNow()) };
function doubleTap(x, y) {
  if (!PICKS) return; const m = itemAt(shown); like(m, dishNow()); pop(heart.firstChild); if (calm) return;
  const e = document.createElement('i'), r = (Math.random() * 36 - 18).toFixed(0); e.className = 'burst'; e.innerHTML = heartSVG; e.style.cssText = `left:${x}px;top:${y}px`; document.body.append(e);
  e.animate([{ transform: `rotate(${r}deg) scale(0)`, opacity: 1 }, { transform: `rotate(${r}deg) scale(1.18)`, opacity: 1, offset: .22 }, { transform: `rotate(${r}deg) scale(1)`, opacity: 1, offset: .34 }, { transform: `rotate(${r}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translateY(-90px) rotate(${r}deg) scale(1.35)`, opacity: 0 }], { duration: 820, easing: 'ease-out' }).finished.catch(() => {}).then(() => e.remove());
}
/* تەنها جارێک لەسەر هەر مۆبایلێک: دڵەکە خۆی دەناسێنێت */
function heartHint() {
  if (!PICKS || picks.length || store.get('menu-heart')) return;
  setTimeout(() => { if (state.busy || scrollY > 40 || picks.length || $('#hint')) return; store.set('menu-heart', true); const e = document.createElement('p'); e.id = 'hint'; e.textContent = t('likeHint'); info.append(e); pop(heart.firstChild); setTimeout(() => e.classList.add('off'), 4200); setTimeout(() => e.remove(), 4600) }, 2600);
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
