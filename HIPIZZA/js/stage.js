/* شانۆ: خواردنێک لە ناوەڕاست، و یەکێک لە ڕاست و یەکێک لە چەپ کە کەمێک لێڵن و نیوەیان لە دەرەوەی شاشەیە.
   هەر ڕیزێک تەنها 5 شوێنی هەیە و بەکاردەهێنرێنەوە، بۆیە 7 خواردن یان 200 خواردن هەمان خێرایی هەیە.
   بۆ خواردنی دوور (گۆڕینی بەش) ڕیزێکی نوێی تەواو، بە دراوسێ ڕاستەقینەکانیەوە، دێتە ژوورەوە و کۆنەکە دەڕواتە دەرەوە؛
   واتە هەرگیز هیچ خواردنێک بە تەنیا و درەنگ دەرناکەوێت. */
const stage = $('#stage'), rail = $('#rail'), info = $('#info'), txt = $('#txt'), tabs = $('#tabs');
const sky = $('#sky');
const scene = $('#scene'), pattern = $('#pattern');
const PAD = 1.36;                                   // وێنەکە سێبەری تێدایە، بۆیە کەمێک لە خواردنەکە گەورەترە
const N = ITEMS.length, POOL = 5, SIDE = .58, LIFT = .13, SPRING = 10.5, DAMP = 20;
const mod = (n, m) => ((n % m) + m) % m;
const itemAt = j => ITEMS[mod(j, N)];

/* هەر خواردنێک دوو وێنەیە لەسەر یەک: soft = لێڵ (پێشتر دروستکراوە، بۆیە هیچ blur ـێک بە زیندوویی حیساب ناکرێت) و clear = ڕوون */
function makeRing() {
  const el = document.createElement('div'); scene.append(el);
  const img = () => Object.assign(new Image, { alt: '', decoding: 'sync' });
  return { el, x: 0, seen: true, slots: Array.from({ length: POOL }, () => {
    const s = { el: document.createElement('div'), soft: { el: img() }, clear: { el: img() }, j: null, x: 0, y: 0, r: 0, z: -1, on: false, sight: 0 };
    s.el.className = 'dish'; s.el.style.visibility = 'hidden'; s.el.append(s.soft.el, s.clear.el); el.append(s.el); return s;
  }) };
}
let ring = makeRing(), slots = ring.slots;          // ئەوەی ئێستا لەبەردەستە
const away = [], spareRings = [];                   // ئەوانەی دەڕۆنە دەرەوە، و ئەوانەی ئامادەن بۆ بەکارهێنانەوە
let cam = 0, camV = 0, camTo = 0;                   // کامێراکە لە نێوان بازنەکاندا دەجووڵێت
const dropRing = R => { R.el.style.display = 'none'; spareRings.push(R) };

let W, H, S, room = 0, cx = 0, cy = 0, gap = 0, dragStep, wide = false, travel = 1;
let p = 0, v = 0, target = 0, shown = null, marked = -1, anchor = 0, order = 0, running = false, last = 0, drag = null;
let paced = 0, slowSum = 0;
let sizeR = 1, scaleNow = 1, scaleTo = 1;          // قەبارەی هەڵبژێردراو، لە 0 (بچووک) تا 1 (گەورە)
let enter = 0, enterTo = 0, enterTime = 1.15;                         // کردنەوەی بازنەکە دوای ئینترۆ

function layoutStage() {
  const w0 = W, h0 = H; W = stage.clientWidth; H = stage.clientHeight; wide = W / H >= 1;
  const from = stage.firstElementChild.offsetHeight, to = info.offsetTop + 6, tall = to - from;      // شوێنی خواردن: لە نێوان سەرەوە و ناوەکەدا
  S = wide ? Math.min(H * .7, W * .35) : Math.min(W * .8, tall / 1.04);
  cx = wide ? W * (state.rtl ? .29 : .71) : W / 2;
  cy = wide ? H * .54 : from + tall / 2;
  room = wide ? H * .78 : tall * .95;                                       // زۆرترین بەرزی بۆ قوتوو و بتڵ
  gap = wide ? Math.min(S * .62, W * .265 - S * SIDE / 2) : W * .5;      // دووری نێوان خواردنەکان
  travel = wide ? H * 1.15 : W * 1.16;
  dragStep = Math.max(150, Math.min(300, gap));
  for (const R of [ring, ...away]) for (const s of R.slots) if (s.j !== null) sizeSlot(s);
  if (W !== w0 || H !== h0) calmDown();
  pattern.style.setProperty('--x', cx + 'px'); pattern.style.setProperty('--y', cy + 'px'); pattern.style.setProperty('--r', S * .91 + 'px');
}
const sgn = () => state.rtl ? -1 : 1;
const sizeOf = m => (m.tall ? Math.min(S * 1.3, room) : S) * m.scale;
const sizeSlot = s => s.el.style.width = s.el.style.height = sizeOf(s.m) * PAD + 'px';

/* وێنەی هەر شوێنێک: نیشانەی چاوەڕوانی، پاشان بچووک، پاشان گەورە کە نزیک دەبێتەوە */
const soft = m => `img/food/soft/${file(m)}.webp`;
let rich = false;                                  // لە هێڵی خاودا سەرەتا تەنها خواردنی ناوەڕاست وێنەی گەورەی بۆ دێت
const bigFrom = () => rich ? 1.6 : .6;
let imagesOn = false;                               // دوای ڤیدیۆکە دەست پێدەکات (preload.js)
function showFoodImages() { if (!imagesOn) { imagesOn = true; slots.forEach(paint) } }
const sharp = new Set();                            // ئەو وێنانەی کراونەتەوە و دەستبەجێ دەردەکەون
const openImg = u => load(u).then(ok => ok && kept.get(u).decode().catch(() => {}).then(() => sharp.add(u)));
/* پێش گۆڕین: هەر سێ خواردنەکەی شوێنی نوێ پێکەوە ئامادە دەکات */
const prepare = i => imagesOn ? Promise.all([0, 1, -1].map(k => { const m = itemAt(i + k); return Promise.all([openImg(soft(m)), openImg(small(m)), openImg(food(m))]) })) : Promise.resolve();
/* ئەگەر خواردنەکە لەسەر شاشەیە، وێنە نوێیەکە سەرەتا تەواو دەکرێتەوە و پاشان شوێنی کۆنەکە دەگرێتەوە: هیچ ساتێکی بەتاڵ نابێت */
function put(s, l, url, wait) {
  if (l.url === url) return; l.url = url;
  if (s.on && l.drawn === s.m) {
    const e = new Image; e.alt = ''; e.decoding = 'sync'; e.src = url;
    e.decode().catch(() => {}).then(() => { if (l.url !== url) return; e.className = wait ? 'wait' : ''; e.style.cssText = l.el.style.cssText; l.el.replaceWith(e); l.el = e });
  } else { l.drawn = s.m; l.el.src = url; l.el.classList.toggle('wait', wait) }
}
function paint(s) {
  const m = s.m; if (!m) return; const big = food(m), sm = small(m), low = soft(m), again = ok => { if (ok !== false && s.m === m) paint(s) };
  /* لێڵەکە زۆر بچووکە و یەکەم دێت؛ ئەگەر هێشتا نەهاتبوو نیشانەی چاوەڕوانی */
  if (got.has(low) || got.has(sm)) put(s, s.soft, got.has(low) ? low : sm, false);
  else { put(s, s.soft, PLATE, true); if (imagesOn) load(low).then(ok => ok ? again() : s.m === m && !got.has(sm) && put(s, s.soft, PLATE, false)) }
  const best = sharp.has(big) ? big : got.has(sm) ? sm : null, had = s.has; s.has = !!best;
  if (best) { put(s, s.clear, best, false); if (!had && s.on && s.sight && !calm) s.clear.el.animate([{ opacity: 0 }, { opacity: s.sight }], 260) }
  else if (imagesOn) load(sm).then(again);
  if (imagesOn && s.near && best !== big) openImg(big).then(() => sharp.has(big) && again());
  s.look = null; if (!running && s.on) sight(s);
}
/* تا خواردنەکە لە ناوەڕاست نزیکتر بێت ڕوونترە */
function sight(s) { const q = s.has ? s.sight : 0; if (q === s.look) return; s.look = q; const c = s.clear.el.style; c.opacity = q; c.visibility = q ? '' : 'hidden' }
function assign(s, j, p) { s.m = itemAt(j); s.j = j; s.has = false; s.near = Math.abs(j - p) < bigFrom(); sizeSlot(s); paint(s) }

/* ڕەنگی پشتەوە: هەر ڕەنگێکی نوێ وەک بازنەیەک لەو شوێنەوە بڵاو دەبێتەوە کە خواردنەکەی لێوە دێت.
   هەر پەڕەیەک: base = ڕەنگی ئێستا، next = ڕەنگی خواردنی دواتر لە کاتی هەنگاوی ئاساییدا */
const sheets = [], spareSheets = [];
const reach = (x, y) => (Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24) / 120, ease = m => { m = Math.max(0, Math.min(1, m)); return m * m * (3 - 2 * m) };
const spot = (e, x, y) => { e.style.left = x - 120 + 'px'; e.style.top = y - 120 + 'px' };
function addSheet(bg, x, y, g = 0) {
  const c = spareSheets.pop() || { base: document.createElement('div'), next: document.createElement('div') };
  Object.assign(c, { g, x, y, at: null }); c.base.style.cssText = c.next.style.cssText = ''; c.base.style.background = bg; spot(c.base, x, y);
  sky.append(c.base, c.next); sheets.push(c); return c;
}
const dropSheets = () => { while (sheets.length > 1) { const c = sheets.shift(); c.base.style.display = c.next.style.display = 'none'; spareSheets.push(c) } };
/* هەموو جووڵەکان دەستبەجێ تەواو دەکات (گۆڕینی قەبارەی شاشە، گەڕانەوە لە لیستەکە، ئینترۆ) */
function calmDown() {
  while (away.length) dropRing(away.pop()); cam = camTo = ring.x; camV = 0;
  if (!sheets.length) addSheet('#d23614', 0, 0, 1); dropSheets();
  const c = sheets[0]; c.g = 1; c.x = cx; c.y = cy; c.at = null; spot(c.base, cx, cy);
}

/* ناو و نرخ */
const fits = new Map(), panels = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'pn'; txt.append(e); return e });
let side = 0;
const sizeIndex = m => Math.round(sizeR * (m.prices.length - 1));
function fillPanel(e, m) {
  e.innerHTML = `<h2 class="name">${esc(m.name[state.lang])}</h2><div class="price${m.prices.length > 1 ? ' seg' : ''}">${m.prices.length > 1
    ? '<i class="thumb"></i>' + m.prices.map((n, k) => `<button class="sz" data-k="${k}" aria-pressed="${k === sizeIndex(m)}"><span>${esc(m.labels[k][state.lang])}</span><strong>${money(n)}</strong></button>`).join('')
    : `<p class="one">${money(m.prices[0])} <small>${t('currency')}</small></p>`}</div>`;
  const q = e.lastChild.style; q.setProperty('--n', m.prices.length); q.setProperty('--k', sizeIndex(m));
  /* ناوی درێژ خۆی بچووک دەبێتەوە بۆ ئەوەی لە نێوان تیرەکان بمێنێتەوە. جارێک دەپێورێت و لەبیر دەکرێت */
  const h = e.firstChild, key = m.name[state.lang] + W, set = f => { h.style.fontSize = f.size; h.classList.toggle('duo', f.two) };
  if (fits.has(key)) return set(fits.get(key));
  const r = document.createRange(); r.selectNodeContents(h);
  const css = getComputedStyle(h), room = h.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), need = r.getBoundingClientRect().width;
  if (room <= 0) return;
  const px = parseFloat(css.fontSize), one = Math.min(px, px * room / need), two = one < px * .62;      // ناوی زۆر درێژ دەبێتە دوو دێڕ
  const f = { two, size: one < px ? Math.floor((two ? Math.min(px * .56, one * 1.75) : one) * 10) / 10 + 'px' : '' };
  set(f); fits.set(key, f);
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
  fits.clear(); $('#all small').textContent = `${N} ${t('allCount')}`;
  const on = marked = shown === null ? 0 : itemAt(shown).cat;
  tabs.className = CATS.length > 3 ? 'many' : '';
  tabs.innerHTML = CATS.map((c, i) => `<button data-cat="${i}" aria-current="${i === on}"><i>${state.ready ? ITEMS.filter(m => m.cat === i).slice(0, 1).map(m => `<img class="wait" data-i="${ITEMS.indexOf(m)}" src="${PLATE}" alt="" decoding="async">`).join('') : ''}</i><span>${esc(c.name[state.lang])}</span></button>`).join('');
  for (const i of tabs.querySelectorAll('img')) fill(i, ITEMS[i.dataset.i]);
  if (shown !== null) fillPanel(panels[side], itemAt(shown));
}

const fillRing = (R, p) => { const c = Math.round(p); for (let k = 0; k < POOL; k++) { const s = R.slots[k], j = c - 2 + mod(k - (c - 2), POOL); if (s.j !== j || s.m !== itemAt(j)) assign(s, j, p) } };
function renderRing(R, p) {
  const q = 1 - enter, E = 1 - q * q * q * q, off = R.x - cam, dir = sgn(), dx = wide ? 0 : dir * off * travel, dy = wide ? off * travel : 0;
  fillRing(R, p);
  R.seen = false;
  for (const s of R.slots) {
    const d = s.m, o = s.j - p, far = Math.abs(o), side = ease(far), w = sizeOf(d), W2 = w * PAD / 2;
    /* مۆبایل: خواردنی دواتر لە دەرەوەی شاشەوە دێت. شاشەی پان: لە پشت خواردنی ناوەڕاستەوە، چونکە نووسینەکە لە تەنیشتیەتی */
    const hide = wide ? ease((far - 1) / .85) : 0;
    const k = (1 - (1 - SIDE) * side) * (1 - hide) * (d.prices.length > 1 ? 1 + (scaleNow - 1) * (1 - side) : 1) * (.88 + .12 * E);
    s.x = cx + dir * gap * (wide ? Math.sign(o) * Math.min(1, far) * (1 - .8 * hide) : o) * E + dx; s.y = cy - LIFT * S * side * E + dy; s.r = w * k / 2;
    const m = s.r * 1.3 + 40, on = k > .02 && !(off && far > 1.45) && s.x > -m && s.x < W + m && s.y > -m && s.y < H + m;      // ئەوەی لە دەرەوەی شاشەیە هیچ کارێک دروست ناکات
    if (s.on !== on) { s.on = on; s.el.style.visibility = on ? '' : 'hidden'; if (!on) { s.sight = 0; s.clear.el.style.visibility = 'hidden'; s.look = 0 } }
    if (!on) continue; R.seen = true;
    if (!s.near && far < bigFrom()) { s.near = true; paint(s) }
    s.sight = +(1 - ease((far - .2) / .65)).toFixed(3); sight(s);
    const z = 100 - Math.round(far * 20); if (z !== s.z) s.el.style.zIndex = s.z = z;
    const turn = d.kind === 'round' ? dir * (o * 103 + off * 120) - (1 - E) * 30 : -9 * dir * (side * Math.sign(o) + Math.max(-1, Math.min(1, off)) * .6);
    s.el.style.transform = `translate3d(${(s.x - W2).toFixed(1)}px,${(s.y - W2).toFixed(1)}px,0) scale(${k.toFixed(4)}) rotate(${turn.toFixed(1)}deg)`;
  }
}
/* ڕەنگەکە هەمیشە لەو لایەوە بڵاو دەبێتەوە کە خواردنە نوێیەکەی لێوە دێت: ڕاست یان چەپ */
function paintSky() {
  const c = sheets[sheets.length - 1];
  if (p - anchor >= .96) anchor = Math.floor(p + .04); else if (p - anchor <= -.96) anchor = Math.ceil(p - .04);
  const f = p - anchor, to = f < 0 ? -1 : 1, key = anchor + '/' + to, x = cx + sgn() * to * gap, y = cy - LIFT * S;
  if (key !== c.at) { c.at = key; c.base.style.background = itemAt(anchor).bg; c.next.style.background = itemAt(anchor + to).bg; spot(c.next, x, y) }
  c.next.style.transform = `scale(${(reach(x, y) * ease((Math.abs(f) - .05) / .85)).toFixed(4)})`;
}
function render() {
  if (!sheets.length) calmDown();
  paintSky(); const top = sheets[sheets.length - 1];
  for (const c of sheets) c.base.style.transform = `scale(${(reach(c.x, c.y) * (1 - (1 - c.g) ** 2)).toFixed(4)})`;
  if (top.g >= 1) dropSheets();
  if (shown === null || top.g > .28) show(Math.round(p));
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
const aim = to => { order++; target = to; wake() };
const step = k => aim(Math.round(target) + k);
const jump = i => { order++; calmDown(); p = target = anchor = nearest(i); v = 0; render() };
/* بۆ بەشێکی تر: هەموو بازنەکە پێکەوە دەگۆڕدرێت. سەرەتا وێنەکان دەکرێنەوە (زۆرجار پێشتر ئامادەن)، پاشان دەجووڵێت */
async function goTo(i) {
  const at = Math.round(target), d = nearest(i) - Math.round(p); if (mod(at, N) === i) return aim(at);
  if (Math.abs(d) <= 1) return aim(nearest(i));
  const mine = ++order; markTab(tabs, marked = ITEMS[i].cat);
  const within = (job, ms) => Promise.race([job, new Promise(r => setTimeout(r, ms))]);
  await within(prepare(i), 120); if (mine !== order) return;
  /* ڕیزە نوێیەکە بە شاراوەیی دروست دەکرێت و وێنەکانی تەواو دەکرێنەوە، ئینجا دێتە ژوورەوە */
  const R = spareRings.pop() || makeRing(); R.el.style.display = '';
  for (const s of R.slots) { s.on = false; s.el.style.visibility = s.clear.el.style.visibility = 'hidden'; s.sight = s.look = 0 }
  fillRing(R, i);
  await within(Promise.all(R.slots.filter(s => Math.abs(s.j - i) < 2).flatMap(s => [s.soft, s.clear]).filter(l => l.el.src).map(l => l.el.decode().catch(() => {}))), 100);
  if (mine !== order) return dropRing(R);
  const side = i > mod(at, N) ? 1 : -1; drag = null; rail.classList.remove('drag');
  Object.assign(ring, { p, v, target }); if (ring.seen) away.push(ring); else dropRing(ring);
  const xs = away.map(R => R.x);
  ring = R; slots = ring.slots;
  ring.x = camTo = xs.length ? (side > 0 ? Math.max(...xs) : Math.min(...xs)) + side : cam + side;
  p = target = anchor = i; v = 0;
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
  if (hit) aim(hit.j)
}
let wheelT;
rail.addEventListener('wheel', e => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault();
  target -= e.deltaX / dragStep * .8 * dir(); wake(); clearTimeout(wheelT); wheelT = setTimeout(() => aim(Math.round(target)), 90);
}, { passive: false });
rail.addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (s) { e.preventDefault(); step(s * dir()) } });
$('#next').onclick = () => step(1); $('#prev').onclick = () => step(-1);
/* هەموو مینۆ: پەردەیەک بە ڕەنگی لیستەکە لە دوگمەکەوە بەرز دەبێتەوە و لیستەکە دەکاتەوە */
let toList = false;
$('#all').onclick = async () => {
  if (toList) return; toList = true; let veil;
  try {
    if (!calm) {
      veil = document.createElement('div'); veil.id = 'veil'; document.body.append(veil);
      const y = Math.min(innerHeight, $('#all').getBoundingClientRect().top);
      await veil.animate([{ transform: `translateY(${wide ? innerHeight : y}px)`, opacity: wide ? 1 : 0 }, { opacity: 1, offset: .18 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' }).finished;
    }
    scrollTo({ top: $('#menu').offsetTop, behavior: 'instant' });
    if (!calm) $('#menu .in').animate([{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' });
  } finally { veil?.remove(); toList = false }
};
/* هەر کە پەنجە بەر بەشێک دەکەوێت، وێنەکانی ئامادە دەکرێن */
tabs.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) prepare(FIRST[b.dataset.cat]) });
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTo(FIRST[b.dataset.cat]) });
txt.addEventListener('click', e => {
  const b = e.target.closest('.sz'); if (!b) return; const m = itemAt(shown);
  sizeR = b.dataset.k / (m.prices.length - 1); scaleTo = .72 + .28 * sizeR;
  for (const q of panels[side].querySelectorAll('.sz')) q.setAttribute('aria-pressed', q === b);
  panels[side].querySelector('.price').style.setProperty('--k', b.dataset.k);
  wake();
});
