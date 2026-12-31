/* The 3D stadium, on two canvases:
   - back: crowd, glow and floor. Soft by nature, so it is drawn small and stretched.
   - front: only the area around the phone, in the screen's own pixels, so the post stays sharp.
   HS.createScene(back, front) returns { draw, resize, room, lighter } or null without WebGL. */
HS.each = 4; /* one light = 4 viewers */

HS.createScene = (cvBack, cvFront) => {
  const opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'default', failIfMajorPerformanceCaveat: !window.HS_TEST }; /* without a graphics chip 3D would stutter: a picture is shown instead */
  const far = cvBack.getContext('webgl', opts), near = cvFront.getContext('webgl', { ...opts, alpha: true, antialias: true, depth: true });
  if (!far || !near) return null;
  const chip = far.getExtension('WEBGL_debug_renderer_info'), by = String(far.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : far.RENDERER));
  if (!window.HS_TEST && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(by)) return null; /* 3D drawn by the processor alone */
  const S = HS.shaders, clamp = v => Math.max(0, Math.min(1, v));

  const kit = gl => {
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
    const buffer = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    const bind = (b, s, two) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, s, 0);
      if (two) { gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, s, 16); } else gl.disableVertexAttribArray(1);
    };
    return { program, buffer, bind };
  };
  const A = kit(far), B = kit(near);
  const crowd = A.program(S.crowdV, S.crowdF), glow = A.program(S.glowV, S.glowF), mirror = A.program(S.phoneV, S.mirrorF), cometA = A.program(S.cometV, S.crowdF), sky = A.program(S.skyV, S.skyF);
  const body = B.program(S.phoneV, S.phoneF), cometB = B.program(S.cometV, S.crowdF);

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

  /* phone body: rounded slab with bevelled edges */
  const phone = (() => {
    const out = [], v = [], w = .75, h = 1.55, R = .24, Q = 12;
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
    /* side buttons: [side, centre y, half length] */
    [[1, .42, .2], [-1, .82, .055], [-1, .5, .12], [-1, .2, .12]].forEach(([s, y, l]) => {
      const X = s * .75, O = s * .768, Z = .024, face = (a, b, c, d, n) => [a, b, c, c, b, d].forEach(p => v.push(...p, 1, ...n, 0));
      face([O, y - l, Z], [O, y - l, -Z], [O, y + l, Z], [O, y + l, -Z], [s, 0, 0]);
      [Z, -Z].forEach(z => face([X, y - l, z], [O, y - l, z], [X, y + l, z], [O, y + l, z], [s * .4, 0, Math.sign(z) * .9]));
      [l, -l].forEach(k => face([X, y + k, Z], [O, y + k, Z], [X, y + k, -Z], [O, y + k, -Z], [0, Math.sign(k), 0]));
    });
    const d = new Float32Array(v); return { a: A.buffer(d), b: B.buffer(d), n: v.length / 8 };
  })();
  const quad = A.buffer(new Float32Array([-.5, -.5, 0, 1, .5, -.5, 0, 1, -.5, .5, 0, 1, .5, .5, 0, 1]));

  const gl = near;
  /* the phone's screen: photo, app buttons, live numbers, and the chat overlay */
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const layer = (unit, w, h, mips) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }), t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    if (mips && aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(unit === 2 || unit === 4 ? [24, 34, 40, 255] : 4)); if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    return paint => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.textBaseline = 'alphabetic'; paint(x, w, h);
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    };
  };
  const live = layer(0, 512, 512, true), chat = layer(1, 1024, 2048, true), photo = layer(2, 1024, 2048, true), ui = layer(3, 1024, 2048, true), sale = layer(4, 1024, 2048, true), logo = layer(5, 256, 256, true);
  const units = x => x.setTransform(2, 0, 0, 2048 / 1100, 0, 0); /* draw in a 512 x 1100 grid */
  const write = (x, s, a, b, size, o = {}) => { x.font = `${o.w || 700} ${size}px NRT, sans-serif`; x.textAlign = o.a || 'left'; x.direction = o.d || 'ltr'; x.fillStyle = o.c || '#fff'; x.fillText(s, a, b); };
  const plate = (x, a, b, w, h, r, f) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); x.fillStyle = f; x.fill(); };
  const icon = (x, d, cx, cy, size, evenodd) => { x.save(); x.translate(cx - size / 2, cy - size / 2); x.scale(size / 24, size / 24); x.fillStyle = '#fff'; x.fill(new Path2D(d), evenodd ? 'evenodd' : 'nonzero'); x.restore(); };
  const ICON = {
    heart: 'M12 21.6C5.4 16.4 1.6 12.9 1.6 8.4 1.6 5 4.2 2.6 7.3 2.6c1.9 0 3.6.9 4.7 2.4 1.1-1.5 2.8-2.4 4.7-2.4 3.1 0 5.7 2.4 5.7 5.8 0 4.5-3.8 8-10.4 13.2z',
    talk: 'M12 2.4C6 2.4 1.3 6.3 1.3 11.2c0 4.7 4.2 8.4 9.8 8.7v3c5.6-1.9 11.6-6 11.6-11.7 0-4.9-4.7-8.8-10.7-8.8zM7.2 13a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zm4.8 0a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zm4.8 0a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z',
    save: 'M6.2 2.4h11.6c1.2 0 2 .8 2 2v17.2L12 16.8l-7.8 4.8V4.4c0-1.2.8-2 2-2z',
    send: 'M13.4 3.2 23 11.4l-9.6 8.2v-4.9C7.6 14.7 4 16.4 1.2 20.6 1.8 13.4 5.8 8.6 13.4 8z',
    home: 'M12 2.6 22 11v10.4h-7v-6.6H9v6.6H2V11z', pals: 'M8.4 11.4a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM.8 20.6c0-4.2 3.2-7 7.6-7s7.6 2.8 7.6 7zM17 11.6a3.3 3.3 0 1 0-1.4-6.3 6 6 0 0 1-.7 5.4c.6.6 1.300.9 2.1.9zM17.800 20.6h5.400c0-3.800-2.400-6.400-6-6.600a9 9 0 0 1 .6 6.600z',
    inbox: 'M3.5 3h17c1.100 0 2 .9 2 2v11.500c0 1.100-.9 2-2 2H15L12 22l-3-3.5H3.5c-1.100 0-2-.9-2-2V5c0-1.100.9-2 2-2zM7 9.300v2.400h10V9.300z', me: 'M12 12a4.800 4.800 0 1 0 0-9.600A4.800 4.800 0 0 0 12 12zM2.600 21.600c0-4.600 4-7.400 9.400-7.400s9.400 2.800 9.400 7.400z',
    play: 'M6 3.5v17l14.500-8.500z'
  };
  const big = HS.big = n => n >= 999500 ? (n < 9950000 ? (n / 1e6).toFixed(1).replace('.0', '') : Math.round(n / 1e6)) + 'M' : n >= 1000 ? (n < 9950 ? (n / 1000).toFixed(1).replace('.0', '') : Math.round(n / 1000)) + 'K' : String(Math.round(n));

  /* numbers that climb with the crowd (sample ratios, for the preview only) */
  let shown = '', shownAt = 0;
  const count = (n, now, force) => {
    const v = n >= 999500 ? Math.round(n / 1e6) + 'M' : big(n); if (!force && (v === shown || now - shownAt < 100)) return; shown = v; shownAt = now;
    live(x => {
      x.shadowColor = '#000a'; x.shadowBlur = 10;
      icon(x, ICON.play, 44, 82, 68); write(x, v, 92, 112, 92);
      [.071, .0034, .009, .0052].forEach((r, i) => write(x, big(n * r), 128, 160 + 88 * i + 60, 56, { a: 'center' }));
      x.shadowBlur = 0;
    });
  };
  let shot = null, card = null;
  const fill = (put, img) => put((x, w, h) => x.drawImage(img, 0, 0, w, h));
  const paintPost = () => {
    ui(x => {
      units(x);
      /* status bar and tabs */
      write(x, '9:41', 62, 62, 27); [0, 1, 2, 3].forEach(i => plate(x, 372 + i * 8, 58 - i * 5, 5, 6 + i * 5, 2, '#fff')); plate(x, 414, 42, 42, 21, 7, '#fff6'); plate(x, 417, 45, 30, 15, 4, '#fff'); plate(x, 458, 48, 4, 9, 2, '#fff6');
      x.shadowColor = '#0009'; x.shadowBlur = 8;
      write(x, 'For You', 312, 132, 31, { a: 'center' }); write(x, 'Following', 184, 132, 29, { a: 'center', c: '#ffffffb0' }); plate(x, 294, 146, 36, 5, 3, '#fff');
      x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.arc(466, 118, 13, 0, 7); x.moveTo(476, 128); x.lineTo(486, 138); x.stroke();
      /* right rail */
      icon(x, ICON.heart, 458, 560, 58); icon(x, ICON.talk, 458, 655, 56); icon(x, ICON.save, 458, 750, 51); icon(x, ICON.send, 458, 845, 56);
      x.shadowBlur = 0;
      const face = (cx, cy, r) => { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#ff2f55'; x.fill(); x.translate(cx, cy); x.scale(r / 62, r / 62); x.transform(1, 0, -.21, 1, 0, 0); x.fillStyle = '#fff'; const one = [...HS.name][0].toUpperCase(); if (one === 'H') x.fill(new Path2D('M-34-38h22v27h24v-27h22v76h-22v-30h-24v30h-22z')); else write(x, one, 0, 32, 90, { a: 'center' }); x.restore(); };
      face(458, 466, 34); x.lineWidth = 4; x.beginPath(); x.arc(458, 466, 35, 0, 7); x.stroke();
      plate(x, 444, 488, 28, 28, 14, '#ff2f55'); x.lineWidth = 4; x.beginPath(); x.moveTo(451, 502); x.lineTo(465, 502); x.moveTo(458, 495); x.lineTo(458, 509); x.stroke();
      x.beginPath(); x.arc(458, 966, 32, 0, 7); x.fillStyle = '#17171b'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff3'; [26, 21].forEach(r => { x.beginPath(); x.arc(458, 966, r, 0, 7); x.stroke(); }); face(458, 966, 15);
      /* name, caption, sound */
      x.shadowColor = '#000a'; x.shadowBlur = 8;
      write(x, HS.name, 28, 920, 34); const nw = 28 + x.measureText(HS.name).width + 14; if (nw < 280) { plate(x, nw, 893, 132, 36, 8, '#ffffff33'); write(x, 'Sponsored', nw + 66, 919, 23, { a: 'center' }); }
      write(x, 'Your video could be here', 28, 962, 28, { w: 400 }); write(x, '♫', 28, 1003, 28); write(x, 'original sound - ' + HS.name, 60, 1002, 24, { w: 400 });
      x.shadowBlur = 0;
      /* bottom bar */
      x.fillStyle = '#000'; x.fillRect(0, 1028, 512, 72); icon(x, ICON.home, 56, 1056, 34); x.globalAlpha = .75; icon(x, ICON.pals, 154, 1056, 36); icon(x, ICON.inbox, 358, 1056, 34); icon(x, ICON.me, 456, 1056, 34); x.globalAlpha = 1;
      plate(x, 224, 1036, 64, 40, 13, '#fff'); x.strokeStyle = '#000'; x.lineWidth = 5; x.beginPath(); x.moveTo(246, 1056); x.lineTo(266, 1056); x.moveTo(256, 1046); x.lineTo(256, 1066); x.stroke(); plate(x, 176, 1088, 160, 5, 3, '#fff');
    });
  };
  /* the picture of the button has Kurdish words on it; for the other languages they are painted over */
  const button = img => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), t = HS.t; c.width = 800; c.height = 224; x.drawImage(img, 0, 0);
    const wipe = (from, a, b, y, h) => x.drawImage(img, from, y, 2, h, a, y, b - a, h);
    wipe(154, 156, 670, 12, 138); write(x, t.tap, 412, 102, 58, { a: 'center', d: t.dir, c: '#0a3d1c' });
    if (HS.ltr) { wipe(692, 152, 692, 164, 46); write(x, `${t.by}: ${HS.name}`, 166, 197, 30); } else { wipe(692, 418, 692, 164, 46); write(x, ': ' + t.by, 684, 196, 26, { a: 'right', d: 'rtl' }); }
    return c;
  };
  const paintSale = () => {
    chat(x => {
      units(x);
      (HS.t.chat || HS.messages).forEach((m, i) => {
        const y = 154 + i * 122; x.shadowColor = '#0006'; x.shadowBlur = 16; plate(x, 26, y, 460, 104, 34, '#fffffff5'); x.shadowBlur = 0; plate(x, 398, y + 17, 70, 70, 22, '#1fae5b');
        x.fillStyle = '#fff'; x.beginPath(); x.arc(433, y + 42, 11, 0, 7); x.fill(); x.beginPath(); x.arc(433, y + 76, 20, Math.PI, 0); x.fill();
        write(x, m, HS.ltr ? 52 : 380, y + 64, 36, { a: HS.ltr ? 'left' : 'right', d: HS.t.dir, c: '#101014' });
      });
      plate(x, 24, 850, 142, 42, 12, '#ff2f55'); write(x, 'For Sale', 95, 881, 29, { a: 'center' }); x.shadowColor = '#000c'; x.shadowBlur = 10; write(x, HS.name, 180, 882, 32); x.shadowBlur = 0;
      if (card) x.drawImage(HS.t.tap ? button(card) : card, 18, 903, 402, 112);
      else { plate(x, 20, 904, 398, 111, 44, '#fff'); write(x, 'کلیک بکە', 219, 982, 62, { a: 'center', d: 'rtl', c: '#0a0b12' }); }
    });
  };
  /* load in order of need: the post first; the car and its button once the first screen is up */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const type = document.fonts ? Promise.race([Promise.all(['700 40px NRT', '400 40px NRT'].map(f => document.fonts.load(f, 'سپ1a'))).catch(() => {}), wait(2500)]) : wait(0);
  const picture = url => new Promise((ok, no) => {
    const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = url;
  });
  /* a dropped connection is retried, a little later each time */
  const again = (u, n = 0) => picture(u).catch(() => { if (n > 4) throw u; return wait(700 * 2 ** n).then(() => again(u, n + 1)); }), nudge = () => HS.wake && HS.wake();
  let seen = false, sharpIn = false; const show = () => { seen = true; nudge(); };
  picture(HS.first).then(i => { if (!sharpIn) fill(photo, i); }).catch(() => {}).then(show); wait(600).then(show);
  const first = Promise.allSettled([again('img/post.webp?i=13').then(i => { sharpIn = true; fill(photo, i); show(); }), type.then(() => { count(0, 0, true); paintPost(); nudge(); })]);
  first.then(() => wait(250)).then(() => again('img/car.webp?i=13')).then(i => { fill(sale, i); nudge(); }).catch(() => {});
  first.then(() => again('img/back.webp')).then(i => { fill(logo, i); nudge(); }).catch(() => {});
  first.then(() => wait(250)).then(() => again('img/card.webp?i=13')).then(i => { card = i; }).catch(() => {}).then(() => { paintSale(); nudge(); });

  HS.repaint = () => type.then(() => { paintPost(); paintSale(); nudge(); });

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
    if (s.ph > .02 && !HS.light) { A.bind(phone.a, 32, true); mirror({ ...u, ...pose, fl: -1 }); far.drawArrays(far.TRIANGLES, 0, phone.n); }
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
    bare = false; count(s.v, now);
    const [bx, by, bw, bh] = box, crop = [W / bw, H / bh, (W - 2 * bx - bw) / bw, (2 * by + bh - H) / bh];
    near.viewport(0, 0, cvFront.width, cvFront.height); near.clearColor(0, 0, 0, 0); near.clear(near.COLOR_BUFFER_BIT | near.DEPTH_BUFFER_BIT);
    near.disable(near.BLEND); near.enable(near.DEPTH_TEST); B.bind(phone.b, 32, true);
    const c = o.still ? 3 : (t * .5) % 5.4;
    const ms = [0, .8, 1.6].map(d => { const k = clamp((c - d) * 3); return k * k * (3 - 2 * k) * (c > 4.8 ? clamp((5.4 - c) * 1.8) : 1); });
    body({ ...u, ...pose, crop, fl: 1, lean: yaw, lk: clamp(s.v / 4000), pop: o.tap > 0 && o.tap < 1.1 ? o.tap / 1.1 : 0, sb: clamp(s.st * 3 - 1), bar: t * .07 % 1, ms, ta: 0, tb: 1, tp: 2, tu: 3, ts: 4, tl: 5 });
    near.drawArrays(near.TRIANGLES, 0, phone.n);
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
  return { draw, resize, room, lighter, seen: () => seen };
};
