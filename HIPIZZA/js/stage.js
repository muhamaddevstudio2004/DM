/* شانۆ: خواردنەکان لە بازنەیەکی بێ کۆتاییدا.
   هەر بازنەیەک تەنها 9 شوێنی هەیە و بەکاردەهێنرێنەوە، بۆیە 7 خواردن یان 200 خواردن هەمان خێرایی هەیە.
   بۆ خواردنی دوور (گۆڕینی بەش) بازنەیەکی نوێی تەواو، بە هەموو دراوسێ ڕاستەقینەکانیەوە، دێتە ژوورەوە و کۆنەکە دەڕواتە دەرەوە؛
   واتە هەرگیز هیچ خواردنێک بە تەنیا و درەنگ دەرناکەوێت. */
const stage = $('#stage'), rail = $('#rail'), info = $('#info'), txt = $('#txt'), tabs = $('#tabs');
const sky = $('#sky') || Object.assign(document.createElement('div'), { id: 'sky' });      // ئەگەر پەڕەکە وەشانی کۆنی هەڵگیراو بوو
if (!sky.parentNode) { $('#ca').replaceWith(sky); $('#cb').remove() }
const scene = $('#scene'), pattern = $('#pattern');
const PAD = 1.36;                                   // وێنەکە سێبەری تێدایە، بۆیە کەمێک لە خواردنەکە گەورەترە
const N = ITEMS.length, SEATS = 7, POOL = 9, SPRING = 10.5, DAMP = 20;
const mod = (n, m) => ((n % m) + m) % m;
const itemAt = j => ITEMS[mod(j, N)];

/* هەر خواردنێک تەنها یەک وێنەیە (سێبەرەکەی لەناویدایە): سووکترین شت بۆ GPU */
function makeRing() {
  const el = document.createElement('div'); scene.append(el);
  return { el, x: 0, seen: true, slots: Array.from({ length: POOL }, () => { const e = new Image; e.alt = ''; e.decoding = 'sync'; e.className = 'dish'; e.style.visibility = 'hidden'; el.append(e); return { el: e, j: null, x: 0, y: 0, r: 0, z: -1, on: false } }) };
}
let ring = makeRing(), slots = ring.slots;          // ئەوەی ئێستا لەبەردەستە
const away = [], spareRings = [];                   // ئەوانەی دەڕۆنە دەرەوە، و ئەوانەی ئامادەن بۆ بەکارهێنانەوە
let cam = 0, camV = 0, camTo = 0;                   // کامێراکە لە نێوان بازنەکاندا دەجووڵێت
const dropRing = R => { R.el.style.display = 'none'; spareRings.push(R) };

let W, H, S, cx, cy, seatX, seatY, dragStep, wide = false, travel = 1, stepX = 0, stepY = 0;
const seatS = [1, .5, .235, .235, .235, .235, .5];
let p = 0, v = 0, target = 0, shown = null, marked = -1, hold = null, order = 0, running = false, last = 0, drag = null;
let paced = 0, slowSum = 0;
let sizeR = 1, scaleNow = 1, scaleTo = 1;          // قەبارەی هەڵبژێردراو، لە 0 (بچووک) تا 1 (گەورە)
let enter = 0, enterTo = 0, enterTime = 1.15;                         // کردنەوەی بازنەکە دوای ئینترۆ

function layoutStage() {
  const w0 = W, h0 = H; W = stage.clientWidth; H = stage.clientHeight; wide = W / H >= 1;
  const head = stage.firstElementChild, safe = parseFloat(getComputedStyle(head).paddingTop) - 14 || 0;
  const top = head.offsetHeight - safe, free = H - info.offsetHeight - safe;
  S = wide ? Math.min(H * .63, W * .36) : Math.min(W * .8, (free - top) / 1.42);
  cx = wide ? W * (state.rtl ? .3 : .7) : W / 2;
  cy = wide ? H * .585 : safe + top - 4 + S * .82 + Math.max(0, (free - top - S * 1.42) * .5);
  /* حەوت شوێن: یەک لە پێشەوە، دوو لە تەنیشت، چوار بە کەوانە لە پشتەوە */
  const a1 = wide ? Math.min(S * .5, W * .255 - S * .24) : W * .375, a2 = wide ? S * .53 : W * .378, a3 = a2 / 3;
  seatX = [0, a1, a2, a3, -a3, -a2, -a1];
  seatY = [0, -.1, -.565, -.69, -.69, -.565, -.1].map(n => n * S);
  stepX = cx + sgn() * a1; stepY = cy - S * .1; travel = wide ? H * 1.15 : W * 1.16;
  dragStep = Math.max(150, Math.min(260, W * (wide ? .2 : .5)));
  for (const R of [ring, ...away]) for (const s of R.slots) if (s.j !== null) sizeSlot(s);
  if (W !== w0 || H !== h0) calmDown();
  pattern.style.setProperty('--x', cx + 'px'); pattern.style.setProperty('--y', cy + 'px'); pattern.style.setProperty('--r', S * .91 + 'px');
}
const sgn = () => state.rtl ? -1 : 1;
const sizeSlot = s => s.el.style.width = s.el.style.height = S * itemAt(s.j).scale * PAD + 'px';

/* نەرمترین ڕێگا بەناو شوێنەکاندا (Catmull-Rom) */
function seat(A, o) {
  const k = Math.floor(o), f = o - k, a = A[mod(k - 1, SEATS)], b = A[mod(k, SEATS)], c = A[mod(k + 1, SEATS)], d = A[mod(k + 2, SEATS)];
  return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}

/* وێنەی هەر شوێنێک: نیشانەی چاوەڕوانی، پاشان بچووک، پاشان گەورە کە نزیک دەبێتەوە */
let imagesOn = false;                               // دوای ڤیدیۆکە دەست پێدەکات (preload.js)
function showFoodImages() { if (!imagesOn) { imagesOn = true; slots.forEach(paint) } }
const sharp = new Set();                            // ئەو وێنانەی کراونەتەوە و دەستبەجێ دەردەکەون
const openImg = u => load(u).then(ok => ok && kept.get(u).decode().catch(() => {}).then(() => sharp.add(u)));
/* پێش گۆڕین: هەر حەوت خواردنەکەی شوێنی نوێ پێکەوە ئامادە دەکات */
const prepare = i => imagesOn ? Promise.all([0, 1, -1, 2, -2, 3, -3].map(k => { const m = itemAt(i + k); return Promise.all([openImg(small(m)), Math.abs(k) < 2 && openImg(food(m))]) })) : Promise.resolve();
/* ئەگەر خواردنەکە لەسەر شاشەیە، وێنە نوێیەکە سەرەتا تەواو دەکرێتەوە و پاشان شوێنی کۆنەکە دەگرێتەوە: هیچ ساتێکی بەتاڵ نابێت */
function put(s, url, wait) {
  if (s.url === url) return; s.url = url;
  if (s.on && s.drawn === s.m) {
    const e = new Image; e.alt = ''; e.decoding = 'sync'; e.src = url;
    e.decode().catch(() => {}).then(() => { if (s.url !== url) return; e.className = wait ? 'dish wait' : 'dish'; e.style.cssText = s.el.style.cssText; s.el.replaceWith(e); s.el = e });
  } else { s.drawn = s.m; s.el.src = url; s.el.classList.toggle('wait', wait) }
}
function paint(s) {
  const m = s.m; if (!m) return; const big = food(m), sm = small(m), again = () => { if (s.m === m) paint(s) };
  if (s.near && sharp.has(big)) return put(s, big, false);
  if (got.has(sm)) put(s, sm, false);
  else { put(s, PLATE, true); if (imagesOn) load(sm).then(ok => ok ? again() : s.m === m && put(s, PLATE, false)) }
  if (s.near && imagesOn) openImg(big).then(() => sharp.has(big) && again());
}
function assign(s, j, at) { s.m = itemAt(j); s.j = j; s.near = Math.abs(j - at) < 1.6; sizeSlot(s); paint(s) }

/* ڕەنگی پشتەوە: هەر ڕەنگێکی نوێ وەک بازنەیەک لەو شوێنەوە بڵاو دەبێتەوە کە خواردنەکەی لێوە دێت.
   هەر پەڕەیەک: base = ڕەنگی ئێستا، next = ڕەنگی خواردنی دواتر لە کاتی هەنگاوی ئاساییدا */
const sheets = [], spareSheets = [];
const reach = (x, y) => (Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24) / 120, soft = m => m * m * (3 - 2 * m);
const spot = (e, x, y) => { e.style.left = x - 120 + 'px'; e.style.top = y - 120 + 'px' };
function addSheet(bg, x, y, g = 0) {
  const c = spareSheets.pop() || { base: document.createElement('div'), next: document.createElement('div') };
  Object.assign(c, { g, x, y, lo: null }); c.base.style.cssText = c.next.style.cssText = ''; c.base.style.background = bg; spot(c.base, x, y); spot(c.next, stepX, stepY);
  sky.append(c.base, c.next); sheets.push(c); return c;
}
const dropSheets = () => { while (sheets.length > 1) { const c = sheets.shift(); c.base.style.display = c.next.style.display = 'none'; spareSheets.push(c) } };
/* هەموو جووڵەکان دەستبەجێ تەواو دەکات (گۆڕینی قەبارەی شاشە، گەڕانەوە لە لیستەکە، ئینترۆ) */
function calmDown() {
  while (away.length) dropRing(away.pop()); cam = camTo = ring.x; camV = 0;
  if (!sheets.length) addSheet('#d23614', 0, 0, 1); dropSheets();
  const c = sheets[0]; c.g = 1; c.x = stepX; c.y = stepY; c.lo = null; spot(c.base, stepX, stepY); spot(c.next, stepX, stepY);
}

/* ناو و نرخ */
const fits = new Map(), panels = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'pn'; txt.append(e); return e });
let side = 0;
const sizeIndex = m => Math.round(sizeR * (m.prices.length - 1));
function fillPanel(e, m) {
  e.innerHTML = `<h2 class="name">${esc(m.name[state.lang])}</h2><div class="price">${m.prices.length > 1
    ? m.prices.map((n, k) => `<button class="sz" data-k="${k}" aria-pressed="${k === sizeIndex(m)}"><span>${esc(m.labels[k][state.lang])}</span><strong>${money(n)}</strong></button>`).join('')
    : `<p class="one">${money(m.prices[0])} <small>${t('currency')}</small></p>`}</div>`;
  /* ناوی درێژ خۆی بچووک دەبێتەوە بۆ ئەوەی لە نێوان تیرەکان بمێنێتەوە. جارێک دەپێورێت و لەبیر دەکرێت */
  const h = e.firstChild, key = m.name[state.lang] + W; if (fits.has(key)) { h.style.fontSize = fits.get(key); return }
  const r = document.createRange(); r.selectNodeContents(h);
  const css = getComputedStyle(h), room = h.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), need = r.getBoundingClientRect().width;
  if (room > 0 && need > room) h.style.fontSize = Math.max(16, Math.floor(parseFloat(css.fontSize) * room / need * 10) / 10) + 'px';
  if (room > 0) fits.set(key, h.style.fontSize);
}
function show(j) {
  if (j === shown) return;
  const m = itemAt(j); shown = j;
  panels[side].classList.remove('on'); side ^= 1; fillPanel(panels[side], m); panels[side].classList.add('on');
  stage.style.setProperty('--fg', m.fg); stage.style.setProperty('--bg', m.bg); stage.dataset.ink = m.fg === '#ffffff' ? 'light' : 'dark';
  if (m.cat !== marked) markTab(tabs, marked = m.cat);
  if (!state.busy && scrollY < H / 2) themeColor.content = m.bg;
}
function refreshStage() {
  fits.clear(); $('#all b').textContent = N;
  const on = marked = shown === null ? 0 : itemAt(shown).cat;
  tabs.className = CATS.length > 3 ? 'many' : '';
  tabs.innerHTML = CATS.map((c, i) => `<button data-cat="${i}" aria-current="${i === on}"><i>${state.ready ? ITEMS.filter(m => m.cat === i).slice(0, 3).map(m => `<img class="wait" data-i="${ITEMS.indexOf(m)}" src="${PLATE}" alt="" decoding="async">`).join('') : ''}</i><span>${esc(c.name[state.lang])}</span></button>`).join('');
  for (const i of tabs.querySelectorAll('img')) fill(i, ITEMS[i.dataset.i]);
  if (shown !== null) fillPanel(panels[side], itemAt(shown));
}

function renderRing(R, p) {
  const c = Math.round(p), q = 1 - enter, E = 1 - q * q * q * q, off = R.x - cam, dir = sgn(), dx = wide ? 0 : dir * off * travel, dy = wide ? off * travel : 0;
  for (let k = 0; k < POOL; k++) { const s = R.slots[k], j = c - 4 + mod(k - (c - 4), POOL); if (s.j !== j || s.m !== itemAt(j)) assign(s, j, p) }
  R.seen = false;
  for (const s of R.slots) {
    const d = s.m, o = s.j - p, far = Math.abs(o), w = S * d.scale, W2 = w * PAD / 2;
    /* لە دوورترین خاڵی پشتەوە خواردنێک دەچێت و یەکێکی تر دێت: بچووک دەبێتەوە و گەورە دەبێتەوە، نەک کاڵ بێتەوە */
    const depth = soft(Math.max(0, Math.min(1, (3.5 - far) * 5)));
    if (s.near ? far > 2.1 : far < 1.6) { s.near = !s.near; paint(s) }
    const near = Math.max(0, 1 - far), back = Math.min(1, Math.max(0, far - 1));
    const k = seat(seatS, o) * depth * (1 + (d.kind === 'round' ? 0 : .11) * back) * (d.prices.length > 1 ? 1 + (scaleNow - 1) * near : 1) * (.88 + .12 * E);
    s.x = cx + dir * seat(seatX, o) * E + dx; s.y = cy + seat(seatY, o) * E + dy; s.r = w * k / 2;
    const m = s.r * 1.3 + 40, on = depth > .01 && s.x > -m && s.x < W + m && s.y > -m && s.y < H + m;      // ئەوەی لە دەرەوەی شاشەیە هیچ کارێک دروست ناکات
    if (s.on !== on) { s.on = on; s.el.style.visibility = on ? '' : 'hidden' }
    if (!on) continue; R.seen = true;
    const z = 100 - Math.round(far * 20); if (z !== s.z) s.el.style.zIndex = s.z = z;
    const turn = d.kind === 'round' ? dir * (o * 103 + off * 120) - (1 - E) * 30 : -13 * dir * (Math.sin(Math.min(2, far) * Math.PI / 2) * Math.sign(o) + Math.max(-1, Math.min(1, off)) * .6);
    s.el.style.transform = `translate3d(${(s.x - W2).toFixed(1)}px,${(s.y - W2).toFixed(1)}px,0) scale(${k.toFixed(4)}) rotate(${turn.toFixed(1)}deg)`;
  }
}
function render() {
  if (!sheets.length) calmDown();
  if (hold !== null && Math.abs(p - hold) < .02) hold = null;
  const top = sheets[sheets.length - 1], lo = Math.floor(p + 1e-4), f = Math.max(0, p - lo);
  if (hold === null) {
    if (lo !== top.lo) { top.lo = lo; top.base.style.background = itemAt(lo).bg; top.next.style.background = itemAt(lo + 1).bg }
    top.next.style.transform = `scale(${(reach(stepX, stepY) * soft(Math.max(0, Math.min(1, (f - .05) / .85)))).toFixed(4)})`;
  }
  for (const c of sheets) c.base.style.transform = `scale(${(reach(c.x, c.y) * (1 - (1 - c.g) ** 2)).toFixed(4)})`;
  if (top.g >= 1) dropSheets();
  if (shown === null || top.g > .28) show(hold ?? Math.round(p));
  renderRing(ring, p); for (const R of away) renderRing(R, R.p);
  for (let k = away.length; k--;) if (!away[k].seen) dropRing(away.splice(k, 1)[0]);
}

/* بزوێنەر: تەنها کاتێک کار دەکات کە شتێک دەجووڵێت */
function tick(now) {
  if (paced < 80 && now > last) { paced++; slowSum += now - last; if (paced === 80 && slowSum / 80 > 26) lite = true }     // مۆبایلی خاو خۆی دەناسرێتەوە
  const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
  if (calm) { p = target; v = 0; cam = camTo; camV = 0; for (const c of sheets) c.g = 1; for (const R of away) R.p = R.target; scaleNow = scaleTo; enter = enterTo }
  else {
    const pull = (x, v, to) => { for (let k = 0; k < 4; k++) { const h = dt / 4; v += (SPRING * SPRING * (to - x) - DAMP * v) * h; x += v * h } return [x, v] };
    if (!drag?.on) [p, v] = pull(p, v, target);
    [cam, camV] = pull(cam, camV, camTo); for (const R of away) [R.p, R.v] = pull(R.p, R.v, R.target);
    for (const c of sheets) c.g = Math.min(1, c.g + dt / .5);
    scaleNow += (scaleTo - scaleNow) * (1 - Math.pow(.88, dt * 60));
    if (enter < enterTo) enter = Math.min(1, enter + dt / enterTime);
  }
  const rest = !drag?.on && Math.abs(target - p) < .0006 && Math.abs(v) < .01 && Math.abs(scaleTo - scaleNow) < .001 && enter >= enterTo && Math.abs(camTo - cam) < .0004 && Math.abs(camV) < .01 && sheets.every(c => c.g >= 1);
  if (rest) { p = target = Math.round(target); v = 0; scaleNow = scaleTo; cam = camTo; camV = 0; while (away.length) dropRing(away.pop()) }
  render(); if (rest) running = false; else requestAnimationFrame(tick);
}
function wake() { if (!running) { running = true; last = performance.now() - 16; requestAnimationFrame(tick) } }
const nearest = i => { const c = Math.round(p), d = mod(i - c, N); return c + (d > N / 2 ? d - N : d) };
const aimed = () => hold ?? Math.round(target);
/* سووڕانی هەمان بازنە. ئەگەر زیاتر لە یەک هەنگاو بێت، ڕەنگ و ناو ڕاستەوخۆ دەبنە هی خواردنە نوێیەکە، نەک هی ناوەڕاستەکان */
function aim(to, x = stepX, y = stepY) {
  order++; if (hold === null ? Math.abs(to - Math.round(p)) > 1 : to !== hold) { hold = to; addSheet(itemAt(to).bg, x, y) }
  target = to; wake();
}
const step = k => { order++; if (hold !== null) return aim(hold + k); target = Math.round(target) + k; wake() };
const jump = i => { order++; hold = null; calmDown(); p = target = nearest(i); v = 0; render() };
/* بۆ بەشێکی تر: هەموو بازنەکە پێکەوە دەگۆڕدرێت. سەرەتا وێنەکان دەکرێنەوە (زۆرجار پێشتر ئامادەن)، پاشان دەجووڵێت */
async function goTo(i) {
  const at = aimed(), d = nearest(i) - Math.round(p); if (mod(at, N) === i) return aim(at);
  if (Math.abs(d) <= 1 && hold === null) return aim(nearest(i));
  const mine = ++order; markTab(tabs, marked = ITEMS[i].cat);
  await Promise.race([prepare(i), new Promise(r => setTimeout(r, 120))]); if (mine !== order) return;
  const side = i > mod(at, N) ? 1 : -1; drag = null; rail.classList.remove('drag');
  Object.assign(ring, { p, v, target }); if (ring.seen) away.push(ring); else dropRing(ring);
  const xs = away.map(R => R.x);
  ring = spareRings.pop() || makeRing(); ring.el.style.display = ''; slots = ring.slots;
  ring.x = camTo = xs.length ? (side > 0 ? Math.max(...xs) : Math.min(...xs)) + side : cam + side;
  p = target = i; v = 0; hold = null;
  wide ? addSheet(ITEMS[i].bg, cx, side > 0 ? H : 0) : addSheet(ITEMS[i].bg, sgn() * side > 0 ? W : 0, cy);
  render(); wake();
}
/* گەڕانەوە لە لیستەکەوە: دەستبەجێ، پاشان بازنەکە بە جوانی دەکرێتەوە */
function toStage(i) {
  scrollTo({ top: 0, behavior: 'instant' }); enter = calm ? 1 : 0; enterTo = 1; enterTime = .75; jump(i);
  if (!calm) for (const [k, q] of [txt, $('#nav'), $('#dock')].entries()) q.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  wake();
}

/* پەنجە و ماوس: خواردنەکە ڕاستەوخۆ بەدوای پەنجەدا دەڕوات */
const dir = () => state.rtl ? 1 : -1;
rail.addEventListener('pointerdown', e => { if (e.button || drag) return; drag = { id: e.pointerId, x: e.clientX, p, from: Math.round(target), on: false, log: [[e.timeStamp, e.clientX]] } });
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.on) { if (Math.abs(e.clientX - drag.x) < 5) return; Object.assign(drag, { on: true, x: e.clientX, p, from: Math.round(p) }); rail.classList.add('drag'); try { rail.setPointerCapture(drag.id) } catch {} }
  p = drag.p + (e.clientX - drag.x) / dragStep * dir(); v = 0;
  drag.log.push([e.timeStamp, e.clientX]); while (drag.log.length > 2 && e.timeStamp - drag.log[0][0] > 90) drag.log.shift();
  wake();
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; rail.classList.remove('drag');
  if (!d.on) { if (e.type === 'pointerup') tap(e); return }
  const a = d.log[0], b = d.log[d.log.length - 1], ms = b[0] - a[0];
  const speed = e.timeStamp - b[0] < 70 && ms > 8 ? (b[1] - a[1]) / ms * 1000 / dragStep * dir() : 0;
  let to = Math.round(p + speed * .09); if (to === d.from && Math.abs(p - d.from) > .16) to = d.from + Math.sign(p - d.from);
  v = Math.max(-5, Math.min(5, speed)); aim(Math.max(d.from - 1, Math.min(d.from + 1, to)));
}
addEventListener('pointerup', release); addEventListener('pointercancel', release);
function tap(e) {
  const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const hit = slots.filter(s => s.on && Math.hypot(x - s.x, y - s.y) < Math.max(s.r, 26)).sort((a, b) => b.z - a.z)[0];
  if (hit) aim(hit.j, hit.x, hit.y)
}
let wheelT;
rail.addEventListener('wheel', e => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault();
  target -= e.deltaX / dragStep * .8 * dir(); wake(); clearTimeout(wheelT); wheelT = setTimeout(() => aim(Math.round(target)), 90);
}, { passive: false });
rail.addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (s) { e.preventDefault(); step(s * dir()) } });
$('#next').onclick = () => step(1); $('#prev').onclick = () => step(-1);
$('#all').onclick = () => {
  scrollTo({ top: $('#menu').offsetTop, behavior: 'instant' });
  if (!calm) $('#menu .in').animate([{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
};
/* هەر کە پەنجە بەر بەشێک دەکەوێت، وێنەکانی ئامادە دەکرێن */
tabs.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) prepare(FIRST[b.dataset.cat]) });
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTo(FIRST[b.dataset.cat]) });
txt.addEventListener('click', e => {
  const b = e.target.closest('.sz'); if (!b) return; const m = itemAt(shown);
  sizeR = b.dataset.k / (m.prices.length - 1); scaleTo = .72 + .28 * sizeR;
  for (const q of panels[side].querySelectorAll('.sz')) q.setAttribute('aria-pressed', q === b);
  wake();
});
