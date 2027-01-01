/* Which website is this? A website's own folder says so in site.js. A new one that has no folder yet is opened as /sponser/?s=Name. */
(() => {
  'use strict';
  const root = document.documentElement;
  HS.file = f => `${HS.api}/storage/v1/object/public/covers/${f}`;
  HS.set = i => Object.assign(HS, { name: i.name, whatsapp: i.phone, address: i.address || '', map: i.map, geo: i.geo, tr: i.tr, tiktok: i.tiktok || '', reach: i.reach || 0, brand: i.brand || {}, owner: i.login });
  /* the website's round picture: its logo, or else the middle of the picture that the owner put on the first phone. Gives a square canvas, or null */
  let seen = '', square = null;
  HS.emblem = () => {
    const f = HS.brand.home ? '' : HS.brand.logo || ((HS.pics || {}).hero || {}).f || ''; if (f === seen && square) return square; seen = f;
    return square = !f ? Promise.resolve(null) : new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onerror = no; i.src = HS.file(f); i.onload = () => { const s = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 300; x.imageSmoothingQuality = 'high'; x.drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, 0, 0, 300, 300); c.of = f; ok(c); }; }).catch(() => { square = null; return null; });
  };
  /* the largest number a visitor is shown: what the owner really reached, or what the strongest price brings */
  HS.peak = () => HS.reach || Math.max(...HS.video.concat(HS.business).map(d => d.hi)) * 1000;
  if (!HS.slug) { const s = new URLSearchParams(location.search).get('s') || ''; HS.slug = /^[A-Za-z0-9]{6,30}$/.test(s) ? s : ''; HS.guest = true; root.classList.add('boot'); }
  HS.KEEP = 'hs-site-' + HS.slug.toLowerCase();
  let d = null; try { d = JSON.parse(localStorage.getItem(HS.KEEP)); } catch { /* first visit */ }
  HS.kept = d && d.info && d.info.name ? d : HS.saved && HS.saved.info ? HS.saved : null; if (HS.kept) { HS.set(HS.kept.info); root.classList.remove('boot'); }
  /* one sentence instead of the page: stopped for now, or no such website */
  HS.sign = (big, small) => { const m = document.createElement('main'), b = document.createElement('b'), p = document.createElement('p'); if (document.querySelector('.sign')) return; m.className = 'sign'; b.textContent = big; p.textContent = small || ''; m.append(b, p); try { localStorage.removeItem(HS.KEEP); } catch { /* private mode */ } HS.hold = true; root.classList.remove('boot'); document.body.classList.add('gone'); document.body.append(m); document.title = big; };
})();
