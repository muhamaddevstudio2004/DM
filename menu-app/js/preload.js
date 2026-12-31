/* ڕیزی بارکردن، بەپێی خێرایی هێڵی ئینتەرنێت:
   1) ڤیدیۆی ئینترۆ  2) وێنەی لێڵ و بچووکی هەموو خواردنەکان  3) وێنەکانی لیست  4) وێنە گەورەکانی نزیک  5) بەرگرەکە  6) ئەوانی تر
   لە هێڵی خاودا هەنگاوی 5 و 6 دەوەستن تا بەڕاستی پێویست دەبن. */
async function loadAll(urls, lanes) {
  const q = [...new Set(urls)]; await Promise.all(Array.from({ length: lanes }, async () => { while (q.length) await load(q.shift()) }));
}
const idle = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200));
const videoReady = new Promise(done => {
  if (calm || !VIDEO || video.readyState >= 4) return done();
  for (const e of ['canplaythrough', 'error']) video.addEventListener(e, done, { once: true });
  setTimeout(done, 1500);                            // ئینتەرنێتی خاو چاوەڕێی ڤیدیۆکە ناکات
});
videoReady.then(async () => {
  showFoodImages();
  const t0 = performance.now();
  await loadAll(ITEMS.map(soft), 6);
  await loadAll(ITEMS.map(small), 5);
  const slow = saver || performance.now() - t0 > 2500;
  await loadAll([...ITEMS.map(thumb), ...(place.tiktok ? [ENGINE + 'img/brand/tiktok.webp'] : [])], 4);
  rich = true; render();
  await loadAll([...FIRST, 1 % N, N - 1].map(i => food(ITEMS[i])), 2);
  if (slow) return;
  await idle(); loadBurger(); await idle();
  if (N <= 40) await loadAll(ITEMS.map(food), 1);
});

/* هەندێک مۆبایل (Low Power Mode) ڤیدیۆ خۆکار لێنادەن: بە یەکەم دەستلێدان دەست پێدەکات */
addEventListener('pointerdown', () => { if (state.busy && !leaving && video.paused && !calm) video.play().catch(() => {}) });
document.addEventListener('visibilitychange', () => { if (calm || !state.busy || leaving) return; if (document.hidden) video.pause(); else video.play().catch(() => {}) });

/* جاری دووەم دەستبەجێ دەکرێتەوە، تەنانەت بە هێڵی زۆر خراپیش (sw.js) */
{ const go = () => { try { if ((location.protocol === 'https:' || location.hostname === 'localhost') && top === self && !PREVIEW && !OPEN) navigator.serviceWorker?.register('sw.js').catch(() => {}) } catch {} }; document.readyState === 'complete' ? go() : addEventListener('load', go) }
