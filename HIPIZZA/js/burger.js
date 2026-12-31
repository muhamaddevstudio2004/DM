/* بەرگرەکە بە سکرۆڵ دەکرێتەوە: 41 وێنە لەسەر canvas، تەنها کاتێک نزیک دەبیت بار دەکرێن */
const burger = $('#open'), canvas = $('#box canvas'), ctx = canvas.getContext('2d'), FRAMES = 41, frames = [];
let asked = false, frameNow = -1, burgerNear = false, burgerTop = 0, burgerLen = 1, pos = 0;
function measureBurger() { burgerTop = burger.offsetTop; burgerLen = burger.offsetHeight - innerHeight; nearBurger() }
function loadBurger() {
  if (asked) return; asked = true;
  const order = [0, FRAMES - 1]; for (let s = 8; s >= 1; s /= 2) for (let i = 0; i < FRAMES; i += s) if (!order.includes(i)) order.push(i);
  let k = 0; const next = () => { if (k >= FRAMES) return; const i = order[k++], m = new Image; m.onload = () => { frames[i] = m; frameNow = -1; wakeBurger(); next() }; m.onerror = next; m.src = `img/burger/${String(i).padStart(2, '0')}.webp` };
  for (let i = 0; i < 6; i++) next();
}
let scrubbing = false;                              // تەنها لە کاتی سکرۆڵدا کار دەکات، بۆ پاراستنی باتری
function wakeBurger() { if (!scrubbing && burgerNear) { scrubbing = true; requestAnimationFrame(scrub) } }
function scrub() {
  if (!burgerNear) { scrubbing = false; return }
  const to = calm ? 1 : Math.max(0, Math.min(1, ((scrollY - burgerTop) / burgerLen - .03) / .8)); pos = calm ? 1 : pos + (to - pos) * .2;
  const i = Math.round(pos * (FRAMES - 1));
  if (i !== frameNow) { let b = -1; for (let j = 0; j < FRAMES; j++) if (frames[j] && (b < 0 || Math.abs(j - i) < Math.abs(b - i))) b = j; if (b >= 0) { ctx.drawImage(frames[b], 0, 0); frameNow = i } }
  if (Math.abs(to - pos) < .001 && frameNow === i && frames[i]) { scrubbing = false; return }
  requestAnimationFrame(scrub);
}
function nearBurger() { burgerNear = scrollY > burgerTop - innerHeight * 1.7 && scrollY < burgerTop + burgerLen + innerHeight * 1.7; if (burgerNear) wakeBurger() }
/* ڕەنگی هێڵی سەرەوەی مۆبایل لەگەڵ بەشەکە دەگۆڕێت */
addEventListener('scroll', () => {
  nearBurger();
  if (state.busy) return; const y = scrollY;
  const c = y < H / 2 ? itemAt(shown).bg : y < burgerTop + burgerLen + innerHeight * .5 ? '#0e0805' : y < $('#tiktok').offsetTop - 9 ? '#ffc21a' : '#120a07';
  if (themeColor.content !== c) themeColor.content = c;
}, { passive: true });
