/* Page behaviour: prices, WhatsApp links, scroll timeline and the render loop */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);

  /* ---------- prices and links ---------- */
  const wa = m => `https://wa.me/${HS.whatsapp}?text=${encodeURIComponent(m)}`;
  const range = d => d.lo === d.hi ? `${d.hi}K` : `${d.lo}K تا ${d.hi}K`, views = d => range(d) + ' بینەر';
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa('سڵاو، زانیاریم دەوێت دەربارەی سپۆنسەری تیکتۆک.'); a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  $('tel').textContent = '+' + HS.whatsapp.replace(/^(964)(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3 $4');

  let pickA = HS.video.length - 1, pickB = HS.business.length - 1, tapAt = -9, clock = 0;
  const el = (tag, txt, kids = []) => { const e = document.createElement(tag); if (txt) e.textContent = txt; kids.forEach(k => e.append(k)); return e; };
  const chips = (box, list, lines, pick) => list.forEach((d, i) => {
    const b = el('button', '', [el('b', d.p + ' ', [el('small', 'هەزار')]), ...lines(d).map(s => el('span', s))]);
    b.type = 'button'; b.addEventListener('click', () => { pick(i); label(); tapAt = clock; wake(); }); box.append(b);
  });
  const press = (box, n) => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  function label() {
    const a = HS.video[pickA], b = HS.business[pickB];
    press($('ca'), pickA); press($('cb'), pickB);
    $('va').textContent = views(a);
    $('ga').textContent = `بە ${a.p} هەزار داوای بکە`; $('ga').href = wa(`سڵاو، سپۆنسەری ${a.p} هەزارم دەوێت (${views(a)}) بۆ ڕەسم یاخود ڤیدیۆی خۆم.`);
    $('gb').textContent = `بە ${b.p} هەزار داوای بکە`; $('gb').href = wa(`سڵاو، سپۆنسەری ${b.p} هەزارم دەوێت (${views(b)}، ${b.d}) تایبەت بە ئیش و کارەکەم.`);
  }
  chips($('ca'), HS.video, d => [range(d)], i => pickA = i);
  chips($('cb'), HS.business, d => [views(d), 'ماوە: ' + d.d], i => pickB = i);

  /* ---------- timeline: what the scene does at each scroll point ---------- */
  const all = () => HS.maxViews, VA = o => HS.video[pickA][o] * 1000, VB = o => HS.business[pickB][o] * 1000;
  const K = {
    start: { n: () => 0, v: () => 0, dist: 4.7, pitch: .04, yaw: -.42, spin: 0, st: 0, zoom: 1, ph: 1, dim: 1 },
    full: { n: all, v: () => HS.reach, dist: 7.4, pitch: .1, yaw: 0, spin: 0, st: 0, zoom: 1, ph: 1, dim: 1 },
    video: { n: VA, v: VA, dist: 7, pitch: .08, yaw: .2, spin: 0, st: 0, zoom: 1, ph: 1, dim: 1 },
    biz: { n: VB, v: VB, dist: 5.4, pitch: .05, yaw: -.2, spin: 1, st: 1, zoom: 1, ph: 1, dim: .62 },
    how: { n: all, v: VB, dist: 13, pitch: .16, yaw: .3, spin: 1.5, st: 0, zoom: 1, ph: 1, dim: .5 },
    end: { n: all, v: () => HS.reach, dist: 2.6, pitch: .02, yaw: .1, spin: 2, st: 0, zoom: 1.85, ph: 1, dim: .9 }
  };
  let stops = [], parts = [], vh = 1;
  const measure = () => { /* the only place that reads layout */
    vh = $('vid').firstElementChild.offsetHeight;
    stops = [['hero', .06, 'start'], ['hero', 1.2, 'full'], ['vid', 0, 'video'], ['vid', .3, 'video'], ['biz', 0, 'biz'], ['biz', .3, 'biz'], ['how', 0, 'how'], ['how', .3, 'how'], ['end', .2, 'end']]
      .map(([i, o, k]) => ({ y: $(i).offsetTop + o * vh, k: K[k] }));
    /* free space above (or beside) the text: the phone is centred in it and never covers the words */
    const wide = innerWidth >= 640 && innerWidth > innerHeight, top = document.querySelector('header').offsetHeight + 4;
    const room = (st, id) => { let y = vh * .55; if (id) { const e = $(id); y = e.getBoundingClientRect().top - e.closest('.pin').getBoundingClientRect().top; } st.cy = wide ? vh * .52 : (top + y) / 2 - 4; st.fh = Math.max(120, wide ? vh - Math.min(130, vh * .24) : y - top); };
    room(K.start, 'h0'); if (wide) { const free = vh - $('sheet').offsetHeight + 30; K.start.cy = (top + free) / 2 - 6; K.start.fh = free - top - 12; } room(K.full, 'h1'); room(K.video, 'boxA'); room(K.biz, 'boxB'); room(K.how); room(K.end, 'boxE'); K.end.zoom = wide ? 1.12 : 1.36; if (!wide) K.end.cy = top + 6 + .46 * K.end.fh * K.end.zoom; /* phone starts under the header and runs behind the words */
    parts = ['hero', 'vid', 'biz', 'how', 'end'].map(i => $(i).offsetTop).concat(root.scrollHeight);
  };
  let said = null;
  function target(y) {
    let i = 0; while (i < stops.length - 1 && y >= stops[i + 1].y) i++;
    const p = stops[i], q = stops[Math.min(i + 1, stops.length - 1)], k = p === q ? 1 : ease(clamp((y - p.y) / (q.y - p.y || 1))), kn = i ? k : Math.pow(k, 2.2), r = {};
    for (const f in p.k) if (f !== 'n' && f !== 'v') r[f] = mix(p.k[f], q.k[f], k);
    r.n = mix(p.k.n('hi'), q.k.n('hi'), kn); r.lo = mix(p.k.n('lo'), q.k.n('lo'), kn); r.v = mix(p.k.v('hi'), q.k.v('hi'), kn);
    const open = y - p.y > 0 && (i || (y - p.y) / (q.y - p.y) > .13);
    if (open !== said) { said = open; $('h0').classList.toggle('off', !!open); $('h1').classList.toggle('off', !open); }
    return r;
  }

  /* ---------- way-finding: first-screen sheet and the "next" button ---------- */
  const NEXT = [['نرخەکان ببینە', () => parts[1] + 2], ['بۆ ئیش و کارەکەت', () => parts[2] + 2], ['چۆن داوا دەکەیت؟', () => parts[3] + 2], ['پەیوەندی', () => parts[5]], null];
  let part = -1, sheet = null;
  function guide(y) {
    let p = 0; while (p < 4 && y >= parts[p + 1] - vh * .45) p++;
    const first = y < vh * .05;
    if (p !== part) { if (p === 4 && part >= 0) setTimeout(() => { if (part === 4) { tapAt = clock; wake(); } }, 1100); part = p; if (NEXT[p]) $('nextT').textContent = NEXT[p][0]; }
    const state = first ? 'sheet' : NEXT[p] ? 'next' : 'done';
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
  $('next').addEventListener('click', () => { if (NEXT[part]) glide(NEXT[part][1](), 1300); });
  HS.video.forEach(d => $('peek').append(el('span', '', [el('b', d.p + ' '), el('small', 'هەزار')])));

  /* ---------- render loop: full speed while moving, half speed at rest, asleep when left alone ---------- */
  const big = n => HS.big ? HS.big(n) : n >= 1e6 ? Math.round(n / 1e6) + 'M' : Math.round(n / 1000) + 'K';
  const cv = $('gl'), front = $('fx'), scene = HS.createScene(cv, front);
  let S = null, raf = 0, last = 0, drawn = 0, touched = 0, speed = 1, grow = 0, drag = 0, dv = 0, held = null, slow = 0, frames = 0, num = '', numAt = 0;
  const REST = 12000;
  function wake() { touched = performance.now(); if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

  function frame(ms) {
    raf = 0; const idle = ms - touched;
    if (document.hidden || (scene && idle > REST)) return;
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
    const s = big(S.v);
    if (s !== num && scrollY < stops[2].y && (ms - numAt > 45 || S.n === T.n)) { num = s; numAt = ms; $('num').textContent = s; }
    if (scene) { const w = clock - tapAt; scene.draw(S, clock, ms, { drag, grow, tap: w < 2.4 ? w : -9, still }); if (drawn < 2) { cv.classList.add('on'); drawn = 1; if (scene.seen()) { front.classList.add('on'); drawn = 2; } } }
  }
  if (!scene) root.classList.add('no');

  /* ---------- input ---------- */
  addEventListener('scroll', () => { wake(); if (!scene) { guide(scrollY); target(scrollY); } }, { passive: true }); HS.wake = wake;
  document.addEventListener('visibilitychange', wake);
  const relayout = () => { measure(); if (scene) scene.room([K.start, K.full, K.video, K.biz, K.how, K.end]); wake(); };
  const ro = new ResizeObserver(relayout); ro.observe(cv); ro.observe(document.querySelector('main'));
  if (document.fonts) document.fonts.ready.then(relayout);
  addEventListener('pointerdown', e => { if (e.isPrimary && !e.target.closest('a,button')) { held = { x: e.clientX, y: e.clientY, l: e.clientX, m: 0, t: e.timeStamp }; wake(); } }, { passive: true });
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
    if (!e.touches.length && n.t - tap.t < 360 && Math.hypot(n.x - tap.x, n.y - tap.y) < 60 && e.cancelable) { e.preventDefault(); const b = e.target.closest('a,button'); if (b) b.click(); }
    tap = n;
  }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault());
  ['selectstart', 'dragstart', 'contextmenu'].forEach(k => addEventListener(k, e => e.preventDefault()));
  [cv, front].forEach(c => c.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('no'); }));

  label(); relayout();
})();
