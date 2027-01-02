/* The end of the page: the owner's TikTok profile on a large phone. When it is seen, the rings of lights come on one by one while the phone,
   far away and showing its back, turns round and comes forward until its screen fills the stage. A finger or the mouse then turns it all the way round.
   The phone is a box made of page elements, not a picture, so everything on its screen is real: WhatsApp, the office, his TikTok account, and three tiles that lead to prices, the offer and the feedback. */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), { el } = HS, root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = v => Math.max(0, Math.min(1, v));
  const cv = $('fgl'), wrap = $('fph'), phone = wrap.firstElementChild;

  /* ---------- the tiles ---------- */
  const tile = (cls, label, big, unit, href, act) => {
    const a = el('a', '', [el('small', label), el('b', big), ...(unit ? [el('span', unit)] : [])]); a.className = 'tl ' + cls; a.href = href; if (act) a.addEventListener('click', act); return a;
  };
  HS.tiles = () => {
    const low = l => Math.min(...l.map(d => d.p)), t = HS.t, o = HS.now && HS.now.offer, top = HS.now && HS.now.peak, list = [tile('t1', t.f1, t.n(HS.low || low(HS.video)), t.unit, '#vid')];
    list.push(o ? tile('t2 say', t.offer, HS.said(o, 'title'), '', '#offer') : tile('t2', HS.own('b') || t.biz, t.n(low(HS.business)), t.unit, '#vid', () => $('tabB').click()));
    if (top) list.push(tile('t3', HS.own('w') || t.f2, HS.big(top), t.views, '#work')); const face = top && HS.now.cover; if (face) { const s = list[list.length - 1].style; s.backgroundImage = `linear-gradient(#070a14b0,#070a1466 45%,#070a14d9),url(${face})`; s.backgroundPosition = 'center'; s.backgroundSize = 'cover'; }
    $('ftl').replaceChildren(...list); $('ftt').hidden = $('fat').hidden = !HS.tiktok; $('ftt').href = 'https://www.tiktok.com/@' + HS.tiktok; $('ftt').target = '_blank'; $('ftt').rel = 'noopener noreferrer'; $('fat').textContent = '@' + HS.tiktok; $('fad').hidden = !HS.place;
  };
  HS.tiles();

  /* ---------- the box: 24 narrow strips for the round corners, four long sides, the buttons and the back ---------- */
  const node = (cls, kids = []) => { const n = document.createElement(cls === 'bk' ? 'div' : 'i'); n.className = cls; n.setAttribute('aria-hidden', 'true'); n.append(...kids); return n; };
  let w = 0, h = 0, bh = 0, parts = [], small = 1;
  const build = () => {
    const W = phone.offsetWidth, H = phone.offsetHeight; if (!W || (W === w && H === h)) return; w = W; h = H; bh = Math.max(Math.round(w * 2.0667), h + 96);
    const r = w * .16, T = Math.round(w * .1), st = phone.style; st.setProperty('--w', w + 'px'); st.setProperty('--bh', bh + 'px'); st.setProperty('--r', r + 'px'); st.setProperty('--t', T + 'px'); st.transformOrigin = `50% ${bh / 2}px ${-T / 2}px`;
    /* a strip whose middle is at x, y on the outline and that faces outwards at the angle a */
    const strip = (x, y, a, len, deep, back) => { const n = node('sd'), s = n.style; s.width = len + 'px'; s.height = deep + 'px'; s.transform = `translate3d(${x - len / 2}px,${y - deep / 2}px,${-T / 2}px) rotateZ(${a + 90}deg) rotateX(90deg)`; s.background = back; return n; };
    /* dark titanium as on the other phones: a thin bright line along both edges, a calm dark middle; the light comes from the upper left */
    const metal = a => { const k = .74 + .26 * Math.max(0, Math.cos((a + 125) * Math.PI / 180)) + .12 * Math.max(0, Math.cos((a - 20) * Math.PI / 180)), c = m => `rgb(${[178, 172, 165].map(v => Math.round(Math.min(255, v * k * m))).join(' ')})`; return `linear-gradient(0deg,${c(.5)},${c(1.5)} 4%,${c(.8)} 8%,${c(.30)} 14%,${c(.22)} 30%,${c(.27)} 55%,${c(.20)} 84%,${c(.7)} 93%,${c(1.35)} 96.500%,${c(.4)})`; };
    const l = [], N = 6, step = 90 / N, seg = 2 * r * Math.tan(step * Math.PI / 360) + 1.2;
    [[w - r, r, -90], [w - r, bh - r, 0], [r, bh - r, 90], [r, r, 180]].forEach(([cx, cy, from]) => { for (let i = 0; i < N; i++) { const a = from + step * (i + .5), t = a * Math.PI / 180; l.push(strip(cx + r * Math.cos(t), cy + r * Math.sin(t), a, seg, T, metal(a))); } });
    l.push(strip(w / 2, 0, -90, w - 2 * r + 1.2, T, metal(-90)), strip(w / 2, bh, 90, w - 2 * r + 1.2, T, metal(90)), strip(w, bh / 2, 0, bh - 2 * r + 1.2, T, metal(0)), strip(0, bh / 2, 180, bh - 2 * r + 1.2, T, metal(180)));
    /* power on the right; volume and the small one on the left */
    const D = Math.round(T * .3), O = 2.5; [[1, .305, .135], [-1, .165, .038], [-1, .252, .077], [-1, .350, .077]].forEach(([side, y, len]) => {
      const L = len * bh, x = side > 0 ? w + O : -O, face = z => { const n = node('sd'), s = n.style; s.width = O + 'px'; s.height = L + 'px'; s.background = '#454240'; s.borderRadius = '1px'; s.transform = `translate3d(${side > 0 ? w : -O}px,${y * bh - L / 2}px,${-T / 2 + z}px)${z < 0 ? ' rotateY(180deg)' : ''}`; return n; };
      l.push(strip(x, y * bh, side > 0 ? 0 : 180, L, D, 'linear-gradient(0deg,#8d8882,#3b3836 18%,#302e2c 80%,#7a7570)'), face(D / 2), face(-D / 2));
    });
    /* the back, with the camera plate standing out of it */
    const cam = (z, up) => { const n = node('cm' + (up ? ' up' : '')), s = n.style, x = .031 * w, y = .0105 * bh; s.inset = 'auto'; s.left = x + 'px'; s.top = y + 'px'; s.width = .520 * w + 'px'; s.height = .2535 * bh + 'px'; s.transform = `translateZ(${z}px)`; if (up) { s.backgroundSize = `${w}px ${bh}px`; s.backgroundPosition = `${-x}px ${-y}px`; } return n; };
    /* the three lenses stand out of the plate in turn: a metal ring in a few thin slices with the glass on top */
    const lens = (cx, cy, z, up) => { const n = node('lz' + (up ? ' up' : '')), s = n.style, d = .213 * w, x = cx * w - d / 2, y = cy * bh - d / 2; s.inset = 'auto'; s.left = x + 'px'; s.top = y + 'px'; s.width = s.height = d + 'px'; s.transform = `translateZ(${z}px)`; if (up) { s.backgroundSize = `${w}px ${bh}px`; s.backgroundPosition = `${-x}px ${-y}px`; } return n; };
    const lift = T * .16, high = T * .17, eyes = [[.1765, .0855], [.1765, .1965], [.4085, .1410]].flatMap(([x, y]) => [.25, .5, .75, 1].map(q => lens(x, y, lift + high * q, q === 1)));
    const bk = node('bk', [node('face'), glow, cam(lift * .3), cam(lift * .65), cam(lift, true), ...eyes, shadeB]); glow.style.transform = 'translateZ(.4px)'; shadeB.style.transform = `translateZ(${lift + high + .4}px)`; bk.style.transform = `translateZ(${-T}px) rotateY(180deg)`;
    parts.forEach(n => n.remove()); parts = [...l, bk]; phone.append(...parts); drawn = '';
  };

  /* The whole ending has to be seen at once: its title under the bar at the top, the phone, and the last links. The phone becomes smaller until it fits.
     Measured against the tallest window, because the browser's own bar is folded away down here */
  const room = () => {
    if (!h) return; const p = document.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden;height:100vh;height:100lvh'; document.body.append(p); const tall = Math.max(innerHeight, p.offsetHeight); p.remove();
    const end = $('end'), fin = $('fin'), above = wrap.offsetTop, below = end.offsetHeight - parseFloat(getComputedStyle(end).paddingTop) - fin.offsetHeight, rest = tall - document.querySelector('header').offsetHeight - below, all = (rest - above) / h;
    const k = Math.min(1, all > .66 ? all : Math.max(.6, (rest - 14) / h)); /* on a low screen only the phone, without its title, instead of a title cut in half */
    if (Math.abs(k - small) < .004) return; small = k; wrap.style.transform = k < 1 ? `scale(${k.toFixed(4)})` : ''; wrap.style.marginBottom = k < 1 ? `${Math.round(h * (k - 1))}px` : '';
  };

  /* ---------- the show ---------- */
  const END = 3.1, TURN = -(Math.PI + .62), spin = HS.spin(0), hint = $('fmv'), shine = $('fgs'), shade = $('fdk'), shadeB = node('dk'), glow = node('gw'), ease = v => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };
  let t = -1, z = 0, pick = 0, drawn = '', dark = '', away = false, near = false, raf = 0, last = 0, clock = 0, on = 0, calm = still ? 0 : 1, touched = 0, arena = null, gl = null, soft = 2, slow = 0, frames = 0;
  /* the phone starts when a good part of it is on the screen, or when the page cannot go further down */
  const due = () => { const r = wrap.getBoundingClientRect(), v = innerHeight; return r.bottom > 0 && (r.top + Math.min(h * .5, v * .36) < v * .84 || scrollY + v >= root.scrollHeight - 6); };
  const pose = () => {
    const done = t >= END, far = Math.min(.44, h * .64 / bh), u = clamp((t - 2.35) / .75), swell = .014 * Math.sin(Math.PI * u) ** 2; z = done ? 1 : ease((t - .45) / 2.1);
    const yaw = (done ? 0 : TURN * (1 - ease((t - .2) / 2.5)) + (t < 0 ? .10 * Math.sin(clock * .8) : 0)) + spin.ang, tilt = (1 - z) * .13 - spin.tilt * .7, s = (far + (1 - far) * z + swell) * (1 - .15 * pick * z), y = (h * .47 - bh / 2) * (1 - z) + (h - bh) * .2 * pick * z;
    const rest = done && !spin.busy() && pick < .004, now = rest ? 'none' : `translate3d(0,${y.toFixed(2)}px,0) scale3d(${s.toFixed(4)},${s.toFixed(4)},${s.toFixed(4)}) rotateX(${(tilt * 57.2958).toFixed(2)}deg) rotateY(${(yaw * 57.2958).toFixed(2)}deg)`;
    if (now !== drawn) { drawn = phone.style.transform = now; glow.style.opacity = Math.min(1, .25 + Math.abs(Math.sin(yaw)) * 1.5).toFixed(2); shine.style.opacity = rest ? 0 : Math.min(1, Math.abs(Math.sin(yaw * 1.3)) * .9).toFixed(2); }
    /* Safari draws a pressed button of the screen through the back, mirrored: while the back is seen the whole front is gone and cannot be touched */
    const hid = !rest && Math.cos(yaw) * Math.cos(tilt) < -.01; if (hid !== away) phone.classList.toggle('away', away = hid);
    const d = (.56 * (1 - on / HS.RINGS) * (1 - clamp((t - .5) / .8))).toFixed(2); /* gone before the phone is seen from the side, where this layer would show its edge */ if (d !== dark) { shade.style.opacity = dark = d; shadeB.style.opacity = (d * .8).toFixed(2); } wrap.classList.toggle('in', done);
    return rest;
  };
  const size = () => { if (!gl) return; const d = Math.min(soft, devicePixelRatio || 1), a = Math.round(cv.clientWidth * d), b = Math.round(cv.clientHeight * d); if (a && b && (cv.width !== a || cv.height !== b)) { cv.width = a; cv.height = b; } };
  const REST = 12000, wake = () => { touched = performance.now(); if (near && !raf && !document.hidden && !HS.hold) { last = 0; raf = requestAnimationFrame(frame); } };
  function frame(ms) {
    raf = 0; if (!near || document.hidden || HS.hold) return; const goal = t > .15 ? HS.RINGS : 0, moving = (t >= 0 && t < END) || spin.busy() || pick > .004 || Math.abs(goal - on) > .01;
    const idle = ms - touched; if (last && !moving && t >= END && (still || !arena || idle > REST)) return; /* nothing moves any more: the chip rests until the page is touched or scrolled */
    raf = requestAnimationFrame(frame); const gap = last ? ms - last : 34; if (gap < (moving ? 12 : 32)) return; last = ms;
    const dt = Math.min(.05, gap / 1000); clock += dt * calm; if (!still) calm += ((idle > REST - 2000 && !moving ? 0 : 1) - calm) * .06; if (t >= 0) t = Math.min(END, t + dt * 1.25); else if (due()) { t = still ? END : 0; touched = ms; }
    spin.step(dt); const away = spin.held() || Math.abs(spin.ang) > .3 && spin.busy() || !spin.free(); pick += ((away ? 1 : 0) - pick) * (1 - Math.exp(-dt * (away ? 7 : 4)));
    on = still ? goal : Math.min(goal, on + dt * 4.3); pose(); if (!arena) return;
    if (moving && !window.HS_TEST) { slow += (gap - slow) * .06; if (++frames > 40 && slow > 24 && soft > 1) { frames = 0; soft -= .5; slow = 16; size(); } }
    const W = cv.width, H = cv.height, asp = W / H, f = 1.55, cp = Math.cos(.05), sp = Math.sin(.05), look = .05 * Math.sin(clock * .3) + .09 * Math.sin(spin.ang) * pick, low = -.22, dist = 5.6 + 1.5 * (1 - z);
    gl.viewport(0, 0, W, H); arena.draw({ C: [0, 1.9, 0], yw: [Math.cos(look), Math.sin(look)], pt: [cp, sp], off: [0, low], F: f, asp, dist }, { h: H, t: clock, lit: on, grow: on < goal ? 1 : 0, tap: -9, arc: asp > 1.5 ? 3.2 : asp > .9 ? 2.4 : 1.7, gain: 1.15, sway: 1, mid: [0, -.2], floor: low + (-1.9 * cp + 6 * sp) * f / (dist + 6 * cp + 1.9 * sp) });
    if (on > .6) cv.classList.add('on'); /* without lights the empty stands are only a hard line across the dark */
  }
  /* once it is out of sight everything goes back to the beginning, so it is shown again the next time */
  const reset = () => { if (t < 0 && !pick) return; t = -1; on = pick = 0; cv.classList.remove('on'); spin.zero(); pose(); };
  const make = () => { if (gl || root.classList.contains('no')) return; gl = HS.context(cv, { alpha: false }); if (!gl) return; arena = HS.createArena(gl, HS.kit(gl)); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); arena = null; cv.classList.remove('on'); }); new ResizeObserver(() => { size(); wake(); }).observe(cv); size(); };
  if ('IntersectionObserver' in window && 'ResizeObserver' in window) {
    build(); room(); pose(); new ResizeObserver(() => { build(); room(); pose(); wake(); }).observe(phone); addEventListener('resize', room); if (document.fonts) document.fonts.ready.then(room);
    new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); make(); } }, { rootMargin: '400px' }).observe(cv);
    new IntersectionObserver(l => { near = l[l.length - 1].isIntersecting; if (near) wake(); else reset(); }, { rootMargin: '40px' }).observe($('fin'));
    addEventListener('scroll', () => { if (near) wake(); }, { passive: true }); document.addEventListener('visibilitychange', wake); const others = HS.wake; HS.wake = () => { others(); wake(); };

    /* a sideways drag turns the phone, a tap still presses its buttons, and up or down scrolls the page as everywhere */
    let from = null, dragged = false;
    wrap.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; from = e; dragged = false; });
    wrap.addEventListener('pointermove', e => {
      if (!from || e.pointerId !== from.pointerId) return;
      if (!spin.held()) { const dx = Math.abs(e.clientX - from.clientX), dy = Math.abs(e.clientY - from.clientY); if (e.pointerType === 'mouse' ? dx + dy < 6 : dx < 8 || dx < dy) return; dragged = true; spin.hold(e); try { wrap.setPointerCapture(e.pointerId); } catch { /* already gone */ } wrap.classList.add('grab'); wake(); return; }
      spin.move(e, 300); if (Math.abs(spin.ang) > .35) hint.classList.add('done'); wake();
    });
    const drop = e => { if (e.type === 'lostpointercapture' && e.target !== wrap) return; /* a finger that began on a button is handed over from it */ from = null; if (!spin.held()) return; wrap.classList.remove('grab'); spin.drop(); wake(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => wrap.addEventListener(k, drop));
    wrap.addEventListener('click', e => { if (dragged) { dragged = false; e.preventDefault(); e.stopPropagation(); } }, true); wrap.addEventListener('dragstart', e => e.preventDefault());
  } else wrap.classList.add('in');
})();
