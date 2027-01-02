/* Content from the database: prices, offers and the wall of finished videos.
   The page is complete without it; this only replaces and adds. */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), { el, big } = HS, KEEP = HS.KEEP;
  const cover = w => w.cover ? `${HS.api}/storage/v1/object/public/covers/${w.cover}` : '';
  const svg = (d, box = 24) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', `0 0 ${box} ${box}`); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
  const PLAY = 'M7 4.200v15.600c0 .9 1 1.500 1.800 1l12-7.800c.7-.5.7-1.500 0-2l-12-7.800c-.8-.5-1.800.1-1.800 1z', CROSS = 'M5 5l14 14M19 5 5 19';
  const tag = (t, c, txt, kids) => { const e = el(t, txt, kids); e.className = c; return e; };

  /* ---------- offers ---------- */
  let timer = 0, running = [];
  const left = ms => { const t = HS.t, m = Math.ceil(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), two = (a, ua, b, ub) => t.count(a, ua) + (b ? t.and + t.count(b, ub) : ''); return t.left(d ? two(d, 'day', h, 'hour') : h ? two(h, 'hour', m % 60, 'min') : t.count(m, 'min')); };
  function offers(list) {
    clearInterval(timer); running = [];
    const live = list.filter(o => !o.ends || new Date(o.ends) > Date.now());
    $('of').replaceChildren(...live.map(o => {
      const go = tag('a', 'go', HS.t.get(o.p && HS.t.cost(o.p))), price = tag('p', 'pr', '', o.p ? [el('b', HS.t.n(o.p)), el('span', HS.t.unit)] : []), title = HS.said(o, 'title'), note = HS.said(o, 'note'), c = tag('article', o.p ? 'of' : 'of say', '', [el('h3', title)]);
      go.href = HS.wa(HS.t.wantO(title, o.p && HS.t.cost(o.p))); go.dataset.order = title; go.target = '_blank'; go.rel = 'noopener noreferrer';
      if (o.p && o.old) price.append(el('s', HS.t.cost(o.old)));
      if (note) c.append(tag('p', 'nt', note)); c.append(price);
      if (o.ends) { const t = tag('p', 'tm', left(new Date(o.ends) - Date.now())); price.append(t); running.push([t, new Date(o.ends)]); }
      c.append(go); return c;
    }));
    $('of').classList.toggle('many', live.length > 1); $('offer').hidden = !live.length; HS.now = { ...HS.now, offer: live[0] };
    if (running.length) timer = setInterval(() => { if (running.some(r => r[1] <= Date.now())) return HS.refresh(() => offers(list)); running.forEach(r => r[0].textContent = left(r[1] - Date.now())); }, 3e4);
  }

  /* ---------- finished videos: a plain row of posters, one tap plays ---------- */
  const flow = $('fl');
  function works(list) {
    flow.replaceChildren(...list.map(w => {
      const src = cover(w), b = tag('button', 'vc', ''); b.type = 'button';
      if (src) { const g = new Image(); g.alt = ''; g.decoding = 'async'; g.loading = 'lazy'; g.draggable = false; g.onload = () => g.classList.add('ok'); g.src = src; b.append(g); }
      const info = tag('span', 'vt', ''); if (w.views) info.append(tag('span', 'vn', '', [el('b', big(w.views)), el('small', HS.t.views)])); info.append(tag('span', 'by', w.title || '@' + w.author));
      b.append(tag('i', 'pl', '', [svg(PLAY)]), info);
      b.setAttribute('aria-label', `${w.title || w.author}${w.views ? `, ${big(w.views)} ${HS.t.views}` : ''}`);
      b.addEventListener('click', () => { if (!pulled) play(w, src); });
      return b;
    }));
    $('work').hidden = $('fw').hidden = !list.length; HS.now = { ...HS.now, peak: Math.max(0, ...list.map(w => w.views || 0)), cover: list.length ? cover(list.reduce((a, b) => (b.views || 0) > (a.views || 0) ? b : a)) : '' };
  }
  /* a mouse can pull the row too */
  let pull = null, pulled = false;
  flow.addEventListener('pointerdown', e => { pulled = false; if (e.pointerType === 'mouse' && !e.button) pull = { x: e.clientX, s: flow.scrollLeft }; });
  addEventListener('pointermove', e => { if (!pull) return; const d = e.clientX - pull.x; if (Math.abs(d) > 6) { pulled = true; flow.classList.add('drag'); } if (pulled) flow.scrollLeft = pull.s - d; });
  addEventListener('pointerup', () => { if (pull) flow.classList.remove('drag'); pull = null; });

  /* ---------- player ---------- */
  let box = null;
  function play(w, src) {
    if (box) return;
    const x = tag('button', 'x', '', [svg(CROSS)]), f = el('iframe'), scr = tag('div', 'scr', ''), a = tag('a', 'tt', HS.t.watch);
    x.type = 'button'; x.setAttribute('aria-label', HS.t.close);
    f.src = `https://www.tiktok.com/player/v1/${w.id}?autoplay=1&loop=1&rel=0`; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.title = w.title || w.author; f.referrerPolicy = 'strict-origin-when-cross-origin';
    if (src) { const g = new Image(); g.alt = ''; g.src = src; scr.append(g); }
    scr.append(tag('i', 'ld', ''), f); a.href = w.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    const name = tag('p', 'nm', '', [el('b', w.title || '@' + w.author)]); if (w.views) name.append(el('span', `${big(w.views)} ${HS.t.views}`));
    box = tag('dialog', 'play', '', [x, scr, tag('div', 'un', '', [name, a])]); document.body.append(box);
    HS.hold = true; box.showModal(); history.pushState({ hs: 1 }, '');
    x.onclick = () => box && box.close(); box.onclick = e => { if (e.target === box) box.close(); };
    box.onclose = () => { box.remove(); box = null; HS.hold = false; HS.wake(); if (history.state && history.state.hs) history.back(); };
  }
  addEventListener('popstate', () => { if (box) box.close(); });

  /* ---------- load ---------- */
  const good = l => Array.isArray(l) && l.length > 0 && l.every(d => d.p > 0 && d.lo > 0 && d.hi >= d.lo);
  let shown = '', last = {};
  HS.redo = () => { offers(last.offers || []); works(last.works || []); };
  const apply = d => {
    if (!d || typeof d !== 'object') return; const j = JSON.stringify(d); if (j === shown) return; shown = j; last = d;
    HS.refresh(() => { if (good(d.video)) HS.video = d.video; if (good(d.business)) HS.business = d.business; const i = d.info; if (i && i.name && i.phone) { const again = i.name !== HS.name || (i.brand || {}).logo !== HS.brand.logo; HS.useTheme(i.theme); HS.set(i); HS.useScreens(i.pics); if (HS.brandmark) HS.brandmark(); if (again && HS.repaint) HS.repaint(); } offers(d.offers || []); works(d.works || []); });
  };
  HS.load = async () => {
    const u = `${HS.api}/rest/v1/rpc/site?s=${HS.slug}`; /* the public key in the address saves one round trip; the usual header is the second way */
    let r = await fetch(u + '&apikey=' + HS.key, { cache: 'no-store' }).catch(() => null); if (!r || !r.ok) r = await fetch(u, { headers: { apikey: HS.key }, cache: 'no-store' }); if (!r.ok) throw new Error(r.status);
    const d = await r.json(); if (!d) { if (HS.guest) return location.replace('/Linkbio/#' + HS.slug); /* such a name can also be a short link of Linkbio */ return HS.sign('ئەم سایتە نەدۆزرایەوە'); } if (d.off) return HS.sign('ئەم سایتە ئێستا ڕاگیراوە', 'تکایە دواتر سەردانمان بکەرەوە.'); if (!d.info) throw new Error('empty');
    if (HS.guest && d.slug) { HS.slug = d.slug; try { history.replaceState(null, '', `/${d.slug}/`); } catch { /* not allowed inside some apps */ } }
    apply(d); document.documentElement.classList.remove('boot'); try { localStorage.setItem(KEEP, JSON.stringify(d)); } catch { /* private mode */ }
  };
  apply(HS.kept); /* site.js is refreshed a few times a day, so even a first visit starts with the owner's own content */
  const tryLoad = (n = 0) => HS.load().catch(() => { if (n < 3) setTimeout(tryLoad, 1500 * 2 ** n, n + 1); else if (document.documentElement.classList.contains('boot')) HS.sign('ئینتەرنێت نییە', 'دووبارە هەوڵ بدەوە.'); });
  if (HS.slug) tryLoad(); else HS.sign('ئەم سایتە نەدۆزرایەوە');

  /* one visit a day from one phone is counted; nothing about the visitor is kept. The owner's own visits are left out */
  setTimeout(() => { try { const k = 'hs-day-' + HS.slug, t = new Date().toDateString(); if (navigator.webdriver || HS.app || HS.alone || sessionStorage.getItem('hs-owner') || localStorage.getItem(k) === t) return; localStorage.setItem(k, t); fetch(`${HS.api}/rest/v1/rpc/hit`, { method: 'POST', keepalive: true, headers: { apikey: HS.key, 'content-type': 'application/json' }, body: JSON.stringify({ s: HS.slug }) }).catch(() => {}); } catch { /* private mode */ } }, 4000);
})();
