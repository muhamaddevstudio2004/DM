/* ڕیزی بارکردن: سەرەتا ڤیدیۆی ئینترۆ، پاشان خواردنەکانی پێشەوە، پاشان هەموو وێنەکانی لیستەکە، لە کۆتاییدا بەرگرەکە.
   هەموو ئەمانە لە کاتی ئینترۆدا ڕوودەدەن، بۆیە کە کڕیار دەگاتە لیستەکە وێنەکان ئامادەن. */
function fetchImages(urls, lanes = 6) {
  const list = [...new Set(urls)]; let i = 0;
  const lane = async () => { while (i < list.length) { const m = new Image; m.src = list[i++]; held.push(m); await m.decode().catch(() => {}) } };
  return Promise.all(Array.from({ length: lanes }, lane));
}
const videoReady = new Promise(done => {
  if (calm || video.readyState >= 4) return done();
  for (const e of ['canplaythrough', 'error']) video.addEventListener(e, done, { once: true });
  setTimeout(done, 1800);                            // ئینتەرنێتی خاو چاوەڕێی ڤیدیۆکە ناکات
});
let preloading = false;
async function preloadAll() {
  if (preloading) return; preloading = true;
  showFoodImages();
  await fetchImages([...ITEMS.map(thumb), 'img/brand/tiktok.webp']);
  slots.forEach(sharpen);
  loadBurger();
  if (ITEMS.length <= 40) fetchImages(ITEMS.map(food), 2);
}
videoReady.then(preloadAll);
/* هەندێک مۆبایل (Low Power Mode) ڤیدیۆ خۆکار لێنادەن: بە یەکەم دەستلێدان دەست پێدەکات */
addEventListener('pointerdown', () => { if (state.busy && !leaving && video.paused && !calm) video.play().catch(() => {}) });
document.addEventListener('visibilitychange', () => { if (!document.hidden && state.busy && !leaving && !calm) video.play().catch(() => {}) });
