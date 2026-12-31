/* یەکەم فایل: ڤیدیۆی ئینترۆ دەستبەجێ دەست پێدەکات، پێش فایلەکانی تر */
(function () {
  var v = document.querySelector('#intro video'), k = innerWidth / innerHeight >= 1 ? 'wide' : 'tall';
  v.poster = 'video/intro-' + k + '.webp'; v.src = 'video/intro-' + k + '.mp4';
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { var p = v.play(); if (p) p.catch(function () {}) }
  var f = document.createElement('link'); f.rel = 'stylesheet';      // فۆنتەکان ڕێگری لە دەرکەوتنی پەڕەکە ناکەن
  f.href = 'https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;800;900&family=Archivo:wght@400;600;800;900&display=swap';
  document.head.appendChild(f);
})();
