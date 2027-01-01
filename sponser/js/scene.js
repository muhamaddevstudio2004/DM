/* The first screen in 3D, on two canvases:
   - back: the arena at night, full of lights.
   - front: only the area around the phone, in the screen's own pixels, so the post stays sharp.
   HS.createScene(back, front) returns { draw, resize, room, lighter, seen } or null without WebGL. */
HS.createScene = (cvBack, cvFront) => {
  const far = HS.context(cvBack, { alpha: false }), near = far && HS.context(cvFront, { antialias: true, depth: true }); if (!far || !near) return null;
  const clamp = v => Math.max(0, Math.min(1, v)), A = HS.kit(far), B = HS.kit(near), arena = HS.createArena(far, A), phone = HS.createPhone(near, B, { nudge: () => HS.wake && HS.wake() });
  let W, H, wide, soft = 2, sharp = 1, thin = 1, spots = [], box = [0, 0, 1, 1];
  const F = () => wide ? 1.75 : 1.62, reach = s => Math.max(s.dist, 3.1 * F() * H / (1.84 * s.fh * s.zoom)), side = () => HS.ltr ? .7 : .3;
  const size = (cv, w, h) => { w = Math.round(w); h = Math.round(h); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  const resize = () => {
    W = cvBack.clientWidth; H = cvBack.clientHeight; wide = W >= 640 && W > H;
    const dpr = devicePixelRatio || 1, b = Math.min(dpr, soft); size(cvBack, W * b, H * b);
    if (!spots.length) return;
    /* the smallest area that holds the phone in every scene */
    let x = 0, y0 = H, y1 = 0; const cx = W * (wide ? side() : .5);
    spots.forEach(s => { const h = 3.1 * F() * H / (2 * reach(s)); x = Math.max(x, h * .36); y0 = Math.min(y0, s.cy - h * .57); y1 = Math.max(y1, s.cy + h * .57); });
    const x0 = Math.max(0, cx - x), x1 = Math.min(W, cx + x); y0 = Math.max(0, y0); y1 = Math.min(H, y1);
    box = [Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0), Math.ceil(y1 - y0)];
    const d = Math.min(Math.max(2, dpr) * 1.1, Math.sqrt(2.6e6 / (box[2] * box[3]))) * sharp, st = cvFront.style; st.left = box[0] + 'px'; st.top = box[1] + 'px'; st.width = box[2] + 'px'; st.height = box[3] + 'px';
    size(cvFront, box[2] * d, box[3] * d);
  };
  const room = list => { spots = list; resize(); };
  resize();

  /* s: scene state, t: clock, o: { turn, tilt, lit: share of the lights, grow, tap, still } */
  const draw = (s, t, now, o) => {
    const asp = W / H, f = F(), dist = reach(s), pitch = s.pitch + o.tilt, sway = o.still ? 0 : .05 * Math.sin(t * .35), yaw = s.yaw + sway, bob = o.still ? 0 : .04 * Math.sin(t * 1.1), a = o.turn + (o.still ? 0 : .08 * Math.sin(t * .6));
    const x = wide ? HS.ltr ? .4 : -.4 : 0, y = 1 - 2 * s.cy / H, cam = { C: [0, 1.9, 0], off: [x, y], F: f, asp, dist };

    /* a turning phone moves the place behind it a little, as if you walked around it */
    const look = s.yaw * .3 + sway + .07 * Math.sin(a), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), z = dist + 6 * cp + 1.9 * sp;
    far.viewport(0, 0, cvBack.width, cvBack.height);
    arena.draw({ ...cam, yw: [Math.cos(look), Math.sin(look)], pt: [cp, sp] }, { h: cvBack.height, t, lit: o.lit * HS.RINGS, grow: o.grow, tap: o.tap, sway: o.still ? 0 : 1, arc: wide ? 3.3 : W >= 700 ? 2.6 : 1.9, mid: [x, y], floor: y + (-1.9 * cp + 6 * sp) * f / z, thin });

    phone.count(s.v, now); const [bx, by, bw, bh] = box, crop = [W / bw, H / bh, (W - 2 * bx - bw) / bw, (2 * by + bh - H) / bh];
    near.viewport(0, 0, cvFront.width, cvFront.height); near.clearColor(0, 0, 0, 0); near.clear(near.COLOR_BUFFER_BIT | near.DEPTH_BUFFER_BIT); near.disable(near.BLEND); near.enable(near.DEPTH_TEST);
    phone.draw({
      ...cam, yw: [Math.cos(yaw), Math.sin(yaw)], pt: [Math.cos(pitch), Math.sin(pitch)], t, crop, rot: [Math.cos(a), Math.sin(a), .99875, -.04998], mp: [0, 1.95 + bob, 0], sc: 1,
      lean: Math.sin(a + yaw), lk: clamp(s.v / 4000), pop: o.tap > 0 && o.tap < 1.1 ? o.tap / 1.1 : 0, sb: 0, bar: t * .07 % 1, ms: [0, 0, 0]
    });
  };

  /* called when frames are slow: the arena gets softer first; only a device that is really struggling loses lights or phone sharpness */
  const lighter = bad => { if (soft > 1) soft -= .35; else if (bad && thin < 4) thin *= 2; else if (bad && sharp > .7) sharp -= .15; resize(); };
  return { draw, resize, room, lighter, seen: phone.seen, wide: () => box[2] };
};
