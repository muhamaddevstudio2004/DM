/* The phone itself, drawn in 3D: its body, its screen and what is on the screen.
   HS.kit(gl) helps with WebGL programs and buffers.
   HS.createPhone(gl, kit, options) returns { draw, count, seen }; options: size (screen detail), post (whose picture: hero or video), shop (the business screen too), nudge (called when something new can be drawn). */
(() => {
  'use strict';
  const kit = HS.kit = gl => {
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

  /* without a graphics chip 3D would stutter: a picture is shown instead */
  HS.context = (canvas, more) => {
    const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false, powerPreference: 'default', failIfMajorPerformanceCaveat: !window.HS_TEST, ...more }); if (!gl) return null;
    const chip = gl.getExtension('WEBGL_debug_renderer_info'), by = String(gl.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    return !window.HS_TEST && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(by) ? null : gl;
  };

  /* the body, built from rounded outlines that are raised step by step: frame, buttons, camera plate, lens rings and lens glass */
  const shape = (() => {
    const v = [], PI = Math.PI;
    const outline = (w, h, R, Q) => { const o = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([x, y], q) => { for (let i = 0; i <= Q; i++) { const t = (q + i / Q) * PI / 2; o.push([x * (w - R), y * (h - R), Math.cos(t), Math.sin(t), R]); } }); return o; };
    /* steps: [inwards, height, how much the surface faces outwards, how much it faces up]. put turns that into a place on the phone */
    const raise = (line, steps, put, part, cap) => {
      const P = (o, [d, z, s, up]) => { const r = o[4] - d; return [...put(o[0] + o[2] * r, o[1] + o[3] * r, z, 1), 1, ...put(o[2] * s, o[3] * s, up, 0), part]; };
      line.forEach((p, i) => {
        const q = line[(i + 1) % line.length];
        for (let k = 0; k < steps.length - 1; k++) { const a = P(p, steps[k]), b = P(q, steps[k]), c = P(p, steps[k + 1]), d = P(q, steps[k + 1]); v.push(...a, ...c, ...b, ...b, ...c, ...d); }
        if (cap !== undefined) { const e = steps[steps.length - 1], f = o => { const x = P(o, e); return [...x.slice(0, 4), ...put(0, 0, 1, 0), cap]; }, mid = [...put(0, 0, e[1], 1), 1, ...put(0, 0, 1, 0), cap]; v.push(...f(p), ...f(q), ...mid); }
      });
    };
    const curve = (r, z, n, d = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * PI / 2; return [d + r * (1 - Math.cos(t)), z + r * Math.sin(t), Math.cos(t), Math.sin(t)]; });
    const body = outline(.75, 1.55, .24, 14), edge = curve(.032, .053, 5);
    raise(body, [[0, 0, 1, 0], ...edge], (x, y, z) => [x, y, z], 0, 1);
    raise(body, [[0, 0, 1, 0], ...edge], (x, y, z) => [x, y, -z], 0, 2);
    [[1, .42, .2], [-1, .82, .058], [-1, .5, .12], [-1, .2, .12]].forEach(([s, y, l]) => raise(outline(.027, l, .027, 5), [[0, -.01, 1, 0], ...curve(.007, .010, 3)], (a, b, h, at) => [s * (at ? .75 + h : h), at ? y + b : b, a], 0, 0));
    const on = (cx, cy, z0) => (a, b, h, at) => at ? [cx - a, cy + b, -.085 - z0 - h] : [-a, b, -h];
    raise(outline(.388, .388, .168, 10), [[-.012, 0, .6, .8], [0, .006, 1, 0], ...curve(.018, .014, 4)], on(.312, 1.112, 0), 3, 3);
    [[.172, .172], [.172, -.172], [-.176, 0]].forEach(([x, y]) => {
      const at = on(.312 + x, 1.112 + y, .032), ring = outline(.158, .158, .158, 11);
      raise(ring, [[0, 0, 1, 0], ...curve(.009, .026, 3), [.021, .035, 0, 1]], at, 4); raise(ring, [[.021, .035, -.7, .7], [.026, .024, -1, .1]], at, 4);
      raise(outline(.133, .133, .133, 11), [[0, .024, 0, 1], [.001, .024, 0, 1]], at, 5, 5);
    });
    return new Float32Array(v);
  })();

  /* how a phone is turned by hand: it follows the finger all the way round, keeps its swing, rests where it was left for a moment and then comes back to the front */
  HS.spin = front => {
    const TAU = Math.PI * 2, lim = (x, a, b) => Math.max(a, Math.min(b, x)); let held = null, vel = 0, home = front, rest = 0, slow = 0;
    const me = {
      ang: front, tilt: 0, held: () => held, busy: () => !!held || rest > 0 || Math.abs(vel) > .02 || Math.abs(me.ang - home) > .012 || Math.abs(me.tilt) > .01, free: () => !held && rest <= 0 && Math.abs(vel) < .5,
      off: () => me.ang - home, hold: e => { held = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, far: 0, id: e.pointerId }; vel = 0; slow = 0; },
      move: (e, wide) => { /* wide: how many pixels make half a turn */
        const d = (e.clientX - held.x) * Math.PI / wide, dt = Math.max(.008, (e.timeStamp - held.t) / 1000); me.tilt = lim(me.tilt + (e.clientY - held.y) * 2 / wide, -.6, .6); held.far = Math.max(held.far, Math.hypot(e.clientX - held.x0, e.clientY - held.y0));
        held.x = e.clientX; held.y = e.clientY; held.t = e.timeStamp; me.ang += d; vel = vel * .6 + lim(d / dt, -16, 16) * .4; slow = 0;
      },
      drop: () => { if (!held) return; const moved = held.far > 6; held = null; if (slow > .09 || !moved) vel = 0; if (moved) rest = 1.3; },
      zero: () => { held = null; vel = rest = 0; home = me.ang = front; me.tilt = 0; },
      flip: way => { home += TAU * way; vel += way * 3; rest = 0; },
      step: dt => {
        if (held) { slow += dt; return; }
        if (rest > 0) { vel *= Math.exp(-1.7 * dt); me.ang += vel * dt; if (Math.abs(vel) < .3) rest -= dt; home = front + TAU * Math.round((me.ang - front) / TAU); if (rest <= 0) vel *= .5; return; }
        vel += ((home - me.ang) * 13 - vel * 6.2) * dt; me.ang += vel * dt; me.tilt *= Math.exp(-3.2 * dt);
      }
    };
    return me;
  };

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

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const type = document.fonts ? Promise.race([Promise.all(['700 40px NRT', '400 40px NRT'].map(f => document.fonts.load(f, 'سپ1a'))).catch(() => {}), wait(2500)]) : wait(0);
  const picture = url => new Promise((ok, no) => {
    const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; if (/^http/.test(url)) i.crossOrigin = 'anonymous'; i.src = url;
  });
  /* a dropped connection is retried, a little later each time */
  const again = (u, want = () => true, n = 0) => picture(u).catch(() => { if (n > 4 || !want()) throw u; return wait(700 * 2 ** n).then(() => again(u, want, n + 1)); });
  const paints = []; HS.repaint = () => type.then(() => paints.forEach(f => f()));

  /* which picture each of the three phone screens shows: the owner's own, or the original */
  const own = k => (HS.pics || {})[k], swaps = [], IMG = HS.root + 'img/'; HS.CARD = IMG + 'card.webp?i=14';
  HS.picture = k => {
    const o = own(k), b = HS.brand; if (o && o.f) return { own: true, src: HS.file(o.f), small: o.s }; const biz = k === 'business';
    if (b.home) return biz ? { src: IMG + 'car.webp?i=14', small: '' } : { src: b.home + 'post.webp?i=13', small: HS.first };
    return biz ? { own: true, src: IMG + 'car-plain.webp?i=1', small: '' } : { own: true, src: b.post ? HS.file(b.post) : IMG + 'plain.webp?i=1', small: b.tiny || '' }; /* other websites start with their logo in front of the crowd */
  };
  const look = p => JSON.stringify(p || {}) + (HS.brand.post || ''); let looked = look(HS.pics);
  HS.useScreens = p => { HS.pics = p || {}; if (look(p) === looked) return; looked = look(p); type.then(() => swaps.forEach(f => f())); };
  /* the small round picture that TikTok shows next to a post */
  let logo1 = null, logoOf = ''; HS.brandmark = () => { const f = HS.emblem(); if (f === logoOf) return; logoOf = f; (f ? picture(HS.file(f)) : Promise.resolve(null)).then(i => { if (f === logoOf) { logo1 = i; HS.repaint(); } }, () => { if (f === logoOf) logoOf = ''; }); }; HS.brandmark();

  /* everything TikTok draws over a post, in a 512 x 1100 grid. For a business the caption gives way to the button */
  const over = (x, biz) => {
    /* status bar and tabs */
    write(x, '9:41', 62, 62, 27); [0, 1, 2, 3].forEach(i => plate(x, 372 + i * 8, 58 - i * 5, 5, 6 + i * 5, 2, '#fff')); plate(x, 414, 42, 42, 21, 7, '#fff6'); plate(x, 417, 45, 30, 15, 4, '#fff'); plate(x, 458, 48, 4, 9, 2, '#fff6');
    x.shadowColor = '#0009'; x.shadowBlur = 8;
    write(x, 'For You', 312, 132, 31, { a: 'center' }); write(x, 'Following', 184, 132, 29, { a: 'center', c: '#ffffffb0' }); plate(x, 294, 146, 36, 5, 3, '#fff');
    x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.arc(466, 118, 13, 0, 7); x.moveTo(476, 128); x.lineTo(486, 138); x.stroke();
    /* right rail */
    icon(x, ICON.heart, 458, 560, 58); icon(x, ICON.talk, 458, 655, 56); icon(x, ICON.save, 458, 750, 51); icon(x, ICON.send, 458, 845, 56);
    x.shadowBlur = 0;
    const face = (cx, cy, r) => { x.save(); if (logo1) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); const w = logo1.naturalWidth, h = logo1.naturalHeight, q = Math.min(w, h); x.drawImage(logo1, (w - q) / 2, (h - q) / 2, q, q, cx - r, cy - r, r * 2, r * 2); x.restore(); return; } x.beginPath(); x.arc(cx, cy, r, 0, 7); const first = !!HS.brand.home; x.fillStyle = first ? '#ff2f55' : '#17171b'; x.fill(); x.translate(cx, cy); x.scale(r / 62, r / 62); if (first) x.transform(1, 0, -.21, 1, 0, 0); x.fillStyle = '#fff'; const one = [...HS.name][0].toUpperCase(); if (first) x.fill(new Path2D('M-34-38h22v27h24v-27h22v76h-22v-30h-24v30h-22z')); else write(x, one, 0, 32, 90, { a: 'center' }); x.restore(); };
    face(458, 466, 34); x.lineWidth = 4; x.beginPath(); x.arc(458, 466, 35, 0, 7); x.stroke();
    plate(x, 444, 488, 28, 28, 14, '#ff2f55'); x.lineWidth = 4; x.beginPath(); x.moveTo(451, 502); x.lineTo(465, 502); x.moveTo(458, 495); x.lineTo(458, 509); x.stroke();
    x.beginPath(); x.arc(458, 966, 32, 0, 7); x.fillStyle = '#17171b'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff3'; [26, 21].forEach(r => { x.beginPath(); x.arc(458, 966, r, 0, 7); x.stroke(); }); face(458, 966, 15);
    /* name, caption, sound */
    if (!biz) { x.shadowColor = '#000a'; x.shadowBlur = 8;
    write(x, HS.name, 28, 920, 34); const nw = 28 + x.measureText(HS.name).width + 14; if (nw < 280) { plate(x, nw, 893, 132, 36, 8, '#ffffff33'); write(x, 'Sponsored', nw + 66, 919, 23, { a: 'center' }); }
    write(x, 'Your video could be here', 28, 962, 28, { w: 400 }); write(x, '♫', 28, 1003, 28); write(x, 'original sound - ' + HS.name, 60, 1002, 24, { w: 400 });
    x.shadowBlur = 0; }
    /* bottom bar */
    x.fillStyle = '#000'; x.fillRect(0, 1028, 512, 72); icon(x, ICON.home, 56, 1056, 34); x.globalAlpha = .75; icon(x, ICON.pals, 154, 1056, 36); icon(x, ICON.inbox, 358, 1056, 34); icon(x, ICON.me, 456, 1056, 34); x.globalAlpha = 1;
    plate(x, 224, 1036, 64, 40, 13, '#fff'); x.strokeStyle = '#000'; x.lineWidth = 5; x.beginPath(); x.moveTo(246, 1056); x.lineTo(266, 1056); x.moveTo(256, 1046); x.lineTo(256, 1066); x.stroke(); plate(x, 176, 1088, 160, 5, 3, '#fff');
  };
  /* the picture of the button has Kurdish words on it; for the other languages they are painted over */
  const button = img => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), t = HS.t; c.width = 800; c.height = 224; x.drawImage(img, 0, 0);
    const wipe = (from, a, b, y, h) => x.drawImage(img, from, y, 2, h, a, y, b - a, h);
    if (HS.lang !== 'ku') { wipe(154, 156, 670, 12, 138); write(x, t.tap, 412, 102, 58, { a: 'center', d: t.dir, c: '#0a3d1c' }); }
    if (!HS.brand.home) { /* the first website's own name is on that picture */ wipe(692, 60, 692, 164, 46); if (HS.ltr) write(x, `${t.by}: ${HS.name}`, 400, 197, 30, { a: 'center' }); else { x.font = '700 30px NRT, sans-serif'; const n = x.measureText(HS.name).width; x.font = '700 26px NRT, sans-serif'; const q = t.by.trim() + ' :', w = x.measureText(q).width, L = 405 - (n + 12 + w) / 2; write(x, HS.name, L, 197, 30); write(x, q, L + n + 12 + w, 196, 26, { a: 'right', d: 'rtl' }); } return c; }
    if (HS.ltr) { wipe(692, 152, 692, 164, 46); write(x, `${t.by}: ${HS.name}`, 166, 197, 30); } else { wipe(692, 418, 692, 164, 46); write(x, ': ' + t.by, 684, 196, 26, { a: 'right', d: 'rtl' }); }
    return c;
  };
  /* messages that arrive, and the button. A thing for sale and a shop get different messages */
  const forSale = () => (own('business') || {}).sale !== false;
  const trade = (x, card, sell = forSale(), fresh) => {
    /* the sample car carries the website's own name */
    if (!fresh && !HS.brand.home && !own('business')) { x.save(); x.translate(354, 806); x.rotate(-.152); x.font = '700 18px NRT,Tahoma,sans-serif'; const n = x.measureText(HS.name).width; x.scale(Math.min(1, 98 / n), 1); write(x, HS.name, 0, 0, 18, { a: 'center', c: '#14161f' }); x.restore(); }
    HS.t[sell ? 'chat' : 'chat2'].forEach((m, i) => {
      const y = 158 + i * 92; /* the three of them end above the face on the right */ x.shadowColor = '#0006'; x.shadowBlur = 12; plate(x, 26, y, 460, 80, 28, '#fffffff5'); x.shadowBlur = 0; plate(x, 416, y + 12, 56, 56, 18, '#1fae5b');
      x.fillStyle = '#fff'; x.beginPath(); x.arc(444, y + 32, 9, 0, 7); x.fill(); x.beginPath(); x.arc(444, y + 59, 16, Math.PI, 0); x.fill();
      write(x, m, HS.ltr ? 50 : 398, y + 52, 34, { a: HS.ltr ? 'left' : 'right', d: HS.t.dir, c: '#101014' });
    });
    if (sell) plate(x, 24, 850, 142, 42, 12, '#ff2f55'), write(x, 'For Sale', 95, 881, 29, { a: 'center' });
    x.shadowColor = '#000c'; x.shadowBlur = 10; write(x, HS.name, sell ? 180 : 28, 882, 32); x.shadowBlur = 0;
    if (card) x.drawImage(HS.lang === 'ku' && HS.brand.home ? card : button(card), 18, 903, 402, 112);
  };
  /* the same screen, flat: for the owner's panel. put(x, w, h) paints the picture itself */
  HS.sketch = (x, w, h, biz, put, card, sell, fresh) => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#17171b'; x.fillRect(0, 0, w, h); put(x, w, h); x.setTransform(w / 512, 0, 0, h / 1100, 0, 0); x.textBaseline = 'alphabetic';
    [[0, 170, '#0000008c', '#0000'], [biz ? 830 : 690, 1010, '#0000', '#0000009e']].forEach(([a, b, p, q]) => { const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, p); g.addColorStop(1, q); x.fillStyle = g; x.fillRect(0, a, 512, a ? 1100 - a : b); });
    over(x, biz); x.shadowColor = '#000a'; x.shadowBlur = 5; ['18K', '850', '2.3K', '1.3K'].forEach((n, i) => write(x, n, 458, 614 + 95 * i, 28, { a: 'center' }));
    if (!biz) { icon(x, ICON.play, 46, 847, 34); write(x, '250K', 70, 862, 46); } x.shadowBlur = 0; if (biz) trade(x, card, sell, fresh); plate(x, 190, 28, 132, 38, 19, '#000');
  };

  HS.createPhone = (gl, B, { size = 1, shop = false, post = 'hero', nudge }) => {
    const body = B.program(HS.shaders.phoneV, HS.shaders.phoneF), buffer = B.buffer(shape), corners = shape.length / 8;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    /* one picture on the screen. The canvas it is painted on is given back at once, unless it changes all the time */
    const layer = (unit, w, h, stay) => {
      const t = gl.createTexture(); let c = null; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(unit === 2 || unit === 4 ? [24, 34, 40, 255] : 4)); gl.generateMipmap(gl.TEXTURE_2D);
      return paint => {
        if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; } const x = c.getContext('2d', { willReadFrequently: true });
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.textBaseline = 'alphabetic'; paint(x, w, h);
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
        if (!stay) { c.width = c.height = 0; c = null; }
      };
    };
    const W = 1024 * size, H = 2048 * size, L = 512 * size, live = layer(0, L, L, true), chat = layer(1, W, H), photo = layer(2, W, H), ui = layer(3, W, H), sale = layer(4, W, H), logo = layer(5, 256, 256);
    const units = x => x.setTransform(W / 512, 0, 0, H / 1100, 0, 0); /* draw in a 512 x 1100 grid */

    /* numbers that climb with the crowd (sample ratios, for the preview only) */
    let shown = '', shownAt = 0;
    const count = (n, now, force) => {
      const v = n >= 999500 ? Math.round(n / 1e6) + 'M' : big(n); if (!force && (v === shown || now - shownAt < 100)) return; shown = v; shownAt = now;
      live(x => {
        x.scale(size, size); x.shadowColor = '#000a'; x.shadowBlur = 10;
        icon(x, ICON.play, 44, 82, 68); write(x, v, 92, 112, 92);
        [.071, .0034, .009, .0052].forEach((r, i) => write(x, big(n * r), 128, 160 + 88 * i + 60, 56, { a: 'center' }));
        x.shadowBlur = 0;
      });
    };
    const fill = (put, img) => put((x, w, h) => x.drawImage(img, 0, 0, w, h)); let card = null;
    /* load in order of need: the post first, then the logo on the back, then the business screen.
       A picture the owner chose comes with a tiny copy of itself, so the screen is never empty and never shows an old one */
    let seen = false, now = '', nowB = '', sharp = false; const show = () => { seen = true; nudge(); }, paintPost = () => ui(x => { units(x); over(x); }), paintSale = () => chat(x => { units(x); trade(x, card); });
    paints.push(() => { paintPost(); if (card) paintSale(); nudge(); });
    const load = () => {
      const p = HS.picture(post), id = p.src; if (id === now) return Promise.resolve(); now = id; const mine = () => now === id;
      if (!sharp && p.small) picture(p.small).then(i => { if (mine() && !sharp) fill(photo, i); }).catch(() => {}).then(show);
      return again(id, mine).catch(e => p.own && mine() ? again(ORIGINAL[post], mine) : Promise.reject(e)).then(i => { if (!mine()) return; sharp = true; fill(photo, i); show(); });
    };
    const loadB = () => {
      const p = HS.picture('business'), id = p.src; if (id === nowB) return Promise.resolve(); nowB = id; const mine = () => nowB === id;
      return again(id, mine).catch(e => p.own && mine() ? again(ORIGINAL.business, mine) : Promise.reject(e)).then(i => { if (mine()) { fill(sale, i); nudge(); } });
    };
    wait(600).then(show);
    const first = Promise.allSettled([load(), type.then(() => { count(0, 0, true); paintPost(); nudge(); })]);
    first.then(() => again(IMG + 'back.webp')).then(i => { fill(logo, i); nudge(); }).catch(() => {});
    if (shop) first.then(() => Promise.all([again(HS.CARD), loadB()])).then(([b]) => { card = b; paintSale(); nudge(); }).catch(() => {});
    swaps.push(() => { load().catch(() => {}); if (card) { loadB().catch(() => {}); paintSale(); } });

    const draw = o => { B.bind(buffer, 32, true); body({ ta: 0, tb: 1, tp: 2, tu: 3, ts: 4, tl: 5, ...o }); gl.drawArrays(gl.TRIANGLES, 0, corners); };
    return { draw, count, seen: () => seen, shop: () => !!card };
  };
})();
