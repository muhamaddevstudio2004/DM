/* The end of the page: the owner's TikTok profile on a large phone. It comes forward while the page is scrolled, and the rings of lights behind it come on with it.
   Everything on its screen is real: WhatsApp, the office, his TikTok account, and three tiles that lead to prices, the offer and the feedback. */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), { el } = HS, root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = v => Math.max(0, Math.min(1, v));
  const cv = $('fgl'), wrap = $('fph'), phone = wrap.firstElementChild;

  /* ---------- the tiles ---------- */
  const tile = (cls, label, big, unit, href, act) => {
    const a = el('a', '', [el('small', label), el('b', big), ...(unit ? [el('span', unit)] : [])]); a.className = 'tl ' + cls; a.href = href; if (act) a.addEventListener('click', act); return a;
  };
  HS.tiles = () => {
    const low = l => Math.min(...l.map(d => d.p)), t = HS.t, o = HS.now && HS.now.offer, top = HS.now && HS.now.peak, list = [tile('t1', t.f1, t.n(low(HS.video)), t.unit, '#vid')];
    list.push(o ? tile('t2 say', t.offer, HS.said(o, 'title'), '', '#offer') : tile('t2', t.biz, t.n(low(HS.business)), t.unit, '#vid', () => $('tabB').click()));
    if (top) list.push(tile('t3', t.f2, HS.big(top), t.views, '#work'));
    $('ftl').replaceChildren(...list); $('ftt').href = 'https://www.tiktok.com/@' + HS.tiktok; $('ftt').target = '_blank'; $('ftt').rel = 'noopener noreferrer'; $('fat').textContent = '@' + HS.tiktok; $('fad').hidden = !HS.place;
  };
  HS.tiles();

  /* ---------- the phone comes forward ---------- */
  let p = -1, near = false, raf = 0, last = 0, clock = 0, on = 0, arena = null, gl = null, soft = 2, slow = 0, frames = 0;
  const place = () => {
    const h = innerHeight, r = wrap.getBoundingClientRect(), end = scrollY + h >= root.scrollHeight - 6, q = still || end ? 1 : clamp((h * .98 - r.top) / Math.min(h * .78, 520)), k = q * q * (3 - 2 * q);
    if (Math.abs(k - p) < .002 && k !== 1 && k !== 0) return; if (k === p) return; p = k;
    phone.style.transform = k > .998 ? 'none' : `translateY(${((1 - k) * 70).toFixed(1)}px) rotateX(${((1 - k) * 24).toFixed(2)}deg) scale(${(.74 + .26 * k).toFixed(4)})`; phone.style.setProperty('--sh', (k * 100).toFixed(1) + '%');
  };
  const size = () => { if (!gl) return; const d = Math.min(soft, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } };
  const wake = () => { if (near && !raf && !document.hidden && !HS.hold) { last = 0; raf = requestAnimationFrame(frame); } };
  function frame(ms) {
    raf = 0; if (!near || document.hidden || HS.hold) return; const goal = Math.round(p * HS.RINGS), busy = Math.abs(goal - on) > .01; if (still && !busy && last) return;
    raf = requestAnimationFrame(frame); const gap = last ? ms - last : 34; if (gap < (busy ? 14 : 32)) return; last = ms;
    const dt = Math.min(.06, gap / 1000); clock += dt; on = on < goal ? Math.min(goal, on + dt * (6 + (goal - on) * 1.5)) : Math.max(goal, on - dt * 9); if (!arena) return;
    if (busy && !window.HS_TEST) { slow += (gap - slow) * .06; if (++frames > 50 && slow > 30 && soft > 1) { frames = 0; soft -= .5; size(); } }
    const W = cv.width, H = cv.height, asp = W / H, f = 1.55, cp = Math.cos(.05), sp = Math.sin(.05), look = .05 * Math.sin(clock * .3), low = -.22;
    gl.viewport(0, 0, W, H); arena.draw({ C: [0, 1.9, 0], yw: [Math.cos(look), Math.sin(look)], pt: [cp, sp], off: [0, low], F: f, asp, dist: 5.6 }, { h: H, t: clock, lit: on, grow: busy ? 1 : 0, tap: -9, arc: asp > 1.5 ? 3.2 : asp > .9 ? 2.4 : 1.7, gain: 1.15, mid: [0, -.2], floor: low + (-1.9 * cp + 6 * sp) * f / (5.6 + 6 * cp + 1.9 * sp) });
    cv.classList.add('on');
  }
  const make = () => { if (gl || root.classList.contains('no')) return; gl = HS.context(cv, { alpha: false }); if (!gl) return; arena = HS.createArena(gl, HS.kit(gl)); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); arena = null; cv.classList.remove('on'); }); new ResizeObserver(() => { size(); wake(); }).observe(cv); size(); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); make(); } }, { rootMargin: '400px' }).observe(cv);
    new IntersectionObserver(l => { near = l[l.length - 1].isIntersecting; if (near) { place(); wake(); } }, { rootMargin: '60px' }).observe($('fin'));
  }
  addEventListener('scroll', () => { if (near) place(); }, { passive: true }); addEventListener('resize', () => { p = -1; place(); }); document.addEventListener('visibilitychange', wake);
  const others = HS.wake; HS.wake = () => { others(); wake(); }; place();
})();
