/* شانۆ: خواردنێک لە ناوەڕاست، و یەکێک لە ڕاست و یەکێک لە چەپ کە کەمێک لێڵن و نیوەیان لە دەرەوەی شاشەیە.
   تەنها 5 شوێن هەن و بەکاردەهێنرێنەوە، بۆیە 7 خواردن یان 200 خواردن هەمان خێرایی هەیە. */
const stage = $('#stage'), rail = $('#rail'), info = $('#info'), txt = $('#txt');
const sky = $('#sky');
const scene = $('#scene'), pattern = $('#pattern');
const PAD = 1.36;                                   // وێنەکە سێبەری تێدایە، بۆیە کەمێک لە خواردنەکە گەورەترە
const N = ITEMS.length, POOL = 5, SIDE = .58, LIFT = .13, SPRING = 10.5, DAMP = 20, FAST = 4.3;      // FAST: خێراترین ڕۆیشتن (خواردن لە چرکەیەکدا)، بۆیە سوایپی خێرا و دوگمە هەمان جووڵەیان هەیە
const mod = (n, m) => ((n % m) + m) % m;
const itemAt = j => ITEMS[mod(j, N)];

/* هەر خواردنێک دوو وێنەیە لەسەر یەک: soft = لێڵ (پێشتر دروستکراوە، بۆیە هیچ blur ـێک بە زیندوویی حیساب ناکرێت) و clear = ڕوون */
const img = () => Object.assign(new Image, { alt: '', decoding: 'sync' });
const slots = Array.from({ length: POOL }, () => {
  const s = { tag: Object.assign(document.createElement('b'), { className: 'sticker', hidden: true, dir: 'ltr' }), el: document.createElement('div'), soft: { el: img() }, clear: { el: img() }, j: null, x: 0, y: 0, r: 0, z: -1, on: false, sight: 0 };
  s.el.className = 'dish'; s.el.style.visibility = 'hidden'; s.el.append(s.soft.el, s.clear.el, s.tag); scene.append(s.el); return s;
});

let W, H, S, room = 0, cx = 0, cy = 0, gap = 0, dragStep, wide = false;
let p = 0, v = 0, target = 0, shown = null, anchor = 0, running = false, last = 0, drag = null;
let paced = 0, slowSum = 0;
const zoom = r => .86 + .26 * r;                   // گەورەیی خواردنەکە لەسەر شاشە بەپێی قەبارە
let sizeR = .5, scaleNow = zoom(.5), scaleTo = zoom(.5);      // قەبارەی هەڵبژێردراو: 0 بچووک، .5 ناوەند (خۆکار)، 1 گەورە
let enter = 0, enterTo = 0, enterTime = 1.15;                         // کردنەوەی بازنەکە دوای ئینترۆ

function layoutStage() {
  W = stage.clientWidth; H = stage.clientHeight; wide = W / H >= 1;
  const from = stage.firstElementChild.offsetHeight, to = info.offsetTop + 6 - (DEALS.length && !wide ? (W < 600 ? 30 : 46) : 0), tall = to - from;      // شوێنی خواردن: لە نێوان سەرەوە و ناوەکەدا
  S = wide ? Math.min(H * .7, W * .35) : Math.min(W * .8, tall / 1.14);
  cx = wide ? W * (state.rtl ? .29 : .71) : W / 2;
  cy = wide ? H * .54 : from + tall / 2;
  room = wide ? H * .78 : tall * .95;                                       // زۆرترین بەرزی بۆ قوتوو و بتڵ
  gap = wide ? Math.min(S * .62, W * .265 - S * SIDE / 2) : W * .5;      // دووری نێوان خواردنەکان
  dragStep = Math.max(150, Math.min(300, gap));
  for (const s of slots) if (s.j !== null) sizeSlot(s);
  skyKey = null;
  pattern.style.setProperty('--x', cx + 'px'); pattern.style.setProperty('--y', cy + 'px'); pattern.style.setProperty('--r', S * .91 + 'px'); drawRays();
}
/* تیشکی پشت ئۆفەر، بە نیو وردی: یەک وێنە، بێ ماسک */
let rays = null;
function drawRays() {
  if (!DEALS.length) return; if (!rays) { rays = document.createElement('canvas'); rays.id = 'rays'; scene.before(rays) }
  rays.width = W; rays.height = H; rays.style.width = W + 'px'; rays.style.height = H + 'px'; const x = rays.getContext('2d'), R = S * 1.14; x.fillStyle = 'rgba(255,255,255,.17)';
  for (let i = 0; i < 20; i++) { const a = (4 + i * 18 - 90) * Math.PI / 180; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a, a + Math.PI / 20); x.fill() }
  const g = x.createRadialGradient(cx, cy, R * .45, cx, cy, R); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, W, H);
}
const sgn = () => state.rtl ? -1 : 1;
const sizeOf = m => (m.tall ? Math.min(S * 1.3, room) : S) * m.scale;
const sizeSlot = s => { s.el.style.width = s.el.style.height = sizeOf(s.m) * PAD + 'px'; s.tag.style.fontSize = Math.min(S, room) * .062 + 'px' };
/* ستیکەری ئۆفەر، بە ڕەنگێک کە لە پشتەوەکەی جیا بێت */
function paintSticker(e, m) { const c = m.bg === COLORS[1] ? COLORS[0] : COLORS[1]; e.style.setProperty('--sb', c); e.style.setProperty('--sf', inkFor(c)); e.classList.toggle('word', !!m.pack) }
function setTag(s) { const m = s.m; s.tag.hidden = !m.deal; if (m.deal) { s.tag.innerHTML = `<span>${esc(m.deal.tag[state.lang])}</span>`; paintSticker(s.tag, m) } }

/* وێنەی هەر شوێنێک: نیشانەی چاوەڕوانی، پاشان بچووک، پاشان گەورە کە نزیک دەبێتەوە */
const soft = m => imageURL(m.img, 'b');
let rich = false;                                  // لە هێڵی خاودا سەرەتا تەنها خواردنی ناوەڕاست وێنەی گەورەی بۆ دێت
const bigFrom = () => rich ? 1.6 : .6;
let hold = true;                                    // لە هێڵی خاودا وێنەی گەورە چاوەڕێی بچووکەکان دەکات (preload.js)
let imagesOn = false;                               // دوای ڤیدیۆکە دەست پێدەکات (preload.js)
function showFoodImages() { if (!imagesOn) { imagesOn = true; slots.forEach(paint) } }
const sharp = new Set();                            // ئەو وێنانەی کراونەتەوە و دەستبەجێ دەردەکەون
const openImg = u => load(u).then(ok => ok && kept.get(u).decode().catch(() => {}).then(() => sharp.add(u)));
/* هەر کە پەنجە بەر خواردنێکی لیستەکە دەکەوێت، وێنەکانی ئامادە دەکرێن */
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
  if (imagesOn && !hold && s.near && best !== big) openImg(big).then(() => sharp.has(big) && again());
  s.look = null; if (!running && s.on) sight(s);
}
/* تا خواردنەکە لە ناوەڕاست نزیکتر بێت ڕوونترە */
function sight(s) { const q = s.has ? s.sight : 0; if (q === s.look) return; s.look = q; const c = s.clear.el.style; c.opacity = q; c.visibility = q ? '' : 'hidden'; if (s.m.deal) { s.tag.style.opacity = s.sight; s.tag.style.visibility = s.sight > .02 ? '' : 'hidden' } }
function assign(s, j) { s.m = itemAt(j); s.j = j; s.has = false; s.near = Math.abs(j - p) < bigFrom(); sizeSlot(s); setTag(s); paint(s) }

const ease = m => { m = Math.max(0, Math.min(1, m)); return m * m * (3 - 2 * m) };

/* ناو و نرخ */
const fits = new Map(), panels = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'pn'; txt.append(e); return e });
let side = 0;
const sizeIndex = m => Math.round(sizeR * (m.prices.length - 1));
function fillPanel(e, m) {
  const D = m.deal; e.innerHTML = `${D ? `<p class="till">${esc(sayDeal(D.save ? cheaper(D.save)[state.lang] : t('offer'), D.till[state.lang], state.lang))}</p>` : ''}<h2 class="name${m.inside ? ' with' : ''}"><span>${esc(m.name[state.lang])}</span>${m.inside ? `<small>${esc(m.inside[state.lang])}</small>` : ''}</h2><div class="price${m.prices.length > 1 ? ' seg' : ''}">${m.prices.length > 1
    ? '<i class="thumb"></i>' + m.prices.map((n, k) => `<button class="sz" data-k="${k}" aria-pressed="${k === sizeIndex(m)}"><span>${esc(m.labels[k][state.lang])}${D ? ` <s>${money(D.was[k])}</s>` : ''}</span><strong>${money(n)}</strong></button>`).join('')
    : `<p class="one">${D ? `<s>${money(D.was[0])}</s>` : ''}<span>${money(m.prices[0])}</span> <small>${t('currency')}</small></p>`}</div>`;
  const q = e.lastChild.style; q.setProperty('--n', m.prices.length); q.setProperty('--k', sizeIndex(m));
  /* ناوی درێژ خۆی بچووک دەبێتەوە بۆ ئەوەی لە نێوان تیرەکان بمێنێتەوە. جارێک دەپێورێت و لەبیر دەکرێت */
  const h = e.querySelector('.name'), key = m.name[state.lang] + W, set = f => { h.style.fontSize = f.size; h.classList.toggle('duo', f.two) };
  if (fits.has(key)) return set(fits.get(key));
  const r = document.createRange(); r.selectNodeContents(h.firstChild);
  const css = getComputedStyle(h), room = h.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), need = r.getBoundingClientRect().width;
  if (room <= 0) return;
  const px = parseFloat(css.fontSize), one = Math.min(px, px * room / need), two = one < px * .62;      // ناوی زۆر درێژ دەبێتە دوو دێڕ
  const f = { two, size: one < px ? Math.floor((two ? Math.min(px * .56, one * 1.75) : one) * 10) / 10 + 'px' : '' };
  set(f); fits.set(key, f);
}
/* پێوانی ناوەکان پێشتر، لە کاتی بێکاریدا: بۆ ئەوەی لە ناوەڕاستی سوایپدا هیچ پێوانێک نەکرێت */
async function warmNames() { for (const m of ITEMS) { if (running || state.busy) await new Promise(r => setTimeout(r, 400)); if (!fits.has(m.name[state.lang] + W)) fillPanel(panels[side ^ 1], m); await idle() } }
function show(j) {
  if (j === shown) return;
  const m = itemAt(j); shown = j;
  panels[side].classList.remove('on'); side ^= 1; fillPanel(panels[side], m); panels[side].classList.add('on');
  stage.style.setProperty('--fg', m.fg); stage.style.setProperty('--bg', m.bg); stage.dataset.ink = m.fg === '#ffffff' ? 'light' : 'dark'; stage.classList.toggle('dealing', !!m.deal);
  if (!state.busy && scrollY < H / 2) tintTop(m.bg);
  if (PICKS) endHint();
  looked(m);
}
function refreshStage() {
  fits.clear(); { const k = ITEMS.filter(m => m.deal).length; $('#all small').textContent = `${ITEMS.filter(m => !m.pack).length} ${t('allCount')}${k ? (state.rtl ? '، ' : ', ') + k + ' ' + (state.lang === 2 && k === 1 ? 'offer' : state.lang === 2 ? 'offers' : t('offer')) : ''}` } slots.forEach(s => s.m && setTag(s));
  if (shown !== null) fillPanel(panels[side], itemAt(shown));
}

/* ڕەنگەکە هەمیشە لەو لایەوە بڵاو دەبێتەوە کە خواردنە نوێیەکەی لێوە دێت: ڕاست یان چەپ */
/* هەر ڕەنگێک بازنەیەکی ئامادەی هەیە. پێشتر توخمێکی CSS بوو کە سافاری لە هەر فرەیمێکدا دووبارە دەیکێشایەوە: هۆکاری خاوی و گەرمبوون */
const drops = new Map(COLORS.map(c => { const e = document.createElement('canvas'); e.width = e.height = 720; const x = e.getContext('2d'); x.fillStyle = c; x.beginPath(); x.arc(360, 360, 357, 0, 7); x.fill(); sky.append(e); return [c, e] }));
let drop = null, skyKey = null;
function paintSky() {
  if (p - anchor >= .96) anchor = Math.floor(p + .04); else if (p - anchor <= -.96) anchor = Math.ceil(p - .04);
  const f = p - anchor, to = f < 0 ? -1 : 1, key = anchor + '/' + to + sgn(), x = cx + sgn() * to * gap, y = cy - LIFT * S;
  if (key !== skyKey) { skyKey = key; sky.style.background = itemAt(anchor).bg; const d = drops.get(itemAt(anchor + to).bg); if (drop && drop !== d) drop.style.visibility = ''; drop = d }
  const reach = (Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24) / 120;
  const k = reach * ease((Math.abs(f) - .05) / .85); drop.style.visibility = k > 0 ? 'visible' : ''; if (k > 0) drop.style.transform = `translate3d(${(x - 120).toFixed(1)}px,${(y - 120).toFixed(1)}px,0) scale(${k.toFixed(4)})`;
}
function render() {
  const c = Math.round(p), q = 1 - enter, E = 1 - q * q * q * q, dir = sgn();
  paintSky(); show(c);
  for (let k = 0; k < POOL; k++) { const s = slots[k], j = c - 2 + mod(k - (c - 2), POOL); if (s.j !== j || s.m !== itemAt(j)) assign(s, j) }
  for (const s of slots) {
    const d = s.m, o = s.j - p, far = Math.abs(o), side = ease(far), w = sizeOf(d), W2 = w * PAD / 2;
    /* مۆبایل: خواردنی دواتر لە دەرەوەی شاشەوە دێت. شاشەی پان: لە پشت خواردنی ناوەڕاستەوە، چونکە نووسینەکە لە تەنیشتیەتی */
    const hide = wide ? ease((far - 1) / .85) : 0;
    const k = (1 - (1 - SIDE) * side) * (1 - hide) * (d.prices.length > 1 ? 1 + (scaleNow - 1) * (1 - side) : 1) * (.88 + .12 * E);
    s.x = cx + dir * gap * (wide ? Math.sign(o) * Math.min(1, far) * (1 - .8 * hide) : o) * E; s.y = cy - LIFT * S * side * E; s.r = w * k / 2;
    const m = s.r * 1.3 + 40, on = k > .02 && s.x > -m && s.x < W + m && s.y > -m && s.y < H + m;      // ئەوەی لە دەرەوەی شاشەیە هیچ کارێک دروست ناکات
    if (s.on !== on) { s.on = on; s.el.style.visibility = on ? '' : 'hidden'; if (!on) { s.sight = 0; s.clear.el.style.visibility = 'hidden'; s.look = 0 } }
    if (!on) continue;
    if (!s.near && far < bigFrom()) { s.near = true; paint(s) }
    s.sight = +(1 - ease((far - .2) / .65)).toFixed(3); sight(s);
    const z = 100 - Math.round(far * 20); if (z !== s.z) s.el.style.zIndex = s.z = z;
    const turn = d.kind === 'round' ? dir * o * 103 - (1 - E) * 30 : -9 * dir * side * Math.sign(o);
    s.el.style.transform = `translate3d(${(s.x - W2).toFixed(1)}px,${(s.y - W2).toFixed(1)}px,0) scale(${k.toFixed(4)}) rotate(${turn.toFixed(1)}deg)`;
  }
}

/* بزوێنەر: تەنها کاتێک کار دەکات کە شتێک دەجووڵێت */
function tick(now) {
  if (paced < 80 && now > last) { paced++; slowSum += now - last; if (paced === 80 && slowSum / 80 > 26) lite = true }     // مۆبایلی خاو خۆی دەناسرێتەوە
  const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
  const goal = drag?.on ? drag.want : target;
  if (calm) { p = goal; v = 0; scaleNow = scaleTo; enter = enterTo }
  else {
    /* لەگەڵ پەنجەدا توندتر بەدوایدا دەڕوات، بەڵام هەرگیز باز نادات: هەموو گۆڕینێک لانیکەم نزیکەی 0.3 چرکە دەبینرێت */
    const w = drag?.on ? 24 : SPRING, z = drag?.on ? 46 : DAMP, top = FAST * Math.max(1, Math.abs(goal - p) * .85);
    for (let k = 0; k < 4; k++) { const h = dt / 4; v += (w * w * (goal - p) - z * v) * h; v = Math.max(-top, Math.min(top, v)); p += v * h }
    scaleNow += (scaleTo - scaleNow) * (1 - Math.pow(.88, dt * 60));
    if (enter < enterTo) enter = Math.min(1, enter + dt / enterTime);
  }
  const rest = Math.abs(goal - p) < .0006 && Math.abs(v) < .01 && Math.abs(scaleTo - scaleNow) < .001 && enter >= enterTo;
  if (rest) { if (!drag?.on) p = target = Math.round(target); v = 0; scaleNow = scaleTo }
  render(); if (rest) running = false; else requestAnimationFrame(tick);
}
function wake() { if (!running) { running = true; last = performance.now() - 16; requestAnimationFrame(tick) } }
const nearest = i => { const c = Math.round(p), d = mod(i - c, N); return c + (d > N / 2 ? d - N : d) };
const aim = to => { target = to; wake() };
const step = k => aim(Math.round(target) + k);
const jump = i => { p = target = anchor = nearest(i); v = 0; render() };
/* گەڕانەوە لە لیستەکەوە: خواردنەکان سەرەتا بە نەبینراوی ئامادە دەکرێن، پاشان شانۆکە دەکرێتەوە */
let visit = 0;
async function toStage(i) {
  const mine = ++visit; enter = enterTo = calm ? 1 : 0; enterTime = .75; jump(i);
  const pics = slots.filter(s => Math.abs(s.j - p) < 2).flatMap(s => [s.soft, s.clear]).filter(l => l.el.src).map(l => l.el.decode().catch(() => {}));
  await Promise.race([Promise.all(pics), new Promise(r => setTimeout(r, 120))]); if (mine !== visit) return;
  scrollTo({ top: 0, behavior: 'instant' }); enterTo = 1;
  if (!calm) for (const [k, q] of [txt, $('#nav'), $('#dock')].entries()) q.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  wake();
}

/* پەنجە و ماوس: خواردنەکە ڕاستەوخۆ بەدوای پەنجەدا دەڕوات */
const dir = () => state.rtl ? 1 : -1;
/* سوایپی لار: ئەگەر پەنجەکە تەنانەت بە لاریش بەرەو لایەک بچێت (هەتا نزیکەی 60 پلە)، مەبەستی گۆڕینی خواردنە، نەک سکرۆڵ.
   یەکەم جووڵە بڕیار دەدات، چونکە دوای ئەوە سافاری خۆی دەیبات */
let axis = null, tx = 0, ty = 0;
rail.addEventListener('touchstart', e => { axis = null; tx = e.touches[0].clientX; ty = e.touches[0].clientY }, { passive: true });
rail.addEventListener('touchmove', e => {
  if (e.touches.length > 1) return; const dx = Math.abs(e.touches[0].clientX - tx), dy = Math.abs(e.touches[0].clientY - ty);
  if (!axis && dx + dy > 0) axis = dx > dy * .55 ? 'x' : 'y';
  if (axis === 'x' && e.cancelable) e.preventDefault();
}, { passive: false });
rail.addEventListener('pointerdown', e => { if (e.button || drag) return; drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, from: Math.round(target), want: target, on: false, log: [[e.timeStamp, e.clientX]] } });
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x0; drag.log.push([e.timeStamp, e.clientX]); while (drag.log.length > 2 && e.timeStamp - drag.log[0][0] > 90) drag.log.shift();
  if (!drag.on) { if (Math.abs(dx) < 7) return; drag.on = true; rail.classList.add('drag'); try { rail.setPointerCapture(drag.id) } catch {} }
  drag.want = drag.from + Math.max(-1.12, Math.min(1.12, (dx - Math.sign(dx) * 7) / dragStep * dir())); wake();
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag, dx = e.clientX - d.x0, quick = e.timeStamp - d.t0 < 220 && Math.hypot(dx, e.clientY - d.y0) < 12; drag = null; rail.classList.remove('drag');
  if (!d.on || quick) { if (d.on) aim(d.from); if (e.type === 'pointerup') tap(e); return }
  /* کەمێک جووڵە بەسە: 20px، یان لێدانێکی خێرای بچووک. ئەگەر پەنجەکە گەڕایەوە، خواردنەکەش دەگەڕێتەوە */
  const a = d.log[0], b = d.log[d.log.length - 1], ms = b[0] - a[0], moved = (e.type === 'pointercancel' ? b[1] : e.clientX) - d.x0, speed = e.timeStamp - b[0] < 80 && ms > 6 ? (b[1] - a[1]) / ms : 0, mean = moved + speed * 110;
  aim(d.from + (Math.abs(mean) > 20 ? Math.sign(mean) * dir() : 0));
}
addEventListener('pointerup', release); addEventListener('pointercancel', release);
function hitAt(e) {
  const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  return slots.filter(s => s.on && Math.hypot(x - s.x, y - s.y) < Math.max(s.r, 26)).sort((a, b) => b.z - a.z)[0];
}
const beside = e => { const h = hitAt(e); return !!h && h.j !== Math.round(target) };
function tap(e) { const h = hitAt(e); if (h) aim(h.j) }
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
txt.addEventListener('click', e => {
  const b = e.target.closest('.sz'); if (!b) return; const m = itemAt(shown);
  sizeR = b.dataset.k / (m.prices.length - 1); scaleTo = zoom(sizeR);
  for (const q of panels[side].querySelectorAll('.sz')) q.setAttribute('aria-pressed', q === b);
  panels[side].querySelector('.price').style.setProperty('--k', b.dataset.k);
  if (picked(m.id)) { picks.find(q => q.id === m.id).s = +b.dataset.k; syncPicks() }
  wake();
});
