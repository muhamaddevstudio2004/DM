/* Which website is this? A website's own folder says so in site.js. A new one that has no folder yet is opened as /sponser/?s=Name. */
(() => {
  'use strict';
  const root = document.documentElement;
  HS.file = f => `${HS.api}/storage/v1/object/public/covers/${f}`;
  HS.set = i => Object.assign(HS, { name: i.name, whatsapp: i.phone, address: i.address || '', map: i.map, geo: i.geo, tr: i.tr, tiktok: i.tiktok || '', reach: i.reach || 0, brand: i.brand || {}, look: i.look === 'text' ? 'text' : 'table', tabs: i.tabs || {}, owner: i.login });
  /* the file of the website's round picture: its logo, or else the picture that the owner put on the first phone (its middle is shown) */
  HS.emblem = () => HS.brand.home ? '' : HS.brand.logo || ((HS.pics || {}).hero || {}).f || '';
  /* the two buttons above the prices: the owner's own words where he wrote some. The letters become smaller until both fit, and only then take a second line */
  HS.TAB = 20; HS.tabName = k => [...(((HS.tabs || {})[HS.lang] || {})[k] || '').trim()].slice(0, HS.TAB).join('');
  HS.fitTabs = s => { s.classList.remove('two'); s.style.fontSize = ''; if (!s.clientWidth) return; const over = () => s.scrollWidth > s.clientWidth || [...s.children].some(b => b.scrollWidth > b.clientWidth); let n = parseFloat(getComputedStyle(s).fontSize); while (over() && n > 12.5) s.style.fontSize = (n -= .5) + 'px'; if (over()) { s.style.fontSize = '13px'; s.classList.add('two'); } };
  /* the largest number a visitor is shown: what the owner really reached, or what the strongest price brings */
  HS.peak = () => HS.reach || Math.max(...HS.video.concat(HS.business).map(d => d.hi)) * 1000;
  if (!HS.slug) { const s = new URLSearchParams(location.search).get('s') || ''; HS.slug = /^[A-Za-z0-9]{6,30}$/.test(s) ? s : ''; HS.guest = true; root.classList.add('boot'); }
  HS.KEEP = 'hs-site-' + HS.slug.toLowerCase();
  let d = null; try { d = JSON.parse(localStorage.getItem(HS.KEEP)); } catch { /* first visit */ }
  HS.kept = d && d.info && d.info.name ? d : HS.saved && HS.saved.info ? HS.saved : null; if (HS.kept) { HS.set(HS.kept.info); root.classList.remove('boot'); }
  /* one sentence instead of the page: stopped for now, or no such website */
  HS.sign = (big, small) => { const m = document.createElement('main'), b = document.createElement('b'), p = document.createElement('p'); if (document.querySelector('.sign')) return; m.className = 'sign'; b.textContent = big; p.textContent = small || ''; m.append(b, p); try { localStorage.removeItem(HS.KEEP); } catch { /* private mode */ } HS.hold = true; root.classList.remove('boot'); document.body.classList.add('gone'); document.body.append(m); document.title = big; };
})();
