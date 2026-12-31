/* پەڕەکە خۆی. لە سەرەتای <body> دەنووسرێت، بۆیە ئینترۆکە دەستبەجێ دەردەکەوێت. */
var esc0 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
document.write(`<div id="intro" role="dialog" aria-label="زمان، اللغة، Language"><video muted loop playsinline preload="auto" aria-hidden="true"></video><div class="brand"><img class="logo" src="${esc0(LOOK.logo)}" alt="${esc0(LOOK.name[0])}" width="300" height="300"><p><span>${esc0(LOOK.name[0])}</span> <span>${esc0(LOOK.slogan[0]||"")}</span></p></div><div id="langs" dir="rtl"><button data-l="ku" lang="ckb">کوردی</button><button data-l="ar" lang="ar">عربي</button><button data-l="en" lang="en">English</button></div></div>

<section id="stage">
  <header><h1><img class="logo" src="${esc0(LOOK.logo)}" alt="${esc0(LOOK.name[0])}" width="66" height="66"></h1>
  <div id="quick"><a class="tt" data-tiktok href="#" target="_blank" rel="noopener noreferrer">TikTok</a><a id="tocontact" data-label="phone" href="#contact"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 2.8 9.4 2l2.1 5-2.2 1.9a13 13 0 0 0 5.8 5.8L17 12.5l5 2.1-.8 2.8c-.4 1.5-1.7 2.6-3.3 2.6C10.2 20 4 13.8 4 6.1c0-1.6 1.1-2.9 2.6-3.3z"/></svg></a><button id="lang" data-label="language"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.5 9.2h17M3.5 14.8h17"/></svg></button></div></header>
  <div id="sky"></div><div id="pattern"></div><div id="scene" aria-hidden="true"></div>
  <div id="rail" tabindex="0" role="group" data-label="swipe"></div>
  <div id="info">
    <div id="txt"></div>
    <div id="nav"><button class="ar" id="prev" data-label="prev"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button>
    <button class="ar" id="next" data-label="next"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg></button></div>
    <div id="dock"><button id="all"><span class="tx"><strong data-t="all"></strong><small></small></span><span class="go"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5v15M5.5 13l6.5 6.5 6.5-6.5"/></svg></span></button></div>
  </div>
</section>

<section id="open"><div id="pin">
  <h2><span data-t="burger"></span><svg class="sun" viewBox="0 0 64 64" aria-hidden="true"><path fill="#fdc010" d="M32.00 1.00L34.50 15.39L41.14 2.38L39.29 16.86L49.46 6.39L43.43 19.68L56.24 12.67L46.55 23.60L60.86 20.67L48.38 28.26L62.91 29.68L48.75 33.26L62.22 38.90L47.64 38.14L58.85 47.50L45.13 42.47L53.09 54.72L41.46 45.88L45.45 59.93L36.95 48.05L36.62 62.65L32.00 48.80L27.38 62.65L27.05 48.05L18.55 59.93L22.54 45.88L10.91 54.72L18.87 42.47L5.15 47.50L16.36 38.14L1.78 38.90L15.25 33.26L1.09 29.68L15.62 28.26L3.14 20.67L17.45 23.60L7.76 12.67L20.57 19.68L14.54 6.39L24.71 16.86L22.86 2.38L29.50 15.39Z"/></svg></h2>
  <div id="box"><canvas width="540" height="960" aria-hidden="true"></canvas></div>
</div></section>

<section id="menu"><div class="in">
  <h2 data-t="menu"></h2>
  <div id="catbar"><button id="home" data-label="top"><img src="${esc0(LOOK.logo)}" alt="" width="44" height="44"></button><div id="cats" class="tabs" hidden></div></div>
  <div id="list"></div>
</div></section>
<section id="tiktok" class="deco">
  <svg class="drip" viewBox="0 0 400 58" preserveAspectRatio="none" aria-hidden="true"><path d="M0-2H400V16C388 16 386 30 374 30S362 14 350 14 340 46 327 46 316 18 303 18 292 27 281 27 270 12 256 12 246 56 231 56 219 20 205 20 194 33 183 33 172 13 158 13 147 41 134 41 123 17 110 17 99 25 88 25 78 12 65 12 55 51 41 51 30 19 18 19 10 24 0 22Z"/></svg>
  <div class="tkin"><img class="tk" src="${ENGINE}img/brand/tiktok.webp" alt="TikTok" width="480" height="480" loading="lazy" decoding="async"><h2 data-t="tiktok"></h2><p class="at"></p><a class="btn" data-t="tiktokOpen" data-tiktok href="#" target="_blank" rel="noopener noreferrer"></a></div></section>
<footer id="contact">
  <div id="brand" class="deco"><img class="peek one" alt="" decoding="async"><img class="peek two" alt="" decoding="async">
    <img class="logo" src="${esc0(LOOK.logo)}" alt="${esc0(LOOK.name[0])}" width="300" height="300" loading="lazy"><h2><span data-t="slogan1"></span> <span data-t="slogan2"></span></h2><svg class="swoosh" viewBox="0 0 240 22" aria-hidden="true"><path d="M2 20C62 4 150 0 238 5 160 6 76 10 8 22Z"/></svg></div>
  <div id="rows"><ul id="rowlist">
    <li id="place"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.5s7.5-6.3 7.5-12a7.5 7.5 0 0 0-15 0c0 5.7 7.5 12 7.5 12z"/><circle cx="12" cy="9.5" r="2.6"/></svg></span><div><small data-t="address"></small><strong data-t="street"></strong></div><a class="btn" id="maplink" href="#" target="_blank" rel="noopener noreferrer" data-t="map"></a></li>
    <li><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.3l3.4 2"/></svg></span><div><small data-t="daily"></small><strong data-t="hours"></strong></div><span class="btn state" id="state"></span></li>
  </ul><div id="end"><button id="top" data-t="top"></button><button id="replay" data-t="language"></button></div><p id="credit" dir="ltr" lang="en"><span>Developed</span> by DevMuhamad.Com</p></div>
</footer>`);
(function () {
  /* ڤیدیۆی ئینترۆ دەستبەجێ دەست پێدەکات، پێش فایلەکانی تر */
  var box = document.querySelector('#intro'), v = box.querySelector('video'), k = innerWidth / innerHeight >= 1 ? 'wide' : 'tall';
  if (LOOK.video) {
    v.poster = ENGINE + 'video/intro-' + k + '.webp'; v.src = ENGINE + 'video/intro-' + k + '.mp4';
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { var p = v.play(); if (p) p.catch(function () {}) }
  } else box.classList.add('plain');
  /* ئەگەر کەسێک پێش ئامادەبوونی مینۆکە زمانی هەڵبژارد، لەبیر دەکرێت */
  document.querySelector('#langs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || window.startMenu) return; EARLY = b.dataset.l; tapped(); document.querySelectorAll('#langs button').forEach(function (x) { x.classList.toggle('on', x === b) }) });
  var f = document.createElement('link'); f.rel = 'stylesheet';      // فۆنتەکان ڕێگری لە دەرکەوتنی پەڕەکە ناکەن
  f.href = 'https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;800;900&family=Archivo:wght@400;600;800;900&display=swap';
  document.head.appendChild(f);
})();
