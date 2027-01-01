// Makes, refreshes and removes the small folder of every restaurant (link preview, app icon, offline copy).
// Runs in GitHub Actions (.github/workflows/menus.yml) and needs no key. It only ever touches a folder whose .menu file holds that restaurant's id.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SB = 'https://ofhecgnugfphvripfapj.supabase.co', KEY = 'sb_publishable_IqUQU18Em6HtuB7f8fpIDg_WHXxNzqt';
const PHOTOS = SB + '/storage/v1/object/public/menu/', SITE = 'https://devmuhamad.com/', FOLDER = /^[A-Za-z0-9][A-Za-z0-9-]{1,30}$/;
const html = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), json = s => JSON.stringify(String(s ?? '')).slice(1, -1);
const night = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .5).toString(16).padStart(2, '0')).join('');

export function fill(t, r) {
  const d = r.data, url = SITE + r.folder + '/', en = d.name[2] || d.name[0];
  const pic = (ref, end, own) => /^lib\//.test(ref) ? `${SITE}menu-app/img/brand/${ref.slice(4)}.${end}` : ref ? PHOTOS + ref : own;      // only Hi Pizza has its own files in img/brand
  const v = {
    slug: r.slug, name: d.name[0], slogan: d.slogan[0], theme: d.theme.join(','), video: d.options?.video === false ? '0' : '1', look: d.options?.look === 'grill' ? 'grill' : '', media: /^[a-z0-9-]{1,30}$/.test(d.options?.media ?? '') ? d.options.media : '', intro: /^[0-9a-f-]{36}\/[a-z0-9]{6,20}$/.test(d.options?.intro ?? '') ? d.options.intro : '',
    main: d.theme[1], dark: night(d.theme[2]), english: en, title: 'MENU ' + en.toUpperCase(), url,
    logo: pic(d.logo, 'svg', 'img/brand/logo.svg?v=2'), icon: pic(d.icon, 'png', 'img/brand/icon-512.png?v=2'), touch: pic(d.icon, 'png', 'img/brand/icon-180.png?v=2'),
    mask: pic(d.icon, 'png', 'img/brand/icon-maskable.png?v=2'), og: pic(d.og, 'jpg', url + 'img/brand/og.jpg?v=2')
  };
  const put = (s, safe) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => safe(v[k]));
  return { 'index.html': put(t['index.html'], html), 'manifest.webmanifest': put(t['manifest.webmanifest'], json), 'sw.js': put(t['sw.js'], json), 'menu.json': JSON.stringify(d, null, 1) + '\n', '.menu': r.id + '\n' };
}

/** the owner's panel as an app on his phone, with his own icon and name */
function panelApp(r) {
  const d = r.data, en = d.name[2] || d.name[0], img = /^lib\//.test(d.icon) ? `${SITE}menu-app/img/brand/${d.icon.slice(4)}.png` : d.icon ? PHOTOS + d.icon : `${SITE}${r.folder}/img/brand/icon-512.png?v=2`;
  return JSON.stringify({ id: '../panel/?r=' + r.slug, name: en + ' panel', short_name: en, lang: 'ckb', dir: 'rtl', start_url: '../panel/?r=' + r.slug, scope: '../panel/', display: 'standalone', background_color: '#ffffff', theme_color: d.theme[1], icons: [{ src: img, sizes: '512x512', type: 'image/png' }] }, null, 1) + '\n';
}

export function sync(root, answer, say = console.log) {
  if (!Array.isArray(answer?.list) || !Array.isArray(answer?.gone)) throw new Error('unexpected answer, nothing changed');
  const names = readdirSync(root), t = Object.fromEntries(['index.html', 'manifest.webmanifest', 'sw.js'].map(f => [f, readFileSync(join(root, 'menu-app/folder', f), 'utf8')]));
  /* 'free', 'mine' or 'other' */
  const state = r => {
    if (!FOLDER.test(r.folder) || r.folder.toLowerCase() === 'menu-app') return 'other';
    const n = names.find(x => x.toLowerCase() === r.folder.toLowerCase()); if (!n) return 'free'; if (n !== r.folder) return 'other';
    const mark = join(root, n, '.menu'); return existsSync(mark) && readFileSync(mark, 'utf8').trim() === r.id ? 'mine' : 'other';
  };
  const apps = join(root, 'menu-app/apps'); mkdirSync(apps, { recursive: true });
  for (const r of answer.gone) if (!answer.list.some(x => x.id === r.id) && state(r) === 'mine') { rmSync(join(root, r.folder), { recursive: true }); rmSync(join(apps, r.folder.toLowerCase() + '.webmanifest'), { force: true }); names.splice(names.indexOf(r.folder), 1); say('removed', r.folder) }
  for (const r of answer.list) {
    if (state(r) === 'other') { say('::warning::' + r.folder + ' belongs to something else, left alone'); continue }
    let files; try { files = fill(t, r) } catch (e) { say('::warning::' + r.folder + ' skipped: ' + e.message); continue }
    mkdirSync(join(root, r.folder), { recursive: true });
    for (const [f, text] of [...Object.entries(files), ['../menu-app/apps/' + r.slug + '.webmanifest', panelApp(r)]]) { const p = join(root, r.folder, f); if (!existsSync(p) || readFileSync(p, 'utf8') !== text) { writeFileSync(p, text); say('wrote', r.folder + '/' + f) } }
  }
}

if (process.argv[1]?.endsWith('server/sync.mjs')) {
  const r = await fetch(SB + '/rest/v1/rpc/sites', { headers: { apikey: KEY }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('Supabase answered ' + r.status + ', nothing changed');
  sync(process.cwd(), await r.json());
}
