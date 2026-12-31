/* The colour moods the owner can choose from. Loaded in the head, before anything is drawn, so the page never flashes another colour.
   The keys (royal, gold...) are what the database stores; the names people see are in n.
   css: colours of the page | sc: the studio behind the phone, its wall and the daylight on it. */
(() => {
  'use strict';
  const T = HS.THEMES = {
    dark: { n: 'تاریک', s: 'سوور و شینی دەریایی', css: { i: '10 11 18', fg: '#fff', mute: '#a9a9b4', soft: '#dcdce5', a: '#ff2f55', a2: '#c4123a', on: '#fff', onx: '#0a0b12', c2: '#0f8f90', onc: '#fff', bt: '#35d0cf', btn: '#fff', btx: '#0a0b12', p1: '#1a1b25', p2: '#24252f', chip: '#17171ddb', line: '#ffffff26', sheet: '#fff', shx: '#0a0b12', shm: '#55555e', shi: '#ececf0', glow: '#ff2f5533' },
      sc: { wall: [0.075, 0.08, 0.105], key: [0.4, 0.3, 0.245] } },
    light: { n: 'رووناک', s: 'سپی پاک و کراوە', light: 1, css: { i: '244 245 249', fg: '#14151c', mute: '#5b5d6b', soft: '#3c3e4a', a: '#ee2349', a2: '#c4123a', on: '#fff', onx: '#14151c', c2: '#0c8485', onc: '#fff', bt: '#087374', btn: '#14151c', btx: '#fff', p1: '#fff', p2: '#e4e6ee', chip: '#fffffff0', line: '#14151c26', sheet: '#14151c', shx: '#fff', shm: '#b9bac6', shi: '#2a2c38', glow: '#ee234922' },
      sc: { wall: [0.9, 0.905, 0.925], key: [1, 0.995, 0.985] } },
    royal: { n: 'شین', s: 'تاریک و شینی پاک', css: { i: '9 12 20', fg: '#fff', mute: '#9fa8ba', soft: '#d6dcea', a: '#1f6dff', a2: '#1148bd', on: '#fff', onx: '#0a1020', c2: '#26426f', onc: '#fff', bt: '#83b1ff', btn: '#fff', btx: '#0a0f1c', p1: '#141926', p2: '#202738', chip: '#111725ec', line: '#ffffff24', sheet: '#fff', shx: '#0a0f1c', shm: '#565e70', shi: '#e9edf5', glow: '#1f6dff33' },
      sc: { wall: [.055, .075, .13], key: [.27, .34, .49] } },
    gold: { n: 'ڕەش و سپی', s: 'سادە و بەهێز', css: { i: '12 12 13', fg: '#fff', mute: '#a3a3a8', soft: '#dadade', a: '#ffffff', a2: '#d9d9de', on: '#0c0c0d', onx: '#fff', c2: '#3a3a3e', onc: '#fff', bt: '#fff', btn: '#fff', btx: '#0c0c0d', p1: '#1a1a1c', p2: '#2a2a2d', chip: '#161618ec', line: '#ffffff26', sheet: '#202023', shx: '#fff', shm: '#a9a9ae', shi: '#323236', glow: '#ffffff17' },
      sc: { wall: [.075, .075, .08], key: [.38, .38, .39] } },
    emerald: { n: 'سەوز', s: 'ڕووناک و سەوزی پاک', light: 1, css: { i: '245 247 246', fg: '#121614', mute: '#59625d', soft: '#3a423e', a: '#0a8246', a2: '#075c31', on: '#fff', onx: '#0d1a13', c2: '#1d6b46', onc: '#fff', bt: '#0a7a42', btn: '#121614', btx: '#fff', p1: '#fff', p2: '#e2e9e5', chip: '#fffffff0', line: '#12161426', sheet: '#121614', shx: '#fff', shm: '#b4bdb8', shi: '#28302c', glow: '#0a824620' },
      sc: { wall: [.895, .915, .905], key: [1, 1, .99] } },
    pearl: { n: 'ئاسمانی', s: 'ڕووناک و شینی پاک', light: 1, css: { i: '243 246 251', fg: '#10151f', mute: '#566072', soft: '#384153', a: '#1463e6', a2: '#0c43a3', on: '#fff', onx: '#0f1a30', c2: '#2c5aa8', onc: '#fff', bt: '#0f57cf', btn: '#10151f', btx: '#fff', p1: '#fff', p2: '#dfe6f1', chip: '#fffffff0', line: '#10151f26', sheet: '#10151f', shx: '#fff', shm: '#b5bdcc', shi: '#272f3e', glow: '#1463e61f' },
      sc: { wall: [.875, .91, .955], key: [.99, .995, 1] } }
  };
  HS.useTheme = id => {
    const t = T[id] || T.dark, r = document.documentElement; id = T[id] ? id : 'dark'; if (HS.theme === id) return; HS.theme = r.dataset.mood = id;
    for (const k in t.css) r.style.setProperty('--' + k, t.css[k]);
    r.style.colorScheme = t.light ? 'light' : 'dark'; r.classList.toggle('lit', !!t.light); t.sc.ink = t.css.i.split(' ').map(v => v / 255);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = `rgb(${t.css.i.replace(/ /g, ',')})`;
    HS.sc = t.sc; HS.light = !!t.light; if (HS.wake) HS.wake();
  };
  let kept = null; try { kept = JSON.parse(localStorage.getItem('hs-site')); } catch { /* first visit */ }
  const info = (kept || HS.saved || {}).info || {}; HS.useTheme(info.theme || 'dark'); HS.pics = info.pics || {};
})();
