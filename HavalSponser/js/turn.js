/* The stage above the price list: the phone in its arena. A stronger price turns on more rings of lights, and the numbers on the phone climb with them.
    A finger or the mouse turns it all the way round and it comes back to the front by itself.
   Choosing "my business" or "my video" turns it once, and the other screen is there when it faces you again. */
(() => {
  'use strict';
  const cv = document.getElementById('turn'), box = cv.parentElement, hint = document.getElementById('move'), REST = 9000, FRONT = -.3;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  let phone = null, gl = null, raf = 0, last = 0, clock = 0, touched = 0, near = false, calm = 1, sway = still ? 0 : 1;
  const spin = HS.spin(FRONT); let side = 0, next = 0, seen = false, v = 0, goal = 0, rings = 0, on = 0, chat = 9, asp = 1, arena = null, wave = -9, thin = 1, slow = 0, frames = 0, sharp = 3;

  const wake = () => { touched = performance.now(); if (phone && near && !raf && !document.hidden && !HS.hold) { last = 0; raf = requestAnimationFrame(frame); } };
  const count = document.getElementById('cnt'); let said = '';
  function size() {
    if (!phone) return; const d = Math.min(sharp, Math.max(2, devicePixelRatio || 1)), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } asp = w / h; wake();
  }
  function frame(ms) {
    raf = 0; const idle = ms - touched, moving = spin.busy() || v !== goal || on !== rings || clock - wave < 2 || chat < 3;
    if (document.hidden || HS.hold || !near || (idle > REST && !moving)) return;
    raf = requestAnimationFrame(frame); const gap = last ? ms - last : 34; if (gap < (moving ? 12 : 30)) return;
    const dt = Math.min(.05, gap / 1000); last = ms; clock += dt; sway += ((idle > REST - 1800 || still ? 0 : 1) - sway) * .06; calm += ((idle > REST - 1800 || spin.held() || still ? 0 : 1) - calm) * .06;
    spin.step(dt);
    if (next !== side && phone.shop() && Math.cos(spin.ang) < -.1) { side = next; chat = -.45; }
    v += (goal - v) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(goal - v) < goal * .008) v = goal; chat += dt;
    on = on < rings ? Math.min(rings, on + dt * (5 + (rings - on) * 1.4)) : Math.max(rings, on - dt * (8 + (on - rings) * 2)); /* one ring after the other */
    if (moving && !window.HS_TEST) { slow += (gap - slow) * .06; if (++frames > 60 && slow > 26) { frames = 0; if (sharp > 2) { sharp = 2; size(); } else if (thin < 4) thin *= 2; slow = 16; } }
    const text = HS.big(v); if (text !== said) count.textContent = said = text;

    /* the phone keeps to one side, the words to the other; on a wide stage it stands in the middle */
    const W = cv.width, H = cv.height, tall = asp < .9, x = tall ? 0 : (HS.ltr ? 1 : -1) * (1 - Math.min(1, .60 / asp)), up = tall ? .27 : 0, w = clock - wave, look = .10 * Math.sin(spin.ang) + calm * .04 * Math.sin(clock * .3);
    const a = spin.ang + calm * .07 * Math.sin(clock * .9), pop = d => { const k = clamp((chat - d) * 3.2); return k * k * (3 - 2 * k); }, D = 9, F = (tall ? .61 : .87) * D / 1.55, f = 1.9, low = tall ? -.06 : -.55, cp = Math.cos(.05), sp = Math.sin(.05);
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    arena.draw({ C: [0, 1.9, 0], yw: [Math.cos(look), Math.sin(look)], pt: [cp, sp], off: [x * .3, low], F: f, asp, dist: 5.6 }, { h: H, t: clock, lit: on, grow: on < rings ? 1 : 0, tap: w < 2.4 ? w : -9, arc: asp > 1.6 ? 2.9 : 2.1, gain: 1.5, sway, mid: [x, up], floor: low + (-1.9 * cp + 6 * sp) * f / (5.6 + 6 * cp + 1.9 * sp), thin });
    phone.count(v, ms); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    phone.draw({ C: [0, 0, 0], yw: [1, 0], pt: [Math.cos(.03 + spin.tilt), Math.sin(.03 + spin.tilt)], crop: [1, 1, 0, 0], off: [x, up], F, asp, dist: D, t: clock, rot: [Math.cos(a), Math.sin(a), .99875, -.04998], mp: [0, calm * .02 * Math.sin(clock * 1.3), 0], sc: 1, lean: Math.sin(a) * .8, lk: clamp(v / 4000), pop: w > 0 && w < 1.1 && !side ? w / 1.1 : 0, sb: side, bar: clock * .07 % 1, ms: side ? [pop(0), pop(.55), pop(1.1)] : [0, 0, 0] });
    if (!seen && phone.seen()) { seen = true; box.classList.add('live'); }
  }

  /* made only when the list is about to be seen */
  const make = () => {
    if (phone || document.documentElement.classList.contains('no')) return; gl = HS.context(cv, { antialias: true, depth: true, alpha: false }); if (!gl) return; const kit = HS.kit(gl); arena = HS.createArena(gl, kit);
    phone = HS.createPhone(gl, kit, { size: .5, post: 'video', shop: true, nudge: () => { if (next !== side && phone && phone.shop() && !moved()) flip(); wake(); } });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); phone = null; box.classList.remove('live'); });
    new ResizeObserver(size).observe(cv); size();
  };
  const moved = () => !spin.free();
  const flip = () => { if (still) { side = next; chat = 9; } else spin.flip(HS.ltr ? -1 : 1); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); make(); } }, { rootMargin: '500px' }).observe(box);
    new IntersectionObserver(l => { near = l[l.length - 1].isIntersecting; if (near) wake(); }).observe(box);
  }
  document.addEventListener('visibilitychange', wake);

  cv.addEventListener('pointerdown', e => { if (!phone || !e.isPrimary) return; spin.hold(e); try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } box.classList.add('grab'); wake(); });
  cv.addEventListener('pointermove', e => {
    if (!spin.held() || !e.isPrimary) return; spin.move(e, Math.min(300, cv.clientHeight * .56)); if (hint && Math.abs(spin.off()) > .35) hint.classList.add('done'); wake();
  });
  const drop = () => { if (!spin.held()) return; box.classList.remove('grab'); spin.drop(); wake(); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('lostpointercapture', drop);

  /* n: viewers of the chosen price. Without 3D only the number changes */
  const pick = (n, r, quiet) => { goal = n; rings = r; if (!phone || still) { v = n; on = r; count.textContent = said = HS.big(n); } if (!quiet) { wave = clock; } wake(); };
  HS.turn = {
    wake, pick,
    side: s => { s = s === 'business' ? 1 : 0; if (s === next) return; next = s; if (s === side) return wake(); if (phone && phone.shop()) flip(); else if (!phone) side = s; wake(); }
  };
})();
