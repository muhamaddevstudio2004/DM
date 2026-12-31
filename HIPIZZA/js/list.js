/* لیستی تەواوی مینۆ بە بەشەکانەوە */
const list = $('#list'), cats = $('#cats');
function buildList() {
  const L = state.lang;
  cats.hidden = !SHOW_TABS; if (SHOW_TABS) cats.innerHTML = tabsHTML(0);
  list.innerHTML = CATS.map((c, k) => {
    const items = ITEMS.map((m, i) => [m, i]).filter(([m]) => m.cat === k), rows = items.every(([m]) => m.prices.length > 1);
    return `<section data-cat="${k}"><h3>${esc(c.name[L])}</h3><div class="g ${rows ? '' : 'two c' + (items.length % 5 === 0 ? 5 : items.length % 3 === 0 ? 3 : 4)}">${items.map(([m, i]) => `<button class="row ${m.kind === 'round' ? '' : 'flat'} ${m.prices.length > 1 ? 'multi' : ''}" data-i="${i}"><img class="wait" src="${PLATE}" alt="" width="300" height="300" decoding="async"><span><strong>${esc(m.name[L])}</strong><span class="pr">${m.prices.length > 1
      ? m.prices.map((n, s) => `<span><small>${esc(m.labels[s][L])}</small> ${money(n)}</span>`).join('')
      : `<span>${money(m.prices[0])} <small>${t('currency')}</small></span>`}</span></span></button>`).join('')}</div></section>`;
  }).join('');
  for (const b of list.querySelectorAll('.row')) { const m = ITEMS[b.dataset.i]; fill(b.firstChild, m, thumb(m)) }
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
list.addEventListener('pointerdown', e => { const b = e.target.closest('.row'); if (b) prepare(+b.dataset.i) });
list.addEventListener('click', e => { const b = e.target.closest('.row'); if (!b) return; toStage(+b.dataset.i) });
cats.addEventListener('click', e => { const b = e.target.closest('button'); if (b) list.children[b.dataset.cat].scrollIntoView({ behavior: smooth }) });
