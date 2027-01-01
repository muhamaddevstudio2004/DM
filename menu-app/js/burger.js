/* بەرگرەکە بە سکرۆڵ دەکرێتەوە: 41 وێنە لەسەر canvas.
   تەنها چەند وێنەیەکی نزیک لە بیرگەدا دەکرێنەوە، و تەنها لە کاتی سکرۆڵدا کار دەکات. */
const burger = $('#open'), box = $('#box'), canvas = $('#box canvas'), ctx = canvas.getContext('2d', { alpha: false }), FILM = lookOf(DATA.options), FRAMES = FILM.scroll ? DATA.options.frames : FILMS[FILM.media] || 41;      // هی خۆی، یان ئامادەی ستایلەکە، یان بەرگرەکە
const frameURL = i => (FILM.scroll ? PUBLIC + 'menu/' + FILM.scroll : ENGINE + (FILM.media ? `media/${FILM.media}/frames-${FRAMES}` : 'img/burger')) + `/${String(i).padStart(2, '0')}.webp`;
if (FILM.scroll || FILM.media) { canvas.width = 720; canvas.height = 1280 }
const files = [], ready = new Map(), opening = new Set();
let asked = false, frameNow = -1, burgerNear = false, burgerTop = 0, burgerLen = 1, pos = 0, scrubbing = false;
const every = () => lite ? 2 : 1;                   // لە مۆبایلی لاوازدا نیوەی وێنەکان بەسە
box.classList.add('wait'); burger.classList.toggle('own', !!FILM.scroll);
function measureBurger() { if (!BURGER) return; burgerTop = burger.offsetTop; burgerLen = burger.offsetHeight - innerHeight; nearBurger() }
async function blob(u) {
  for (let n = 0; n < 5; n++) { try { const r = await fetch(u); if (r.ok) return await r.blob(); if (r.status === 404) return } catch {} await new Promise(r => setTimeout(r, 700 * 2 ** n)) }
}
async function loadBurger() {
  if (asked || !BURGER) return; asked = true;
  const order = [0, FRAMES - 1]; for (let s = 8; s >= every(); s /= 2) for (let i = 0; i < FRAMES; i += s) if (!order.includes(i)) order.push(i);
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (order.length) { const i = order.shift(), u = frameURL(i); const b = await blob(u); if (b) { files[i] = b; wakeBurger() } else if (!files.length && !navigator.onLine && scrollY < burgerTop - innerHeight) { burger.hidden = true; fit() } }
  }));
}
/* کردنەوەی وێنەکە لە دەرەوەی ڕیزی سەرەکی، بۆ ئەوەی سکرۆڵ نەوەستێت */
function openFrame(i) {
  if (!files[i] || ready.has(i) || opening.has(i)) return; opening.add(i);
  const done = b => { opening.delete(i); ready.set(i, b); if (ready.size > 12) { const far = [...ready.keys()].sort((a, b) => Math.abs(b - want()) - Math.abs(a - want()))[0]; ready.get(far).close?.(); ready.delete(far) } wakeBurger() };
  const viaImage = () => new Promise((ok, no) => { const m = new Image, u = URL.createObjectURL(files[i]); m.onload = () => { URL.revokeObjectURL(u); ok(m) }; m.onerror = no; m.src = u });
  (window.createImageBitmap ? createImageBitmap(files[i]).catch(viaImage) : viaImage()).then(done, () => opening.delete(i));
}
const want = () => Math.round(pos * (FRAMES - 1));
const closest = (has, i) => { let b = -1; for (const j of has) if (b < 0 || Math.abs(j - i) < Math.abs(b - i)) b = j; return b };
function wakeBurger() { if (!scrubbing && burgerNear) { scrubbing = true; requestAnimationFrame(scrub) } }
function scrub() {
  if (!burgerNear) { scrubbing = false; return }
  const to = calm ? 1 : Math.max(0, Math.min(1, ((scrollY - burgerTop) / burgerLen - .03) / .8)); pos = calm ? 1 : pos + (to - pos) * .2;
  const i = want(), have = Object.keys(files).map(Number), best = closest(have, i);
  if (best >= 0) { openFrame(best); const d = Math.sign(to - pos) * every(); for (const k of [1, 2]) openFrame(closest(have, i + d * k)) }
  const b = closest(ready.keys(), i);
  if (b >= 0 && b !== frameNow) { ctx.drawImage(ready.get(b), 0, 0, canvas.width, canvas.height); frameNow = b; box.classList.remove('wait') }
  if (Math.abs(to - pos) < .001 && (best < 0 || frameNow === best)) { scrubbing = false; return }
  requestAnimationFrame(scrub);
}
function nearBurger() {
  if (!BURGER) return;
  burgerNear = scrollY > burgerTop - innerHeight * 1.2 && scrollY < burgerTop + burgerLen + innerHeight * 1.2;
  if (burgerNear) { if (scrollY > 30) loadBurger(); wakeBurger() }
  else if (ready.size) { for (const b of ready.values()) b.close?.(); ready.clear(); frameNow = -1 }
}
/* ڕەنگی هێڵی سەرەوەی مۆبایل لەگەڵ بەشەکە دەگۆڕێت */
addEventListener('scroll', () => {
  nearBurger();
  if (state.busy) return; const y = scrollY;
  const c = y < H / 2 ? itemAt(shown).bg : BURGER && y < burgerTop + burgerLen + innerHeight * .5 ? '#0e0805' : y < tiktokTop - 9 ? COLORS[1] : NIGHT;
  tintTop(c);
}, { passive: true });
