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
  /* the logo: in the bar, on the last phone and, drawn, on the other two. Without one, the first letter */
  /* the picture itself goes into the page and CSS cuts it round. It must not pass through a canvas: Safari can draw it before it is decoded, and then it is black */
  const marks = () => {
    const f = $('face'), had = f.getAttribute('src') || '', e = HS.emblem(), put = u => { if (had !== u) { if (/^http/.test(u)) f.crossOrigin = 'anonymous'; f.src = u; } };
    if (HS.brand.home) return put(HS.brand.home + 'face.webp');
    const letter = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 200; x.fillStyle = '#17171b'; x.fillRect(0, 0, 200, 200); x.fillStyle = '#fff'; x.font = '700 104px NRT,Tahoma,sans-serif'; x.textAlign = 'center'; x.fillText([...(HS.name || ' ')][0].toUpperCase(), 100, 138); return c.toDataURL(); };
    if (!e) return put(letter()); if (had.includes(`/link-${e.slice(-17, -4)}.jpg`)) return; /* the page already came with a small copy of the same picture */
    f.onerror = () => { f.onerror = null; f.src = letter(); }; put(HS.file(e));
  };
  const at = t => document.querySelector(`[data-t="${t}"]`), fits = () => { HS.fitRow($('tabA').parentNode); HS.fitRow($('fw').parentNode, 14); HS.fitLines(at('h0k'), 1, 13.5); HS.fitLines(at('h0'), 2, 21); };
  const names = () => { for (const k in HS.WORDS) { const t = HS.WORDS[k][0], e = at(t); if (!e) continue; /* the text under the tabs is written with the prices */ const v = HS.own(k) || HS.t[t]; if (e.textContent !== v) e.textContent = v; } fits(); };
  addEventListener('resize', fits); if (document.fonts) document.fonts.ready.then(fits);
  const contact = () => {
    document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(HS.t.hello); a.target = '_blank'; a.rel = 'noopener noreferrer'; });
    document.querySelectorAll('[data-name]').forEach(e => { e.textContent = HS.name; });
    $('tel').textContent = HS.phone(HS.whatsapp); marks(); names();
    const to = !apple && HS.geo ? 'https://www.google.com/maps/search/?api=1&query=' + HS.geo : HS.map; /* Android opens Google Maps */
    $('loc').hidden = !(HS.address && to); if (to) $('loc').href = to; const at = (HS.tr && HS.tr[HS.lang]) || HS.address; $('adr').textContent = HS.place = at; document.title = HS.t.title(HS.name, at.split(/[،,]/)[0].trim());
  };

  /* ---------- the price list: one row, one tap, one order ---------- */
  let tab = 'video', top1 = null; const chosen = {}, mine = {}; /* the price that is selected, in each of the two lists */
  const every = () => [...HS.video, ...HS.business];
  /* how far a price reaches, next to the largest one */
  const share = d => Math.round(d.hi / Math.max(...every().map(x => x.hi)) * 100);
  /* the still phone behind the 3D one, seen while that loads or where 3D is not possible */
  const poster = biz => { const p = HS.picture(tab), src = p.own ? p.src : `${HS.brand.home}${biz ? 'biz-' + HS.lang : 'vid'}.webp?i=4`; $('pose').classList.toggle('flat', !!p.own); if ($('pose').getAttribute('src') !== src) $('pose').src = src; };
  const plain = () => { const p = HS.picture('hero'), on = p.own && root.classList.contains('no'); root.classList.toggle('pic', !!on); if (on && !$('flat')) { const g = put('img', 'flat'); g.id = 'flat'; g.alt = ''; g.crossOrigin = 'anonymous'; hero.prepend(g); } if (on && $('flat').src !== p.src) $('flat').src = p.src; };
  /* a tap on a price only selects it: the stage above shows what it brings. Its button is what orders */
  function choose(d, quiet) {
    const list = HS[tab]; chosen[tab] = d; [...$('rows').children].forEach((r, i) => { const on = list[i] === d; r.classList.toggle('on', on); r.firstChild.setAttribute('aria-pressed', on); });
    $('yours').textContent = d === top1 ? HS.t.best : HS.t.yours; $('costN').textContent = HS.t.n(d.p); $('costU').textContent = HS.t.unit; HS.turn.pick(d.hi * 1000, HS.rings(d.hi, every().map(x => x.hi)), quiet);
  }
  /* the other way to write a price, chosen by the owner: "15 هەزاری / 30K تاکو 50K بینەری دەبێت" */
  HS.sentence = (d, t = HS.t) => { const [a, b, to] = t.say, o = put('span', 'say'), one = put('span', 's1', '', [...(d.old ? [el('s', t.n(d.old)), ' '] : []), a[0], el('b', t.n(d.p)), a[1]]), two = put('span', 's2', '', [b[0], ...(d.lo === d.hi ? [] : [el('b', kilo(d.lo)), ` ${to} `]), el('b', kilo(d.hi)), b[1]]); o.append(one, two); return o; };
  function rows() {
    const biz = tab === 'business', list = HS[tab], cheap = d => d.p / (d.lo + d.hi), best = list.find(d => d.best) || (list.length > 2 ? list.reduce((a, b) => cheap(b) < cheap(a) ? b : a) : null); /* the one the owner marked; otherwise the most viewers for the money */ top1 = best;
    $('rows').replaceChildren(...list.map(d => {
      const r = put('div', 'rw' + (d === best ? ' best' : '')), sel = put('button', 'sel'), a = put('a', 'bt', HS.t.order), m = put('i', 'mt', '', [put('i', '')]), cost = HS.t.cost(d.p), time = biz && d.d ? HS.lasts(d.d) : ''; m.style.setProperty('--n', share(d) + '%'); m.setAttribute('aria-hidden', 'true');
      a.href = wa(biz ? HS.t.wantB(cost, views(d) + (time ? (HS.ltr ? ', ' : '، ') + time : '')) : HS.t.wantA(cost, views(d))); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', `${HS.t.order}: ${views(d)}, ${cost}`); a.dataset.order = `${views(d)}${HS.ltr ? ', ' : '، '}${cost}`;
      const text = HS.look === 'text', what = put('span', 'wh', '', text ? [HS.sentence(d)] : [put('span', 'li', '', [el('b', range(d)), ' ', put('small', '', HS.t.views)]), m]); if (time) what.append(put('em', '', HS.t.time(time)));
      const price = put('span', 'co', '', [el('b', HS.t.n(d.p)), el('small', HS.t.unit)]); if (d.old) price.prepend(el('s', HS.t.n(d.old)));
      sel.type = 'button'; sel.append(what); if (!text) sel.append(price); sel.onclick = () => { mine[tab] = true; choose(d); const at = r.getBoundingClientRect(), stage = document.querySelector('.keep').getBoundingClientRect(); /* half hidden under the stage */ if (at.top < stage.bottom + 4 && stage.right > at.left + 40 && stage.left < at.right - 40) scrollBy({ top: at.top - stage.bottom - 8, behavior: still ? 'instant' : 'smooth' }); }; a.addEventListener('click', () => { mine[tab] = true; if (chosen[tab] !== d) choose(d); });
      r.append(sel, a); if (d === best) r.append(put('span', 'tg', HS.t.best)); return r;
    }));
    [['tabA', !biz], ['tabB', biz]].forEach(([i, on]) => { $(i).setAttribute('aria-selected', on); $(i).tabIndex = on ? 0 : -1; }); $('list').setAttribute('aria-labelledby', biz ? 'tabB' : 'tabA');
    $('what').textContent = biz ? HS.own('g') || HS.t.bizp : HS.own('v') || HS.t.vidp; poster(biz); HS.turn.side(tab);
    const was = mine[tab] && chosen[tab]; choose((was && (list.find(d => d.hi === was.hi && d.p === was.p) || list.find(d => d.hi === was.hi))) || best || list[list.length - 1], true); /* the best one is selected to begin with */
    $('low').textContent = HS.t.n(HS.cheap()); $('lowU').textContent = HS.t.unit;
  }
  const pick = t => { if (t === tab) return; tab = t; rows(); if (!still && $('list').animate) $('rows').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
  $('tabA').onclick = () => pick('video'); $('tabB').onclick = () => pick('business');
  document.querySelector('.seg').addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; const b = tab === 'video' ? $('tabB') : $('tabA'); b.click(); b.focus(); });

  HS.words(); contact(); rows();

  /* ---------- the first screen in 3D: the lights come on once, then the picture rests ---------- */
  const cv = $('gl'), front = $('fx'), scene = HS.createScene(cv, front), hero = $('hero');
  const H = { dist: 5.6, pitch: .07, yaw: -.34, zoom: 1, cy: 300, fh: 300 };
  let raf = 0, from = 0, last = 0, drawn = 0, touched = 0, speed = 1, clock = 0, tapAt = -9, slow = 0, frames = 0, fill = still ? 1 : 0, tall = 1;
  const spin = HS.spin(H.yaw * .55), REST = 12000, away = () => scrollY > tall - 40;
  const widest = () => { $('num').dataset.max = HS.big(HS.peak()); }; widest(); /* keeps the width of the final number from the start */
  const number = () => { const t = HS.peak(), s = fill < 1 && t >= 1e7 ? Math.max(1, Math.round(t * ease(fill) / 1e6)) + 'M' : HS.big(t * Math.max(.02, ease(fill))); if ($('num').textContent !== s) $('num').textContent = s; };
  function wake() { touched = performance.now(); if (scene && !raf && !document.hidden && !HS.hold && !away()) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(ms) {
    raf = 0; const idle = ms - touched, filling = fill < (HS.asks ? .3 : 1);
    if (document.hidden || HS.hold || away() || (idle > REST && !filling && !spin.busy())) return;
    raf = requestAnimationFrame(frame);
    const gap = ms - (last || ms - 16), busy = spin.busy() || idle < 250 || filling || clock - tapAt < 2;
    if (gap < (busy ? 12 : 30)) return; /* at rest: about 30 frames a second */
    const dt = Math.min(.1, gap / 1000); last = ms;
    if (busy && !window.HS_TEST) { slow = mix(slow, gap, .06); if (++frames > 60 && slow > 24) { frames = 0; const bad = slow > 42; slow = 16; scene.lighter(bad); } }
    speed = mix(speed, (idle > REST - 1500 && !filling) || still ? 0 : 1, .08); clock += dt * speed;
    if (filling) { fill = Math.min(1, fill + dt / 2.6); number(); }
    spin.step(dt);
    const k = ease(fill), w = clock - tapAt, once = ease(clamp((fill - .3) / .7)); /* while the numbers climb the phone shows itself from every side, once */
    scene.draw({ ...H, v: HS.peak() * k }, clock, ms, { turn: spin.ang - Math.PI * 2 * (1 - once), tilt: spin.tilt, lit: k, grow: filling ? 1 - k : 0, tap: w < 2.4 ? w : -9, still });
    if (drawn < 2) { cv.classList.add('on'); drawn = 1; if (scene.seen()) { front.classList.add('on'); drawn = 2; } }
  }
  if (!scene) { root.classList.add('no'); fill = 1; plain(); } number(); HS.wake = () => { wake(); HS.turn.wake(); };

  /* the phone is centred in the room above the words, or beside them on a wide screen */
  const measure = () => {
    tall = hero.offsetHeight; const wide = innerWidth >= 640 && innerWidth > innerHeight, top = document.querySelector('header').offsetHeight + 2, y = $('ht').offsetTop; hero.style.setProperty('--cut', wide ? '0px' : tall - y + 54 + 'px');
    if (wide) { H.cy = tall * .54; H.fh = tall - Math.min(150, tall * .26); H.dist = 4.6; } else { H.cy = (top + y) / 2; H.fh = Math.max(120, y - top - 6); H.dist = 5.6; }
    if (scene) { scene.room([H]); } wake();
  };
  let deep = null; const bar = () => { if (HS.hold) return; const d = scrollY > 12; if (d !== deep) { deep = d; document.querySelector('header').classList.toggle('deep', d); HS.edge(!d); } };
  addEventListener('scroll', () => { bar(); wake(); }, { passive: true }); bar();
  document.addEventListener('visibilitychange', wake);
  const ro = new ResizeObserver(measure); ro.observe(hero); ro.observe($('ht'));
  if (document.fonts) document.fonts.ready.then(measure);
  hero.addEventListener('pointerdown', e => { if (e.isPrimary && !e.target.closest('a,button')) { spin.hold(e); from = e.timeStamp; wake(); } }, { passive: true });
  addEventListener('pointermove', e => {
    if (!spin.held() || !e.isPrimary) return; spin.move(e, scene ? Math.min(330, scene.wide() * .95) : 300); wake();
  }, { passive: true });
  addEventListener('pointerup', e => { const h = spin.held(); if (h && h.far < 8 && e.timeStamp - from < 400) tapAt = clock; if (h) { spin.drop(); wake(); } }, { passive: true });
  addEventListener('pointercancel', () => { if (spin.held()) { spin.drop(); wake(); } }, { passive: true });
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
    if (e.target.closest('.adm,.ask input')) return;
    if (!e.touches.length && n.t - tap.t < 360 && Math.hypot(n.x - tap.x, n.y - tap.y) < 60 && e.cancelable) { e.preventDefault(); const b = e.target.closest('a,button'); if (b) b.click(); }
    tap = n;
  }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault());
  ['selectstart', 'dragstart', 'contextmenu'].forEach(k => addEventListener(k, e => { if (!e.target.closest || !e.target.closest('.adm input,.adm textarea,.ask input')) e.preventDefault(); }));

  /* ---------- new content from the owner's panel, or another language ---------- */
  HS.wa = wa; HS.el = el;
  HS.refresh = change => {
    const read = scrollY > tall * .5 ? [...document.querySelectorAll('main>section:not([hidden])')].filter(s => s.offsetTop <= scrollY + innerHeight * .4).pop() : null, was = read && read.offsetTop;
    change(); contact(); rows(); plain(); widest(); number(); if (HS.tiles) HS.tiles(); measure();
    if (read && !read.hidden && read.offsetTop !== was) scrollTo({ top: scrollY + read.offsetTop - was, behavior: 'instant' }); /* what is being read stays in place */
  };

  /* three quick taps on "Developed by" open the owner's panel; its files load only then */
  let taps = [];
  $('dev').addEventListener('pointerup', e => {
    if (top !== self) return; /* never inside another website's frame */
    taps = taps.filter(t => e.timeStamp - t < 1300).concat(e.timeStamp); if (taps.length < 3) return; taps = [];
    panel();
  });
  function panel() {
    if (HS.panel) return HS.panel(); if (HS.asked) return; HS.asked = true;
    const v = HS.version = document.querySelector('script[src*="app.js"]').src.split('?')[1] || '', c = document.createElement('link'), s = document.createElement('script');
    c.rel = 'stylesheet'; c.href = HS.root + 'css/admin.css?' + v; s.src = HS.root + 'js/admin.js?' + v; c.onload = () => document.body.append(s); c.onerror = s.onerror = () => { HS.asked = false; if (HS.app && !HS.panel) setTimeout(panel, 2000); }; document.head.append(c);
  }
  /* the developer comes here from his own room, already signed in, to help an owner */
  try { if (HS.app || sessionStorage.getItem('hs-go')) { sessionStorage.removeItem('hs-go'); const t0 = Date.now(), go = () => { if (HS.owner) panel(); else if (Date.now() - t0 < 15000) setTimeout(go, 150); }; go(); } } catch { /* private mode */ }
})();
