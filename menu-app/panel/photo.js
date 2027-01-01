/* وێنە: پشتەوەی سپی لادەبات، سێبەر دادەنێت و چوار قەبارەی webp دروست دەکات.
   هەموو کارەکە لەسەر مۆبایلەکە دەکرێت؛ وێنە ڕەسەنەکە بۆ هیچ شوێنێک نانێردرێت. */
const PAD = 1.36;
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
const pen = c => { const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return x };
const openImage = src => new Promise((ok, no) => { const i = new Image, u = src instanceof Blob ? URL.createObjectURL(src) : src; if (!(src instanceof Blob)) i.crossOrigin = 'anonymous'; i.onload = () => { ok(i); if (u !== src) setTimeout(() => URL.revokeObjectURL(u), 1000) }; i.onerror = () => no(fail('bad_image')); i.src = u });
/* بچووککردنەوە بە هەنگاو، بۆ ئەوەی وردەکارییەکان نەرم بمێننەوە */
function resized(src, w, h) {
  let c = src, W = src.naturalWidth || src.width, H = src.naturalHeight || src.height; w = Math.round(w); h = Math.round(h);
  while (W / 2 > w * 1.05) { const n = canvasOf(W / 2, H / 2); pen(n).drawImage(c, 0, 0, n.width, n.height); c = n; W = n.width; H = n.height }
  const o = canvasOf(w, h); pen(o).drawImage(c, 0, 0, w, h); return o;
}

/* WebP: مۆبایلی ئایفۆن خۆی ناتوانێت WebP بنووسێت، بۆیە libwebp (BSD) بەکاردێت. تەنها کاتێک دادەبەزێت کە وێنەیەک زیاد دەکرێت */
let codec;
const webpReady = () => codec ||= (async () => {
  let m; const grow = n => { const have = m.f.buffer.byteLength; if ((n >>>= 0) > 2 ** 31) return 0; try { m.f.grow(Math.ceil((Math.max(n, have * 1.2) - have) / 65536)); return 1 } catch { return 0 } };
  const r = await fetch('webp.wasm?v=1'); if (!r.ok) throw fail('offline');
  const w = await WebAssembly.instantiate(await r.arrayBuffer(), { a: { a: () => 0, b: grow, c: () => { throw Error('exit') }, d: () => {}, e: () => { throw Error('abort') } } });
  m = w.instance.exports; m.g(); return m;
})().catch(e => { codec = null; throw e });
async function webp(c, quality) {
  const m = await webpReady(), d = pen(c).getImageData(0, 0, c.width, c.height).data, a = m.k(d.length), n = m.k(4);
  new Uint8Array(m.f.buffer).set(d, a); const o = m.h(a, c.width, c.height, quality, 0, n), len = new DataView(m.f.buffer).getUint32(n, true);
  const out = o && len ? new Blob([new Uint8Array(m.f.buffer).slice(o, o + len)], { type: 'image/webp' }) : null; if (o) m.j(o); m.l(a); m.l(n);
  if (!out) throw fail('bad_image'); return out;
}

/* لێڵکردن بە سێ جار ناوەندگرتن: لە هەموو وێبگەڕێک هەمان ئەنجام */
function blur(a, w, h, s) {
  const r = Math.max(1, Math.round(Math.sqrt(s * s * 4 + 1) / 2)); let x = Float32Array.from(a), y = new Float32Array(a.length);
  const pass = (from, to, n, lines, step, jump) => { for (let l = 0; l < lines; l++) { let q = 0; const b = l * jump; for (let i = -r; i <= r; i++) q += i >= 0 && i < n ? from[b + i * step] : 0; for (let i = 0; i < n; i++) { to[b + i * step] = q / (2 * r + 1); q += (i + r + 1 < n ? from[b + (i + r + 1) * step] : 0) - (i - r >= 0 ? from[b + (i - r) * step] : 0) } } };
  for (let k = 0; k < 3; k++) { pass(x, y, w, h, 1, w); pass(y, x, h, w, w, 1) } return x;
}
const spread = (m, w, h, on) => { const o = new Uint8Array(m.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = m[i], n = (y ? m[i - w] : 0), s = (y < h - 1 ? m[i + w] : 0), e = (x ? m[i - 1] : 0), z = (x < w - 1 ? m[i + 1] : 0); o[i] = on ? a | n | s | e | z : a & n & s & e & z } return o };

/* دەرهێنانی خواردنەکە. ئەنجام: { cut: canvas, warn: [...] } */
async function cutout(file, tol = 16) {
  const im = await openImage(file), k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), warn = [];
  if (Math.max(im.naturalWidth, im.naturalHeight) < 500) warn.push('وێنەکە بچووکە، لەوانەیە ڕوون نەبێت');
  const c = resized(im, im.naturalWidth * k, im.naturalHeight * k), w = c.width, h = c.height, x = pen(c), I = x.getImageData(0, 0, w, h), d = I.data, N = w * h;
  let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 200) clear++;
  if (clear < N * .02) {
    /* ڕەنگی پشتەوە = ناوەڕاستی ڕەنگەکانی لێوار */
    const edge = []; for (let y = 0; y < h; y += 2) for (let q = 0; q < 6; q++) edge.push(y * w + q, y * w + w - 1 - q); for (let q = 0; q < w; q += 2) for (let y = 0; y < 6; y++) edge.push(y * w + q, (h - 1 - y) * w + q);
    const mid = [0, 1, 2].map(ch => { const v = edge.map(i => d[i * 4 + ch]).sort((a, b) => a - b); return v[v.length >> 1] });
    const far = i => Math.max(Math.abs(d[i * 4] - mid[0]), Math.abs(d[i * 4 + 1] - mid[1]), Math.abs(d[i * 4 + 2] - mid[2]));
    if (edge.filter(i => far(i) < tol).length < edge.length * .8) warn.push('پشتەوەی وێنەکە یەک ڕەنگی سادە نییە. باشترە بە پرۆمپتەکە وێنەیەکی نوێ دروست بکەیت');
    const bg = new Uint8Array(N), q = new Int32Array(N); let a = 0, b = 0; const add = i => { if (!bg[i] && far(i) < tol) { bg[i] = 1; q[b++] = i } };
    for (let i = 0; i < w; i++) { add(i); add(N - 1 - i) } for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1) }
    while (a < b) { const i = q[a++], X = i % w; if (X) add(i - 1); if (X < w - 1) add(i + 1); if (i >= w) add(i - w); if (i < N - w) add(i + w) }
    let fg = bg.map(v => 1 - v); fg = spread(spread(fg, w, h, 0), w, h, 0); fg = spread(spread(fg, w, h, 1), w, h, 1);
    /* تەنها گەورەترین پارچە، و ئەوانەی لە 4٪ ـی ئەو گەورەترن (وەک دوو پارچە مریشک) */
    const tag = new Int32Array(N), count = [0]; for (let s = 0; s < N; s++) if (fg[s] && !tag[s]) { const t = count.length; count.push(0); a = b = 0; q[b++] = s; tag[s] = t; while (a < b) { const i = q[a++], X = i % w; count[t]++; for (const j of [X ? i - 1 : -1, X < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && fg[j] && !tag[j]) { tag[j] = t; q[b++] = j } } }
    const most = Math.max(...count); if (most < N * .01) throw fail('no_food'); for (let i = 0; i < N; i++) if (fg[i] && count[tag[i]] < most * .04) fg[i] = 0;
    fg = spread(fg, w, h, 0); const g = blur(fg, w, h, 1.1), solid = spread(spread(Uint8Array.from(g, v => v > .97), w, h, 0), w, h, 0);
    /* ڕەنگی لێوارەکان لە ناوەوە وەردەگیرێت، بۆیە هێڵی سپی لە دەوری نامێنێت */
    let known = solid; for (let r = 0; r < 8; r++) { const next = Uint8Array.from(known); for (let i = 0; i < N; i++) if (!known[i] && g[i] > .02) { let R = 0, G = 0, B = 0, n = 0; const X = i % w; for (const j of [X ? i - 1 : -1, X < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && known[j]) { R += d[j * 4]; G += d[j * 4 + 1]; B += d[j * 4 + 2]; n++ } if (n) { d[i * 4] = R / n; d[i * 4 + 1] = G / n; d[i * 4 + 2] = B / n; next[i] = 1 } } known = next }
    for (let i = 0; i < N; i++) d[i * 4 + 3] = 255 * Math.max(0, Math.min(1, (g[i] - .25) / .6)); x.putImageData(I, 0, 0);
  }
  let l = w, r = -1, t = h, b = -1; for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) if (d[(y * w + X) * 4 + 3] > 12) { if (X < l) l = X; if (X > r) r = X; if (y < t) t = y; if (y > b) b = y }
  if (r < l) throw fail('no_food'); if (l < 2 || t < 2 || r > w - 3 || b > h - 3) warn.push('لێواری خواردنەکە بڕاوە. با هەمووی لەناو وێنەکەدا بێت');
  const cut = canvasOf(r - l + 1, b - t + 1); pen(cut).drawImage(c, -l, -t); return { cut, warn };
}
ERRORS.no_food = 'خواردنەکە نەدۆزرایەوە. وێنەیەک بە پشتەوەی سپی تاقی بکەرەوە';

/* وێنە لەناو چوارگۆشەیەکدا، لەگەڵ سێبەرێکی نەرم */
function dressed(cut, box, shape) {
  const k = box / Math.max(cut.width, cut.height), im = resized(cut, cut.width * k, cut.height * k), C = Math.round(box * PAD), out = canvasOf(C, C), px = (C - im.width) / 2, py = (C - im.height) / 2;
  const Q = 240, z = Q / C, u = box / 300 * z, tiny = canvasOf(Q, Q), tx = pen(tiny), layer = (draw, s) => { tx.clearRect(0, 0, Q, Q); draw(); const p = tx.getImageData(0, 0, Q, Q).data, a = new Float32Array(Q * Q); for (let i = 0; i < a.length; i++) a[i] = p[i * 4 + 3] / 255; return blur(a, Q, Q, s * u) };
  const body = (dy, s) => () => tx.drawImage(im, Q / 2 + (px * z - Q / 2) * s, Q / 2 + (py * z - Q / 2) * s + dy * u, im.width * z * s, im.height * z * s);
  let one, two, A, B;
  if (shape === 'round') { one = layer(body(6, 1.01), 6); two = layer(body(15, 1), 14); A = .55; B = .42 }
  else {
    const p = pen(im).getImageData(0, Math.floor(im.height * .9), im.width, Math.max(1, Math.floor(im.height * .09))).data; let l = im.width, r = 0; for (let i = 3; i < p.length; i += 4) if (p[i] > 128) { const X = (i >> 2) % im.width; if (X < l) l = X; if (X > r) r = X } if (r <= l) { l = 0; r = im.width }
    const cx = (px + (l + r) / 2) * z, half = (r - l) / 2 * z, base = (py + im.height) * z, oval = (dy, wide, high) => () => { tx.fillStyle = '#000'; tx.beginPath(); tx.ellipse(cx, base + dy * u, half * wide, high * u, 0, 0, 7); tx.fill() };
    one = layer(oval(-7, .98, 9), 5); two = layer(oval(-1, 1.08, 13), 14); A = .62; B = .42;
  }
  const S = tx.createImageData(Q, Q); for (let i = 0; i < Q * Q; i++) { S.data[i * 4] = 26; S.data[i * 4 + 1] = 6; S.data[i * 4 + 2] = 4; S.data[i * 4 + 3] = 255 * (1 - (1 - A * one[i]) * (1 - B * two[i])) } tx.putImageData(S, 0, 0);
  const x = pen(out); x.drawImage(tiny, 0, 0, C, C); x.drawImage(im, Math.round(px), Math.round(py)); return out;
}
function softened(c) {
  const Q = 220, s = resized(c, Q, Q), x = pen(s), I = x.getImageData(0, 0, Q, Q), d = I.data, ch = [0, 1, 2, 3].map(() => new Float32Array(Q * Q));
  for (let i = 0; i < Q * Q; i++) { const a = d[i * 4 + 3] / 255; for (let k = 0; k < 3; k++) ch[k][i] = d[i * 4 + k] * a; ch[3][i] = d[i * 4 + 3] }
  const b = ch.map(a => blur(a, Q, Q, 1.7)); for (let i = 0; i < Q * Q; i++) { const a = Math.max(b[3][i] / 255, 1e-3); for (let k = 0; k < 3; k++) d[i * 4 + k] = b[k][i] / a; d[i * 4 + 3] = b[3][i] } x.putImageData(I, 0, 0); return s;
}
async function fourSizes(cut, shape) {
  const m = Math.max(cut.width, cut.height), big = dressed(cut, Math.min(700, m), shape), t = Math.min(1, 300 / m);
  return { l: await webp(big, 80), s: await webp(dressed(cut, 220, shape), 74), b: await webp(softened(big), 60), t: await webp(resized(cut, cut.width * t, cut.height * t), 72) };
}

/* ───── لۆگۆ ───── */
/* لۆگۆ لەناو بازنەیەکدا، ئایکۆنی مۆبایل، و وێنەی واتساپ */
async function logoSet(file, theme, look) {
  const im = await openImage(file), k = Math.min(1, 1200 / Math.max(im.naturalWidth || 600, im.naturalHeight || 600)), c = resized(im, (im.naturalWidth || 600) * k, (im.naturalHeight || 600) * k), w = c.width, h = c.height, d = pen(c).getImageData(0, 0, w, h).data;
  /* ڕەنگی پشتەوە: ڕەنگی گۆشەکان ئەگەر یەکسان بوون، ئەگەرنا سپی */
  const spot = (x, y) => { const i = (y * w + x) * 4; return [...d.slice(i, i + 4)] }, corners = [spot(2, 2), spot(w - 3, 2), spot(2, h - 3), spot(w - 3, h - 3)], filled = corners.every(q => q[3] > 240 && q.slice(0, 3).every((v, j) => Math.abs(v - corners[0][j]) < 14));
  const back = filled ? hex(corners[0].slice(0, 3)) : '#ffffff';
  const bg = rgb(back); const cols = new Uint16Array(w), lines = new Uint16Array(h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 20 && (!filled || Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2])) > 40)) { cols[x]++; lines[y]++ } }
  const first = (a, n) => a.findIndex(v => v > n), lastOf = (a, n) => a.length - 1 - [...a].reverse().findIndex(v => v > n); let l = first(cols, h * .006), r = lastOf(cols, h * .006), t = first(lines, w * .006), b = lastOf(lines, w * .006); if (l < 0 || t < 0) { l = t = 0; r = b = -1 }      // خاڵە بچووکەکانی JPEG ناژمێردرێن
  if (r <= l) { l = t = 0; r = w - 1; b = h - 1 }
  /* لۆگۆکە خۆی بازنەیە؟ ناوەڕاستی هەر چوار لا پڕە و گۆشەکان چۆڵن. ئەوکات هەموو بازنەکە پڕ دەکاتەوە */
  const W = r - l + 1, H = b - t + 1, full = (px, py) => { const q = spot(Math.round(l + (W - 1) * px), Math.round(t + (H - 1) * py)); return q[3] > 150 && (!filled || Math.max(...[0, 1, 2].map(j => Math.abs(q[j] - bg[j]))) > 24) }, tries = [.01, .02, .03];
  const round = Math.abs(W - H) < W * .05 && [[.5, 0], [0, .5], [.5, 1], [1, .5]].every(([X, Y]) => tries.some(e => full(Math.abs(X - e), Math.abs(Y - e)) || full(X === .5 ? .5 : Math.abs(X - e), Y === .5 ? .5 : Math.abs(Y - e)))) && [[.06, .06], [.94, .06], [.06, .94], [.94, .94]].every(([X, Y]) => !full(X, Y));
  const art = (n, share, plain) => { const o = canvasOf(n, n), x = pen(o); if (round && !plain) { x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.clip() } if (plain) { x.fillStyle = back; x.fillRect(0, 0, n, n) } else if (!round) { x.fillStyle = back; x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.fill() } const z = round ? n * (plain ? .94 : 1.015) / Math.max(W, H) : n * share / Math.hypot(W, H), m = resized(c, w * z, h * z); x.drawImage(m, n / 2 - (l + W / 2) * z, n / 2 - (t + H / 2) * z); return o };
  const logo = art(600, .9), icon = art(512, .78, true), og = canvasOf(1200, 630), x = pen(og); x.fillStyle = theme[1]; x.fillRect(0, 0, 1200, 630);
  try { const p = await openImage(ENGINE + `img/brand/${look ? 'grill' : 'pattern'}-light.svg`); for (let X = 0; X < 1200; X += 440) for (let Y = 0; Y < 630; Y += 440) x.drawImage(p, X, Y, 440, 440) } catch {}
  x.drawImage(logo, 370, 85, 460, 460);
  const blob = (q, type, z) => new Promise(ok => q.toBlob(ok, type, z));
  return { logo: await webp(logo, 80), icon: await blob(icon, 'image/png'), og: await blob(og, 'image/jpeg', .86), preview: logo, colors: look ? warmOrder(colorsOf(d)) : colorsOf(d) };
}
/* ڕێستۆرانت: تۆخەکە باکگراوندە، ڕوونەکە (زێڕین) بۆ سەردێڕ و هێڵ، و هەمان تۆخ کەمێک تاریکتر */
const warmOrder = ([a, b, c]) => { let [deep, gold] = light(a) <= light(b) ? [a, b] : [b, a]; if (light(gold) < .22) gold = '#e6b35c'; if (light(deep) > .22) deep = mix(deep, '#000000', .45); return [deep, gold, c, mix(deep, c, .35)] };
/* ڕەنگە سەرەکییەکانی لۆگۆکە */
function colorsOf(d) {
  const bin = new Map; for (let i = 0; i < d.length; i += 16) { if (d[i + 3] < 200) continue; const c = [d[i], d[i + 1], d[i + 2]], hi = Math.max(...c), lo = Math.min(...c); if (hi - lo < 40 && hi > 60) continue; const k = c.map(v => v >> 5).join(); const b = bin.get(k) || [0, 0, 0, 0]; c.forEach((v, j) => b[j] += v); b[3]++; bin.set(k, b) }
  const all = [...bin.values()].sort((a, b) => b[3] - a[3]).map(b => b.slice(0, 3).map(v => v / b[3])), far = (a, b) => Math.hypot(...a.map((v, j) => v - b[j])), vivid = all.filter(c => light(hex(c)) > .05), dark = all.filter(c => light(hex(c)) <= .05);
  const pick = []; for (const c of vivid) if (pick.every(p => far(p, c) > 75)) { pick.push(c); if (pick.length === 3) break }
  const a = pick[0] ? hex(pick[0]) : '#e8702a', b = pick[1] ? hex(pick[1]) : mix(a, light(a) > .4 ? '#000000' : '#ffffff', .35), c = dark[0] ? hex(dark[0]) : mix(a, '#000000', .78);
  return [a, b, c, pick[2] ? hex(pick[2]) : mix(a, '#ffffff', .16)];
}
