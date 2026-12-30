/* The 3D stadium. HS.createScene(canvas) returns { draw, resize, lighter } or null without WebGL. */
HS.each = 4; /* one light = 4 viewers */

HS.createScene = cv => {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'default', stencil: false });
  if (!gl) return null;
  const S = HS.shaders, clamp = v => Math.max(0, Math.min(1, v));

  const program = (v, f) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => {
      const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type];
    }
    return o => {
      gl.useProgram(p);
      for (const n in u) {
        const v = o[n]; if (v === undefined) continue;
        const [l, k] = u[n];
        if (k === gl.SAMPLER_2D) gl.uniform1i(l, v); else if (v.length) gl['uniform' + v.length + 'fv'](l, v); else gl.uniform1f(l, v);
      }
    };
  };
  const crowd = program(S.crowdV, S.crowdF), body = program(S.phoneV, S.phoneF), glow = program(S.glowV, S.glowF);
  const buffer = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };

  /* seats, in stadium rows, nearest rows first */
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
        row[c] = k; ang[c] = (b + .05 + (x - b) * .9) / 16 - .5; order[c] = Math.floor((k + Math.random() * 3) * 64) * 2 ** 20 + c;
      }
    }
    order.sort();
    const d = new Float32Array(N * 8);
    for (let i = 0; i < N; i++) {
      const q = order[i] % 2 ** 20, k = row[q]; let x, y, g;
      do { x = Math.random() * 1.6 - .8; y = Math.random() * 1.52 - .76; g = Math.abs(x - y * .21); } while (g > .62 || (g < .24 && Math.abs(y) > .17)); /* the H */
      d.set([ang[q] + (Math.random() - .5) * .003, rr[k] + (Math.random() - .5) * .2, ry[k] + (Math.random() - .5) * .12, Math.random(), x, y, (Math.random() - .5) * .26, i * HS.each], i * 8);
    }
    return buffer(d);
  })();

  /* phone body: rounded slab with bevelled edges */
  const phone = (() => {
    const out = [], v = [], w = .75, h = 1.55, R = .24, Q = 9;
    [[w - R, h - R], [R - w, h - R], [R - w, R - h], [w - R, R - h]].forEach(([x, y], q) => {
      for (let i = 0; i <= Q; i++) { const t = (q + i / Q) * Math.PI / 2; out.push([x, y, Math.cos(t), Math.sin(t)]); }
    });
    const pr = [[.045, .085, .25], [.018, .075, .7], [0, .045, 1], [0, -.045, 1], [.018, -.075, .7], [.045, -.085, .25]];
    const P = (o, [i, z, s]) => [o[0] + o[2] * (R - i), o[1] + o[3] * (R - i), z, 1, o[2] * s, o[3] * s, Math.sign(z) * Math.sqrt(1 - s * s), 0];
    out.forEach((p, i) => {
      const q = out[(i + 1) % out.length];
      for (let k = 0; k < 5; k++) { const a = P(p, pr[k]), b = P(q, pr[k]), c = P(p, pr[k + 1]), d = P(q, pr[k + 1]); v.push(...a, ...c, ...b, ...b, ...c, ...d); }
      [[0, 1, 1], [5, -1, 2]].forEach(([k, z, id]) => {
        const f = e => [e[0], e[1], e[2], 1, 0, 0, z, id];
        v.push(...f(P(p, pr[k])), ...f(P(q, pr[k])), 0, 0, pr[k][1], 1, 0, 0, z, id);
      });
    });
    return { b: buffer(new Float32Array(v)), n: v.length / 8 };
  })();
  const quad = buffer(new Float32Array([-.5, -.5, 0, 1, .5, -.5, 0, 1, -.5, .5, 0, 1, .5, .5, 0, 1]));
  const bind = (b, s, two) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, s, 0);
    if (two) { gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, s, 16); } else gl.disableVertexAttribArray(1);
  };

  /* what the phone shows over the video: a view counter, or incoming messages and the button */
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const layer = (unit, h) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }), t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return paint => { x.clearRect(0, 0, 512, h); x.direction = 'rtl'; x.textAlign = 'center'; paint(x); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  };
  const counter = layer(0, 256), chat = layer(1, 1100); let label = '', labelAt = 0;
  const count = (n, now, force) => {
    const s = n >= 1000 ? Math.round(n / 1000) + 'K' : String(Math.round(n));
    if (!force && (s === label || now - labelAt < 90)) return; label = s; labelAt = now;
    counter(x => { x.fillStyle = '#fff'; x.font = '700 150px NRT'; x.fillText(s, 256, 150); x.font = '700 48px NRT'; x.fillText('بینەر', 256, 216); });
  };
  const text = () => {
    count(0, 0, true);
    chat(x => {
      const box = (a, b, w, h, r, f) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); x.fillStyle = f; x.fill(); };
      HS.messages.forEach((m, i) => {
        const y = 190 + i * 122; box(36, y, 440, 102, 34, '#fff'); box(388, y + 17, 68, 68, 24, '#17b8a6');
        x.fillStyle = '#fff'; x.beginPath(); x.arc(422, y + 42, 11, 0, 7); x.fill(); x.beginPath(); x.arc(422, y + 76, 20, Math.PI, 0); x.fill();
        x.fillStyle = '#101014'; x.font = '700 35px NRT'; x.textAlign = 'right'; x.fillText(m, 370, y + 63);
      });
      x.textAlign = 'center'; box(36, 836, 440, 136, 44, '#fff'); x.fillStyle = '#08080b'; x.font = '700 70px NRT'; x.fillText('کلیک بکە', 256, 928);
      x.fillStyle = '#ffffffcc'; x.font = '700 32px NRT'; x.fillText('Haval Sponser', 256, 1026);
    });
  };
  text(); if (document.fonts) document.fonts.load('700 40px NRT', 'سپ1').then(text).catch(() => {});

  let W, H, wide, cap = 1.5, thin = 1;
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, cap); W = cv.clientWidth; H = cv.clientHeight;
    const w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); wide = W >= 900 && W > H;
  };
  resize();

  /* s: scene state, t: clock, o: { vh, drag, grow, tap, still } */
  const draw = (s, t, now, o) => {
    const asp = W / H, F = wide ? 1.75 : 1.62, pad = !wide && W >= 700, dist = s.dist * (wide ? .92 : pad ? 1 : 1.06), px = cv.height * F * .5;
    const yaw = s.yaw + o.drag + (o.still ? 0 : .05 * Math.sin(t * .35)), bob = o.still ? 0 : .04 * Math.sin(t * 1.1);
    const hs = Math.min(dist * asp / F * (wide ? .5 : 1) * 1.12, dist / F * (wide ? .95 : .52));
    const u = {
      C: [0, 1.9, 0], yw: [Math.cos(yaw), Math.sin(yaw)], pt: [Math.cos(s.pitch), Math.sin(s.pitch)],
      off: [wide ? -.4 : 0, (wide ? 0 : pad ? .27 : .3) + (1 - o.vh / H) * .5], F, asp, dist, t, dim: s.dim, gs: s.ph
    };
    gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(.031, .031, .043, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST);
    if (s.ph > .02) {
      bind(quad, 16); for (const md of [0, 1]) { glow({ ...u, md, mp: [0, md * 1.95, 0] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); count(s.n, now); bind(phone.b, 32, true);
      const a = s.spin * Math.PI * 2 + s.yaw * .55 - (1 - s.ph) * 3 + (o.still ? 0 : .1 * Math.sin(t * .6)), c = o.still ? 3 : (t * .62) % 5;
      const ms = [0, .8, 1.6].map(d => { const k = clamp((c - d) * 3); return k * k * (3 - 2 * k) * (c > 4.4 ? clamp((5 - c) * 1.8) : 1); });
      const p = { ...u, rot: [Math.cos(a), Math.sin(a), .99875, -.04998], mp: [0, 1.95 + bob, 0], sc: s.ph, pal: .5 + .5 * Math.sin(t * .12), sb: clamp(s.st * 3 - 1), bar: t * .09 % 1, ms, ta: 0, tb: 1 };
      for (const fl of [-1, 1]) { p.fl = fl; body(p); gl.drawArrays(gl.TRIANGLES, 0, phone.n); }
    }
    const n = Math.floor(Math.max(0, s.n) / HS.each / thin);
    if (n) {
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.depthMask(false); bind(seats, 32 * thin, true);
      crowd({ ...u, n: s.n, lo: s.lo, arc: wide ? 3.5 : pad ? 2.5 : 1.75, st: s.st, mo: s.mo, hs, hb: .2 * Math.pow(hs / dist * 2.17, 2), hc: [0, wide ? 1.9 : 2.5, 0], btn: [0, 1.0, .3], px: px * Math.sqrt(thin), tap: o.tap, grow: o.grow });
      gl.drawArrays(gl.POINTS, 0, n);
    }
  };

  /* called when frames are slow; returns how many viewers one light now stands for */
  const lighter = () => { if (cap > 1) { cap -= .25; resize(); } else if (thin < 4) thin *= 2; return HS.each * thin; };
  return { draw, resize, lighter };
};
