/* Page behaviour: contact links, the price list, and the 3D picture on the first screen */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);
  const el = (tag, txt, kids = []) => { const e = document.createElement(tag); if (txt) e.textContent = txt; kids.forEach(k => e.append(k)); return e; };
  const put = (tag, cls, txt, kids) => { const e = el(tag, txt, kids); e.className = cls; return e; };

  /* ---------- words, numbers and links ---------- */
  const wa = m => `https://wa.me/${HS.whatsapp}?text=${encodeURIComponent(m)}`;
  const kilo = n => n >= 1000 ? n / 1000 + 'M' : n + 'K', range = HS.range = (d, t = HS.t) => d.lo === d.hi ? kilo(d.hi) : `${kilo(d.lo)} ${t.to} ${kilo(d.hi)}`, views = d => `${range(d)} ${HS.t.views}`;
  HS.big = HS.big || (n => n >= 1e6 ? +(n / 1e6).toFixed(n < 1e7 ? 1 : 0) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'K' : String(Math.round(n)));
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

  /* ---------- the price list: one row, one tap, one order ---------- */
  let tab = 'video';
  const DOTS = 20, every = () => [...HS.video, ...HS.business];
  /* the row of lights: the smallest price has only a few, every next one clearly more, the largest all of them */
  const lights = d => { const l = [...new Set(every().map(x => x.hi))].sort((a, b) => a - b); return Math.max(2, Math.round(Math.pow((l.indexOf(d.hi) + 1) / l.length, 1.5) * DOTS)); };
  /* the still phone behind the 3D one, seen while that loads or where 3D is not possible */
  const poster = biz => { const p = HS.picture(tab), src = p.own ? p.src : `img/${biz ? 'biz-' + HS.lang : 'vid'}.webp?i=2`; $('pose').classList.toggle('flat', !!p.own); if ($('pose').getAttribute('src') !== src) $('pose').src = src; };
  const plain = () => { const p = HS.picture('hero'), on = p.own && root.classList.contains('no'); root.classList.toggle('pic', !!on); if (on && !$('flat')) { const g = put('img', 'flat'); g.id = 'flat'; g.alt = ''; g.crossOrigin = 'anonymous'; hero.prepend(g); } if (on && $('flat').src !== p.src) $('flat').src = p.src; };
  function rows() {
    const biz = tab === 'business', list = HS[tab], cheap = d => d.p / (d.lo + d.hi), best = list.length > 2 ? list.reduce((a, b) => cheap(b) < cheap(a) ? b : a) : null;
    $('rows').replaceChildren(...list.map(d => {
      const a = put('a', 'rw' + (d === best ? ' best' : '')), m = put('i', 'mt'), cost = HS.t.cost(d.p), time = biz && d.d ? HS.lasts(d.d) : ''; m.style.setProperty('--n', lights(d)); m.setAttribute('aria-hidden', 'true');
      a.href = wa(biz ? HS.t.wantB(cost, views(d) + (time ? (HS.ltr ? ', ' : '، ') + time : '')) : HS.t.wantA(cost, views(d))); a.target = '_blank'; a.rel = 'noopener noreferrer';
      const what = put('span', 'wh', '', [put('span', 'li', '', [el('b', range(d)), ' ', put('small', '', HS.t.views)]), m]); if (time) what.append(put('em', '', HS.t.time(time)));
      const price = put('span', 'co', '', [el('b', HS.t.n(d.p)), el('small', HS.t.unit)]); if (d.old) price.prepend(el('s', HS.t.n(d.old)));
      if (!biz) ['pointerenter', 'pointerdown'].forEach(k => a.addEventListener(k, () => HS.turn.views(d.hi * 1000)));
      a.append(what, price, put('span', 'bt', HS.t.order)); if (d === best) a.prepend(put('span', 'tg', HS.t.best)); return a;
    }));
    [['tabA', !biz], ['tabB', biz]].forEach(([i, on]) => { $(i).setAttribute('aria-selected', on); $(i).tabIndex = on ? 0 : -1; }); $('list').setAttribute('aria-labelledby', biz ? 'tabB' : 'tabA');
    $('what').textContent = biz ? HS.t.bizp : HS.t.vidp; poster(biz); HS.turn.side(tab);
    const low = Math.min(...every().map(d => d.p)); $('low').textContent = HS.t.n(low); $('lowU').textContent = HS.t.unit;
  }
  const pick = t => { if (t === tab) return; tab = t; rows(); if (!still && $('list').animate) $('rows').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
  $('tabA').onclick = () => pick('video'); $('tabB').onclick = () => pick('business');
  document.querySelector('.seg').addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; const b = tab === 'video' ? $('tabB') : $('tabA'); b.click(); b.focus(); });

  HS.words(); contact(); rows();

  /* ---------- the first screen in 3D: the stadium fills up once, then the picture rests ---------- */
  const cv = $('gl'), front = $('fx'), scene = HS.createScene(cv, front), hero = $('hero');
  const H = { dist: 5.6, pitch: .07, yaw: -.34, spin: 0, st: 0, zoom: 1, ph: 1, dim: 1, em: 1, cy: 300, fh: 300 };
  let raf = 0, last = 0, drawn = 0, touched = 0, speed = 1, clock = 0, tapAt = -9, drag = 0, dv = 0, held = null, slow = 0, frames = 0, fill = still ? 1 : 0, tall = 1;
  const REST = 12000, away = () => scrollY > tall - 40;
  $('num').dataset.max = Math.round(HS.reach / 1e6) + 'M'; /* keeps the width of the final number from the start */
  const number = () => { const s = Math.max(1, Math.round(HS.reach * ease(fill) / 1e6)) + 'M'; if ($('num').textContent !== s) $('num').textContent = s; };
  function wake() { touched = performance.now(); if (scene && !raf && !document.hidden && !HS.hold && !away()) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(ms) {
    raf = 0; const idle = ms - touched, filling = fill < (HS.asks ? .3 : 1);
    if (document.hidden || HS.hold || away() || (idle > REST && !filling)) return;
    raf = requestAnimationFrame(frame);
    const gap = ms - (last || ms - 16), busy = held || idle < 250 || filling || clock - tapAt < 2;
    if (gap < (busy ? 12 : 30)) return; /* at rest: about 30 frames a second */
    const dt = Math.min(.1, gap / 1000); last = ms;
    if (busy && !window.HS_TEST) { slow = mix(slow, gap, .06); if (++frames > 60 && slow > 24) { frames = 0; const bad = slow > 42; slow = 16; scene.lighter(bad); } }
    speed = mix(speed, (idle > REST - 1500 && !filling) || still ? 0 : 1, .08); clock += dt * speed;
    if (filling) { fill = Math.min(1, fill + dt / 2.6); number(); }
    if (!held) { dv *= .93; drag = (drag + dv) * .985; }
    const k = ease(fill), w = clock - tapAt, n = HS.maxViews * k;
    scene.draw({ ...H, yaw: H.yaw - (1 - k) * .4, n, lo: n, v: HS.reach * k }, clock, ms, { drag, grow: filling ? .6 * (1 - k) : 0, tap: w < 2.4 ? w : -9, still });
    if (drawn < 2) { cv.classList.add('on'); drawn = 1; if (scene.seen()) { front.classList.add('on'); drawn = 2; } }
  }
  if (!scene) { root.classList.add('no'); fill = 1; plain(); } number(); HS.wake = () => { wake(); HS.turn.wake(); };

  /* the phone is centred in the room above the words, or beside them on a wide screen */
  const measure = () => {
    tall = hero.offsetHeight; const wide = innerWidth >= 640 && innerWidth > innerHeight, top = document.querySelector('header').offsetHeight + 2, y = $('ht').offsetTop;
    if (wide) { H.cy = tall * .54; H.fh = tall - Math.min(150, tall * .26); H.dist = 4.6; } else { H.cy = (top + y) / 2; H.fh = Math.max(120, y - top - 6); H.dist = 5.6; }
    if (scene) { scene.room([H]); } wake();
  };
  let deep = null; const bar = () => { const d = scrollY > 12; if (d !== deep) { deep = d; document.querySelector('header').classList.toggle('deep', d); } };
  addEventListener('scroll', () => { bar(); wake(); }, { passive: true }); bar();
  document.addEventListener('visibilitychange', wake);
  const ro = new ResizeObserver(measure); ro.observe(hero); ro.observe($('ht'));
  if (document.fonts) document.fonts.ready.then(measure);
  hero.addEventListener('pointerdown', e => { if (e.isPrimary && !e.target.closest('a,button')) { held = { x: e.clientX, y: e.clientY, l: e.clientX, m: 0, t: e.timeStamp }; wake(); } }, { passive: true });
  addEventListener('pointermove', e => {
    if (!held || !e.isPrimary) return; const d = e.clientX - held.l; held.l = e.clientX;
    held.m = Math.max(held.m, Math.hypot(e.clientX - held.x, e.clientY - held.y)); dv = d * .0042; drag = clamp(drag + dv, -.75, .75); wake();
  }, { passive: true });
  addEventListener('pointerup', e => { if (held && held.m < 8 && e.timeStamp - held.t < 400) tapAt = clock; held = null; }, { passive: true });
  addEventListener('pointercancel', () => held = null, { passive: true });
  if (scene) [cv, front].forEach(c => c.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('no'); plain(); }));

  /* ---------- every section rises softly into place the first time it is seen ---------- */
  const seen = document.querySelectorAll('.rv');
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.remove('wait'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    seen.forEach(e => { if (e.getBoundingClientRect().top > innerHeight) e.classList.add('wait'); io.observe(e); });
  }

  /* ---------- it should feel like an app ---------- */
  /* a quick second tap must not zoom the page; on a link or button it still counts as a tap */
  let tap = { t: 0, x: 0, y: 0 };
  document.addEventListener('touchend', e => {
    const p = e.changedTouches[0], n = { t: e.timeStamp, x: p.clientX, y: p.clientY };
    if (e.target.closest('.adm')) return;
    if (!e.touches.length && n.t - tap.t < 360 && Math.hypot(n.x - tap.x, n.y - tap.y) < 60 && e.cancelable) { e.preventDefault(); const b = e.target.closest('a,button'); if (b) b.click(); }
    tap = n;
  }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault());
  ['selectstart', 'dragstart', 'contextmenu'].forEach(k => addEventListener(k, e => { if (!e.target.closest || !e.target.closest('.adm input,.adm textarea')) e.preventDefault(); }));

  /* ---------- new content from the owner's panel, or another language ---------- */
  HS.wa = wa; HS.el = el;
  HS.refresh = change => {
    const read = scrollY > tall * .5 ? [...document.querySelectorAll('main>section:not([hidden])')].filter(s => s.offsetTop <= scrollY + innerHeight * .4).pop() : null, was = read && read.offsetTop;
    change(); contact(); rows(); plain(); measure();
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
})();
