/* The arena behind the phone at night. Every light in the stands is a group of viewers: the more viewers a price brings, the more lights come on.
   HS.createArena(gl, kit) returns { draw }. It is drawn behind the phone on the first screen and in the price list. */
HS.LIGHTS = 26000;
/* how many viewers one light stands for, so that the largest price just fills the place */
HS.perLight = most => { const x = most / HS.LIGHTS, p = 10 ** Math.floor(Math.log10(x)); return Math.max(1, [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= x * .98)); };

HS.createArena = (gl, kit) => {
  const S = HS.shaders, stands = kit.program(S.standsV, S.standsF), air = kit.program(S.airV, S.airF), quad = kit.buffer(new Float32Array([-.5, -.5, 0, 1, .5, -.5, 0, 1, -.5, .5, 0, 1, .5, .5, 0, 1]));
  /* three tiers of rows with walkways between them; the order in which the lights come on is mixed */
  const seats = (() => {
    const N = HS.LIGHTS, R = [], TIERS = [[34, 6.2, .15, .17, .085], [26, 13.4, 4.6, .19, .15], [22, 19.6, 10.2, .2, .22]]; let sum = 0;
    TIERS.forEach(([n, r, y, dr, dy], k) => { for (let i = 0; i < n; i++) { const a = r + i * dr; R.push([a, y + i * dy, k]); sum += a; } });
    const all = []; let c = 0;
    R.forEach(([r, y, k], q) => { const m = q === R.length - 1 ? N - c : Math.min(N - c, Math.round(N * r / sum)); for (let j = 0; j < m; j++, c++) { const x = (j + .5) / m * 14 + k * .5, b = Math.floor(x); all.push([(b + .045 + (x - b) * .91 - k * .5) / 14 - .5, r, y, Math.random() + r * .010]); } });
    all.sort((a, b) => a[3] - b[3]);
    const d = new Float32Array(N * 8); all.forEach(([a, r, y], i) => d.set([a + (Math.random() - .5) * .0026, r + (Math.random() - .5) * .16, y + (Math.random() - .5) * .10, 1, Math.random(), Math.random(), Math.random(), i], i * 8)); return kit.buffer(d);
  })();
  /* v: the camera { C, yw, pt, off, F, asp, dist }, o: { h: canvas height, t, lit: lights that are on, tap: seconds since the last wave, grow, arc, mid: where the phone is, floor: where the ground meets the stands, gain: brightness, thin } */
  const draw = (v, o) => {
    const c = HS.sc, cam = { crop: [1, 1, 0, 0], ...v }, thin = o.thin || 1, look = { ...cam, t: o.t, lit: o.lit, tap: o.tap, grow: o.grow || 0, arc: o.arc, px: o.h * v.F * .5 * Math.sqrt(thin), c1: c.c1, c2: c.c2, gain: o.gain || 1 };
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); kit.bind(quad, 16); air({ t: o.t, asp: v.asp, mid: o.mid, hz: o.floor, full: o.lit / HS.LIGHTS, ink: c.night, c1: c.c1, c2: c.c2 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); kit.bind(seats, 32 * thin, true);
    [-1, 1].forEach(flip => { stands({ ...look, flip }); gl.drawArrays(gl.POINTS, 0, Math.floor((flip < 0 ? 9000 : HS.LIGHTS) / thin)); });
    gl.disable(gl.BLEND);
  };
  return { draw };
};
