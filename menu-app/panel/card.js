/* کارتی QR بۆ سەر مێز: 10×15 سم، بە 3 ملم زیادە بۆ بڕین، 600 خاڵ لە ئینجێک */
/* QR بە بەرزترین پاراستن (H)، بۆ ئەوەی لەگەڵ لۆگۆ لە ناوەڕاستیشدا بخوێنرێتەوە */
function qrMatrix(text) {
  const bytes = new TextEncoder().encode(text), T = [0, [26, 17, 1], [44, 28, 1], [70, 22, 2], [100, 16, 4], [134, 22, 4], [172, 28, 4], [196, 26, 5], [242, 26, 6], [292, 24, 8], [346, 28, 8]];
  let v = 1; while (v <= 10 && T[v][0] - T[v][1] * T[v][2] < bytes.length + (v > 9 ? 3 : 2)) v++; if (v > 10) throw Error('long');
  const [total, ec, blocks] = T[v], room = total - ec * blocks, n = 17 + 4 * v, bits = [];
  const put = (x, k) => { for (let i = k - 1; i >= 0; i--) bits.push(x >> i & 1) }; put(4, 4); put(bytes.length, v > 9 ? 16 : 8); bytes.forEach(b => put(b, 8));
  for (let i = 0; i < 4 && bits.length < room * 8; i++) bits.push(0); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 236; data.length < room; p ^= 236 ^ 17) data.push(p);
  const E = [], L = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x <<= 1; if (x > 255) x ^= 285 } const mul = (a, b) => a && b ? E[(L[a] + L[b]) % 255] : 0;
  let gen = [1]; for (let i = 0; i < ec; i++) { const g = Array(gen.length + 1).fill(0); gen.forEach((c, j) => { g[j] ^= c; g[j + 1] ^= mul(c, E[i]) }); gen = g }
  const D = [], C = [], short = Math.floor(room / blocks), long = room % blocks; for (let b = 0, at = 0; b < blocks; b++) { const len = short + (b >= blocks - long ? 1 : 0), part = data.slice(at, at + len); at += len; const r = [...part, ...Array(ec).fill(0)]; for (let i = 0; i < len; i++) { const q = r[i]; if (q) gen.forEach((g, j) => r[i + j] ^= mul(g, q)) } D.push(part); C.push(r.slice(len)) }
  const out = []; for (let i = 0; i <= short; i++) D.forEach(p => i < p.length && out.push(p[i])); for (let i = 0; i < ec; i++) C.forEach(p => out.push(p[i]));
  const M = Array.from({ length: n }, () => Array(n).fill(null)), set = (y, x, k) => { if (y >= 0 && x >= 0 && y < n && x < n) M[y][x] = k };
  for (const [Y, X] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const r = Math.max(Math.abs(y - 3), Math.abs(x - 3)); set(Y + y, X + x, +(r !== 2 && r < 4)) }
  if (v > 1) { const at = v < 7 ? [6, n - 7] : [6, [22, 24, 26, 28][v - 7], n - 7]; for (const y of at) for (const x of at) if (M[y][x] === null) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) M[y + a][x + b] = +(Math.max(Math.abs(a), Math.abs(b)) !== 1) }
  for (let i = 8; i < n - 8; i++) { M[6][i] ??= +(i % 2 === 0); M[i][6] ??= +(i % 2 === 0) }
  const bch = (x, g, k) => { let r = x << k; const top = z => 31 - Math.clz32(z); while (r && top(r) >= k) r ^= g << top(r) - k; return x << k | r };
  if (v > 6) { const q = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const k = q >> i & 1; M[i / 3 | 0][n - 11 + i % 3] = k; M[n - 11 + i % 3][i / 3 | 0] = k } }
  const form = (G, mask) => { const q = bch(2 << 3 | mask, 0x537, 10) ^ 0x5412; for (let i = 0; i < 15; i++) { const k = q >> i & 1; G[i < 6 ? i : i < 8 ? i + 1 : n - 15 + i][8] = k; G[8][i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i] = k } G[n - 8][8] = 1 };
  form(M, 0); const free = M.map(r => r.map(c => c === null)); let i = 0; for (let x = n - 1, up = true; x > 0; x -= 2, up = !up) { if (x === 6) x--; for (let k = 0; k < n; k++) { const y = up ? n - 1 - k : k; for (const X of [x, x - 1]) if (free[y][X]) { M[y][X] = (out[i >> 3] ?? 0) >> 7 - (i & 7) & 1; i++ } } }
  const F = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + (x / 3 | 0)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
  const cost = G => { let s = 0, dark = 0; for (const g of [G, G[0].map((_, x) => G.map(r => r[x]))]) for (const r of g) { let run = 1; for (let x = 1; x <= n; x++) { if (r[x] === r[x - 1]) run++; else { if (run > 4) s += run - 2; run = 1 } } const t = r.join(''); for (const p of ['10111010000', '00001011101']) for (let a = t.indexOf(p); a >= 0; a = t.indexOf(p, a + 1)) s += 40 } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { dark += G[y][x]; if (y && x && G[y][x] === G[y - 1][x] && G[y][x] === G[y][x - 1] && G[y][x] === G[y - 1][x - 1]) s += 3 } return s + 10 * Math.floor(Math.abs(dark / n / n - .5) * 20) };
  let best, low = 1e9; F.forEach((f, m) => { const G = M.map((r, y) => r.map((c, x) => free[y][x] ? c ^ +(f(y, x) === 0) : c)); form(G, m); const s = cost(G); if (s < low) { low = s; best = G } }); return best;
}

const PHONE = 'M18.5 23.5h9v9h-9zM20.5 25.5v5h5v-5zM21.9 26.9h2.2v2.2h-2.2zM32.5 23.5h9v9h-9zM34.5 25.5v5h5v-5zM35.9 26.9h2.2v2.2h-2.2zM18.5 37.5h9v9h-9zM20.5 39.5v5h5v-5zM21.9 40.9h2.2v2.2h-2.2zM29 24h2v4h-2zM29 31h2v3h-2zM19 34h4v2h-4zM25 34h3v2h-3zM33 34h3v2h-3zM38 34h3v2h-3zM29 38h2v3h-2zM29 43h2v3h-2zM32.5 38h3v3h-3zM38 38h3v3h-3zM35.2 40.7h3v3h-3zM32.5 43.4h3v3h-3zM38 43.4h3v3h-3z';
async function qrCard(o) { return o.look === 'grill' ? grillCard(o) : fastCard(o) }
async function fastCard({ url, theme, logo, bleed = 3, dpi = 600 }) {
  await Promise.all([document.fonts.load("800 60px 'Noto Kufi Arabic'", 'مینۆ'), document.fonts.load("600 30px 'Noto Kufi Arabic'", 'المنيو Menu')]).catch(() => {});
  const mm = dpi / 25.4, c = canvasOf((100 + 2 * bleed) * mm, (150 + 2 * bleed) * mm), x = pen(c), k = 100 * mm / 378, ink = inkOf(theme), off = bleed * mm;
  x.fillStyle = theme[0]; x.fillRect(0, 0, c.width, c.height);
  const pat = await openImage(ENGINE + 'img/brand/pattern-light.svg').catch(() => null); if (pat) { const q = 300 * k; for (let X = off + 39 * k - q; X < c.width; X += q) for (let Y = off + 30 * k - q; Y < c.height; Y += q) x.drawImage(pat, X, Y, q, q) }
  x.setTransform(k, 0, 0, k, off, off);
  x.fillStyle = theme[1]; x.fill(new Path2D('M-20 -20H400V88H378C366 88 364 104 352 104S341 90 329 90 319 124 306 124 296 94 283 94 273 102 262 102 252 88 238 88H140C126 88 117 104 106 104S95 86 82 86 71 116 58 116 47 92 34 92 24 100 14 100 6 92 0 92H-20Z'));
  const L = await openImage(logo); x.save(); x.beginPath(); x.arc(189, 80, 60, 0, 7); x.clip(); x.drawImage(L, 129, 20, 120, 120); x.restore();
  x.fillStyle = onColor(theme[0], theme); x.textAlign = 'center'; x.direction = 'rtl'; x.font = "800 34px 'Noto Kufi Arabic'"; x.fillText('مینۆکەمان ببینە', 189, 183);
  x.font = "600 15px 'Noto Kufi Arabic'"; x.fillText('شوف المنيو', 249, 216); x.direction = 'ltr'; x.fillText('See our menu', 138, 216);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(80, 236, 218, 218, 24); x.fill();
  const M = qrMatrix(url), n = M.length, u = 176 / n, mid = n >> 1, r = Math.round(n * .1); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = light(ink) < .12 ? ink : '#000';
  const X = i => Math.round(off + (101 + i * u) * k), Y = i => Math.round(off + (257 + i * u) * k); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (M[a][b] && !(Math.abs(a - mid) <= r && Math.abs(b - mid) <= r)) x.fillRect(X(b), Y(a), X(b + 1) - X(b), Y(a + 1) - Y(a));
  x.setTransform(k, 0, 0, k, off, off); const s = (2 * r + 1 - .6) * u; x.save(); x.beginPath(); x.arc(189, 345, s / 2, 0, 7); x.clip(); x.drawImage(L, 189 - s / 2, 345 - s / 2, s, s); x.restore();
  x.transform(58 / 60, 0, 0, 58 / 60, 160, 465); x.fillStyle = ink; x.beginPath(); x.roundRect(.25, .25, 59.5, 87.5, 13.25); x.fill(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.stroke(new Path2D('M25 10h10')); x.strokeStyle = theme[1]; x.lineWidth = 3.6; x.stroke(new Path2D('M12 27v-6a4 4 0 0 1 4-4h6M38 17h6a4 4 0 0 1 4 4v6M48 43v6a4 4 0 0 1-4 4h-6M22 53h-6a4 4 0 0 1-4-4v-6'));
  x.fillStyle = '#fff'; x.fill(new Path2D(PHONE), 'evenodd'); return c;
}
/* ستایلی ڕێستۆرانت و کەبابخانە: تاریک، چوارچێوەی زێڕین، نەخشی برژاو و شیشێک لە ناوەڕاست */
async function grillCard({ url, theme, logo, bleed = 3, dpi = 600 }) {
  await Promise.all([document.fonts.load("800 60px 'Noto Kufi Arabic'", 'مینۆ'), document.fonts.load("600 30px 'Noto Kufi Arabic'", 'المنيو Menu')]).catch(() => {});
  const mm = dpi / 25.4, c = canvasOf((100 + 2 * bleed) * mm, (150 + 2 * bleed) * mm), x = pen(c), k = 100 * mm / 378, off = bleed * mm, dark = mix(inkOf(theme), '#000000', .35), gold = light(theme[1]) > .22 ? theme[1] : '#e6b35c', red = theme[0], H = 567;
  x.fillStyle = dark; x.fillRect(0, 0, c.width, c.height);
  const pat = await openImage(ENGINE + 'img/brand/grill-light.svg').catch(() => null); if (pat) { const q = 300 * k; for (let X = off + 39 * k - q; X < c.width; X += q) for (let Y = off + 10 * k - q; Y < c.height; Y += q) x.drawImage(pat, X, Y, q, q) }
  x.setTransform(k, 0, 0, k, off, off);
  const glow = x.createRadialGradient(189, 118, 20, 189, 118, 230); glow.addColorStop(0, red + 'd9'); glow.addColorStop(1, red + '00'); x.fillStyle = glow; x.fillRect(-20, -20, 418, 380);
  /* لێواری ددانەیی، سەرەوە و خوارەوە */
  const teeth = (y, dir, h, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(-20, y - dir * 40); for (let i = -1; i <= 19; i++) { x.lineTo(i * 21, y); x.lineTo(i * 21 + 10.5, y + dir * h) } x.lineTo(420, y); x.lineTo(420, y - dir * 40); x.fill() };
  teeth(13, 1, 13, gold); teeth(8, 1, 13, red); teeth(H - 13, -1, 13, gold); teeth(H - 8, -1, 13, red);
  const L = await openImage(logo), R = 76, ly = 120; x.fillStyle = gold; x.beginPath(); x.arc(189, ly, R + 4, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(189, ly, R, 0, 7); x.clip(); x.fillStyle = '#fff'; x.fillRect(189 - R, ly - R, 2 * R, 2 * R); x.drawImage(L, 189 - R, ly - R, 2 * R, 2 * R); x.restore();
  x.fillStyle = gold; x.textAlign = 'center'; x.direction = 'rtl'; x.font = "800 33px 'Noto Kufi Arabic'"; x.fillText('مینۆکەمان ببینە', 189, 245);
  x.fillStyle = '#fff'; x.font = "600 14.5px 'Noto Kufi Arabic'"; x.fillText('شوف المنيو', 247, 275); x.direction = 'ltr'; x.fillText('See our menu', 138, 275);
  const q0 = 79, qy = 292, qs = 220; x.fillStyle = gold; x.beginPath(); x.roundRect(q0 - 4, qy - 4, qs + 8, qs + 8, 22); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(q0, qy, qs, qs, 18); x.fill();
  const M = qrMatrix(url), n = M.length, size = 180, u = size / n, mid = n >> 1, r = Math.round(n * .1), px = q0 + (qs - size) / 2, py = qy + (qs - size) / 2; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = light(dark) < .12 ? dark : '#000';
  const X = i => Math.round(off + (px + i * u) * k), Y = i => Math.round(off + (py + i * u) * k); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (M[a][b] && !(Math.abs(a - mid) <= r && Math.abs(b - mid) <= r)) x.fillRect(X(b), Y(a), X(b + 1) - X(b), Y(a + 1) - Y(a));
  x.setTransform(k, 0, 0, k, off, off); const s = (2 * r + 1 - .6) * u, my = py + size / 2; x.save(); x.beginPath(); x.arc(189, my, s / 2, 0, 7); x.clip(); x.drawImage(L, 189 - s / 2, my - s / 2, s, s); x.restore();
  /* شیشی کەباب لە ژێر QR */
  x.save(); x.translate(189, 532); x.strokeStyle = gold; x.fillStyle = gold; x.lineWidth = 1.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-104, 0); x.lineTo(92, 0); x.stroke(); x.beginPath(); x.moveTo(90, -3.4); x.lineTo(108, 0); x.lineTo(90, 3.4); x.fill(); x.beginPath(); x.arc(-108, 0, 4, 0, 7); x.stroke(); for (let i = -3; i < 4; i++) { x.beginPath(); x.roundRect(i * 17.5 - 7.75, -6.2, 15.5, 12.4, 6); x.fill() } x.restore();
  return c;
}
/* PDF ـێکی یەک لاپەڕەیی بۆ چاپخانە، بە قەبارەی ڕاستەقینە و هێڵی بڕین */
async function cardPDF(c, bleed = 3) {
  const jpg = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .95))).arrayBuffer()), pt = v => (v / 25.4 * 72).toFixed(3), W = pt(100 + 2 * bleed), H = pt(150 + 2 * bleed), draw = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
  const enc = new TextEncoder, parts = [], at = []; let len = 0; const add = b => { b = typeof b === 'string' ? enc.encode(b) : b; parts.push(b); len += b.length }, obj = (i, s) => { at[i] = len; add(`${i} 0 obj\n${s}\nendobj\n`) };
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/BleedBox[0 0 ${W} ${H}]/TrimBox[${pt(bleed)} ${pt(bleed)} ${pt(100 + bleed)} ${pt(150 + bleed)}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
  at[4] = len; add(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`); add(jpg); add('\nendstream\nendobj\n'); obj(5, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
  const x = len; add(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(i => String(at[i]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
async function openCard(r, theme, logo, look) {
  const url = SITE + r.folder + '/', d = sheet('کارتی QR', `<div class="cardview"><span class="spin"></span></div><p class="hint">10 × 15 سم. سەرەتا یەک دانە چاپ بکە و بە مۆبایل تاقی بکەرەوە.</p><div class="two"><button class="big go" data-pdf disabled>PDF بۆ چاپ</button><button class="big soft" data-png disabled>وێنە</button></div>`);
  try {
    const show = await qrCard({ url, theme, logo, look, bleed: 0, dpi: 190 }); show.className = 'card'; $('.cardview', d).replaceChildren(show);
    const bp = $('[data-pdf]', d), bi = $('[data-png]', d); bp.disabled = bi.disabled = false;
    bp.onclick = () => busy(bp, async () => download(await cardPDF(await qrCard({ url, theme, logo, look })), `${r.folder} QR card.pdf`));
    bi.onclick = () => busy(bi, async () => { const c = await qrCard({ url, theme, logo, look, bleed: 0, dpi: 400 }); download(await new Promise(k => c.toBlob(k, 'image/png')), `${r.folder} QR card.png`) });
  } catch (e) { $('.cardview', d).textContent = sayError(e) }
}
