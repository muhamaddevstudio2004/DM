/* دوو ڤیدیۆی هەر خواردنگەیەک. هەموو کارەکە لەسەر مۆبایلەکەی گەشەپێدەر دەکرێت:
   intro: ڤیدیۆی سەرەتا، دەکرێتە mp4 ـێکی سووکی بێ دەنگ (540×960، نزیکەی 1MB). ئایفۆن ڤیدیۆی قورس دەست پێ ناکات تا بەشێکی زۆری نەگات، بۆیە هیچ ڤیدیۆیەک لەم سنوورە قورستر ناڕوات
   scroll: ئەوەی بە سکرۆڵ دەجووڵێت، دەکرێتە 24 تا 40 وێنە */
const SECONDS = 20, MB = 1048576, LIGHT = 1.3 * MB, FILM_MAX = 2.6 * MB, RATE = 850e3, even = v => Math.round(v / 2) * 2;
Object.assign(ERRORS, { bad_film: 'ئەم ڤیدیۆیە ناکرێتەوە. یەکێکی تر هەڵبژێرە', big_film: 'ڤیدیۆکە زۆر گەورەیە. کورتتری بکەوە، یان لە مۆبایلەکەتەوە باری بکە' });
const soon = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, 'late'))]);

/* کردنەوەی ڤیدیۆ. ئایفۆن تەنها دوای play وێنەکان ئامادە دەکات */
async function openFilm(file) {
  const v = document.createElement('video'), u = URL.createObjectURL(file); Object.assign(v, { muted: true, playsInline: true, preload: 'auto' }); v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.className = 'offstage'; v.src = u; document.body.append(v);
  v.done = () => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); URL.revokeObjectURL(u) };
  const ready = new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(fail('bad_film')) });
  try { v.load(); const first = v.play().then(() => v.pause()).catch(() => {}); if (await soon(ready, 20000) === 'late' || !v.videoWidth) throw fail('bad_film'); await soon(first, 1500); v.pause(); if (!isFinite(v.duration) || v.duration < .5) throw fail('bad_film'); return v } catch (e) { v.done(); throw e }
}
async function seek(v, t) {
  const at = new Promise(r => v.onseeked = r), shown = v.requestVideoFrameCallback ? new Promise(r => v.requestVideoFrameCallback(r)) : null;
  v.currentTime = Math.min(t, v.duration - .04); await soon(at, 4000); if (shown) await soon(shown, 160);
}
/* وێنەیەک کە شوێنەکە بە تەواوی پڕ دەکاتەوە */
function covered(v, w, h) { const c = canvasOf(w, h), k = Math.max(w / v.videoWidth, h / v.videoHeight), x = pen(c); x.drawImage(v, (w - v.videoWidth * k) / 2, (h - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k); return c }

async function scrollFilm(file, tell = () => {}) {
  const v = await openFilm(file);
  try {
    const end = Math.min(v.duration, SECONDS), n = Math.max(24, Math.min(40, Math.round(end * 8))), out = []; await webpReady();
    for (let i = 0; i < n; i++) { await seek(v, i * (end - .05) / (n - 1)); const c = covered(v, 720, 1280); out.push(await webp(c, 74)); tell((i + 1) / n); await new Promise(r => setTimeout(r)) }
    return { frames: out, poster: out[0] };
  } finally { v.done() }
}

/* زانیاری ڤیدیۆکە دەبێت لە پێشەوەی فایلەکە بێت، ئەگەرنا مۆبایل تا کۆتایی فایلەکە چاوەڕێ دەکات. ئەگەر نەکرا: null */
function front(b) {
  const D = new DataView(b.buffer, b.byteOffset, b.length), name = i => String.fromCharCode(...b.subarray(i + 4, i + 8)), list = (i, end) => { const o = []; while (i + 8 <= end) { const n = D.getUint32(i); if (n < 8 || i + n > end) return null; o.push({ t: name(i), i, n }); i += n } return o };
  const top = list(0, b.length), moov = top?.find(x => x.t === 'moov'), data = top?.find(x => x.t === 'mdat'); if (!moov || !data || top[0].t !== 'ftyp' || top.some(x => x.t === 'moof')) return null;
  if (moov.i < data.i) return b;
  const m = b.slice(moov.i, moov.i + moov.n), M = new DataView(m.buffer), dig = (i, end) => { while (i + 8 <= end) { const n = M.getUint32(i), t = String.fromCharCode(...m.subarray(i + 4, i + 8)); if (n < 8) return false; if (['trak', 'mdia', 'minf', 'stbl'].includes(t)) { if (!dig(i + 8, i + n)) return false } else if (t === 'co64') return false; else if (t === 'stco') for (let k = 0, c = M.getUint32(i + 12); k < c; k++) { const p = i + 16 + k * 4; M.setUint32(p, M.getUint32(p) + moov.n) } i += n } return true };
  if (!dig(8, m.length)) return null; const cut = top[0].n, out = new Uint8Array(b.length); out.set(b.subarray(0, cut)); out.set(m, cut); out.set(b.subarray(cut, moov.i), cut + m.length); out.set(b.subarray(moov.i + moov.n), moov.i + m.length); return out;
}
/* ئەگەر فایلەکە خۆی سووک و گونجاو بێت (H.264، mp4)، وەک خۆی دەمێنێتەوە: کوالیتی کەم نابێتەوە */
async function fits(file, v) {
  if (file.size > LIGHT || file.size * 8 / v.duration > 1e6 || Math.max(v.videoWidth, v.videoHeight) > 1300 || v.duration > SECONDS + 1) return null;
  const b = new Uint8Array(await file.arrayBuffer()), has = s => { const q = [...s].map(c => c.charCodeAt(0)); for (let i = 0; i < b.length - 4; i++) if (b[i] === q[0] && b[i + 1] === q[1] && b[i + 2] === q[2] && b[i + 3] === q[3]) return true; return false };
  return String.fromCharCode(...b.slice(4, 8)) === 'ftyp' && String.fromCharCode(...b.slice(8, 12)) !== 'qt  ' && has('avcC') ? front(b) : null;
}
async function introFilm(file, tell = () => {}) {
  const v = await openFilm(file);
  try {
    const k = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight), 540 / Math.min(v.videoWidth, v.videoHeight)), w = even(v.videoWidth * k), h = even(v.videoHeight * k);
    await seek(v, 0); const still = canvasOf(w, h); pen(still).drawImage(v, 0, 0, w, h); const poster = await webp(still, 72);
    const ready = await fits(file, v); if (ready) { tell(1); return { film: new Blob([ready], { type: 'video/mp4' }), poster } }
    let rate = Math.round(Math.min(RATE, w * h * 1.65, LIGHT * 8 / Math.min(v.duration, SECONDS))), film = null;
    for (let t = 0; t < 3; t++) { film = await encoded(v, w, h, rate, tell).catch(() => null); if (!film || film.size < LIGHT * 1.25) break; rate = Math.round(rate * .9 * LIGHT / film.size) }      // هەندێک مۆبایل لە داواکراو گەورەتری دروست دەکات: دووبارە، سووکتر
    if (film && film.size > FILM_MAX) throw fail('big_film');
    if (film) return { film, poster };
    if (file.size < FILM_MAX && /mp4/.test(file.type) && !/hvc1|hev1/.test(await file.slice(0, 2e5).text() + await file.slice(-2e5).text())) { const b = front(new Uint8Array(await file.arrayBuffer())); if (b) { tell(1); return { film: new Blob([b], { type: 'video/mp4' }), poster } } }
    throw fail('big_film');
  } finally { v.done() }
}
/* دووبارە تۆمارکردن بە WebCodecs: ئایفۆن 16.4 و سەرووتر، و هەموو کرۆمێک */
async function encoded(v, w, h, rate, tell) {
  if (!self.VideoEncoder || !self.VideoFrame) return null; let set = null;
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) { const c = { codec, width: w, height: h, bitrate: rate, framerate: 30, latencyMode: 'quality', avc: { format: 'avc' } }; if ((await VideoEncoder.isConfigSupported(c).catch(() => ({}))).supported) { set = c; break } }
  if (!set) return null;
  const parts = [], end = Math.min(v.duration, SECONDS); let head = null, bad = null, count = 0, last = -1;
  const E = new VideoEncoder({ output: (c, m) => { if (m?.decoderConfig?.description) { const d = m.decoderConfig.description; head = new Uint8Array(ArrayBuffer.isView(d) ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0)) } const b = new Uint8Array(c.byteLength); c.copyTo(b); parts.push({ b, t: c.timestamp, key: c.type === 'key' }) }, error: e => bad = e }); E.configure(set);
  const c = canvasOf(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const add = t => { t = Math.round(t * 1e6); if (last >= 0 && t < last + 25000) return; x.drawImage(v, 0, 0, w, h); const f = new VideoFrame(c, { timestamp: t }); E.encode(f, { keyFrame: count++ % 60 === 0 }); f.close(); last = t; tell(Math.min(.98, t / 1e6 / end)) };
  await seek(v, 0); add(0);
  const live = () => new Promise(ok => {      // لە کاتی لێدانیدا دەیگرێت؛ ئەگەر وەستا، هەنگاو بە هەنگاو
    if (!v.requestVideoFrameCallback) return ok(false); let beat = Date.now(), over = false; const stop = r => { if (over) return; over = true; clearInterval(w8); v.pause(); ok(r) };
    const w8 = setInterval(() => { if (bad || v.ended) stop(true); else if (Date.now() - beat > 3000) stop(false) }, 250);
    const tick = (_, m) => { if (over) return; beat = Date.now(); if (m.mediaTime >= end) return stop(true); if (E.encodeQueueSize < 12) add(m.mediaTime); v.requestVideoFrameCallback(tick) };
    v.requestVideoFrameCallback(tick); v.onended = () => stop(true); v.play().catch(() => stop(false));
  });
  if (!await live() || last / 1e6 < end * .8) for (let t = Math.max(0, last / 1e6 + 1 / 25); t < end - .03 && !bad; t += 1 / 25) { await seek(v, t); add(t) }
  if (bad) throw bad; await E.flush(); E.close(); if (!head || !parts.length) return null; const film = mp4(parts, head, w, h, Math.round(end * 1e6)); tell(1); return film;
}
/* کەمترین mp4: یەک ڕێڕەوی وێنە، زانیارییەکە لە پێشەوە بۆ ئەوەی دەستبەجێ دەست پێ بکات */
function mp4(parts, avcC, w, h, end) {
  const S = 90000, u32 = (...n) => n.flatMap(v => [v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255]), u16 = (...n) => n.flatMap(v => [v >> 8 & 255, v & 255]), str = s => [...s].map(c => c.charCodeAt(0));
  const box = (t, ...c) => { const d = c.flat(); return [...u32(d.length + 8), ...str(t), ...d] }, full = (t, v, f, ...c) => box(t, [v, f >> 16 & 255, f >> 8 & 255, f & 255], ...c), unity = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000);
  const pts = parts.map(p => Math.round(p.t * S / 1e6)), dts = [...pts].sort((a, b) => a - b), total = Math.max(Math.round(end * S / 1e6), dts[dts.length - 1] + 1), runs = a => { const o = []; for (const v of a) { const l = o[o.length - 1]; if (l && l[1] === v) l[0]++; else o.push([1, v]) } return o };
  const stts = runs(dts.map((d, i) => (i + 1 < dts.length ? dts[i + 1] : total) - d)), off = pts.map((p, i) => p - dts[i]), ctts = off.some(Boolean) ? runs(off) : null, keys = parts.flatMap((p, i) => p.key ? [i + 1] : []);
  const moov = at => box('moov', full('mvhd', 0, 0, u32(0, 0, S, total, 65536), u16(256, 0), u32(0, 0), unity, u32(0, 0, 0, 0, 0, 0, 2)), box('trak', full('tkhd', 0, 3, u32(0, 0, 1, 0, total, 0, 0), u16(0, 0, 0, 0), unity, u32(w * 65536, h * 65536)), box('mdia', full('mdhd', 0, 0, u32(0, 0, S, total), u16(0x55c4, 0)), full('hdlr', 0, 0, u32(0), str('vide'), u32(0, 0, 0), str('menu\0')),
    box('minf', full('vmhd', 0, 1, u16(0, 0, 0, 0)), box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), box('stbl', full('stsd', 0, 0, u32(1), box('avc1', u32(0), u16(0, 1), u32(0, 0, 0, 0), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), Array(32).fill(0), u16(24, 65535), box('avcC', [...avcC]))),
      full('stts', 0, 0, u32(stts.length), u32(...stts.flat())), ...(ctts ? [full('ctts', 1, 0, u32(ctts.length), u32(...ctts.flat()))] : []), full('stss', 0, 0, u32(keys.length, ...keys)), full('stsc', 0, 0, u32(1, 1, parts.length, 1)), full('stsz', 0, 0, u32(0, parts.length, ...parts.map(p => p.b.length))), full('stco', 0, 0, u32(1, at)))))));
  const ftyp = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41')), len = ftyp.length + moov(0).length, size = parts.reduce((a, p) => a + p.b.length, 0);
  return new Blob([new Uint8Array(ftyp), new Uint8Array(moov(len + 8)), new Uint8Array([...u32(size + 8), ...str('mdat')]), ...parts.map(p => p.b)], { type: 'video/mp4' });
}

/* ناردن بۆ Supabase. ئەنجام: ئەوەی دەچێتە options */
async function sendFilm(rid, kind, made, tell = () => {}) {
  const id = newId(12), jobs = kind === 'intro' ? [() => http(`/storage/v1/object/films/${rid}/${id}.mp4`, { body: made.film, headers: { 'cache-control': 'max-age=31536000' } }), () => upload(`${rid}/${id}/p.webp`, made.poster)] : made.frames.map((b, i) => () => upload(`${rid}/${id}/${String(i).padStart(2, '0')}.webp`, b));
  let n = 0; const all = jobs.length, again = async j => { for (let t = 0; ; t++) try { return await j() } catch (e) { if (t > 2 || !['offline', 'slow'].includes(e.code)) throw e; await new Promise(r => setTimeout(r, 1500 * (t + 1))) } };
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { await again(jobs.shift()); tell(++n / all) } }));
  return kind === 'intro' ? { intro: `${rid}/${id}` } : { scroll: `${rid}/${id}`, frames: all };
}
/* ڤیدیۆ کۆنەکان کە ئیتر بەکارنایەن */
async function sweepFilms(rid, keepRef) {
  const l = await http('/storage/v1/object/list/films', { body: { prefix: rid, limit: 100 } }), old = l.map(f => `${rid}/${f.name}`).filter(p => p !== keepRef + '.mp4'); if (old.length) await http('/storage/v1/object/films', { method: 'DELETE', body: { prefixes: old } });
}

/* ───── دوو خانەی ڤیدیۆ: لە دروستکردنی نوێ و لە گۆڕینی ستایلدا هەمان شت ─────
   S: { look, intro, scroll } و هەر یەکەیان { mode: 'ready' | 'own' | 'none', shot, pct } */
const LOOKS = [['', 'فاست فوود', 'burger'], ['grill', 'ڕێستۆرانت', 'km-kebab']];
const FILM_KINDS = [['intro', 'ڤیدیۆی سەرەتا'], ['scroll', 'ڤیدیۆی ناوەڕاست']];
const sampleShot = (look, kind) => ENGINE + (look ? `media/kebab/${kind === 'intro' ? 'intro-tall' : 'frames-28/08'}.webp` : kind === 'intro' ? 'video/intro-tall.webp' : 'img/burger/24.webp');
const kindsHTML = look => `<fieldset class="kinds">${LOOKS.map(([k, w, f]) => `<label class="k${k || 'fast'}"><input type="radio" name="look" value="${k}"${k === look ? ' checked' : ''}><img src="${ENGINE}img/food/${f}.webp" alt="" width="150" height="150"><strong>${w}</strong></label>`).join('')}</fieldset>`;
function filmsHTML(S) {
  return `<div class="films">${FILM_KINDS.map(([k, w]) => { const s = S[k], shot = s.mode === 'own' ? s.shot : sampleShot(S.look, k);
    return `<div class="film m-${s.mode}${s.pct != null ? ' making' : ''}" data-film="${k}"><label class="shot file">${s.mode === 'none' ? '' : `<img src="${esc(shot || '')}" alt="">`}<i>${s.pct != null ? '' : icon(s.mode === 'own' ? 'pen' : 'plus', 26)}</i><b>${s.pct != null ? Math.round(s.pct * 100) + '%' : ''}</b><input type="file" accept="video/*" aria-label="${w}"></label><strong>${w}</strong><button type="button" class="link" data-off="${k}"${s.pct != null ? ' disabled' : ''}>${s.mode === 'none' ? 'گەڕاندنەوە' : s.mode === 'own' ? 'لابردن' : 'بێ ڤیدیۆ'}</button></div>` }).join('')}</div>`;
}
/* root: شوێنەکە. ready(kind, made) کاتێک ڤیدیۆیەک ئامادە دەبێت، off(kind) کاتێک دۆخەکە دەگۆڕێت */
function filmBox(root, S, ready, off) {
  const draw = () => root.innerHTML = filmsHTML(S); draw(); const turn = {};
  const pct = (k, v) => { S[k].pct = v; const e = $(`[data-film=${k}] b`, root); if (e) e.textContent = Math.round(v * 100) + '%' };
  root.addEventListener('change', async e => {
    const f = e.target.type === 'file' && e.target.files[0]; if (!f) return; const k = e.target.closest('[data-film]').dataset.film, was = { ...S[k] }, my = turn[k] = (turn[k] || 0) + 1; e.target.value = '';
    S[k].pct = 0; draw();
    try {
      const made = await (k === 'intro' ? introFilm : scrollFilm)(f, v => my === turn[k] && pct(k, v)); if (my !== turn[k]) return;
      S[k] = { mode: 'own', shot: URL.createObjectURL(made.poster), pct: 0, made }; draw(); await ready(k, made, v => pct(k, v)); if (my !== turn[k]) return; S[k].pct = null;
    } catch (x) { if (my === turn[k]) { S[k] = { ...was, pct: null }; toast(sayError(x)) } } draw();
  });
  root.addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (!b) return; const k = b.dataset.off; turn[k] = (turn[k] || 0) + 1; S[k] = { mode: S[k].mode === 'ready' ? 'none' : 'ready', pct: null }; off(k, S[k].mode); draw() });
  return draw;
}
