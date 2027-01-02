/* Which website is this? A website's own folder says so in site.js. A new one that has no folder yet is opened as /sponser/?s=Name. */
(() => {
  'use strict';
  const root = document.documentElement;
  /* the panel's own page (/Name/panel/) and the developer's (/sponser/room/): made to be put on the home screen. The website stays hidden behind the panel until it is asked for */
  HS.app = root.dataset.app || ''; HS.alone = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches; if (HS.app) HS.hold = true;
  addEventListener('beforeinstallprompt', e => { if (!HS.app) return; e.preventDefault(); HS.install = e; if (HS.onInstall) HS.onInstall(); });
  HS.file = f => `${HS.api}/storage/v1/object/public/covers/${f}`;
  HS.set = i => Object.assign(HS, { name: i.name, whatsapp: i.phone, address: i.address || '', map: i.map, geo: i.geo, tr: i.tr, tiktok: i.tiktok || '', reach: i.reach || 0, low: +i.low || 0, brand: i.brand || {}, look: i.look === 'text' ? 'text' : 'table', tabs: i.tabs || {}, owner: i.login });
  /* the file of the website's round picture: its logo, or else the picture that the owner put on the first phone (its middle is shown) */
  HS.emblem = () => HS.brand.home ? '' : HS.brand.logo || ((HS.pics || {}).hero || {}).f || '';
  /* the words an owner can write himself, and how long each may be. Empty: the usual words of lang.js. The database checks the same limits */
  HS.WORDS = { k: ['h0k', 45], h: ['h0', 45], s: ['s1', 22], p: ['s2', 22], c: ['see', 36], w: ['f2', 36], a: ['tabA', 20], b: ['tabB', 20], v: ['vidp', 140], g: ['bizp', 140] };
  HS.own = (k, l = HS.lang) => [...(((HS.tabs || {})[l] || {})[k] || '').trim()].slice(0, HS.WORDS[k][1]).join('');
  /* whatever is written has to fit: the letters become smaller, down to a limit, and only then take a second line */
  const shrink = (els, over, least) => { els.forEach(e => { e.style.fontSize = ''; }); let n = parseFloat(getComputedStyle(els[0]).fontSize); while (over() && n > least) { n -= .5; els.forEach(e => { e.style.fontSize = n + 'px'; }); } return over(); };
  /* the letters themselves, measured against the room between the paddings */
  const wide = b => { const r = document.createRange(), c = getComputedStyle(b); r.selectNodeContents(b); return r.getBoundingClientRect().width > b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + 1; };
  HS.fitRow = (s, least = 12.5) => { s.classList.remove('two'); if (!s.clientWidth) return; const kids = [...s.children].filter(e => e.offsetWidth); if (kids.length && shrink(kids, () => s.scrollWidth > s.clientWidth || kids.some(wide), least)) s.classList.add('two'); };
  HS.fitLines = (e, lines, least) => { if (e.clientWidth) shrink([e], () => e.offsetHeight > parseFloat(getComputedStyle(e).lineHeight) * (lines + .4), least); };
  /* the largest number a visitor is shown: what the owner really reached, or what the strongest price brings */
  HS.most = () => Math.max(...HS.video.concat(HS.business).map(d => d.hi)) * 1000; HS.peak = () => HS.reach || HS.most();
  /* and the lowest price: from the list, unless the owner wrote it himself */
  HS.least = () => Math.min(...HS.video.concat(HS.business).map(d => d.p)); HS.cheap = () => HS.low || HS.least();
  if (!HS.slug) { const s = new URLSearchParams(location.search).get('s') || ''; HS.slug = /^[A-Za-z0-9]{6,30}$/.test(s) ? s : ''; HS.guest = true; root.classList.add('boot'); }
  HS.code = !HS.noCode.some(s => s.toLowerCase() === HS.slug.toLowerCase());
  HS.KEEP = 'hs-site-' + HS.slug.toLowerCase();
  let d = null; try { d = JSON.parse(localStorage.getItem(HS.KEEP)); } catch { /* first visit */ }
  HS.kept = d && d.info && d.info.name ? d : HS.saved && HS.saved.info ? HS.saved : null; if (HS.kept) { HS.set(HS.kept.info); root.classList.remove('boot'); }
  /* one sentence instead of the page: stopped for now, or no such website */
  HS.sign = (big, small) => { const m = document.createElement('main'), b = document.createElement('b'), p = document.createElement('p'); if (document.querySelector('.sign')) return; m.className = 'sign'; b.textContent = big; p.textContent = small || ''; m.append(b, p); try { localStorage.removeItem(HS.KEEP); } catch { /* private mode */ } HS.hold = true; root.classList.remove('boot'); document.body.classList.add('gone'); document.body.append(m); document.title = big; };
})();
