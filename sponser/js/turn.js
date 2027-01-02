/* The stage above the price list: no frame, the arena runs from one side of the screen to the other.
   One phone comes out of the crowd: at first it is one of the many small lights in the stands, then it flies up to you, and people turn on
   as many rings as the chosen price reaches while the number climbs with them. This is shown once; afterwards a tap on a price changes the lights.
   When the page is scrolled to the prices, the stage slides under the top bar until only a low strip is left. Nothing on the page moves for that:
   the picture is drawn into the part that is still in sight, so the phone and its lights stay visible while prices are compared.
   A finger or the mouse turns the phone all the way round. Choosing "my business" or "my video" turns it once. */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), cv = $('turn'), box = cv.parentElement, keep = box.parentElement, words = box.querySelector('.now'), pose = $('pose'), bar = document.querySelector('header');
  const hint = $('move'), count = $('cnt'), REST = 9000, FRONT = -.3, TAU = Math.PI * 2, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = v => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };
  let phone = null, arena = null, gl = null, raf = 0, last = 0, clock = 0, touched = 0, near = false, calm = 1, sway = still ? 0 : 1, wave = -9, chat = 9, said = '';
  const spin = HS.spin(FRONT); let side = 0, next = 0, v = 0, goal = 0, rings = 0, on = 0, budget = 1.3e6, thin = 1, slow = 0, frames = 0;

  /* ---------- the room: how much of the stage is in sight ---------- */
  let sw = 1, sh = 1, low = 1, topAt = 0, p = -1, arc = 2.1; /* low: the height that is left at the end, p: 0 whole stage, 1 low strip */
  const room = () => {
    sw = box.clientWidth || 1; sh = box.clientHeight || 1; const s = getComputedStyle(keep); topAt = bar.offsetHeight; low = s.position === 'sticky' ? clamp(sh - topAt + (parseFloat(s.top) || 0), 120, sh) : sh; p = -1; fit();
    /* the stands reach as far round as this width needs, so their ends are never seen, not even in the low strip */
    const need = (sw / sh) * 1.10 / Math.min(1.62, 2.18 * low / sh); arc = 2.1; while (arc < 3.7 && 6 * Math.sin(arc / 2) / (5.6 + 6 * Math.cos(arc / 2)) < need) arc += .05;
  };
  /* the words and the still picture follow the part in sight; the 3D picture does the same in frame() */
  const fit = () => {
    const q = sh - low < 2 ? 0 : clamp((topAt - keep.getBoundingClientRect().top) / (sh - low)); if (q === p) return false; p = q; const gone = q * (sh - low), s = 1 - q * (1 - Math.min(1, low / 262));
    words.style.transform = q ? `translate3d(0,${(gone - q * words.offsetTop * .62).toFixed(1)}px,0) scale(${s.toFixed(4)})` : ''; box.classList.toggle('low', q > .3);
    if (!phone) pose.style.transform = q ? `scale(${(1 - gone / sh).toFixed(4)})` : ''; return true;
  };

  /* ---------- the entrance ---------- */
  const END = 2.6; let t = still ? END : -1;
  const due = () => { const r = box.getBoundingClientRect(); return r.bottom > topAt + low * .6 && r.top < innerHeight * .78; };
  const begin = () => { t = 0; v = on = 0; if (next === 1 && phone.shop()) side = 1; if (side) chat = -1.75; };

  const wake = () => { touched = performance.now(); if (phone && near && !raf && !document.hidden && !HS.hold) { last = 0; raf = requestAnimationFrame(frame); } };
  /* never more than about 1.3 million pixels: sharp enough for every phone, and the chip stays cool */
  const size = () => {
    room(); if (!phone) return; const d = clamp(Math.sqrt(budget / (sw * sh)), 1, Math.max(2, Math.min(3, devicePixelRatio || 1))), w = Math.round(sw * d), h = Math.round(sh * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } wake();
  };
  function frame(ms) {
    raf = 0; const idle = ms - touched, coming = t >= 0 && t < END, moving = coming || spin.busy() || (t >= END && (v !== goal || on !== rings)) || clock - wave < 2 || chat < 3;
    if (document.hidden || HS.hold || !near || !phone || (idle > REST && !moving && t >= END)) return;
    raf = requestAnimationFrame(frame); const gap = last ? ms - last : 34; if (gap < (moving || idle < 160 ? 12 : 30)) return;
    const dt = Math.min(.05, gap / 1000); last = ms; clock += dt; const tired = idle > REST - 1800 && t >= END || still;
    sway += ((tired ? 0 : 1) - sway) * .06; calm += ((tired || spin.held() ? 0 : 1) - calm) * .06;
    if (t < 0) { if (phone.seen() && due()) begin(); } else if (coming) t = Math.min(END, t + dt * 1.25);
    spin.step(dt); chat += dt;
    if (next !== side && phone.shop() && Math.cos(spin.ang) < -.1) { side = next; chat = -.45; }
    if (coming) { const k = ease((t - .55) / 1.9); v = goal * k; on = Math.min(rings, on + dt * Math.max(2.2, rings / 1.5)); if (t === END) { v = goal; touched = ms; } }
    else if (t >= END) {
      v += (goal - v) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(goal - v) < goal * .008) v = goal;
      on = on < rings ? Math.min(rings, on + dt * (5 + (rings - on) * 1.4)) : Math.max(rings, on - dt * (8 + (on - rings) * 2)); /* one ring after the other */
    }
    if (moving && !window.HS_TEST) { slow += (gap - slow) * .06; if (++frames > 45 && slow > 24) { frames = 0; if (budget > 6e5) { budget *= .62; size(); } else if (thin < 4) thin *= 2; slow = 16; } }
    const text = HS.big(v); if (text !== said) count.textContent = said = text; box.classList.toggle('shown', t > .5);

    /* k: the share of the canvas that is in sight, always its lower part. Everything below is placed inside that part */
    const W = cv.width, H = cv.height, asp = W / H, k = 1 - p * (1 - low / sh), put = y => -1 + (y + 1) * k, w = clock - wave;
    const high = Math.min(mix(.86, .89, p) * k * sh, sw * .49 / .4839), half = high * .4839 / 2, edge = Math.max(sw < 360 ? 8 : 14, (sw - 480) / 2), way = HS.ltr ? 1 : -1;
    const x = way * (1 - 2 * (edge + half) / sw), y = put(mix(.02, 0, p));
    /* out of the crowd: it grows the way things grow that come straight towards you */
    const go = t < 0 ? 0 : ease(t / 1.95), s = Math.exp(Math.log(.052) * (1 - go)), near1 = ((s - .052) / .948) ** .62, u = clamp((t - 1.75) / .7), swell = 1 + .022 * Math.sin(Math.PI * u) ** 2;
    const px = mix(-way * .30, x, near1), py = mix(put(-.56), y, near1) + .16 * Math.sin(Math.PI * near1), a = spin.ang + calm * .06 * Math.sin(clock * .9) + (go < 1 ? way * -1.25 * Math.sin(Math.PI * Math.min(1, go * 1.02)) * (1 - go * .4) : 0);
    const look = .10 * Math.sin(spin.ang) * (go < 1 ? 0 : 1) + calm * .035 * Math.sin(clock * .3), f = mix(1.62, Math.min(1.62, 2.18 * k), p), down = put(mix(-.52, -.55, p)), cp = Math.cos(.05), sp = Math.sin(.05), D = 9, dist = 5.6 + 1.1 * (1 - go);
    gl.enable(gl.SCISSOR_TEST); gl.viewport(0, 0, W, H); gl.scissor(0, 0, W, Math.min(H, Math.ceil(H * k + (topAt + 4) * H / sh))); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    arena.draw({ C: [0, 1.9, 0], yw: [Math.cos(look), Math.sin(look)], pt: [cp, sp], off: [x * .18, down], F: f, asp, dist }, { h: H, t: clock, lit: on, grow: on < rings ? 1 : 0, tap: w < 2.4 ? w : -9, arc, gain: 1.4, sway, mid: [px, py], floor: down + (-1.9 * cp + 6 * sp) * f / (dist + 6 * cp + 1.9 * sp), thin });
    phone.count(v, ms); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); const pop = d => { const c = clamp((chat - d) * 3.2); return c * c * (3 - 2 * c); };
    phone.draw({ C: [0, 0, 0], yw: [1, 0], pt: [Math.cos(.03 + spin.tilt), Math.sin(.03 + spin.tilt)], crop: [1, 1, 0, 0], off: [px, py], F: high / sh * D / 1.55 * s * swell, asp, dist: D, t: clock, rot: [Math.cos(a), Math.sin(a), .99875, -.04998], mp: [0, calm * .02 * Math.sin(clock * 1.3), 0], sc: 1, lean: Math.sin(a) * .8, lk: clamp(v / 4000), pop: w > 0 && w < 1.1 && !side ? w / 1.1 : 0, sb: side, bar: clock * .07 % 1, ms: side ? [pop(0), pop(.6), pop(1.2)] : [0, 0, 0] });
    gl.disable(gl.SCISSOR_TEST); box.classList.add('live');
  }

  /* made only when the list is about to be seen. Without a graphics chip the still picture stays */
  const flat = () => { phone = null; box.classList.remove('live'); box.classList.add('still', 'shown'); p = -1; fit(); };
  const make = () => {
    if (phone) return; gl = document.documentElement.classList.contains('no') ? null : HS.context(cv, { antialias: true, depth: true, alpha: false }); if (!gl) return flat(); const kit = HS.kit(gl); arena = HS.createArena(gl, kit);
    phone = HS.createPhone(gl, kit, { size: .5, post: 'video', shop: true, nudge: () => { if (next !== side && phone && phone.shop() && spin.free() && t >= END) flip(); wake(); } });
    if (t < 0) v = on = 0; /* the stands are dark until the entrance begins: the lights come on once and never go out in between */
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); }); size();
  };
  const flip = () => { if (still) { side = next; chat = 9; } else spin.flip(HS.ltr ? -1 : 1); };
  if ('IntersectionObserver' in window) {
    new ResizeObserver(size).observe(box); new ResizeObserver(size).observe(bar);
    new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { o.disconnect(); make(); } }, { rootMargin: '500px' }).observe(box);
    new IntersectionObserver(l => { near = l[l.length - 1].isIntersecting; if (near) { fit(); wake(); } else if (t >= END && !spin.held()) spin.zero(); /* next time it faces the visitor again */ }).observe(box);
    addEventListener('scroll', () => { if (near && (fit() || t < 0)) wake(); }, { passive: true });
  } else flat();
  document.addEventListener('visibilitychange', wake); room();

  cv.addEventListener('pointerdown', e => { if (!phone || !e.isPrimary) return; spin.hold(e); try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } box.classList.add('grab'); wake(); });
  cv.addEventListener('pointermove', e => {
    if (!spin.held() || !e.isPrimary) return; spin.move(e, Math.min(300, sh * .56)); if (Math.abs(spin.off()) > .35) hint.classList.add('done'); wake();
  });
  const drop = () => { if (!spin.held()) return; box.classList.remove('grab'); spin.drop(); wake(); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('lostpointercapture', drop);

  /* n: viewers of the chosen price. Without 3D only the number changes */
  const pick = (n, r, quiet) => { goal = n; rings = r; if (!phone || still) { v = n; on = r; count.textContent = said = HS.big(n); } if (!quiet && t >= END) { wave = clock; } wake(); };
  HS.turn = {
    wake, pick,
    side: s => { s = s === 'business' ? 1 : 0; if (s === next) return; next = s; if (s === side) return wake(); if (phone && phone.shop() && t >= END) flip(); else if (!phone || t < 0) side = s; wake(); }
  };
})();
