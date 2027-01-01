/* ڕیزی بارکردن، بەپێی خێرایی هێڵی ئینتەرنێت:
   1) وێنەی لێڵی خواردنی یەکەم و دوو تەنیشتەکەی (بچووکترین فایلەکان)  2) ڤیدیۆی ئینترۆ، ئەگەر page.js هێشتا دەستی پێ نەکردبوو  3) هەموو خواردنەکان، لە نزیکەوە بۆ دوور  4) وێنەکانی لیست  5) وێنە گەورەکانی نزیک  6) بەرگرەکە  7) ئەوانی تر
   لە هێڵی خاودا ڤیدیۆکە دەچێتە دوای 3، و هەنگاوی 6 و 7 دەوەستن تا بەڕاستی پێویست دەبن. */
async function loadAll(urls, lanes) {
  const q = [...new Set(urls)]; await Promise.all(Array.from({ length: lanes }, async () => { while (q.length) await load(q.shift()) }));
}
const idle = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200));
const NEAR = ITEMS.map((_, i) => ITEMS[mod(i % 2 ? (i + 1) / 2 : -i / 2, N)]);      // 0، 1، -1، 2، -2 …
const startVideo = () => { if (!waiting) return; waiting = false; if (state.busy && !leaving) pickVideo() };
(async () => {
  showFoodImages();
  const t0 = performance.now(); if (!saver && t0 < 3000) startVideo();      // ئەگەر page.js ڤیدیۆکەی نەدەزانی (لینکی زۆر نوێ)، لێرە دەست پێدەکات
  await loadAll(NEAR.slice(0, 3).map(soft), 3); await load(small(NEAR[0]));
  const slow = saver || t0 > 3000 || performance.now() - t0 > 900; const sharpen = () => { if (hold) { hold = false; slots.forEach(paint) } }; if (!slow) { startVideo(); sharpen() }
  await loadAll(NEAR.map(soft), 6);
  await loadAll(NEAR.map(small), 5); sharpen(); startVideo(); offlineReady();
  await loadAll(NEAR.map(thumb), 4);
  rich = true; render(); offlineReady(); edgePictures();
  await loadAll([...FIRST, 1 % N, N - 1].map(i => food(ITEMS[i])), 2);
  if (slow) return;
  await idle(); await warmNames(); loadBurger(); await idle();
  if (N <= 40) await loadAll(ITEMS.map(food), 1);
})();

/* هەندێک مۆبایل (Low Power Mode) ڤیدیۆ خۆکار لێنادەن: بە یەکەم دەستلێدان دەست پێدەکات */
addEventListener('pointerdown', () => { if (state.busy && !leaving && !waiting && video.paused && !calm) video.play().catch(() => {}) });
/* ئەگەر مۆبایلەکە داواکاری یەکەمی ڕەتکردەوە یان هێڵەکە پچڕا: کاتێک ڤیدیۆکە ئامادە بوو دووبارە هەوڵ دەدرێتەوە */
for (const e of ['loadeddata', 'canplay', 'canplaythrough']) video.addEventListener(e, () => { if (!calm && !waiting && state.busy && !leaving && !document.hidden && video.paused) video.play().catch(() => {}) });
document.addEventListener('visibilitychange', () => { if (calm || waiting || !state.busy || leaving) return; if (document.hidden) video.pause(); else video.play().catch(() => {}) });

/* بێ ئینتەرنێت: هەر شتێک کە ئەم سەردانە هێنابووی دەچێتە ناو مۆبایلەکە (offline.js)، بۆیە مینۆکە دواتر بێ هێڵیش دەکرێتەوە */
async function offlineReady() {
  if (PREVIEW || OPEN || top !== self || !('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
  try {
    await navigator.serviceWorker.register('sw.js'); const reg = await navigator.serviceWorker.ready;
    const used = performance.getEntriesByType('resource').map(e => e.name).filter(u => !/\.mp4|\/rest\/v1\//.test(u));
    reg.active.postMessage({ keep: [...new Set([...used, ...got])].map(u => new URL(u, location.href).href) });
  } catch {}
}
addEventListener('load', () => setTimeout(offlineReady, 3000));
document.addEventListener('visibilitychange', () => { if (document.hidden) offlineReady() });
