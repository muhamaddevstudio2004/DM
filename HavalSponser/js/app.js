/* Page behaviour: prices, WhatsApp links, scroll timeline and the render loop */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);

  /* ---------- prices and links ---------- */
  const wa = m => `https://wa.me/${HS.whatsapp}?text=${encodeURIComponent(m)}`;
  const kilo = n => n >= 1000 ? n / 1000 + 'M' : n + 'K', range = HS.range = (d, t = HS.t) => d.lo === d.hi ? kilo(d.hi) : `${kilo(d.lo)} ${t.to} ${kilo(d.hi)}`, views = d => `${range(d)} ${HS.t.views}`;
  /* name, number and address: from config.js first, then whatever the owner saved */
  HS.phone = p => '+' + p.replace(/^(964)(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3 $4');
  const apple = /iP(hone|ad|od)|Mac/.test(navigator.platform || navigator.userAgent);
  const contact = () => {
    document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(HS.t.hello); a.target = '_blank'; a.rel = 'noopener noreferrer'; });
    document.querySelectorAll('[data-name]').forEach(e => { e.textContent = HS.name; });
    $('tel').textContent = HS.phone(HS.whatsapp);
    const to = !apple && HS.geo ? 'https://www.google.com/maps/search/?api=1&query=' + HS.geo : HS.map; /* Android opens Google Maps */
    $('loc').hidden = !(HS.address && to); if (to) $('loc').href = to; const at = (HS.tr && HS.tr[HS.lang]) || HS.address; $('adr').textContent = HS.place = at; document.title = HS.t.title(HS.name, at.split(/[،,]/)[0].trim());
  };
  HS.words(); contact();

  let pickA = HS.video.length - 1, pickB = HS.business.length - 1, tapAt = -9, clock = 0;
  const el = (tag, txt, kids = []) => { const e = document.createElement(tag); if (txt) e.textContent = txt; kids.forEach(k => e.append(k)); return e; };
  const chips = (box, list, lines, pick) => list.forEach((d, i) => {
    const b = el('button', '', [el('b', HS.t.n(d.p) + ' ', [el('small', HS.t.unit)]), ...lines(d).map(s => el('span', s))]);
    b.type = 'button'; b.addEventListener('click', () => { pick(i); label(); tapAt = clock; wake(); }); if (d.old) b.append(el('s', HS.t.n(d.old))); box.append(b);
  });
  const press = (box, n) => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  function label() {
    const a = HS.video[pickA], b = HS.business[pickB];
    press($('ca'), pickA); press($('cb'), pickB);
    $('va').textContent = views(a);
    $('ga').textContent = HS.t.get(HS.t.cost(a.p)); $('ga').href = wa(HS.t.wantA(HS.t.cost(a.p), views(a)));
    $('gb').textContent = HS.t.get(HS.t.cost(b.p)); $('gb').href = wa(HS.t.wantB(HS.t.cost(b.p), views(b) + (b.d ? (HS.ltr ? ', ' : '، ') + HS.lasts(b.d) : '')));
  }
  const fill = () => {
    ['ca', 'cb', 'peek'].forEach(i => $(i).replaceChildren());
    chips($('ca'), HS.video, d => [range(d)], i => pickA = i);
    chips($('cb'), HS.business, d => d.d ? [views(d), HS.t.time(HS.lasts(d.d))] : [views(d)], i => pickB = i);
    HS.video.forEach(d => $('peek').append(el('span', '', [el('b', HS.t.n(d.p) + ' '), el('small', HS.t.unit)])));
  };
  fill();

  /* ---------- timeline: what the scene does at each scroll point ---------- */
  /* the smallest price lights only a few seats, every next one clearly more, the largest the whole stadium */
  const seats = (d, o) => { const l = [...new Set([...HS.video, ...HS.business].map(x => x.hi))].sort((a, b) => a - b); return Math.pow((l.indexOf(d.hi) + 1) / l.length, 2.6) * HS.maxViews * (o === 'lo' ? d.lo / d.hi : 1); };
  const all = () => HS.maxViews, VA = o => HS.video[pickA][o] * 1000, VB = o => HS.business[pickB][o] * 1000;
  /* em: how visible the empty seats are | sh, sy: strength of the shade behind the words, and how far it sits lower */
  const K = {
    start: { n: () => 0, v: () => 0, dist: 4.7, pitch: .04, yaw: -.42, spin: 0, st: 0, zoom: 1, ph: 1, dim: 1, em: 1, sh: 1, sy: 0.11 },
    full: { n: all, v: () => HS.reach, dist: 7.4, pitch: .1, yaw: 0, spin: 0, st: 0, zoom: 1, ph: 1, dim: 1, em: 1, sh: 1, sy: 0.11 },
    offer: { n: all, v: () => HS.reach, dist: 6.4, pitch: .07, yaw: -.24, spin: 0, st: 0, zoom: 1, ph: 1, dim: .85, em: 1, sh: 1, sy: 0 },
    video: { n: o => seats(HS.video[pickA], o), v: VA, dist: 7, pitch: .08, yaw: .2, spin: 0, st: 0, zoom: 1, ph: 1, dim: 1, em: 0.2, sh: 1, sy: 0 },
    biz: { n: o => seats(HS.business[pickB], o), v: VB, dist: 5.4, pitch: .05, yaw: -.2, spin: 1, st: 1, zoom: 1, ph: 1, dim: .62, em: 0.2, sh: 1, sy: 0 },
    work: { n: all, v: VB, dist: 11, pitch: .16, yaw: -.3, spin: 1.5, st: 0, zoom: 1, ph: 0, dim: .85, em: 1, sh: 0, sy: 0 },
    end: { n: all, v: () => HS.reach, dist: 2.6, pitch: .02, yaw: .1, spin: 2, st: 0, zoom: 1.85, ph: 1, dim: .9, em: 1, sh: 0, sy: 0 }
  };
  /* sections in page order; empty ones stay hidden and are skipped */
  const SEC = [['hero'], ['offer'], ['vid'], ['biz'], ['work'], ['end']], on = i => !$(i).hidden;
  let stops = [], parts = [], secs = SEC, vh = 1, part = -1, sheet = null, deep = null;
  const measure = () => { /* the only place that reads layout */
    vh = $('vid').firstElementChild.offsetHeight;
    stops = [['hero', .06, 'start'], ['hero', 1.2, 'full'], ['offer', 0, 'offer'], ['offer', .3, 'offer'], ['vid', 0, 'video'], ['vid', .3, 'video'], ['biz', 0, 'biz'], ['biz', .3, 'biz'], ['work', 0, 'work'], ['work', .3, 'work'], ['end', .2, 'end']].filter(s => on(s[0]))
      .map(([i, o, k]) => ({ y: $(i).offsetTop + o * vh, k: K[k] }));
    /* free space above (or beside) the text: the phone is centred in it and never covers the words */
    const wide = innerWidth >= 640 && innerWidth > innerHeight, near = wide ? .8 : 1; K.full.dist = 7.4 * near; K.offer.dist = 6.4 * near; K.video.dist = 7 * near; K.biz.dist = 5.4 * near; K.end.sh = wide ? 1 : 0; K.start.sy = K.full.sy = wide ? 0 : .11;
    const top = document.querySelector('header').offsetHeight + 4;
    const room = (st, id) => { let y = vh * .55; if (id) { const e = $(id); y = e.getBoundingClientRect().top - e.closest('.pin').getBoundingClientRect().top; } st.cy = wide ? vh * .52 : (top + y) / 2 - 4; st.fh = Math.max(120, wide ? vh - Math.min(130, vh * .24) : y - top); };
    room(K.start, 'h0'); if (wide) { const free = vh - $('sheet').offsetHeight + 30; K.start.cy = (top + free) / 2 - 6; K.start.fh = free - top - 12; } room(K.full, 'h1'); if (on('offer')) room(K.offer, 'boxO'); room(K.video, 'boxA'); room(K.biz, 'boxB'); room(K.work); room(K.end, 'boxE'); K.end.zoom = wide ? 1.12 : 1.36; if (!wide) K.end.cy = top + 6 + .46 * K.end.fh * K.end.zoom; /* phone starts under the header and runs behind the words */
    const now = SEC.filter(s => on(s[0])); if (now.length !== secs.length) part = -1; secs = now; parts = secs.map(s => $(s[0]).offsetTop).concat(root.scrollHeight); words = secs.map(s => ({ e: $(s[0]).querySelector('.swap,.box,.in'), a: $(s[0]).offsetTop, b: $(s[0]).offsetTop + $(s[0]).offsetHeight - vh }));
  };
  /* the words of a section fade out before they reach the phone, and the next ones fade in once the scene has turned to them */
  let words = [], shade = '';
  const fade = y => words.forEach((w, i) => {
    const out = i === words.length - 1 ? 1 : 1 - ((y - w.b) / vh - .03) / .23, into = i ? 1 - ((w.a - y) / vh - .1) / .36 : 1, o = clamp(Math.min(out, into)).toFixed(2);
    if (o !== w.o) { w.o = o; w.e.style.opacity = o === '1.00' ? '' : o; }
  });
  let said = null;
  function target(y) {
    let i = 0; while (i < stops.length - 1 && y >= stops[i + 1].y) i++;
    const p = stops[i], q = stops[Math.min(i + 1, stops.length - 1)], k = p === q ? 1 : ease(clamp((y - p.y) / (q.y - p.y || 1))), kn = i ? k : Math.pow(k, 2.2), r = {};
    for (const f in p.k) if (f !== 'n' && f !== 'v') r[f] = mix(p.k[f], q.k[f], k);
    const at = `${r.sh.toFixed(3)} ${(r.sy * vh).toFixed(1)}`; if (at !== shade) { shade = at; const q1 = $('shade').style, [a, b] = at.split(' '); q1.opacity = a; q1.transform = `translateY(${b}px)`; }
    r.n = mix(p.k.n('hi'), q.k.n('hi'), kn); r.lo = mix(p.k.n('lo'), q.k.n('lo'), kn); r.v = mix(p.k.v('hi'), q.k.v('hi'), kn);
    const open = y - p.y > 0 && (i || (y - p.y) / (q.y - p.y) > .13);
    if (open && !i) r.v = Math.max(r.v, 1e6); /* the big number is always in whole millions, so its shape never changes */
    if (open !== said) { said = open; $('h0').classList.toggle('off', !!open); $('h1').classList.toggle('off', !open); }
    return r;
  }

  /* ---------- way-finding: first-screen sheet and the "next" button ---------- */
  const fin = () => secs.length - 1;
  function guide(y) {
    fade(y);
    let p = 0; while (p < fin() && y >= parts[p + 1] - vh * .45) p++;
    const first = y < vh * .05; if (deep !== p > 0) { deep = p > 0; document.querySelector('header').classList.toggle('deep', deep); }
    if (p !== part) { if (p === fin() && part >= 0) setTimeout(() => { if (part === fin()) { tapAt = clock; wake(); } }, 1100); part = p; if (p < fin()) $('nextT').textContent = HS.t.next[secs[p + 1][0]]; }
    const state = first ? 'sheet' : p < fin() ? 'next' : 'done';
    if (state !== sheet) { sheet = state; $('sheet').classList.toggle('off', state !== 'sheet'); $('next').classList.toggle('off', state !== 'next'); $('sheet').inert = state !== 'sheet'; $('next').inert = state !== 'next'; }
  }
  function glide(to, ms) {
    const from = scrollY; to = Math.min(to, root.scrollHeight - innerHeight); if (still) return scrollTo(0, to);
    let stop = false; const t0 = performance.now(), kill = () => stop = true;
    addEventListener('touchstart', kill, { once: true, passive: true }); addEventListener('wheel', kill, { once: true, passive: true });
    const step = t => { if (stop) return; const k = clamp((t - t0) / ms); scrollTo({ top: from + (to - from) * ease(k), behavior: 'instant' }); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  $('sheet').addEventListener('click', () => glide(stops[1].y + vh * .05, 3400));
  $('next').addEventListener('click', () => { if (part < fin()) glide(part + 1 === fin() ? root.scrollHeight : parts[part + 1] + 2, 1300); });

  /* ---------- render loop: full speed while moving, half speed at rest, asleep when left alone ---------- */
  $('num').dataset.max = Math.round(HS.reach / 1e6) + 'M'; /* keeps the width of the final number from the start: the word beside it stands still */
  const cv = $('gl'), front = $('fx'), scene = HS.createScene(cv, front); HS.big = HS.big || (n => n >= 1e6 ? +(n / 1e6).toFixed(n < 1e7 ? 1 : 0) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'K' : String(Math.round(n)));
  let S = null, raf = 0, last = 0, drawn = 0, touched = 0, speed = 1, grow = 0, drag = 0, dv = 0, held = null, slow = 0, frames = 0, num = '', numAt = 0;
  const REST = 12000;
  function wake() { touched = performance.now(); if (!raf && !document.hidden && !HS.hold) { last = 0; raf = requestAnimationFrame(frame); } }

  function frame(ms) {
    raf = 0; const idle = ms - touched;
    if (document.hidden || HS.hold || (scene && idle > REST)) return;
    raf = requestAnimationFrame(frame);
    const gap = ms - (last || ms - 16);
    const T = target(scrollY); guide(scrollY); if (!S) S = { ...T };
    const busy = held || idle < 250 || grow > .02 || Math.abs(S.n - T.n) > 50 || Math.abs(S.dist - T.dist) + Math.abs(S.spin - T.spin) + Math.abs(S.zoom - T.zoom) > .004 || clock - tapAt < 2;
    if (gap < (busy ? 12 : 30)) return; /* at rest: about 30 frames a second */
    const dt = Math.min(.1, gap / 1000); last = ms;

    if (busy && scene && !window.HS_TEST) { slow = mix(slow, gap, .06); if (++frames > 60 && slow > 24) { frames = 0; const bad = slow > 42; slow = 16; scene.lighter(bad); } }
    speed = mix(speed, idle > REST - 1500 || still ? 0 : 1, .08); clock += dt * speed;
    const was = S.n, a = still ? 1 : 1 - Math.pow(.0004, dt), b = still ? 1 : 1 - Math.pow(.006, dt);
    for (const f in T) S[f] = mix(S[f], T[f], f === 'n' || f === 'lo' || f === 'v' ? b : a);
    if (Math.abs(S.n - T.n) < 40) { S.n = T.n; S.lo = T.lo; S.v = T.v; }
    grow = mix(grow, clamp((S.n - was) / (dt * 30000 + 1)), .15);
    if (!held) { dv *= .93; drag = (drag + dv) * .985; }
    const s = Math.max(1, Math.round(S.v / 1e6)) + 'M';
    if (s !== num && scrollY < stops[2].y && (ms - numAt > 45 || S.n === T.n)) { num = s; numAt = ms; $('num').textContent = s; }
    if (scene) { const w = clock - tapAt; scene.draw(S, clock, ms, { drag, grow, tap: w < 2.4 ? w : -9, still }); if (drawn < 2) { cv.classList.add('on'); drawn = 1; if (scene.seen()) { front.classList.add('on'); drawn = 2; } } }
  }
  if (!scene) root.classList.add('no');

  /* ---------- input ---------- */
  addEventListener('scroll', () => { wake(); if (!scene) { guide(scrollY); target(scrollY); } }, { passive: true }); HS.wake = wake;
  document.addEventListener('visibilitychange', wake);
  const relayout = () => { measure(); if (scene) scene.room([K.start, K.full, K.offer, K.video, K.biz, K.work, K.end].filter(k => k.fh)); wake(); };
  const ro = new ResizeObserver(relayout); ro.observe(cv); ro.observe(document.querySelector('main'));
  if (document.fonts) document.fonts.ready.then(relayout);
  addEventListener('pointerdown', e => { if (e.isPrimary && !e.target.closest('a,button,dialog,#dev')) { held = { x: e.clientX, y: e.clientY, l: e.clientX, m: 0, t: e.timeStamp }; wake(); } }, { passive: true });
  addEventListener('pointermove', e => {
    if (!held || !e.isPrimary) return; const d = e.clientX - held.l; held.l = e.clientX;
    held.m = Math.max(held.m, Math.hypot(e.clientX - held.x, e.clientY - held.y)); dv = d * .0042; drag = clamp(drag + dv, -.75, .75); wake();
  }, { passive: true });
  addEventListener('pointerup', e => { if (held && held.m < 8 && e.timeStamp - held.t < 400) tapAt = clock; held = null; }, { passive: true });
  addEventListener('pointercancel', () => held = null, { passive: true });
  /* a quick second tap must not zoom the page; on a link or button it still counts as a tap */
  let tap = { t: 0, x: 0, y: 0 };
  document.addEventListener('touchend', e => {
    const p = e.changedTouches[0], n = { t: e.timeStamp, x: p.clientX, y: p.clientY };
    if (e.target.closest('.adm')) return;
    if (!e.touches.length && n.t - tap.t < 360 && Math.hypot(n.x - tap.x, n.y - tap.y) < 60 && e.cancelable) { e.preventDefault(); const b = e.target.closest('a,button'); if (b) b.click(); }
    tap = n;
  }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault());
  ['selectstart', 'dragstart', 'contextmenu'].forEach(k => addEventListener(k, e => { if (!e.target.closest || !e.target.closest('.adm')) e.preventDefault(); }));
  [cv, front].forEach(c => c.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('no'); }));

  /* ---------- new content from the owner's panel ---------- */
  HS.wa = wa; HS.el = el;
  HS.refresh = change => {
    const read = scrollY > vh * .5 && secs[part] ? $(secs[part][0]) : null, was = read && read.offsetTop, a = HS.video[pickA].p, b = HS.business[pickB].p; change(); contact(); part = -1;
    const same = (list, p) => { const i = list.findIndex(d => d.p === p); return i < 0 ? list.length - 1 : i; };
    pickA = same(HS.video, a); pickB = same(HS.business, b); fill(); label(); relayout();
    if (read && !read.hidden && read.offsetTop !== was) scrollTo({ top: scrollY + read.offsetTop - was, behavior: 'instant' }); /* what is being read stays in place */
  };

  /* three quick taps on "Developed by" open the owner's panel; its files load only then */
  let taps = [];
  $('dev').addEventListener('pointerup', e => {
    if (top !== self) return; /* never inside another website's frame */
    taps = taps.filter(t => e.timeStamp - t < 1300).concat(e.timeStamp); if (taps.length < 3) return; taps = [];
    if (HS.panel) return HS.panel(); if (HS.asked) return; HS.asked = true;
    const v = document.querySelector('script[src*="app.js"]').src.split('?')[1] || '', c = document.createElement('link'), s = document.createElement('script');
    c.rel = 'stylesheet'; c.href = 'css/admin.css?' + v; s.src = 'js/admin.js?' + v; c.onload = () => document.body.append(s); c.onerror = s.onerror = () => { HS.asked = false; }; document.head.append(c);
  });

  label(); relayout();
})();
