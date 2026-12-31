/* The first screen in 3D, on two canvases:
   - back: a studio wall with daylight on it. Soft by nature, so it is drawn small and stretched.
   - front: only the area around the phone, in the screen's own pixels, so the post stays sharp.
   HS.createScene(back, front) returns { draw, resize, room, lighter, seen } or null without WebGL. */
HS.createScene = (cvBack, cvFront) => {
  const far = HS.context(cvBack, { alpha: false }), near = far && HS.context(cvFront, { antialias: true, depth: true }); if (!far || !near) return null;
  const S = HS.shaders, clamp = v => Math.max(0, Math.min(1, v)), A = HS.kit(far), B = HS.kit(near), room3 = A.program(S.roomV, S.roomF);
  const quad = A.buffer(new Float32Array([-.5, -.5, 0, 1, .5, -.5, 0, 1, -.5, .5, 0, 1, .5, .5, 0, 1]));

  /* a tiny copy of the picture on the screen: its colours reach the wall */
  const tint = document.createElement('canvas'); tint.width = 8; tint.height = 16; const tx = far.createTexture(), dye = img => {
    if (img) tint.getContext('2d').drawImage(img, 0, 0, 8, 16); far.bindTexture(far.TEXTURE_2D, tx); far.texImage2D(far.TEXTURE_2D, 0, far.RGBA, far.RGBA, far.UNSIGNED_BYTE, tint);
  };
  [[far.TEXTURE_MIN_FILTER, far.LINEAR], [far.TEXTURE_MAG_FILTER, far.LINEAR], [far.TEXTURE_WRAP_S, far.CLAMP_TO_EDGE], [far.TEXTURE_WRAP_T, far.CLAMP_TO_EDGE]].forEach(([k, v], i) => { if (!i) far.bindTexture(far.TEXTURE_2D, tx); far.texParameteri(far.TEXTURE_2D, k, v); }); dye();
  const phone = HS.createPhone(near, B, { nudge: () => HS.wake && HS.wake(), paint: dye });

  let W, H, wide, soft = .75, sharp = 1, spots = [], box = [0, 0, 1, 1];
  const F = () => wide ? 1.75 : 1.62, reach = s => Math.max(s.dist, 3.1 * F() * H / (1.84 * s.fh * s.zoom)), side = () => HS.ltr ? .7 : .3;
  const size = (cv, w, h) => { w = Math.round(w); h = Math.round(h); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  const resize = () => {
    W = cvBack.clientWidth; H = cvBack.clientHeight; wide = W >= 640 && W > H;
    const dpr = devicePixelRatio || 1; size(cvBack, W * soft, H * soft);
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

  /* s: scene state, t: clock, o: { turn, tilt, open, tap, still } */
  const draw = (s, t, now, o) => {
    const asp = W / H, f = F(), dist = reach(s), pitch = s.pitch + o.tilt, yaw = s.yaw + (o.still ? 0 : .05 * Math.sin(t * .35)), bob = o.still ? 0 : .04 * Math.sin(t * 1.1), a = o.turn + (o.still ? 0 : .08 * Math.sin(t * .6)), p = HS.sc;

    far.viewport(0, 0, cvBack.width, cvBack.height); A.bind(quad, 16); const k = cvBack.width / W;
    room3({ res: [cvBack.width, cvBack.height], mid: [W * (wide ? side() : .5) * k, s.cy * k], hh: 3.1 * f * H / (4 * dist) * k, t: o.still ? 0 : t, open: o.open, lean: 0, slim: .47 * Math.abs(Math.cos(a + yaw)) + .06 * Math.abs(Math.sin(a + yaw)), day: HS.light ? 1 : 0, ink: p.ink, wall: p.wall, key: p.key, tx: 0 });
    far.drawArrays(far.TRIANGLE_STRIP, 0, 4);

    phone.count(s.v, now); const [bx, by, bw, bh] = box, crop = [W / bw, H / bh, (W - 2 * bx - bw) / bw, (2 * by + bh - H) / bh];
    near.viewport(0, 0, cvFront.width, cvFront.height); near.clearColor(0, 0, 0, 0); near.clear(near.COLOR_BUFFER_BIT | near.DEPTH_BUFFER_BIT); near.disable(near.BLEND); near.enable(near.DEPTH_TEST);
    phone.draw({
      C: [0, 1.9, 0], yw: [Math.cos(yaw), Math.sin(yaw)], pt: [Math.cos(pitch), Math.sin(pitch)], off: [wide ? HS.ltr ? .4 : -.4 : 0, 1 - 2 * s.cy / H], F: f, asp, dist, t, crop,
      rot: [Math.cos(a), Math.sin(a), .99875, -.04998], mp: [0, 1.95 + bob, 0], sc: 1, lean: Math.sin(a + yaw), lk: clamp(s.v / 4000), pop: o.tap > 0 && o.tap < 1.1 ? o.tap / 1.1 : 0, sb: 0, bar: t * .07 % 1, ms: [0, 0, 0]
    });
  };

  /* called when frames are slow: the wall gets softer first, the phone only on a device that is really struggling */
  const lighter = bad => { if (soft > .4) soft -= .15; else if (bad && sharp > .7) sharp -= .15; resize(); };
  return { draw, resize, room, lighter, seen: phone.seen, wide: () => box[2] };
};
