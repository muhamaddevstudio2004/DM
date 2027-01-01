/* ئینترۆ: دەمێنێتەوە تا زمانێک هەڵدەبژێردرێت، پاشان پەردەکە بەرز دەبێتەوە */
const intro = $('#intro'), video = intro.querySelector('video'), introLogo = intro.querySelector('.logo'), headLogo = stage.querySelector('.logo');
const behind = document.querySelectorAll('#stage,#open,#menu,#tiktok,#contact');
let leaving = false, rest;
/* page.js دەستبەجێ ڤیدیۆکە دەست پێدەکات. ئەگەر هێڵ خاو بوو، دوای خواردنەکان دێت (preload.js) و تا ئەوکات وێنەکەی دیارە */
let waiting = !video.getAttribute('src');
let tiktokTop = 1e9;
function fit() { layoutStage(); render(); measureBurger(); tiktokTop = $('#tiktok').offsetTop }
function pickVideo() {
  if (!VIDEO) return; intro.classList.toggle('own', !!LOOK.intro);
  const k = innerWidth / innerHeight >= 1 ? 'wide' : 'tall';
  const poster = introFile(k, true), file = introFile(k); if (video.poster !== poster) video.poster = poster;
  if (waiting) return;
  if (video.src !== file) video.src = file;
  if (!calm) video.play().catch(() => {});
  clearTimeout(rest); rest = setTimeout(() => { if (state.busy && !leaving) video.pause() }, 25000);      // ئەگەر کەس زمان هەڵنەبژێرێت، مۆبایل گەرم نابێت
}
function playIntro() {
  state.busy = true; leaving = false; intro.style.display = ''; document.body.classList.add('lock'); behind.forEach(e => e.inert = true);
  tintTop(COLORS[1]); jump(mod(Math.round(target), N)); enter = enterTo = calm ? 1 : 0; enterTime = 1.15; render();
  pickVideo();
}
async function leaveIntro() {
  if (leaving) return; leaving = true; video.pause();
  const end = () => {
    intro.style.display = 'none'; intro.classList.remove('late'); video.removeAttribute('src'); video.load();      // ڤیدیۆکە لە بیرگە دەردەچێت
    introLogo.style.visibility = headLogo.style.visibility = $('#langs').style.visibility = ''; document.body.classList.remove('lock');
    if (stage.clientWidth !== W) { fit(); refreshStage() }      // هێڵی سکرۆڵی کۆمپیوتەر شوێنی گرت: دووبارە بپێوە
    behind.forEach(e => e.inert = false); $('#langs .on')?.classList.remove('on'); state.busy = false; syncPicks(); heartHint(); tintTop(itemAt(shown).bg); countVisit(); looked(itemAt(shown));
  };
  if (calm) { enter = enterTo = 1; render(); return end() }
  let fly, bar;
  try {
    const front = slots.find(s => s.j === shown);
    await Promise.race([(front.has ? front.clear : front.soft).el.decode().catch(() => {}), new Promise(r => setTimeout(r, 400))]);
    const a = introLogo.getBoundingClientRect(), b = headLogo.getBoundingClientRect(), o = { duration: 900, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' };
    fly = introLogo.cloneNode(); fly.id = 'fly'; fly.className = ''; fly.style.cssText = `width:${a.width}px;height:${a.width}px;border-radius:50%`; document.body.append(fly);
    introLogo.style.visibility = headLogo.style.visibility = 'hidden';
    const A = [
      fly.animate([{ transform: `translate(${a.x}px,${a.y}px)` }, { transform: `translate(${b.x}px,${b.y}px) scale(${b.width / a.width})` }], o),
      intro.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], o),
      video.animate([{ transform: 'none' }, { transform: 'translateY(42%)' }], o)
    ];
    /* لە مۆبایلدا هێڵی زمانەکان لە شوێنی خۆی دەمێنێتەوە و نەرم دەبێتە دوگمەی هەموو مینۆ */
    const langs = $('#langs'), fade = [intro.querySelector('.brand p')];
    if (wide) fade.push(langs);
    else {
      bar = langs.cloneNode(true); bar.className = 'stay'; document.body.append(bar); langs.style.visibility = 'hidden';
      A.push(bar.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 420, fill: 'forwards' }));
    }
    for (const q of fade) A.push(q.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }));
    [txt, $('#nav'), ...(wide ? [$('#dock')] : [])].forEach((q, i) => q.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 480 + i * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    setTimeout(() => { enterTo = 1; wake() }, 330);
    await A[1].finished; end(); fly.remove(); bar?.remove(); A.forEach(q => q.cancel());
  } catch (e) { fly?.remove(); bar?.remove(); enter = enterTo = 1; render(); end() }
}
function choose(code) { if (leaving) return; $('#langs .on')?.classList.remove('on'); $(`#langs [data-l=${code}]`).classList.add('on'); state.ready = true; showFoodImages(); setLanguage(code); fit(); leaveIntro() }
$('#langs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.l) });
$('#replay').onclick = $('#lang').onclick = () => { scrollTo({ top: 0, behavior: 'instant' }); playIntro() };

/* دەستپێکردن */
history.scrollRestoration = 'manual'; scrollTo(0, 0);
setLanguage('ku'); layoutStageFirst(); playIntro();
{ const [a, b] = document.querySelectorAll('#intro .brand p span'); a.textContent = DATA.name[0]; b.textContent = DATA.slogan[0] }
if (!VIDEO) { video.removeAttribute('src'); video.removeAttribute('poster'); video.load(); intro.classList.add('plain') } else intro.classList.remove('plain');
window.startMenu = true;
function layoutStageFirst() { S = 300; render(); fit() }
document.fonts?.ready.then(() => { refreshStage(); fit() });
document.fonts?.addEventListener?.('loadingdone', () => { refreshStage(); fit() });      // ئەگەر فۆنتەکە درەنگ هات، ناوەکان دووبارە دەپێورێنەوە
addEventListener('resize', () => { fit(); if (state.busy && !leaving) pickVideo() });
addEventListener('load', fit);
/* زمانەکە پێش ئامادەبوونی مینۆکە هەڵبژێردرابوو، یان ئەمە تەنها پێشاندانی پەنێلەکەیە */
if (EARLY || PREVIEW) choose(EARLY || 'ku');
