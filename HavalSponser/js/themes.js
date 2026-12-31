/* The colour moods the owner can choose from. Loaded in the head, before anything is drawn, so the page never flashes another colour.
   css: colours of the page | sc: the studio behind the phone, its wall and the daylight on it. */
(() => {
  'use strict';
  const T = HS.THEMES = {
    dark: { n: 'تاریک', s: 'سوور و شینی دەریایی', css: { i: '10 11 18', fg: '#fff', mute: '#a9a9b4', soft: '#dcdce5', a: '#ff2f55', a2: '#c4123a', on: '#fff', onx: '#0a0b12', c2: '#0f8f90', onc: '#fff', bt: '#35d0cf', btn: '#fff', btx: '#0a0b12', p1: '#1a1b25', p2: '#24252f', chip: '#17171ddb', line: '#ffffff26', sheet: '#fff', shx: '#0a0b12', shm: '#55555e', shi: '#ececf0', glow: '#ff2f5533' },
      sc: { wall: [0.075, 0.08, 0.105], key: [0.4, 0.3, 0.245] } },
    light: { n: 'رووناک', s: 'سپی پاک و کراوە', light: 1, css: { i: '244 245 249', fg: '#14151c', mute: '#5b5d6b', soft: '#3c3e4a', a: '#ee2349', a2: '#c4123a', on: '#fff', onx: '#14151c', c2: '#0c8485', onc: '#fff', bt: '#087374', btn: '#14151c', btx: '#fff', p1: '#fff', p2: '#e4e6ee', chip: '#fffffff0', line: '#14151c26', sheet: '#14151c', shx: '#fff', shm: '#b9bac6', shi: '#2a2c38', glow: '#ee234922' },
      sc: { wall: [0.9, 0.905, 0.925], key: [1, 0.995, 0.985] } },
    royal: { n: 'شاهانە', s: 'شینی شەوانە و زێڕ', css: { i: '9 15 36', fg: '#fdfaf2', mute: '#a8b0c8', soft: '#d9deec', a: '#dcb768', a2: '#b98d3c', on: '#141a33', onx: '#f7e6bd', c2: '#3d5fae', onc: '#fff', bt: '#e6c67f', btn: '#fdfaf2', btx: '#0f1734', p1: '#141c3d', p2: '#1f2a54', chip: '#121a3ae6', line: '#dcb76838', sheet: '#fdfaf2', shx: '#0f1734', shm: '#59607a', shi: '#ece5d4', glow: '#dcb7682b' },
      sc: { wall: [0.06, 0.09, 0.2], key: [0.5, 0.35, 0.14] } },
    gold: { n: 'زێڕین', s: 'ڕەش و زێڕی گەرم', css: { i: '14 11 8', fg: '#fff8ea', mute: '#b3a68f', soft: '#e2d6bf', a: '#d9ae5f', a2: '#a97a2e', on: '#1c1306', onx: '#f6e2b6', c2: '#7a5426', onc: '#fff3da', bt: '#e8c581', btn: '#fff8ea', btx: '#1c1306', p1: '#1e1811', p2: '#2e251a', chip: '#1b150fe6', line: '#d9ae5f33', sheet: '#fff8ea', shx: '#1c1306', shm: '#6f604a', shi: '#f0e4cb', glow: '#d9ae5f2b' },
      sc: { wall: [0.1, 0.078, 0.05], key: [0.46, 0.33, 0.16] } },
    emerald: { n: 'زمرودی', s: 'سەوزی قووڵ و ئارام', css: { i: '5 21 17', fg: '#f6fbf4', mute: '#9fb8ad', soft: '#d3e3da', a: '#1fa97a', a2: '#0f7452', on: '#fff', onx: '#05261c', c2: '#c9a65b', onc: '#1b1505', bt: '#e2c480', btn: '#f6fbf4', btx: '#062018', p1: '#0c2a22', p2: '#143b30', chip: '#0a251ee6', line: '#cfe8dc2b', sheet: '#f6fbf4', shx: '#062018', shm: '#4d675c', shi: '#dfece4', glow: '#1fa97a2e' },
      sc: { wall: [0.03, 0.12, 0.095], key: [0.34, 0.33, 0.17] } },
    pearl: { n: 'مرواری', s: 'کرێمی و بڕۆنزی', light: 1, css: { i: '247 241 230', fg: '#2a2018', mute: '#76685a', soft: '#4c4036', a: '#9a6428', a2: '#6f4417', on: '#fff8ea', onx: '#4a2d0f', c2: '#2f5548', onc: '#f4fbf6', bt: '#7d4f1b', btn: '#2a2018', btx: '#fdf6e9', p1: '#fffaf0', p2: '#ebdfca', chip: '#fffaf0f0', line: '#2a201826', sheet: '#2a2018', shx: '#fdf6e9', shm: '#c9b9a2', shi: '#43362b', glow: '#9a642824' },
      sc: { wall: [0.915, 0.875, 0.8], key: [1, 0.985, 0.95] } }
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
