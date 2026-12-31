/* The 3D stadium, on two canvases:
   - back: crowd, glow and floor. Soft by nature, so it is drawn small and stretched.
   - front: only the area around the phone, in the screen's own pixels, so the post stays sharp.
   HS.createScene(back, front) returns { draw, resize, room, lighter } or null without WebGL. */
HS.each = 4; /* one light = 4 viewers */

HS.createScene = (cvBack, cvFront) => {
  const far = HS.context(cvBack, { alpha: false }), near = far && HS.context(cvFront, { antialias: true, depth: true }); if (!far || !near) return null;
  const S = HS.shaders, clamp = v => Math.max(0, Math.min(1, v));
  const A = HS.kit(far), B = HS.kit(near);
  const crowd = A.program(S.crowdV, S.crowdF), glow = A.program(S.glowV, S.glowF), mirror = A.program(S.phoneV, S.mirrorF), cometA = A.program(S.cometV, S.crowdF), sky = A.program(S.skyV, S.skyF);
  const cometB = B.program(S.cometV, S.crowdF);

  /* seats in stadium rows; the order in which they light up is mixed */
  const N = HS.maxViews / HS.each, ROWS = 80, seats = (() => {
    const rr = [], ry = []; let sum = 0;
    for (let k = 0; k < ROWS; k++) {
      const v = k * 150 / ROWS, r = 4.7 + v * .2 + (v > 44 ? 1 : 0) + (v > 94 ? 1.1 : 0);
      rr.push(r); sum += r;
      ry.push(.12 + Math.min(v, 45) * .045 + Math.max(0, Math.min(v - 45, 50)) * .125 + Math.max(0, v - 95) * .18 + (v > 44 ? .8 : 0) + (v > 94 ? 1.1 : 0));
    }
    const row = new Uint8Array(N), ang = new Float32Array(N), order = new Float64Array(N); let c = 0;
    for (let k = 0; k < ROWS; k++) {
      const m = k === ROWS - 1 ? N - c : Math.min(N - c, Math.round(N * rr[k] / sum));
      for (let j = 0; j < m; j++, c++) {
        const x = (j + .5) / m * 16, b = Math.floor(x);
        row[c] = k; ang[c] = (b + .05 + (x - b) * .9) / 16 - .5; order[c] = Math.floor((k * .3 + Math.random() * ROWS) * 64) * 2 ** 20 + c; /* spread over the whole place, a little denser in front */
      }
    }
    order.sort();
    const d = new Float32Array(N * 8);
    for (let i = 0; i < N; i++) {
      const q = order[i] % 2 ** 20, k = row[q];
      d.set([ang[q] + (Math.random() - .5) * .003, rr[k] + (Math.random() - .5) * .2, ry[k] + (Math.random() - .5) * .12, Math.random(), 0, 0, 0, i * HS.each], i * 8);
    }
    return A.buffer(d);
  })();

  const PATHS = 14, TAIL = 16, trail = new Float32Array(Array.from({ length: PATHS * TAIL }, (_, i) => [Math.floor(i / TAIL), i % TAIL / TAIL, 0, 1]).flat());
  const trailA = A.buffer(trail), trailB = B.buffer(trail);

  const shape = { a: A.buffer(HS.phoneShape), n: HS.phoneShape.length / 8 }, phone = HS.createPhone(near, B, { nudge: () => HS.wake && HS.wake() });
  const quad = A.buffer(new Float32Array([-.5, -.5, 0, 1, .5, -.5, 0, 1, -.5, .5, 0, 1, .5, .5, 0, 1]));

  let W, H, wide, soft = 1.35, sharp = 1, thin = 1, spots = [], box = [0, 0, 1, 1], bare = false;
  const F = () => wide ? 1.75 : 1.62, reach = s => Math.max(s.dist, 3.1 * F() * H / (1.84 * s.fh * s.zoom));
  const size = (cv, w, h) => { w = Math.round(w); h = Math.round(h); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  const resize = () => {
    W = cvBack.clientWidth; H = cvBack.clientHeight; wide = W >= 640 && W > H;
    const dpr = devicePixelRatio || 1, b = Math.min(dpr, soft); size(cvBack, W * b, H * b);
    if (!spots.length) return;
    /* the smallest area that holds the phone in every scene */
    let x = 0, y0 = H, y1 = 0; const cx = W * (wide ? HS.ltr ? .7 : .3 : .5);
    spots.forEach(s => { const h = 3.1 * F() * H / (2 * reach(s)); x = Math.max(x, h * .36); y0 = Math.min(y0, s.cy - h * .57); y1 = Math.max(y1, s.cy + h * .57); });
    const x0 = Math.max(0, cx - x), x1 = Math.min(W, cx + x); y0 = Math.max(0, y0); y1 = Math.min(H, y1);
    box = [Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0), Math.ceil(y1 - y0)];
    const d = Math.min(Math.max(2, dpr) * 1.1, Math.sqrt(2.6e6 / (box[2] * box[3]))) * sharp, st = cvFront.style; st.left = box[0] + 'px'; st.top = box[1] + 'px'; st.width = box[2] + 'px'; st.height = box[3] + 'px';
    size(cvFront, box[2] * d, box[3] * d);
  };
  const room = list => { spots = list; resize(); };
  resize();

  /* s: scene state, t: clock, o: { drag, grow, tap, still } */
  const draw = (s, t, now, o) => {
    const asp = W / H, f = F(), dist = reach(s), pad = !wide && W >= 700, arc = wide ? 3.5 : pad ? 2.5 : 1.75;
    const yaw = s.yaw + o.drag + (o.still ? 0 : .05 * Math.sin(t * .35)), bob = o.still ? 0 : .04 * Math.sin(t * 1.1);
    const u = {
      C: [0, 1.9, 0], yw: [Math.cos(yaw), Math.sin(yaw)], pt: [Math.cos(s.pitch), Math.sin(s.pitch)], crop: [1, 1, 0, 0],
      off: [wide ? HS.ltr ? .4 : -.4 : 0, 1 - 2 * s.cy / H], F: f, asp, dist, t, dim: s.dim, gs: s.ph
    };
    const a = s.spin * Math.PI * 2 + s.yaw * .55 - (1 - s.ph) * 3 + (o.still ? 0 : .08 * Math.sin(t * .6));
    const pose = { rot: [Math.cos(a), Math.sin(a), .99875, -.04998], mp: [0, 1.95 + bob, 0], sc: s.ph }, trip = { arc, st: s.st, btn: [-.12, .72, .3] };

    const p = HS.sc; /* colours of the chosen mood */
    /* back canvas */
    far.viewport(0, 0, cvBack.width, cvBack.height); far.disable(far.BLEND); A.bind(quad, 16); sky({ t, asp, hz: 1 - 2 * s.cy / H, ink: p.ink, top: p.top, au1: p.au1, au2: p.au2 }); far.drawArrays(far.TRIANGLE_STRIP, 0, 4);
    far.enable(far.BLEND); if (HS.light) far.blendFunc(far.ZERO, far.ONE_MINUS_SRC_COLOR); else far.blendFunc(far.ONE, far.ONE);
    const px = cvBack.height * f * .5;
    if (s.ph > .02 && !HS.light) { A.bind(shape.a, 32, true); mirror({ ...u, ...pose, fl: -1 }); far.drawArrays(far.TRIANGLES, 0, shape.n); }
    if (s.ph > .02) { A.bind(quad, 16); for (const md of [0, 1]) { glow({ ...u, g1: p.g1, g2: p.g2, g3: p.g3, g4: p.g4, md, mp: [0, md * 1.95, 0] }); far.drawArrays(far.TRIANGLE_STRIP, 0, 4); } }
    const n = N / thin;
    {
      A.bind(seats, 32 * thin, true);
      crowd({ ...u, c0: p.c0, c1: p.c1, c2: p.c2, c3: p.c3, n: s.n, lo: s.lo, em: s.em, all: HS.maxViews, arc, px: px * Math.sqrt(thin), tap: o.tap, grow: o.grow });
      far.drawArrays(far.POINTS, 0, n);
    }
    if (s.st > .02) { A.bind(trailA, 16); cometA({ ...u, ...trip, co: p.co, px }); far.drawArrays(far.POINTS, 0, PATHS * TAIL); }

    /* front canvas */
    if (s.ph <= .02) { if (!bare) { bare = true; near.clearColor(0, 0, 0, 0); near.clear(near.COLOR_BUFFER_BIT); } return; }
    bare = false; phone.count(s.v, now);
    const [bx, by, bw, bh] = box, crop = [W / bw, H / bh, (W - 2 * bx - bw) / bw, (2 * by + bh - H) / bh];
    near.viewport(0, 0, cvFront.width, cvFront.height); near.clearColor(0, 0, 0, 0); near.clear(near.COLOR_BUFFER_BIT | near.DEPTH_BUFFER_BIT);
    near.disable(near.BLEND); near.enable(near.DEPTH_TEST);
    phone.draw({ ...u, ...pose, crop, lean: yaw, lk: clamp(s.v / 4000), pop: o.tap > 0 && o.tap < 1.1 ? o.tap / 1.1 : 0, sb: 0, bar: t * .07 % 1, ms: [0, 0, 0] });
    if (s.st > .02) { /* travelling lights show here only where the phone is */
      near.disable(near.DEPTH_TEST); near.enable(near.BLEND); near.blendFuncSeparate(near.DST_ALPHA, near.ONE, near.ZERO, near.ONE);
      B.bind(trailB, 16); cometB({ ...u, ...trip, co: HS.THEMES.dark.sc.co, crop, px: cvFront.height / bh * H * f * .5 }); near.drawArrays(near.POINTS, 0, PATHS * TAIL);
    }
  };

  /* called when frames are slow. The crowd gets softer first; only a device that is really struggling
     loses lights or phone sharpness. Returns how many viewers one light now stands for. */
  const lighter = bad => {
    if (soft > 1) soft -= .25; else if (bad && sharp > .7) sharp -= .15; else if (bad && thin < 4) thin *= 2;
    resize(); return HS.each * thin;
  };
  return { draw, resize, room, lighter, seen: phone.seen };
};
