/* The colour moods the owner can choose from. Loaded in the head, before anything is drawn, so the page never flashes another colour.
   The keys (royal, gold...) are what the database stores; the names people see are in n.
   css: colours of the page | sc: the arena behind the phone. It is always night there, also in the light moods, because lights need the dark: night is its colour, c1 and c2 tint the lights. */
(() => {
  'use strict';
  const T = HS.THEMES = {
    dark: { n: 'تاریک', s: 'سوور و شینی دەریایی', css: { i: '10 11 18', fg: '#fff', mute: '#a9a9b4', soft: '#dcdce5', a: '#ff2f55', a2: '#c4123a', on: '#fff', onx: '#0a0b12', c2: '#0f8f90', onc: '#fff', bt: '#35d0cf', btn: '#fff', btx: '#0a0b12', p1: '#1a1b25', p2: '#24252f', chip: '#17171ddb', line: '#ffffff26', sheet: '#fff', shx: '#0a0b12', shm: '#55555e', shi: '#ececf0', glow: '#ff2f5533' },
      sc: { night: [.039, .043, .071], c1: [1, .27, .42], c2: [.30, .85, 1] } },
    light: { n: 'رووناک', s: 'سپی پاک و کراوە', light: 1, css: { i: '244 245 249', fg: '#14151c', mute: '#5b5d6b', soft: '#3c3e4a', a: '#ee2349', a2: '#c4123a', on: '#fff', onx: '#14151c', c2: '#0c8485', onc: '#fff', bt: '#087374', btn: '#14151c', btx: '#fff', p1: '#fff', p2: '#e4e6ee', chip: '#fffffff0', line: '#14151c26', sheet: '#14151c', shx: '#fff', shm: '#b9bac6', shi: '#2a2c38', glow: '#ee234922' },
      sc: { night: [.043, .047, .075], c1: [1, .27, .42], c2: [.30, .85, 1] } },
    royal: { n: 'شین', s: 'تاریک و شینی پاک', css: { i: '9 12 20', fg: '#fff', mute: '#9fa8ba', soft: '#d6dcea', a: '#1f6dff', a2: '#1148bd', on: '#fff', onx: '#0a1020', c2: '#26426f', onc: '#fff', bt: '#83b1ff', btn: '#fff', btx: '#0a0f1c', p1: '#141926', p2: '#202738', chip: '#111725ec', line: '#ffffff24', sheet: '#fff', shx: '#0a0f1c', shm: '#565e70', shi: '#e9edf5', glow: '#1f6dff33' },
      sc: { night: [.032, .044, .078], c1: [.30, .52, 1], c2: [.55, .86, 1] } },
    gold: { n: 'ڕەش و سپی', s: 'سادە و بەهێز', css: { i: '12 12 13', fg: '#fff', mute: '#a3a3a8', soft: '#dadade', a: '#ffffff', a2: '#d9d9de', on: '#0c0c0d', onx: '#fff', c2: '#3a3a3e', onc: '#fff', bt: '#fff', btn: '#fff', btx: '#0c0c0d', p1: '#1a1a1c', p2: '#2a2a2d', chip: '#161618ec', line: '#ffffff26', sheet: '#202023', shx: '#fff', shm: '#a9a9ae', shi: '#323236', glow: '#ffffff17' },
      sc: { night: [.040, .040, .044], c1: [1, 1, 1], c2: [.70, .76, .86] } },
    emerald: { n: 'سەوز', s: 'ڕووناک و سەوزی پاک', light: 1, css: { i: '245 247 246', fg: '#121614', mute: '#59625d', soft: '#3a423e', a: '#0a8246', a2: '#075c31', on: '#fff', onx: '#0d1a13', c2: '#1d6b46', onc: '#fff', bt: '#0a7a42', btn: '#121614', btx: '#fff', p1: '#fff', p2: '#e2e9e5', chip: '#fffffff0', line: '#12161426', sheet: '#121614', shx: '#fff', shm: '#b4bdb8', shi: '#28302c', glow: '#0a824620' },
      sc: { night: [.030, .050, .044], c1: [.25, 1, .55], c2: [.72, 1, .86] } },
    pearl: { n: 'ئاسمانی', s: 'ڕووناک و شینی پاک', light: 1, css: { i: '243 246 251', fg: '#10151f', mute: '#566072', soft: '#384153', a: '#1463e6', a2: '#0c43a3', on: '#fff', onx: '#0f1a30', c2: '#2c5aa8', onc: '#fff', bt: '#0f57cf', btn: '#10151f', btx: '#fff', p1: '#fff', p2: '#dfe6f1', chip: '#fffffff0', line: '#10151f26', sheet: '#10151f', shx: '#fff', shm: '#b5bdcc', shi: '#272f3e', glow: '#1463e61f' },
      sc: { night: [.032, .046, .080], c1: [.30, .55, 1], c2: [.45, .92, 1] } }
  };
  /* the strip around the clock takes the colour of what is under it */
  HS.edge = top => { if (top !== undefined) HS.atTop = top; const t = T[HS.theme], m = document.querySelector('meta[name=theme-color]'); if (m && t) m.content = `rgb(${HS.atTop === false ? t.css.i.replace(/ /g, ',') : t.sc.night.map(v => Math.round(v * 255)).join(',')})`; };
  HS.useTheme = id => {
    const t = T[id] || T.dark, r = document.documentElement; id = T[id] ? id : 'dark'; if (HS.theme === id) return; HS.theme = r.dataset.mood = id;
    for (const k in t.css) r.style.setProperty('--' + k, t.css[k]);
    r.style.colorScheme = t.light ? 'light' : 'dark'; r.classList.toggle('lit', !!t.light); r.style.setProperty('--ni', t.sc.night.map(v => Math.round(v * 255)).join(' '));
    HS.edge();
    HS.sc = t.sc; HS.light = !!t.light; if (HS.wake) HS.wake();
  };
  let kept = null; try { kept = JSON.parse(localStorage.getItem('hs-site')); } catch { /* first visit */ }
  const info = (kept || HS.saved || {}).info || {}; HS.useTheme(info.theme || 'dark'); HS.pics = info.pics || {};
})();
