/* The arena behind the phone at night: nine rings of people, one above the other, who hold up the flashlights of their phones. A stronger sponsor turns on more rings, each of them completely,
   so the step from one price to the next is always clear.
   HS.createArena(gl, kit) returns { draw }. It is drawn behind the phone on the first screen and in the price list. */
HS.RINGS = 9;
/* how many rings a price turns on: its place among all prices, from the smallest (one ring) to the largest (all of them) */
HS.rings = (hi, all) => { const l = [...new Set(all)].sort((a, b) => a - b), k = l.indexOf(hi); return l.length < 2 ? HS.RINGS : Math.round(1 + (HS.RINGS - 1) * Math.max(0, k) / (l.length - 1)); };

HS.createArena = (gl, kit) => {
  const S = HS.shaders, stands = kit.program(S.standsV, S.standsF), air = kit.program(S.airV, S.airF), quad = kit.buffer(new Float32Array([-.5, -.5, 0, 1, .5, -.5, 0, 1, -.5, .5, 0, 1, .5, .5, 0, 1]));
  /* three tiers of three rings, four rows in each; stairs cut every ring into blocks */
  let N = 0, floor = 0; const seats = (() => {
    const d = [], BLOCKS = 12; let r = 6, y = .15;
    [[.40, .225], [.43, .26], [.46, .29]].forEach(([dr, dy], tier) => {
      for (let g = 0; g < 3; g++) {
        for (let i = 0; i < 4; i++, r += dr, y += dy) {
          const m = Math.round(2 + r * .66); /* people in one block of this row */
          for (let b = 0; b < BLOCKS; b++) for (let j = 0; j < m; j++) d.push((b + .06 + .88 * (j + (i % 2) * .5 + .25 + (Math.random() - .5) * .42) / m) / BLOCKS - .5, r + (Math.random() - .5) * .10, y + (Math.random() - .5) * .085, tier * 3 + g, Math.random(), Math.random(), Math.random(), i);
        }
        r += .26; y += .20; if (!tier && !g) floor = d.length / 8;
      }
      r += .9; y += .72;
    });
    N = d.length / 8; return kit.buffer(new Float32Array(d));
  })();
  /* v: the camera { C, yw, pt, off, F, asp, dist }, o: { h: canvas height, t, lit: rings that are on, tap: seconds since the last wave, grow: 1 while they are changing, arc, mid: where the phone is, floor: where the ground meets the stands, gain: brightness, sway: how much the arms move, thin } */
  const draw = (v, o) => {
    const c = HS.sc, cam = { crop: [1, 1, 0, 0], ...v }, thin = o.thin || 1, look = { ...cam, t: o.t, lit: o.lit, tap: o.tap, grow: o.grow || 0, arc: o.arc, px: o.h * v.F * .5 * Math.sqrt(thin), c1: c.c1, c2: c.c2, gain: o.gain || 1, sway: o.sway === undefined ? 1 : o.sway };
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); kit.bind(quad, 16); air({ t: o.t, asp: v.asp, mid: o.mid, hz: o.floor, full: o.lit / HS.RINGS, ink: c.night, c1: c.c1, c2: c.c2 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); kit.bind(seats, 32 * thin, true);
    [-1, 1].forEach(flip => { stands({ ...look, flip }); gl.drawArrays(gl.POINTS, 0, Math.floor((flip < 0 ? floor : N) / thin)); });
    gl.disable(gl.BLEND);
  };
  return { draw };
};
