/* The phone in the price list. A finger or the mouse turns it all the way round and it comes back to the front by itself.
   Choosing "my business" or "my video" turns it once, and the other screen is there when it faces you again. */
(() => {
  'use strict';
  const cv = document.getElementById('turn'), box = cv.parentElement, hint = document.getElementById('move'), TAU = Math.PI * 2, REST = 9000, FRONT = -.3;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  let phone = null, gl = null, raf = 0, last = 0, clock = 0, touched = 0, near = false, calm = 1, slow = 0;
  let ang = FRONT, vel = 0, home = FRONT, held = null, side = 0, next = 0, seen = false, v = 0, goal = 0, chat = 9, asp = 1;

  const wake = () => { touched = performance.now(); if (phone && near && !raf && !document.hidden && !HS.hold) { last = 0; raf = requestAnimationFrame(frame); } };
  const top = () => Math.max(...HS[next ? 'business' : 'video'].map(d => d.hi)) * 1000;
  function size() {
    if (!phone) return; const d = Math.min(3, Math.max(2, devicePixelRatio || 1)), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } asp = w / h; gl.viewport(0, 0, w, h); wake();
  }
  function frame(ms) {
    raf = 0; const idle = ms - touched, moving = held || Math.abs(vel) > .02 || Math.abs(ang - home) > .02 || v < goal || chat < 3;
    if (document.hidden || HS.hold || !near || (idle > REST && !moving)) return;
    raf = requestAnimationFrame(frame); const gap = last ? ms - last : 34; if (gap < (moving ? 12 : 30)) return;
    const dt = Math.min(.05, gap / 1000); last = ms; clock += dt; calm += ((idle > REST - 1800 || held || still ? 0 : 1) - calm) * .06;
    /* let go: it keeps its swing, then settles facing forward */
    if (!held) { vel += ((home - ang) * 16 - vel * 5.4) * dt; ang += vel * dt; } else slow += dt;
    if (next !== side && phone.shop() && Math.cos(ang) < -.1) { side = next; chat = -.45; v = 0; }
    if (v < goal) v = Math.min(goal, v + goal * dt / 1.5); chat += dt;
    const a = ang + calm * .07 * Math.sin(clock * .9), pop = d => { const k = clamp((chat - d) * 3.2); return k * k * (3 - 2 * k); }, D = 9, F = .9 * D / 1.55;
    phone.count(v, ms); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    phone.draw({ C: [0, 0, 0], yw: [1, 0], pt: [Math.cos(.03), Math.sin(.03)], crop: [1, 1, 0, 0], off: [0, 0], F, asp, dist: D, t: clock, rot: [Math.cos(a), Math.sin(a), .99875, -.04998], mp: [0, calm * .02 * Math.sin(clock * 1.3), 0], sc: 1, lean: Math.sin(a) * .8, lk: clamp(v / 4000), pop: 0, sb: side, bar: clock * .07 % 1, ms: side ? [pop(0), pop(.55), pop(1.1)] : [0, 0, 0] });
    if (!seen && phone.seen()) { seen = true; box.classList.add('live'); }
  }

  /* made only when the list is about to be seen */
  const make = () => {
    if (phone || document.documentElement.classList.contains('no')) return; gl = HS.context(cv, { antialias: true, depth: true }); if (!gl) return;
    phone = HS.createPhone(gl, HS.kit(gl), { size: .5, post: 'video', shop: true, nudge: () => { if (next !== side && phone && phone.shop() && !moved()) flip(); wake(); } });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); phone = null; box.classList.remove('live'); });
    new ResizeObserver(size).observe(cv); size();
  };
  const moved = () => held || Math.abs(vel) > .5;
  const flip = () => { if (still) { side = next; chat = 9; } else { home += TAU * (HS.ltr ? -1 : 1); vel += (HS.ltr ? -1 : 1) * 3; } };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); make(); } }, { rootMargin: '500px' }).observe(box);
    new IntersectionObserver(l => { near = l[l.length - 1].isIntersecting; if (near) { if (!goal) goal = top(); wake(); } }).observe(box);
  }
  document.addEventListener('visibilitychange', wake);

  cv.addEventListener('pointerdown', e => { if (!phone || !e.isPrimary) return; held = { x: e.clientX, t: e.timeStamp }; vel = 0; slow = 0; try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } box.classList.add('grab'); wake(); });
  cv.addEventListener('pointermove', e => {
    if (!held || !e.isPrimary) return; const d = (e.clientX - held.x) * 3.4 / cv.clientWidth, dt = Math.max(.008, (e.timeStamp - held.t) / 1000); held.x = e.clientX; held.t = e.timeStamp;
    ang += d; vel = vel * .6 + clamp(d / dt, -14, 14) * .4; slow = 0; if (hint && Math.abs(ang - home) > .35) hint.classList.add('done'); wake();
  });
  const drop = () => { if (!held) return; held = null; box.classList.remove('grab'); if (slow > .09) vel = 0; home = FRONT + TAU * Math.round((ang + vel * .32 - FRONT) / TAU); wake(); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('lostpointercapture', drop);

  HS.turn = {
    wake,
    side: s => { s = s === 'business' ? 1 : 0; if (s === next) return; next = s; goal = top(); if (s === side) { return wake(); } if (phone && phone.shop()) flip(); else if (!phone) side = s; wake(); },
    views: n => { if (!side) { goal = n; if (v > n) v = n; wake(); } }
  };
})();
