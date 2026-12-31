/* لیستی تەواوی مینۆ بە بەشەکانەوە */
const list = $('#list'), cats = $('#cats');
/* نرخ: ئەگەر داشکانی هەبێت، نرخی کۆنیش بە هێڵێک بەسەریدا */
const priceHTML = (m, L) => m.prices.length > 1
  ? m.prices.map((q, s) => `<span><small>${esc(m.labels[s][L])}</small>${m.deal ? `<s>${money(m.deal.was[s])}</s>` : ''}<em>${money(q)}</em></span>`).join('')
  : `${m.deal ? `<s>${money(m.deal.was[0])}</s>` : ''}<span>${money(m.prices[0])}<small>${t('currency')}</small></span>`;
const stickerHTML = (m, L) => m.deal ? `<b class="sticker" dir="ltr"><span>${esc(m.deal.tag[L])}</span></b>` : '';
const dealCard = (m, i, L) => `<div class="card deal${m.prices.length > 1 ? ' multi' : ''}" data-i="${i}"><button class="hit" aria-label="${esc(m.name[L])}"></button>${likeHTML(m, L)}<span class="pic"><img class="wait" src="${PLATE}" alt="" width="300" height="300" decoding="async">${stickerHTML(m, L)}</span><span class="bd"><strong>${esc(m.name[L])}</strong>${m.inside ? `<small class="in">${esc(m.inside[L])}</small>` : ''}<span class="pr">${priceHTML(m, L)}</span><span class="ends">${m.deal.save ? `<b>${esc(cheaper(m.deal.save)[L])}</b>` : ''}${m.deal.till[L] ? `<small>${esc(m.deal.till[L])}</small>` : ''}</span></span></div>`;
function buildList() {
  const L = state.lang;
  cats.hidden = !SHOW_TABS; if (SHOW_TABS) cats.innerHTML = tabsHTML(0);
  list.innerHTML = CATS.map((c, k) => {
    const items = inCat(k), n = items.length;
    if (c.deals) return `<section data-cat="${k}" class="deals"><h3>${esc(c.name[L])}</h3><div class="dg">${items.map(([m, i]) => dealCard(m, i, L)).join('')}</div></section>`;
    /* کارتی پان: ئەوەی چەند قەبارەی هەیە، و دوایین دانە ئەگەر بە تەنیا مابێتەوە */
    const single = items.filter(([m]) => m.prices.length === 1), alone = single.length % 2 ? single[single.length - 1][1] : -1;
    return `<section data-cat="${k}"><h3>${esc(c.name[L])}</h3><div class="g c${n % 3 === 0 ? 3 : n % 5 === 0 ? 5 : n < 3 ? n : 4}">${items.map(([m, i]) => `<div class="card ${m.prices.length > 1 ? 'full multi' : i === alone ? 'full' : 'half'}" data-i="${i}"><button class="hit" aria-label="${esc(m.name[L])}"></button>${likeHTML(m, L)}<img class="wait" src="${PLATE}" alt="" width="300" height="300" decoding="async">${stickerHTML(m, L)}<span class="bd"><strong>${esc(m.name[L])}</strong><span class="pr">${priceHTML(m, L)}</span></span></div>`).join('')}</div></section>`;
  }).join('');
  for (const b of list.querySelectorAll('.card')) { const m = ITEMS[b.dataset.i]; b.style.setProperty('--c', m.bg); b.style.setProperty('--f', m.fg); b.classList.toggle('dk', m.fg === '#ffffff'); if (m.deal) paintSticker(b.querySelector('.sticker'), m); fill(b.querySelector('img'), m, thumb(m)) }
  active = 0;
}
/* کام بەش لەبەردەم چاوە؟ بە پێوانی ڕاستەقینە، چونکە لەناو ئەپەکاندا ڕێگەی تر هەڵە دەکات */
let active = 0;
addEventListener('scroll', () => {
  if (!SHOW_TABS || state.busy) return; const r = $('#menu').getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
  let k = 0; for (const s of list.children) if (s.getBoundingClientRect().top < innerHeight * .4) k = +s.dataset.cat;
  if (k !== active) { active = k; markTab(cats, k) }
}, { passive: true });
$('#home').onclick = $('#top').onclick = () => toStage(mod(shown, N));
list.addEventListener('pointerdown', e => { const b = e.target.closest('.card'); if (b && !e.target.closest('.like')) prepare(+b.dataset.i) });
list.addEventListener('click', e => { const b = e.target.closest('.card'); if (!b) return; const h = e.target.closest('.like'), m = ITEMS[b.dataset.i]; if (!h) return toStage(+b.dataset.i); pop(h.firstChild); if (picked(m.id)) return unlike(m.id); const c = middle(h); like(m, c.x, c.y, .42) });
cats.addEventListener('click', e => { const b = e.target.closest('button'); if (b) list.children[b.dataset.cat].scrollIntoView({ behavior: smooth }) });
