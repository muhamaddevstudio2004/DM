/* شانۆ: خواردنەکان لە بازنەیەکی بێ کۆتاییدا.
   تەنها 9 شوێن لە پەڕەکەدا هەن و بەکاردەهێنرێنەوە، بۆیە 7 خواردن یان 200 خواردن هەمان خێرایی هەیە،
   و تەنها وێنەی ئەوانەی نزیکن بار دەکرێت. */
const stage = $('#stage'), rail = $('#rail'), info = $('#info'), txt = $('#txt'), halo = $('#halo'), tabs = $('#tabs');
const layerA = $('#ca'), layerB = $('#cb'), pattern = [...$('#pattern').children]; let tile = 360;
const N = ITEMS.length, SEATS = 7, POOL = 9, SPRING = 10.5, DAMP = 20;
const mod = (n, m) => ((n % m) + m) % m;
let swap = null;                                    // لە بازدانی دووردا: خواردنە کۆنەکە بۆ ساتێک دەبێتە دراوسێی نوێیەکە
const itemAt = j => swap && j === swap.j ? swap.m : ITEMS[mod(j, N)];

const slots = Array.from({ length: POOL }, () => {
  const el = document.createElement('div'); el.className = 'dish';
  el.innerHTML = '<i></i><u><img class="sh" alt="" decoding="async"><b></b><img class="ph" alt="" decoding="async"></u>';
  $('#scene').append(el);
  const s = { el, spin: el.children[1], img: el.querySelector('.ph'), sh: el.querySelector('.sh'), base: el.querySelector('b'), j: null, x: 0, y: 0, r: 0, z: -1, on: true };
  /* سێبەری خۆکار: ڕێک لەژێر وێنەکە، بەپێی درێژی و پانی خۆی */
  s.img.onload = () => { const a = s.img.naturalWidth / s.img.naturalHeight, w = Math.min(1, a), h = Math.min(1, 1 / a); s.base.style.width = w * 92 + '%'; s.base.style.top = 50 + h * 49 + '%' };
  s.img.onerror = () => { if (!s.img.src.endsWith('plate.svg')) s.img.src = 'img/food/plate.svg' };
  return s;
});

let W, H, S, cx, cy, seatX, seatY, dragStep, bloom = 0;
const seatS = [1, .5, .235, .235, .235, .235, .5];
let p = 0, v = 0, target = 0, shown = null, colorAt = null, running = false, last = 0, drag = null;
let sizeR = 1, scaleNow = 1, scaleTo = 1;          // قەبارەی هەڵبژێردراو، لە 0 (بچووک) تا 1 (گەورە)
let enter = 0, enterTo = 0, enterTime = 1.15;                         // کردنەوەی بازنەکە دوای ئینترۆ

function layoutStage() {
  W = stage.clientWidth; H = stage.clientHeight;
  const head = stage.firstElementChild, wide = W / H >= 1, safe = parseFloat(getComputedStyle(head).paddingTop) - 14 || 0;
  const top = head.offsetHeight - safe, free = H - info.offsetHeight - safe;
  S = wide ? Math.min(H * .63, W * .36) : Math.min(W * .8, (free - top) / 1.42);
  cx = wide ? W * (state.rtl ? .3 : .7) : W / 2;
  cy = wide ? H * .585 : safe + top - 4 + S * .82 + Math.max(0, (free - top - S * 1.42) * .5);
  /* حەوت شوێن: یەک لە پێشەوە، دوو لە تەنیشت، چوار بە کەوانە لە پشتەوە */
  const a1 = wide ? Math.min(S * .5, W * .255 - S * .24) : W * .375, a2 = wide ? S * .53 : W * .378, a3 = a2 / 3;
  seatX = [0, a1, a2, a3, -a3, -a2, -a1];
  seatY = [0, -.1, -.565, -.69, -.69, -.565, -.1].map(n => n * S);
  /* ڕەنگی نوێ وەک بازنەیەک لە لای خواردنی داهاتووەوە بڵاو دەبێتەوە، نەک تێکەڵ بێت */
  const ox = cx + (state.rtl ? -1 : 1) * a1, oy = cy - S * .1; bloom = (Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 24) / 120;
  layerB.style.left = ox - 120 + 'px'; layerB.style.top = oy - 120 + 'px';
  dragStep = Math.max(150, Math.min(260, W * (wide ? .2 : .5)));
  for (const s of slots) if (s.j !== null) sizeSlot(s);
  tile = innerWidth >= 700 ? 440 : 360;
  halo.style.width = halo.style.height = S * 1.9 + 'px'; halo.style.transform = `translate(${cx - S * .95}px,${cy - S * .95}px)`;
}
const sizeSlot = s => s.el.style.width = s.el.style.height = S * itemAt(s.j).scale + 'px';

/* نەرمترین ڕێگا بەناو شوێنەکاندا (Catmull-Rom) */
function seat(A, o) {
  const k = Math.floor(o), f = o - k, a = A[mod(k - 1, SEATS)], b = A[mod(k, SEATS)], c = A[mod(k + 1, SEATS)], d = A[mod(k + 2, SEATS)];
  return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}

const ready = new Set();                            // ئەو وێنە گەورانەی کە بارکراون
function sharpen(s) {
  if (!s.low || s.asked) return; s.asked = true; const m = itemAt(s.j), i = new Image; i.src = food(m); held.push(i);
  i.decode().then(() => { ready.add(m.img); if (itemAt(s.j) === m) { s.low = false; s.img.src = food(m) } }).catch(() => {});
}
let imagesOn = false;                               // وێنەکان دوای ڤیدیۆکە بار دەکرێن (preload.js)
function showFoodImages() { if (imagesOn) return; imagesOn = true; for (const s of slots) if (s.j !== null) assign(s, s.j); if (shown !== null) for (const s of slots) s.el.classList.toggle('front', s.j === shown) }
function assign(s, j) {
  const m = itemAt(j); s.j = j; s.m = m;
  s.el.className = 'dish ' + m.kind + (j === shown ? ' front' : ''); sizeSlot(s); if (!imagesOn) return;
  /* دوورەکان بچووکن: سەرەتا وێنە بچووکەکە، پاشان کە نزیک بوونەوە گەورەکە */
  s.low = !ready.has(m.img) && Math.abs(j - p) > 1.4; s.asked = false;
  const url = s.low ? thumb(m) : food(m); if (s.img.getAttribute('src') !== url) s.img.src = url;
  if (m.kind === 'baked') s.sh.src = `img/food/shadow/${file(m)}.webp`;
}

/* ناو و نرخ */
const panels = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'pn'; txt.append(e); return e });
let side = 0;
const sizeIndex = m => Math.round(sizeR * (m.prices.length - 1));
function fillPanel(e, m) {
  e.innerHTML = `<h2 class="name">${esc(m.name[state.lang])}</h2><div class="price">${m.prices.length > 1
    ? m.prices.map((n, k) => `<button class="sz" data-k="${k}" aria-pressed="${k === sizeIndex(m)}"><span>${esc(m.labels[k][state.lang])}</span><strong>${money(n)}</strong></button>`).join('')
    : `<p class="one">${money(m.prices[0])} <small>${t('currency')}</small></p>`}</div>`;
  /* ناوی درێژ خۆی بچووک دەبێتەوە بۆ ئەوەی لە نێوان تیرەکان بمێنێتەوە */
  const h = e.firstChild, r = document.createRange(); r.selectNodeContents(h);
  const css = getComputedStyle(h), room = h.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), need = r.getBoundingClientRect().width;
  if (room > 0 && need > room) h.style.fontSize = Math.max(16, Math.floor(parseFloat(css.fontSize) * room / need * 10) / 10) + 'px';
}
function show(j) {
  if (j === shown) return;
  const m = itemAt(j), before = shown === null ? -1 : itemAt(shown).cat; shown = j;
  panels[side].classList.remove('on'); side ^= 1; fillPanel(panels[side], m); panels[side].classList.add('on');
  stage.style.setProperty('--fg', m.fg); stage.style.setProperty('--bg', m.bg); stage.dataset.ink = m.fg === '#ffffff' ? 'light' : 'dark';
  for (const s of slots) s.el.classList.toggle('front', s.j === j);
  if (m.cat !== before) markTab(tabs, m.cat);
  if (!state.busy && scrollY < H / 2) themeColor.content = m.bg;
}
function refreshStage() {
  $('#all b').textContent = N;
  const on = shown === null ? 0 : itemAt(shown).cat;
  tabs.className = CATS.length > 3 ? 'many' : '';
  tabs.innerHTML = CATS.map((c, i) => `<button data-cat="${i}" aria-current="${i === on}"><i>${state.ready ? ITEMS.filter(m => m.cat === i).slice(0, 3).map(m => `<img src="${thumb(m)}" alt="" decoding="sync">`).join('') : ''}</i><span>${esc(c.name[state.lang])}</span></button>`).join('');
  if (shown !== null) fillPanel(panels[side], itemAt(shown));
}

function render() {
  const c = Math.round(p), lo = Math.floor(p + 1e-4), f = Math.max(0, p - lo), q = 1 - enter, E = 1 - q * q * q * q;
  for (let k = 0; k < POOL; k++) { const s = slots[k], j = c - 4 + mod(k - (c - 4), POOL); if (s.j !== j || s.m !== itemAt(j)) assign(s, j) }
  show(c);
  if (lo !== colorAt) { colorAt = lo; layerA.style.background = itemAt(lo).bg; layerB.style.background = itemAt(lo + 1).bg }
  const m = Math.max(0, Math.min(1, (f - .05) / .85)); layerB.style.transform = `scale(${(bloom * m * m * (3 - 2 * m)).toFixed(4)})`;
  const shift = `translate3d(${(mod(p * 60, tile) * (state.rtl ? 1 : -1)).toFixed(2)}px,0,0)`; for (const e of pattern) e.style.transform = shift;   // نەخشەکە بە هێواشی لەگەڵ خواردنەکان دەڕوات
  for (const s of slots) {
    const d = itemAt(s.j), o = s.j - p, far = Math.abs(o), vis = Math.max(0, Math.min(1, (3.5 - far) * 2.4));
    if (s.on !== vis > 0) { s.on = vis > 0; s.el.style.visibility = s.on ? '' : 'hidden' }
    if (!s.on) { s.r = 0; continue }
    if (s.low && far < 1.9) sharpen(s);
    const near = Math.max(0, 1 - far), back = Math.min(1, Math.max(0, far - 1)), w = S * d.scale;
    if (s.vis !== vis) s.el.style.opacity = s.vis = vis;
    const k = seat(seatS, o) * (.6 + .4 * vis) * (1 + (d.kind === 'round' ? 0 : .11) * back) * (d.prices.length > 1 ? 1 + (scaleNow - 1) * near : 1) * (.88 + .12 * E);
    s.x = cx + (state.rtl ? -1 : 1) * seat(seatX, o) * E; s.y = cy + seat(seatY, o) * E; s.r = w * k / 2;
    const z = 100 - Math.round(far * 20); if (z !== s.z) s.el.style.zIndex = s.z = z;
    s.el.style.transform = `translate3d(${(s.x - w / 2).toFixed(2)}px,${(s.y - w / 2).toFixed(2)}px,0) scale(${k.toFixed(4)})`;
    s.spin.style.transform = `rotate(${(d.kind === 'round' ? o * 103 - (1 - E) * 30 : Math.sin(Math.min(2, far) * Math.PI / 2) * Math.sign(o) * (state.rtl ? 13 : -13)).toFixed(2)}deg)`;
  }
}

/* بزوێنەر: تەنها کاتێک کار دەکات کە شتێک دەجووڵێت */
function tick(now) {
  const dt = Math.min(.034, Math.max(.001, (now - last) / 1000)); last = now;
  if (calm) { p = target; v = 0; scaleNow = scaleTo; enter = enterTo }
  else {
    if (!drag?.on) for (let k = 0; k < 4; k++) { const h = dt / 4; v += (SPRING * SPRING * (target - p) - DAMP * v) * h; p += v * h }
    scaleNow += (scaleTo - scaleNow) * (1 - Math.pow(.88, dt * 60));
    if (enter < enterTo) enter = Math.min(1, enter + dt / enterTime);
  }
  const rest = !drag?.on && Math.abs(target - p) < .0006 && Math.abs(v) < .01 && Math.abs(scaleTo - scaleNow) < .001 && enter >= enterTo;
  if (rest) { p = target = Math.round(target); v = 0; scaleNow = scaleTo; if (swap) endSwap() }
  render(); if (rest) running = false; else requestAnimationFrame(tick);
}
function wake() { if (!running) { running = true; last = performance.now() - 16; requestAnimationFrame(tick) } }
const nearest = i => { const c = Math.round(p), d = mod(i - c, N); return c + (d > N / 2 ? d - N : d) };
const step = k => { target = Math.round(target) + k; wake() };
const fadeIn = (s, ms) => { if (!calm) s.el.animate([{ opacity: 0 }, { opacity: s.vis ?? 1 }], { duration: ms, easing: 'ease-out' }) };
const turn = by => { by = mod(by, POOL); if (by) slots.unshift(...slots.splice(POOL - by)) };      // هەمان توخم بۆ هەمان خواردن دەمێنێتەوە
function endSwap() {
  const j = swap.j;
  if (target === j) { const to = ITEMS.indexOf(swap.m); swap = null; turn(to - j); p = target = shown = to; colorAt = null; slots.forEach(s => s.el.classList.contains('front') || fadeIn(s, 350)) }
  else { swap = null; const s = slots.find(q => q.j === j); if (s) { assign(s, j); fadeIn(s, 350) } colorAt = null }
}
const jump = i => { swap = null; p = target = nearest(i); v = 0; render() };
/* بۆ شوێنی دوور: خواردنەکە ڕاستەوخۆ دێت، بەبێ تێپەڕین بە هەموو ڕەنگ و ناوەکانی ناوەڕاستدا */
function goAbs(to) {
  const c = Math.round(p), d = to - c; if (Math.abs(d) < 2) { target = to; return wake() }
  const base = to - Math.sign(d), out = itemAt(c);
  swap = { j: base, m: out }; turn(base - c); p += base - c; shown = base; target = to; v = 0; colorAt = null; render();
  for (const s of slots) if (s.j !== base) fadeIn(s, 420); else s.el.classList.add('front');
  wake();
}
const goTo = i => goAbs(nearest(i));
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
  target = Math.max(d.from - 1, Math.min(d.from + 1, to)); v = Math.max(-5, Math.min(5, speed)); wake();
}
addEventListener('pointerup', release); addEventListener('pointercancel', release);
function tap(e) {
  const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const hit = slots.filter(s => s.on && Math.hypot(x - s.x, y - s.y) < Math.max(s.r, 26)).sort((a, b) => b.z - a.z)[0];
  if (hit) goAbs(hit.j)
}
let wheelT;
rail.addEventListener('wheel', e => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault();
  target -= e.deltaX / dragStep * .8 * dir(); wake(); clearTimeout(wheelT); wheelT = setTimeout(() => { target = Math.round(target); wake() }, 90);
}, { passive: false });
rail.addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (s) { e.preventDefault(); step(s * dir()) } });
$('#next').onclick = () => step(1); $('#prev').onclick = () => step(-1);
$('#all').onclick = () => {
  scrollTo({ top: $('#menu').offsetTop, behavior: 'instant' });
  if (!calm) $('#menu .in').animate([{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
};
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTo(FIRST[b.dataset.cat]) });
txt.addEventListener('click', e => {
  const b = e.target.closest('.sz'); if (!b) return; const m = itemAt(shown);
  sizeR = b.dataset.k / (m.prices.length - 1); scaleTo = .72 + .28 * sizeR;
  for (const q of panels[side].querySelectorAll('.sz')) q.setAttribute('aria-pressed', q === b);
  wake();
});
