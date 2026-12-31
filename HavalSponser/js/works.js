/* Content from the database: prices, offers and the wall of finished videos.
   The page is complete without it; this only replaces and adds. */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), { el, big } = HS, KEEP = 'hs-site';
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
      const go = tag('a', 'go', HS.t.get(o.p && HS.t.cost(o.p))), price = tag('p', 'pr', '', o.p ? [el('b', HS.t.n(o.p)), el('span', HS.t.unit)] : []), title = HS.said(o, 'title'), note = HS.said(o, 'note'), c = tag('article', o.p ? 'of' : 'of say', '', [el('h2', title)]);
      go.href = HS.wa(HS.t.wantO(title, o.p && HS.t.cost(o.p))); go.target = '_blank'; go.rel = 'noopener noreferrer';
      if (o.p && o.old) price.append(el('s', HS.t.cost(o.old)));
      if (note) c.append(tag('p', 'nt', note)); c.append(price);
      if (o.ends) { const t = tag('p', 'tm', left(new Date(o.ends) - Date.now())); price.append(t); running.push([t, new Date(o.ends)]); }
      c.append(go); return c;
    }));
    $('of').classList.toggle('many', live.length > 1); $('offer').hidden = !live.length;
    if (running.length) timer = setInterval(() => { if (running.some(r => r[1] <= Date.now())) return HS.refresh(() => offers(list)); running.forEach(r => r[0].textContent = left(r[1] - Date.now())); }, 3e4);
  }

  /* ---------- finished videos: a ring of cards that turns as you swipe ---------- */
  const flow = $('fl'); let cards = [], mid = [], raf = 0, near = 0;
  function works(list) {
    cards = list.map((w, i) => {
      const inner = tag('span', 'vi', ''), src = cover(w), b = tag('button', 'vc', '', [inner]); b.type = 'button';
      if (src) { const g = new Image(); g.alt = ''; g.decoding = 'async'; g.loading = 'lazy'; g.draggable = false; g.onload = () => g.classList.add('ok'); g.src = src; inner.append(g); }
      const info = tag('span', 'vt', '', [el('b', w.title || '@' + w.author)]);
      if (w.views) info.append(tag('span', 'vn', '', [svg(PLAY), el('b', big(w.views)), el('span', ' ' + HS.t.views)]));
      inner.append(tag('i', 'pl', '', [svg(PLAY)]), info);
      b.setAttribute('aria-label', `${w.title || w.author}${w.views ? `, ${big(w.views)} ${HS.t.views}` : ''}`);
      b.addEventListener('click', () => { if (pulled) return; if (i !== near) centre(i); else play(w, src); });
      return b;
    });
    flow.replaceChildren(...cards); $('work').hidden = $('fw').hidden = !cards.length; size(); if (!cards.length) return;
    const i = Math.min(innerWidth > 640 ? 2 : 1, (cards.length - 1) >> 1); flow.scrollLeft = mid[i] - flow.clientWidth / 2; turn(); /* start with cards on both sides */
  }
  const size = () => { mid = cards.map(c => c.offsetLeft + c.offsetWidth / 2); turn(); };
  const centre = i => flow.scrollTo({ left: mid[i] - flow.clientWidth / 2, behavior: 'smooth' });
  function turn() {
    raf = 0; if (!cards.length) return;
    const x = flow.scrollLeft + flow.clientWidth / 2, w = cards[0].offsetWidth; let best = 1e9;
    cards.forEach((c, i) => {
      const d = (mid[i] - x) / w, a = Math.abs(d), k = Math.max(-1, Math.min(1, d)), s = c.firstChild.style; if (a < best) { best = a; near = i; }
      if (a > 4) { c.style.visibility = 'hidden'; return; }
      c.style.visibility = ''; c.style.zIndex = 50 - Math.round(a * 10);
      s.transform = `perspective(1100px) translateX(${(-k * 14 - Math.sign(d) * Math.max(0, a - 1) * 30).toFixed(2)}%) translateZ(${(-Math.min(a, 3) * 130).toFixed(1)}px) rotateY(${(-k * 38).toFixed(2)}deg)`;
      s.opacity = Math.max(0, 1.15 - a * .3).toFixed(3); c.classList.toggle('on', a < .5);
    });
  }
  flow.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(turn); }, { passive: true });
  new ResizeObserver(size).observe(flow);
  /* a mouse can pull the ring too */
  let pull = null, pulled = false;
  flow.addEventListener('pointerdown', e => { pulled = false; if (e.pointerType === 'mouse' && !e.button) pull = { x: e.clientX, s: flow.scrollLeft }; });
  addEventListener('pointermove', e => { if (!pull) return; const d = e.clientX - pull.x; if (Math.abs(d) > 6) { pulled = true; flow.classList.add('drag'); } if (pulled) flow.scrollLeft = pull.s - d; });
  addEventListener('pointerup', () => { if (pull && pulled) { flow.classList.remove('drag'); turn(); centre(near); } pull = null; });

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
    HS.refresh(() => { if (good(d.video)) HS.video = d.video; if (good(d.business)) HS.business = d.business; const i = d.info; if (i && i.name && i.phone) { const again = i.name !== HS.name; HS.useTheme(i.theme); Object.assign(HS, { name: i.name, whatsapp: i.phone, address: i.address, map: i.map, geo: i.geo, tr: i.tr }); if (again && HS.repaint) HS.repaint(); } offers(d.offers || []); works(d.works || []); });
  };
  HS.load = async () => {
    const u = HS.api + '/rest/v1/rpc/site'; /* the public key in the address saves one round trip; the usual header is the second way */
    let r = await fetch(u + '?apikey=' + HS.key, { cache: 'no-store' }).catch(() => null); if (!r || !r.ok) r = await fetch(u, { headers: { apikey: HS.key }, cache: 'no-store' }); if (!r.ok) throw new Error(r.status);
    const d = await r.json(); apply(d); try { localStorage.setItem(KEEP, JSON.stringify(d)); } catch { /* private mode */ }
  };
  let kept = null; try { kept = JSON.parse(localStorage.getItem(KEEP)); } catch { /* nothing kept yet */ }
  apply(kept || HS.saved); /* saved.js is refreshed a few times a day, so even a first visit starts with the owner's own content */
  const tryLoad = (n = 0) => HS.load().catch(() => { if (n < 3) setTimeout(tryLoad, 1500 * 2 ** n, n + 1); });
  tryLoad();
})();
