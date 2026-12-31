/* لیستی تەواوی مینۆ بە بەشەکانەوە */
const list = $('#list'), cats = $('#cats');
function buildList() {
  const L = state.lang;
  cats.hidden = !SHOW_TABS; if (SHOW_TABS) cats.innerHTML = tabsHTML(0);
  list.innerHTML = CATS.map((c, k) => {
    const items = ITEMS.map((m, i) => [m, i]).filter(([m]) => m.cat === k), rows = items.every(([m]) => m.prices.length > 1);
    return `<section data-cat="${k}"><h3>${esc(c.name[L])}</h3><div class="g ${rows ? '' : 'two c' + (items.length % 5 === 0 ? 5 : items.length % 3 === 0 ? 3 : 4)}">${items.map(([m, i]) => `<button class="row ${m.kind === 'round' ? '' : 'flat'} ${m.prices.length > 1 ? 'multi' : ''}" data-i="${i}"><img src="${thumb(m)}" alt="" width="320" height="320" decoding="sync"><span><strong>${esc(m.name[L])}</strong><span class="pr">${m.prices.length > 1
      ? m.prices.map((n, s) => `<span><small>${esc(m.labels[s][L])}</small> ${money(n)}</span>`).join('')
      : `<span>${money(m.prices[0])} <small>${t('currency')}</small></span>`}</span></span></button>`).join('')}</div></section>`;
  }).join('');
  if (SHOW_TABS) { spy.disconnect(); list.querySelectorAll('section').forEach(s => spy.observe(s)) }
}
const spy = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) markTab(cats, +e.target.dataset.cat) }, { rootMargin: '-25% 0px -70% 0px' });
list.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && !i.src.endsWith('plate.svg')) i.src = 'img/food/plate.svg' }, true);
list.addEventListener('click', e => { const b = e.target.closest('.row'); if (!b) return; jump(+b.dataset.i); scrollTo({ top: 0, behavior: smooth }) });
cats.addEventListener('click', e => { const b = e.target.closest('button'); if (b) list.children[b.dataset.cat].scrollIntoView({ behavior: smooth }) });
