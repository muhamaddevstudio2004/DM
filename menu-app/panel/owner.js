/* پەنێلی خاوەنکار: خواردن، زانیاری، ئامار و مێژوو */
const M = { r: null, rev: 0, base: null, d: null, tab: 'food', find: '' };
const LANGS = ['کوردی', 'عربي', 'English'], SHAPES = [['', 'ئاسایی'], ['round', 'گرد، لە سەرەوە'], ['tall', 'قوتوو و بتڵ']];
const items = d => d.cats.flatMap(c => c.items.map(m => ({ ...m, cat: c.id })));
const soldOut = m => !!(m.off && m.off >= workday());

const FIELDS = 'restaurants?select=id,slug,folder,name,status,rev,data&';
/* وێنەکان جارێک دەهێنرێن و دەمێننەوە، بۆیە لیستەکە هەرگیز بەتاڵ دەرناکەوێت */
const warm = new Map;
function warmUp(d) { for (const m of [...items(d), ...(d.offers || []).filter(o => o.img)]) { const u = imageURL(m.img, 't'); if (!warm.has(u)) { const i = new Image; i.src = u; warm.set(u, i) } } }
async function openMenu(id) {
  let r = id; if (typeof id === 'string') { app.innerHTML = '<div class="center"><span class="spin"></span></div>'; [r] = await rows(`${FIELDS}id=eq.${id}`) } if (!r) throw fail('not_allowed');
  if (!auth.dev) keep.set('menu-cache:' + r.slug, r); warmUp(r.data); if (!auth.dev) appIcon(r.data.icon && !r.data.icon.startsWith('lib/') ? imageURL(r.data.icon) : r.data.icon ? ENGINE + 'img/brand/hipizza.png' : `${SITE}${r.folder}/img/brand/icon-180.png?v=2`, r.data.name[2] || r.data.name[0]);
  Object.assign(M, { r, rev: r.rev, base: r.data, d: copyOf(r.data), tab: 'food', find: '' }); useTheme(r.data.theme); lookClass(lookOf(r.data.options)); keep.set('menu-staff', true);
  const old = keep.get('menu-edit:' + r.slug);
  if (old && !same(old.d, M.base)) { if (old.rev === r.rev) { M.d = old.d; queued = !!old.q; if (queued) flush(); else toast('گۆڕانکارییە بڵاونەکراوەکانت هێشتا لێرەن') } else { keep.drop('menu-edit:' + r.slug); toast('مینۆکە لە شوێنێکی تر نوێ کراوەتەوە') } }
  draw();
}
/* دوای کردنەوەی خێرا: ئەگەر لە شوێنێکی تر گۆڕابوو، نوێیەکە دێتە جێی */
async function refresh() {
  const [r] = await rows(`${FIELDS}slug=eq.${SLUG}`); if (!r) throw fail('not_allowed');
  if (r.rev === M.rev && r.status === M.r.status) return; if (saving || r.rev < M.rev) return;
  const tab = M.tab; await openMenu(r); if (tab !== 'food') { M.tab = tab; draw() }
}
const pending = () => !same(M.d, M.base);
/* هەر دوگمەیەکی پڕتەقاڵی دەستبەجێ دەگاتە کڕیار، و بە یەک دەستلێدان دەگەڕێتەوە. ئەگەر گۆڕانکارییەکی تر چاوەڕێ بوو، هەمووی پێکەوە لە هێڵەکەی خوارەوەن */
let saving = false;
const word = () => pending() && !saving ? 'باشە' : M.r.status === 'paused' ? 'هەڵگرتن' : 'بڵاوکردنەوە';
async function change(text, edit, paint) {
  const before = copyOf(M.d), direct = saving || !pending(); edit(); const gone = mend(M.d); if (gone.length) { text += `. ئۆفەری «${gone[0]}»${gone.length > 1 ? ` و ${gone.length - 1}ی تر` : ''} لابرا`; paint = redrawFoods } paint ? paint() : foodView(); touched(); if (!direct) return;
  const undo = () => change('گەڕایەوە', () => { M.d = before }, () => { if (M.tab === 'food') redrawFoods(); else draw() });
  bar(); if (saving) { said = [text, undo]; return } saving = true; said = [text, undo]; bar();
  try { let ok = true; while (ok && pending()) ok = await publish(true); if (ok) toast('✓ ' + said[0], 'گەڕاندنەوە', said[1]) }
  catch (e) { if (e.code === 'offline' || e.code === 'slow') { queued = true; touched(); toast('لەسەر مۆبایلەکەت هەڵگیرا. کە ئینتەرنێت گەڕایەوە خۆی دەنێردرێت') } else toast(sayError(e)) } finally { saving = false; bar() }
}
/* ئەوانەی بێ ئینتەرنێت کران، کە هێڵ گەڕایەوە خۆیان بڵاو دەبنەوە */
let queued = false;
async function flush() {
  if (!queued || saving || !M.r || !pending()) return; saving = true; bar();
  try { let ok = true; while (ok && pending()) ok = await publish(true); if (ok) { queued = false; toast('✓ گۆڕانکارییەکانت نێردران') } } catch (e) { if (e.code !== 'offline' && e.code !== 'slow') { queued = false; toast(sayError(e)) } } finally { saving = false; bar() }
}
addEventListener('netback', () => setTimeout(flush, 400));
let said;
const touched = () => { if (same(M.d, M.base)) keep.drop('menu-edit:' + M.r.slug); else keep.set('menu-edit:' + M.r.slug, { rev: M.rev, d: M.d, q: queued }); bar() };

/* چی گۆڕدراوە؟ بە زمانی ئاسایی */
function changes(a, b) {
  const out = [], A = new Map(items(a).map(m => [m.id, m])), B = new Map(items(b).map(m => [m.id, m])), n = m => m.name[0];
  for (const [i, m] of B) {
    const o = A.get(i); if (!o) { out.push(`${n(m)}: خواردنی نوێ، ${money(m.price)}`); continue }
    if (!same(o.price, m.price)) out.push(`${n(m)}: نرخ ${money(o.price)} ← ${money(m.price)}`);
    if (!same(o.name, m.name)) out.push(o.name[0] !== n(m) ? `ناوی «${o.name[0]}» بوو بە «${n(m)}»` : `${n(m)}: وەرگێڕانی ناو`);
    if (o.img !== m.img) out.push(`${n(m)}: وێنەی نوێ`);
    if (soldOut(o) !== soldOut(m)) out.push(`${n(m)}: ${soldOut(m) ? 'ئەمڕۆ نەماوە' : 'هەیە'}`);
    if (!o.hide !== !m.hide) out.push(`${n(m)}: ${m.hide ? 'شاردراوەتەوە' : 'دیارە'}`);
    if (o.cat !== m.cat) out.push(`${n(m)}: بەشەکەی گۆڕدرا`);
    if (['color', 'shape', 'scale', 'sizes'].some(k => !same(o[k], m[k]))) out.push(`${n(m)}: شێوە`);
  }
  for (const [i, m] of A) if (!B.has(i)) out.push(`${n(m)}: سڕایەوە`);
  const O = d => new Map((d.offers || []).map(o => [o.id, o])), was = O(a), now = O(b);
  for (const [i, o] of now) { const p = was.get(i); if (!p) out.push(`ئۆفەری نوێ «${offerName(o, b)}»: ${money(o.price)}`); else if (!same(p, o)) out.push(`ئۆفەری «${offerName(o, b)}»: ${same(p.price, o.price) ? 'نوێ کرایەوە' : `${money(p.price)} ← ${money(o.price)}`}`) }
  for (const [i, o] of was) if (!now.has(i)) out.push(`ئۆفەری «${offerName(o, a)}» کۆتایی هات`);
  const cats = d => d.cats.map(c => [c.id, c.name, c.color]); if (!same(cats(a), cats(b))) out.push('بەشەکان');
  if (out.length === 0 && !same(items(a).map(m => m.id), items(b).map(m => m.id))) out.push('ڕیزبەندی خواردنەکان');
  for (const [k, w] of [['name', 'ناوی خواردنگە'], ['slogan', 'دروشم'], ['logo', 'لۆگۆ'], ['theme', 'ڕەنگەکان'], ['options', 'بەشەکانی مینۆ']]) if (!same(a[k], b[k])) out.push(w);
  for (const [k, w] of [['phones', 'ژمارەی مۆبایل'], ['city', 'شار'], ['street', 'ناونیشان'], ['tiktok', 'تیکتۆک'], ['facebook', 'فەیسبووک'], ['map', 'نەخشە']]) if (!same(a.contact[k], b.contact[k])) out.push(w);
  if (a.contact.open !== b.contact.open || a.contact.close !== b.contact.close) out.push('کاتی کارکردن');
  return out.length || same(a, b) ? out : ['ڕیزبەندی'];
}

/* ───── ڕووی سەرەکی ───── */
function draw() {
  const d = M.d, tabs = [['food', 'خواردنەکان'], ['info', 'زانیاری'], ['stats', 'ئامار'], ['more', 'مێژوو']];
  app.innerHTML = `<header class="top">${auth.dev ? `<button class="round" data-do="home" aria-label="هەموو خواردنگەکان">${icon('back')}</button>` : ''}<img src="${esc(logoURL(d, M.r.folder))}" alt="" width="46" height="46"><h1>${esc(d.name[0])}</h1><a class="see" href="${esc(SITE + M.r.folder)}/" target="_blank" rel="noopener">بینینی مینۆ</a></header>
  ${M.r.status === 'paused' ? '<p class="alert">ئەم مینۆیە ڕاگیراوە و کڕیار نایبینێت.</p>' : ''}<main id="view"></main><div id="bar"></div>
  <nav id="tabs">${tabs.map(([k, w]) => `<button data-tab="${k}" aria-current="${k === M.tab}">${icon(k, 24)}<span>${w}</span></button>`).join('')}</nav>`;
  view(); bar();
}
/* گەڕانەوەی مۆبایل: سەرەتا بۆ خواردنەکان، پاشان (گەشەپێدەر) بۆ لیستی خواردنگەکان */
window.stepBack = () => { if (!M.r) return false; if (M.tab !== 'food') { M.tab = 'food'; draw(); return true } if (auth.dev) { devHome(); return true } return false };
function view() { if (M.tab !== 'food' || auth.dev) guard(); $('#view').innerHTML = '<div class="center"><span class="spin"></span></div>'; ({ food: foodView, info: infoView, stats: statsView, more: moreView })[M.tab]() }
function bar() {
  const e = $('#bar'); if (!e) return; document.documentElement.classList.toggle('hasbar', saving || pending()); if (saving) { e.className = 'on calm'; e.innerHTML = '<span class="spin"></span><strong>بڵاو دەکرێتەوە…</strong>'; return } const n = same(M.d, M.base) ? 0 : changes(M.base, M.d).length || 1; e.className = n ? 'on' : '';
  if (n && queued) { e.innerHTML = `<button class="count" data-do="review"><strong>${n} گۆڕانکاری هەڵگیراوە</strong><span>چاوەڕێی ئینتەرنێتە، خۆی دەنێردرێت</span></button>${net.off ? '' : '<button class="pill go" data-do="publish">ئێستا بینێرە</button>'}`; return }
  if (n) e.innerHTML = `<button class="count" data-do="review"><strong>${n} گۆڕانکاری</strong><span>هێشتا بڵاو نەکراوە</span></button><button class="pill" data-do="preview">پیشاندان</button><button class="pill go" data-do="publish">بڵاوکردنەوە</button>`;
}

/* ───── خواردنەکان ───── */
const tile = (m, s = 't') => `<span class="tile c${m.color}"><img src="${esc(imageURL(m.img, s))}" alt="" width="64" height="64" decoding="sync"></span>`;
function foodView() {
  const d = M.d, all = items(d), used = d.cats.filter(c => c.items.length);
  $('#view').innerHTML = `${installCard()}<div class="two"><button class="big go" data-do="add">${icon('plus')} خواردنی نوێ</button><button class="big soft" data-do="newOffer">${icon('tag')} ئۆفەری نوێ</button></div>
  ${keep.get('menu-knows') ? '' : '<p class="hint first">دەست لە نرخ بدە بۆ گۆڕینی. «هەیە» بکوژێنەوە ئەگەر ئەمڕۆ نەماوە.</p>'}
  <div class="chips">${used.map(c => `<button data-jump="${c.id}">${esc(c.name[0])}</button>`).join('')}<button class="edit" data-do="cats" aria-label="گۆڕینی بەشەکان">${icon('pen', 20)}</button></div>
  ${all.length > 20 ? `<input id="find" type="search" placeholder="گەڕان بە ناو" value="${esc(M.find)}" aria-label="گەڕان">` : ''}<div id="foods"></div>`;
  const list = () => { const k = M.find.trim().toLowerCase(); $('#foods').innerHTML = (k ? '' : offersPart()) + [...d.cats].sort((a, b) => !a.items.length - !b.items.length).map(c => { const l = c.items.filter(m => !k || m.name.some(n => n.toLowerCase().includes(k))); return k && !l.length ? '' : `<section id="s-${c.id}"><h2>${esc(c.name[0])}</h2>${l.map(row).join('') || `<button class="link" data-do="add" data-cat="${c.id}">بەتاڵە. یەکەم خواردن زیاد بکە</button>`}</section>` }).join('') || '<p class="none">هیچ خواردنێک بەم ناوە نییە.</p>' };
  list(); const f = $('#find'); if (f) f.oninput = () => { M.find = f.value; list() };
}
function row(m) {
  const out = soldOut(m), full = [].concat(m.price).every(Boolean);
  return `<div class="row${m.hide || out ? ' dim' : ''}" data-id="${m.id}"><button class="pick" data-do="edit">${tile(m)}<span class="nm"><strong>${esc(m.name[0])}</strong>${cutNow(m) ? `<small>ئۆفەر: ${money(cutNow(m).now)}</small>` : ''}</span></button><button class="cost${full ? '' : ' red'}" data-do="price" aria-label="گۆڕینی نرخی ${esc(m.name[0])}">${full ? money(m.price) : 'نرخ؟'}</button>${m.hide ? '<button class="tag" data-do="show">شاراوە</button>' : `<button class="switch" role="switch" aria-checked="${!out}" data-do="off" aria-label="${esc(m.name[0])} ئەمڕۆ هەیە"><i></i><small>${out ? 'نەماوە' : 'هەیە'}</small></button>`}</div>`;
}
/* تەنها ئەو دێڕە نوێ دەبێتەوە کە گۆڕا */
const paintRow = id => () => { const e = document.querySelector(`.row[data-id="${id}"]`); if (e) e.outerHTML = row(spot(id).m); const s = $('#s-offers'); if (s) s.outerHTML = offersPart() };
const redrawFoods = () => { const y = scrollY; foodView(); scrollTo(0, y) };
const spot = id => { for (const c of M.d.cats) { const i = c.items.findIndex(m => m.id === id); if (i >= 0) return { c, i, m: c.items[i] } } };
function editPrice(id) {
  const { m } = spot(id), many = Array.isArray(m.price), d = sheet(m.name[0], `<form>${[].concat(m.price).map((p, i) => `<label>${many ? esc(m.sizes?.[i]?.[0] || ['بچووک', 'ناوەند', 'گەورە'].slice(-m.price.length)[i] || i + 1) : 'نرخ بە دینار'}<input inputmode="numeric" class="num" value="${p ? number(p) : ''}" autocomplete="off"></label>`).join('')}${many ? '' : `<div class="steps4" dir="ltr">${[-500, -250, 250, 500].map(n => `<button type="button" data-step="${n}">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('')}</div>`}<button class="big go">${word()}</button></form>`, 'small');
  const f = [...d.querySelectorAll('input')]; f.forEach(commas); f[0].focus(); f[0].select();
  d.addEventListener('click', e => { const n = +e.target.dataset?.step; if (n) f[0].value = number(Math.max(0, (priceOf(f[0].value) || 0) + n)) });
  $('form', d).onsubmit = e => { e.preventDefault(); const v = f.map(i => priceOf(i.value)), now = many ? v : v[0]; if (v.some(x => !x)) return toast('نرخەکە بە ژمارە بنووسە'); d.close(); keep.set('menu-knows', 1); if (!same(now, m.price)) change(`${m.name[0]}: ${money(now)}`, () => { spot(id).m.price = now }, paintRow(id)) };
}
function commas(i) { i.addEventListener('input', () => { const n = priceOf(i.value); i.value = isNaN(n) ? '' : number(Math.min(n, 99999999)) }) }

/* ───── دەستکاری خواردن ───── */
function editFood(id, inCat) {
  const old = id && spot(id), m = old ? copyOf(old.m) : { id: newId(), img: '', name: ['', '', ''], price: 0, color: items(M.d).length % 4, shape: '' };
  let cut = null, first = old ? old.c.id : inCat || (M.d.cats[0] || {}).id;
  const d = sheet(old ? 'گۆڕینی خواردن' : 'خواردنی نوێ', `<form>
   <div class="stagebox"><div class="plate"></div><div class="two"><label class="big soft file">${icon('camera')} <span>${old ? 'گۆڕینی وێنە' : 'وێنە هەڵبژێرە'}</span><input type="file" accept="image/*"></label><button type="button" class="big soft" data-prompt>${icon('copy')} پرۆمپتی وێنە</button></div>
    <div class="warn"></div><fieldset class="seg tol" hidden><legend>ئەگەر پشتەوەکە باش لانەبرا</legend>${[[8, 'کەم'], [16, 'ئاسایی'], [34, 'زۆر']].map(([v, w]) => `<label><input type="radio" name="tol" value="${v}"${v === 16 ? ' checked' : ''}><span>${w}</span></label>`).join('')}</fieldset></div>
   <label>ناو<input name="n0" value="${esc(m.name[0])}" maxlength="80" required></label>
   <div class="prices"></div>
   <label>بەش<select name="cat">${M.d.cats.map(c => `<option value="${c.id}"${c.id === first ? ' selected' : ''}>${esc(c.name[0])}</option>`).join('')}</select></label>
   <details class="moreopt"><summary>زیاتر: عربي، English، ڕەنگ، گەورەیی</summary><div>
   ${[1, 2].map(i => `<label>ناو، ${LANGS[i]}<input name="n${i}" value="${esc(m.name[i])}" maxlength="80" ${i === 2 ? 'dir="ltr" lang="en"' : ''} placeholder="ئەگەر بەتاڵ بێت، کوردییەکە دەردەکەوێت"></label>`).join('')}
   <fieldset class="seg"><legend>جۆری وێنە</legend>${SHAPES.map(([v, w]) => `<label><input type="radio" name="shape" value="${v}"${(m.shape || '') === v ? ' checked' : ''}><span>${w}</span></label>`).join('')}</fieldset>
   <fieldset class="dots"><legend>ڕەنگی پشتەوە</legend>${[0, 1, 2, 3].map(i => `<label><input type="radio" name="color" value="${i}"${m.color === i ? ' checked' : ''}><span class="c${i}"></span></label>`).join('')}</fieldset>
   <label>گەورەیی لەسەر شاشە<input type="range" name="scale" min="70" max="120" value="${Math.round((m.scale || 1) * 100)}"></label>
   <label class="check"><input type="checkbox" name="hide"${m.hide ? ' checked' : ''}><span>بیشارەوە تا خۆم دەیگەڕێنمەوە</span></label>
   ${old ? `<div class="two"><button type="button" class="big soft" data-move="-1">${icon('up')} بۆ پێشەوە</button><button type="button" class="big soft" data-move="1">${icon('down')} بۆ دواوە</button></div>` : ''}</div></details>
   ${old ? '<button type="button" class="link red" data-del>سڕینەوەی ئەم خواردنە</button>' : ''}
   <div class="stick"><button class="big go">${word()}</button></div></form>`, 'tall');
  const f = $('form', d), plate = $('.plate', d), warn = $('.warn', d);
  const look = () => { plate.className = 'plate c' + f.color.value + (f.shape.value === 'tall' ? ' tall' : ''); plate.style.setProperty('--z', f.scale.value / 100) };
  const show = () => { look(); if (cut) { const c = dressed(cut.cut, Math.min(420, Math.max(cut.cut.width, cut.cut.height)), f.shape.value); plate.replaceChildren(c) } else plate.innerHTML = m.img ? `<img src="${esc(imageURL(m.img, 's'))}" alt="">` : `<span class="empty">${icon('camera', 34)}</span>` };
  let sizes = Array.isArray(m.price); const priceBox = $('.prices', d), drawPrices = () => {
    const p = [].concat(m.price), names = m.sizes ? m.sizes.map(s => s[0]) : ['بچووک', 'ناوەند', 'گەورە'].slice(-Math.max(2, p.length));
    priceBox.innerHTML = sizes ? `<fieldset class="sizes"><legend>قەبارە و نرخ بە دینار</legend>${p.map((v, i) => `<div><input class="sn" value="${esc(names[i] || '')}" aria-label="ناوی قەبارە" maxlength="30"><input class="num sp" inputmode="numeric" value="${v ? number(v) : ''}" aria-label="نرخ"></div>`).join('')}</fieldset><div class="two">${p.length < 4 ? '<button type="button" class="link" data-size="1">قەبارەیەکی تر</button>' : ''}<button type="button" class="link" data-size="-1">${p.length > 2 ? 'لابردنی دوایین قەبارە' : 'تەنها یەک نرخ'}</button></div>` : `<label>نرخ بە دینار<input class="num sp" inputmode="numeric" value="${m.price ? number(m.price) : ''}" required></label><button type="button" class="link" data-size="1">چەند قەبارەی هەیە؟</button>`;
    priceBox.querySelectorAll('.sp').forEach(commas);
  };
  const readPrices = () => { const v = [...priceBox.querySelectorAll('.sp')].map(i => priceOf(i.value)); if (sizes) { const base = [['بچووک', 'صغير', 'Small'], ['ناوەند', 'وسط', 'Medium'], ['گەورە', 'كبير', 'Large']]; m.sizes = [...priceBox.querySelectorAll('.sn')].map((i, k) => { const t = i.value.trim() || String(k + 1); return base.find(b => b[0] === t) || (m.sizes || []).find(s => s[0] === t) || [t, '', ''] }); m.price = v } else { delete m.sizes; m.price = v[0] } return v };
  drawPrices(); show();
  let file; const cutNow = async () => {
    plate.classList.add('busy'); warn.textContent = ''; try { webpReady().catch(() => {}); await new Promise(r => setTimeout(r, 30)); cut = await cutout(file, +f.tol.value); warn.textContent = cut.warn.join('. '); $('.tol', d).hidden = false;
      const c = cut.cut; if (!old && !f.touchedShape) { if (c.height / c.width > 1.5) f.shape.value = 'tall'; else if (Math.abs(c.height / c.width - 1) < .05 && isRound(c)) f.shape.value = 'round' }
    } catch (e) { warn.textContent = sayError(e) } finally { plate.classList.remove('busy'); show() }
  };
  $('input[type=file]', d).onchange = e => { if (e.target.files[0]) { file = e.target.files[0]; cutNow() } };
  $('[data-prompt]', d).onclick = () => promptSheet(f.shape.value);
  f.addEventListener('change', e => { if (e.target.name === 'tol') cutNow(); else if (e.target.name === 'shape') { f.touchedShape = true; show() } });
  f.addEventListener('input', look);
  f.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.size) { readPrices(); const p = [].concat(m.price).map(v => v || 0), up = b.dataset.size > 0; if (!sizes) { sizes = true; m.price = [p[0], 0]; delete m.sizes } else if (up) { m.price = [...p, 0]; m.sizes?.push(['', '', '']) } else if (p.length > 2) { m.price = p.slice(0, -1); m.sizes?.pop() } else { sizes = false; m.price = p[0]; delete m.sizes } drawPrices() }
    if (b.dataset.move) { const { c, i } = spot(id), to = i + +b.dataset.move; if (to < 0 || to >= c.items.length) return toast(to < 0 ? 'یەکەم خواردنی بەشەکەیە' : 'دوایین خواردنی بەشەکەیە'); change(`${m.name[0]}: شوێنی ${to + 1}`, () => c.items.splice(to, 0, ...c.items.splice(i, 1)), redrawFoods); b.blur() }
    if ('del' in b.dataset) { const { c, i } = spot(id), was = c.items[i]; if (items(M.d).length < 2) return toast('لانیکەم یەک خواردن پێویستە'); d.close(); change(`${was.name[0]} سڕایەوە`, () => c.items.splice(i, 1), redrawFoods) }
  });
  f.onsubmit = e => { e.preventDefault(); busy($('.stick button', d), async () => {
    m.name = [0, 1, 2].map(i => f['n' + i].value.trim()); if (!m.name[0]) return toast('ناوی کوردی بنووسە');
    if (readPrices().some(v => isNaN(v))) return toast('نرخەکە بە ژمارە بنووسە');
    if (!m.img && !cut) return toast('وێنەیەک هەڵبژێرە');
    m.color = +f.color.value; f.shape.value ? m.shape = f.shape.value : delete m.shape; f.hide.checked ? m.hide = true : delete m.hide; const z = f.scale.value / 100; z === 1 ? delete m.scale : m.scale = z;
    if (cut) { const four = await fourSizes(cut.cut, f.shape.value), ref = `${M.r.id}/${newId()}`; await Promise.all(Object.entries(four).map(([k, b]) => upload(`${ref}/${k}.webp`, b))); m.img = ref }
    const to = f.cat.value; warmUp({ cats: [{ items: [m] }] }); d.close();
    if (id && same(spot(id).m, m) && spot(id).c.id === to) return;
    change(id ? `${m.name[0]} نوێ کرایەوە` : `${m.name[0]} زیاد کرا`, () => { const now = id && spot(id), c = M.d.cats.find(c => c.id === to); if (now && now.c === c) c.items[now.i] = m; else { if (now) now.c.items.splice(now.i, 1); c.items.push(m) } }, redrawFoods);
  }) };
}
/* گرد: چوار گۆشەکە بەتاڵن و ناوەڕاستی لاکان پڕن */
function isRound(c) { const w = c.width, h = c.height, p = pen(c).getImageData(0, 0, w, h).data, a = (x, y) => p[((y * h | 0) * w + (x * w | 0)) * 4 + 3] > 128; return ![[.08, .08], [.92, .08], [.08, .92], [.92, .92]].some(q => a(...q)) && [[.5, .04], [.5, .95], [.04, .5], [.95, .5], [.18, .18], [.81, .81], [.18, .81], [.81, .18]].every(q => a(...q)) }

/* پرۆمپت بۆ دروستکردنەوەی وێنە بە زیرەکی دەستکرد */
const packPrompt = `Combine all the items in my attached photos into one professional menu product photo of a meal deal.

Keep it honest: exactly the same items, the same number of each, the same portions, packaging and labels. Do not add or remove anything.

- All items together as one tight group, larger ones behind, smaller ones in front
- Front view, camera slightly above, every item clearly visible and nothing cut off
- The group fills about 85% of a square image, at least 1500 x 1500
- Fresh, appetizing, natural colors, realistic texture
- Soft studio light from the upper left, everything in sharp focus
- Background: one flat pure white #FFFFFF
- No shadow, no reflection, no table
- No hands, props, text, price, logo or watermark other than the real labels`;
const promptFor = s => s === 'pack' ? packPrompt : `Recreate the ${s === 'tall' ? 'drink' : 'dish'} in my attached photo as a professional menu product photo.

Keep it honest: same ${s === 'tall' ? 'product, same bottle or can, same label' : 'dish, same ingredients, same toppings, same portion and packaging'}. Do not add or remove anything.

Angle: ${s === 'round' ? 'directly from above, perfectly round, the whole pizza or plate in view' : s === 'tall' ? 'straight from the front, standing upright' : 'front view, camera slightly above'}

- Only this one item, whole and centered, nothing cut off
- It fills about 85% of a square image, at least 1500 x 1500
- Fresh, appetizing, natural colors, realistic texture
- Soft studio light from the upper left, everything in sharp focus
- Background: one flat pure white #FFFFFF
- No shadow, no reflection, no table, no plate unless it is in my photo
- No hands, props, text, logo or watermark${s === 'tall' ? ' other than the real label' : ''}`;
function promptSheet(s) {
  const d = sheet('پرۆمپتی وێنە', `<ol class="steps"><li>${s === 'pack' ? '' : 'جۆری وێنەکە هەڵبژێرە و '}پرۆمپتەکە کۆپی بکە.</li><li>لە ChatGPT یان Gemini وێنەی ڕاستەقینەی ${s === 'pack' ? 'هەموو خواردنەکانی پاکێجەکە' : 'خواردنەکە'} هاوپێچ بکە و پرۆمپتەکەی لەگەڵ بنێرە.</li><li>وێنە نوێیەکە لێرە باربکە. پشتەوەکەی خۆکار لادەبرێت.</li></ol><fieldset class="seg"${s === 'pack' ? ' hidden' : ''}>${SHAPES.map(([v, w]) => `<label><input type="radio" name="ps" value="${v}"${v === s ? ' checked' : ''}><span>${w}</span></label>`).join('')}</fieldset><pre dir="ltr" lang="en"></pre><div class="stick"><button class="big go">${icon('copy')} کۆپی</button></div>`);
  const p = $('pre', d), put = () => p.textContent = promptFor(s === 'pack' ? s : $('[name=ps]:checked', d).value); put(); d.addEventListener('change', put);
  $('.stick button', d).onclick = async () => { await copyText(p.textContent); toast('پرۆمپتەکە کۆپی کرا') };
}

/* ───── بەشەکان ───── */
function catsSheet() {
  const was = copyOf(M.d), clear = !pending();
  const d = sheet('بەشەکانی مینۆ', '<div id="cl"></div><button class="big soft" data-new>' + icon('plus') + ' بەشی نوێ</button><div class="stick"><button class="big go" data-close>باشە</button></div>', 'tall'), l = $('#cl', d);
  const put = () => l.innerHTML = M.d.cats.map((c, i) => `<div class="cat" data-i="${i}">${LANGS.map((w, k) => `<input data-k="${k}" value="${esc(c.name[k])}" maxlength="40" aria-label="ناوی بەش، ${w}" placeholder="${w}" ${k === 2 ? 'dir="ltr"' : ''}>`).join('')}<div class="tools3"><button class="round" data-go="-1" aria-label="بۆ سەرەوە"${i ? '' : ' disabled'}>${icon('up')}</button><button class="round" data-go="1" aria-label="بۆ خوارەوە"${i < M.d.cats.length - 1 ? '' : ' disabled'}>${icon('down')}</button><small>${c.items.length} خواردن</small>${c.items.length || M.d.cats.length < 2 ? '' : '<button class="link red" data-rm>سڕینەوە</button>'}</div></div>`).join('');
  put(); l.addEventListener('input', e => { M.d.cats[e.target.closest('.cat').dataset.i].name[e.target.dataset.k] = e.target.value; touched() });
  l.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.closest('.cat').dataset.i, C = M.d.cats; if (b.dataset.go) C.splice(i + +b.dataset.go, 0, ...C.splice(i, 1)); else C.splice(i, 1); put(); touched() });
  $('[data-new]', d).onclick = () => { if (M.d.cats.length >= 30) return; M.d.cats.push({ id: newId(6), name: ['', '', ''], color: M.d.cats.length % 4, items: [] }); put(); l.lastChild.querySelector('input').focus(); touched() };
  d.addEventListener('close', () => { M.d.cats = M.d.cats.filter(c => c.items.length || c.name[0].trim() || M.d.cats.length < 2); const now = M.d; if (clear && !same(now, was)) { M.d = was; change('بەشەکان نوێ کرانەوە', () => { M.d = now }, redrawFoods) } else { redrawFoods(); touched() } });
}

/* ───── زانیاری ───── */
const ltr = s => `\u2066${s}\u2069`;      // ژمارە و ناوی ئینگلیزی لەناو دێڕی کوردیدا پێچەوانە نابنەوە
function infoView() {
  const d = M.d, c = d.contact, get = k => k.split('.').reduce((o, p) => o[p], d);
  const three = (k, w) => `<label>${w}<input data-path="${k}.0" value="${esc(get(k)[0])}" maxlength="60"></label><details class="langs"><summary>عربي و English</summary><div>${[1, 2].map(i => `<input data-path="${k}.${i}" value="${esc(get(k)[i])}" placeholder="${LANGS[i]}" maxlength="60" aria-label="${w}، ${LANGS[i]}" ${i === 2 ? 'dir="ltr" lang="en"' : ''}>`).join('')}</div></details>`;
  const part = (k, w, now, html) => `<details class="part" data-part="${k}"${M.open === k ? ' open' : ''}><summary><span><strong>${w}</strong><small>${esc(now) || 'هێشتا بەتاڵە'}</small></span></summary><div>${html}</div></details>`;
  $('#view').innerHTML = `<form class="info">
  ${part('phone', 'ژمارەی مۆبایل', c.phones.map(ltr).join('، '), [0, 1, 2, 3].map(i => i <= c.phones.length ? `<input data-phone="${i}" inputmode="tel" dir="ltr" value="${esc(c.phones[i] || '')}" placeholder="0750 000 0000" maxlength="20" aria-label="ژمارە ${i + 1}">` : '').join(''))}
  ${part('hours', 'کاتی کارکردن', c.anytime ? '' : c.open === c.close ? '24 کاتژمێر' : `${c.open} تا ${c.close}`, `<div class="two"><label>کردنەوە<input type="time" data-path="contact.open" value="${c.open}" required></label><label>داخستن<input type="time" data-path="contact.close" value="${c.close}" required></label></div><p class="hint">ئەگەر 24 کاتژمێر کراوەیە، هەردووکیان وەک یەک بنووسە.</p>`)}
  ${part('place', 'ناونیشان و نەخشە', [c.city[0], c.street[0]].filter(Boolean).join('، '), three('contact.city', 'شار') + three('contact.street', 'شەقام') + `<label>لینکی نەخشە<input data-path="contact.map" dir="ltr" inputmode="url" value="${esc(c.map)}" placeholder="https://maps.app.goo.gl/…"></label>`)}
  ${part('tiktok', 'تیکتۆک', c.tiktok ? ltr('@' + c.tiktok) : '', `<label>ناو یان لینکی تیکتۆک<input data-path="contact.tiktok" dir="ltr" value="${esc(c.tiktok)}" autocapitalize="none"></label>`)}
  ${part('facebook', 'فەیسبووک', c.facebook ? 'هەیە' : '', `<label>لینکی پەیجی فەیسبووک<input data-path="contact.facebook" dir="ltr" value="${esc(c.facebook || '')}" autocapitalize="none" placeholder="https://www.facebook.com/..."></label>`)}
  ${part('name', 'ناو و لۆگۆ', d.name[0], `<div class="logo"><img src="${esc(logoURL(d, M.r.folder))}" alt="" width="84" height="84"><label class="big soft file">${icon('camera')} <span>گۆڕینی لۆگۆ</span><input type="file" accept="image/*" id="logo"></label></div>` + three('name', 'ناوی خواردنگە') + three('slogan', 'دروشم'))}
  ${auth.dev ? part('dev', 'ستایل و ڤیدیۆ', LOOKS.find(l => l[0] === lookOf(d.options))[1], `${kindsHTML(lookOf(d.options))}<div class="filmbox"></div><label class="title"${d.options?.burger === false ? ' hidden' : ''}>نووسینی سەر ڤیدیۆی ناوەڕاست<input data-film0 maxlength="40" value="${esc(d.options?.film?.[0] || '')}" placeholder="${lookOf(d.options) ? 'لەسەر خەڵووز' : 'بەرگرەکەمان'}"></label><fieldset class="paints"><legend>ڕەنگەکان</legend>${d.theme.map((t, i) => `<input type="color" data-paint="${i}" value="${t}" aria-label="ڕەنگی ${i + 1}">`).join('')}</fieldset><label class="check"><input type="checkbox" data-opt="likes"${d.options?.likes === false ? '' : ' checked'}><span>دڵ و لیستی کاپتن</span></label>`) : ''}</form>`;
  document.querySelectorAll('.part').forEach(p => p.addEventListener('toggle', () => { if (p.open) { M.open = p.dataset.part; document.querySelectorAll('.part[open]').forEach(q => q !== p && (q.open = false)) } else if (M.open === p.dataset.part) M.open = null }));
  const f = $('.info'); f.onsubmit = e => e.preventDefault(); if (auth.dev) stylePart(f);
  f.addEventListener('input', e => {
    queued = false; const t = e.target, p = t.dataset.path;
    if (p) { const k = p.split('.'), last = k.pop(); let v = t.value; if (last === 'tiktok') v = v.trim().replace(/^.*@/, '').replace(/[/?].*$/, ''); if (last === 'map' || last === 'facebook') v = (v.match(/https:\/\/\S+/) || [v.trim()])[0]; if (last === 'open' || last === 'close') { if (!v) return; delete M.d.contact.anytime } k.reduce((o, q) => o[q], M.d)[last] = v }
    if (t.dataset.phone) c.phones = [...f.querySelectorAll('[data-phone]')].map(i => digits(i.value).trim()).filter(Boolean);
    if (t.dataset.paint) { M.d.theme[t.dataset.paint] = t.value.toLowerCase(); useTheme(M.d.theme) }
    if (t.dataset.opt) M.d.options = { ...M.d.options, [t.dataset.opt]: t.checked };
    touched();
  });
  f.addEventListener('change', e => { if (e.target.dataset.phone) infoView() });
  $('#logo').onchange = async e => {
    const file = e.target.files[0]; if (!file) return; const box = $('.logo'); box.classList.add('busy');
    try {
      const s = await logoSet(file, M.d.theme, lookOf(M.d.options)), id = M.r.id, put = async (b, ext) => { const n = newId(12) + '.' + ext; await upload(`${id}/${n}`, b); return `${id}/${n}` };
      [M.d.logo, M.d.icon, M.d.og] = await Promise.all([put(s.logo, 'webp'), put(s.icon, 'png'), put(s.og, 'jpg')]); touched(); draw();
      if (auth.dev) toast('ڕەنگەکانیش لە لۆگۆکەوە وەربگیرێن؟', 'بەڵێ', () => { M.d.theme = s.colors; useTheme(s.colors); touched(); draw() });
    } catch (x) { toast(sayError(x)) } finally { box.classList.remove('busy') }
  };
}

/* گەشەپێدەر: جۆر و دوو ڤیدیۆکە */
function stylePart(f) {
  const o = () => M.d.options || {}, rid = M.r.id, put = v => { const n = { ...o(), ...v }; for (const k in n) if (n[k] === undefined) delete n[k]; M.d.options = n; touched() };
  const shot = (k, ref) => ref ? { mode: 'own', shot: `${SB}/storage/v1/object/public/menu/${ref}/${k === 'intro' ? 'p' : '08'}.webp`, pct: null } : { mode: 'ready', pct: null };
  const S = { look: lookOf(o()), intro: o().video === false ? { mode: 'none', pct: null } : shot('intro', o().intro), scroll: o().burger === false ? { mode: 'none', pct: null } : shot('scroll', o().scroll) };
  const redraw = filmBox($('.filmbox', f), S, async (k, made, tell) => { const ref = await sendFilm(rid, k, made, tell); if (M.r?.id !== rid) return; put(k === 'intro' ? { ...ref, video: true } : { ...ref, burger: true }); $('.title', f).hidden = o().burger === false; toast('ئامادەیە. بڵاوی بکەرەوە') },
    (k, mode) => { put(k === 'intro' ? { intro: undefined, video: mode !== 'none' } : { scroll: undefined, frames: undefined, burger: mode !== 'none' }); $('.title', f).hidden = o().burger === false });
  f.addEventListener('change', e => { if (e.target.name !== 'look') return; S.look = e.target.value; put({ look: S.look, media: undefined, ...(o().scroll ? {} : { frames: undefined }) }); lookClass(S.look); redraw(); $('[data-film0]', f).placeholder = S.look ? 'لەسەر خەڵووز' : 'بەرگرەکەمان' });
  $('[data-film0]', f).oninput = e => { const v = e.target.value.trim(); put({ film: v ? [v, '', ''] : undefined }) };
}

/* ───── ئامار ───── */
/* بێ ئینتەرنێت: ئەوەی دوایین جار بینراوە */
const seenLast = {};
async function lastSeen(k, get) { k += M.r.id; try { return seenLast[k] = await get() } catch (e) { if ((e.code === 'offline' || e.code === 'slow') && seenLast[k]) return seenLast[k]; throw e } }
async function statsView() {
  try {
    const from = day(new Date(Date.now() - 29 * 864e5)), l = await lastSeen('stats', () => rows(`stats?select=day,opens,visitors,items&restaurant_id=eq.${M.r.id}&day=gte.${from}&order=day.asc`)); if (M.tab !== 'stats') return;
    const by = new Map(l.map(x => [x.day, x])), days = Array.from({ length: 30 }, (_, i) => day(new Date(Date.now() - (29 - i) * 864e5))), val = days.map(k => by.get(k)?.visitors || 0), max = Math.max(1, ...val), sum = val.reduce((a, b) => a + b, 0), today = val[29], week = val.slice(-7).reduce((a, b) => a + b, 0);
    const seen = {}; l.forEach(x => Object.entries(x.items).forEach(([k, n]) => seen[k] = (seen[k] || 0) + n)); const all = [...(M.d.offers || []).filter(o => o.kind === 'pack').map(o => ({ ...o, name: [offerName(o)] })), ...items(M.d)].map(m => ({ m, n: seen[m.id] || 0 })).sort((a, b) => b.n - a.n), top = all.filter(x => x.n).slice(0, 8), most = top[0]?.n || 1;
    $('#view').innerHTML = `<section class="stats"><h2>کڕیارەکان</h2><dl><div><dt>ئەمڕۆ</dt><dd>${number(today)}</dd></div><div><dt>7 ڕۆژ</dt><dd>${number(week)}</dd></div><div><dt>30 ڕۆژ</dt><dd>${number(sum)}</dd></div></dl>
     <div class="chart" dir="ltr" role="img" aria-label="کڕیار لە 30 ڕۆژی ڕابردوو، زۆرترین ${max}">${val.map((v, i) => `<i data-n="${days[i].slice(5).replace('-', '/')}: ${v}" data-h="${(v / max * 100).toFixed(1)}"></i>`).join('')}</div><p class="axis" dir="ltr"><span>${days[0].slice(5).replace('-', '/')}</span><output></output><span>${days[29].slice(5).replace('-', '/')}</span></p>
     <h2>زۆرترین بینراو</h2>${top.length ? `<ol class="rank">${top.map(x => `<li>${tile(x.m)}<div><strong>${esc(x.m.name[0])}</strong><span class="meter"><b data-w="${x.n / most * 100}"></b></span></div><em>${number(x.n)}</em></li>`).join('')}</ol>` : '<p class="none">هێشتا هیچ ژمارەیەک نییە. لەگەڵ یەکەم کڕیار دەست پێدەکات.</p>'}
     <p class="hint">هەر مۆبایلێک لە ڕۆژێکدا یەک کڕیارە. هیچ زانیارییەکی کەسی هەڵناگیرێت.</p></section>`;
    document.querySelectorAll('.chart i').forEach(i => { i.style.height = Math.max(2, +i.dataset.h) + '%' }); document.querySelectorAll('.meter b').forEach(b => b.style.width = b.dataset.w + '%');
    const tell = e => { const i = e.target.closest('i'); if (i) $('.axis output').textContent = i.dataset.n }; $('.chart').addEventListener('pointerover', tell); $('.chart').addEventListener('click', tell);
  } catch (e) { oops(e) }
}
const oops = e => { if (e.code === 'signed_out' || e.code === 'not_allowed') return start(sayError(e)); $('#view').innerHTML = `<div class="center"><p>${esc(sayError(e))}</p><button class="big soft" data-tab="${M.tab}">دووبارە</button></div>` };

/* ───── مێژوو و هەژمار ───── */
async function moreView() {
  try {
    const l = await lastSeen('versions', () => rows(`versions?select=rev,by_dev,created_at,data&restaurant_id=eq.${M.r.id}&order=rev.desc&limit=31`)); if (M.tab !== 'more') return; M.old = l;
    $('#view').innerHTML = `<section><h2>مێژووی بڵاوکردنەوە</h2><p class="hint">هەر کاتێک هەڵەیەک کرا، لێرە دەیگەڕێنیتەوە بۆ پێشتر.</p><ol class="past">${l.slice(0, 30).map((v, i) => { const w = l[i + 1] ? changes(l[i + 1].data, v.data) : []; return `<li><div><strong>${when(v.created_at)}</strong>${v.by_dev ? '<span class="tag">گەشەپێدەر</span>' : ''}<p>${w.length ? esc(w.slice(0, 3).join('، ')) + (w.length > 3 ? ` و ${w.length - 3}ی تر` : '') : v.rev === 1 ? 'سەرەتا' : 'بێ گۆڕانکاری دیار'}</p></div>${i ? `<button class="pill" data-back="${i}">${icon('undo', 18)} گەڕاندنەوە</button>` : '<span class="tag now">ئێستا</span>'}</li>` }).join('')}</ol></section>
    <section class="account"><h2>هەژمار</h2>${APP ? '' : '<button class="big soft" data-do="install">بیخە سەر شاشەی مۆبایل</button>'}${auth.dev ? '' : '<button class="big soft" data-do="password">گۆڕینی وشەی نهێنی</button>'}<button class="big soft" data-do="out">${icon('out')} دەرچوون</button></section>`;
  } catch (e) { oops(e) }
}
function passwordSheet() {
  const d = sheet('گۆڕینی وشەی نهێنی', `<form><input type="text" autocomplete="username" value="${esc(M.r.slug + MAIL)}" hidden><label>وشەی ئێستا<input type="password" name="a" autocomplete="current-password" required></label><label>وشەی نوێ، لانیکەم 10 پیت<input type="password" name="b" autocomplete="new-password" minlength="10" maxlength="72" required></label><button class="big go">گۆڕین</button></form>`, 'small'), f = $('form', d);
  f.onsubmit = e => { e.preventDefault(); busy($('button.go', f), async () => { const bad = weak(f.b.value); if (bad) return toast(bad); await signIn(M.r.slug + MAIL, f.a.value, false); await http('/auth/v1/user', { method: 'PUT', body: { password: f.b.value, current_password: f.a.value } }); http('/auth/v1/logout?scope=others', { method: 'POST' }).catch(() => {}); d.close(); toast('وشەی نهێنی گۆڕدرا') }) };
}
/* بۆچی پاسۆردەکە قبوڵ نییە؟ بەتاڵ = باشە. ناوی خواردنگە یەکەم شتە کە کەسێک تاقی دەکاتەوە */
function weak(p) {
  const low = p.toLowerCase(), name = ['pizza', ...SLUG.split('-')].filter(w => w.length > 3).find(w => low.includes(w));
  if (name) return `ناوی خواردنگەکە (${name}) مەخەرە ناوی، چونکە ئاسان دەزانرێت`;
  if (p.length < 10) return `${10 - p.length} پیتی تر پێویستە`;
  if (new Set(low).size < 5) return 'زۆر پیتی دووبارەی تێدایە';
  if ('01234567890123456789'.includes(low) || 'abcdefghijklmnopqrstuvwxyz'.includes(low)) return 'ژمارە یان پیتی بە ڕیز مەنووسە';
  return '';
}

/* ───── پیشاندان و بڵاوکردنەوە ───── */
function clean(d) { d = copyOf(d); const t = a => a.map(s => s.trim()); d.name = t(d.name); d.slogan = t(d.slogan); d.contact.city = t(d.contact.city); d.contact.street = t(d.contact.street); d.cats.forEach(c => { c.name = t(c.name); c.items.forEach(m => { m.name = t(m.name); if (m.off && !soldOut(m)) delete m.off }) }); d.cats = d.cats.filter(c => c.items.length || c.name[0]); mend(d); return d }
function wrong(d) {
  if (!d.name[0]) return 'ناوی خواردنگەکە بنووسە'; if (d.cats.some(c => !c.name[0])) return 'بەشێک ناوی کوردی نییە'; const c = d.contact;
  if (c.phones.some(p => !/^[0-9 +]{6,20}$/.test(p))) return 'ژمارەیەکی مۆبایل دروست نییە'; if (!/^[A-Za-z0-9_.]{0,30}$/.test(c.tiktok)) return 'ناوی تیکتۆک دروست نییە'; if (c.facebook && !/^https:\/\/(www\.|m\.|web\.)?facebook\.com\/[^\s"<>]+$/i.test(c.facebook)) return 'لینکی فەیسبووک دروست نییە'; if (c.map && !/^https:\/\/[^\s"<>]{3,}$/.test(c.map)) return 'لینکی نەخشە دەبێت بە https:// دەست پێبکات';
  const free = items(d).find(m => !m.hide && [].concat(m.price).some(p => !p)); if (free) return `نرخی «${free.name[0]}» بنووسە`;
  if (!items(d).some(m => !m.hide)) return 'هەموو خواردنەکان شاراونەتەوە';
}
function preview() {
  const now = clean(M.d); keep.set('menu-draft:' + M.r.slug, { ...now, _logo: logoURL(now, M.r.folder) });
  const d = sheet('پیشاندان', `<iframe title="پیشاندانی مینۆ" src="preview.html?r=${M.r.slug}"></iframe><div class="stick"><button class="big go" data-pub>بڵاوکردنەوە</button></div>`, 'full'), b = $('[data-pub]', d);
  if (same(M.d, M.base)) b.remove(); else b.onclick = () => busy(b, async () => { if (await publish()) d.close() });
}
/* یەکسانن، هەرچەند ڕیزبەندی ناوەوەیان جیاواز بێت */
const sorted = x => Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x;
const alike = (a, b) => same(sorted(a), sorted(b));
async function publish(quiet) {
  const d = clean(M.d), bad = wrong(d), was = M.base.options?.intro; if (bad) { toast(bad); return false }
  try { M.rev = await rpc('publish', { r: M.r.id, base: M.rev, d }) } catch (e) {
    if (e.code !== 'changed_elsewhere') throw e; const [now] = await rows(`restaurants?select=rev,data&id=eq.${M.r.id}`);
    if (alike(now.data, d)) M.rev = now.rev;      // پێشتر گەیشتبوو، تەنها وەڵامەکە لە هێڵی خاودا ون بوو
    else
    if (await ask('مینۆکە لە شوێنێکی تر گۆڕدراوە', 'کەسێکی تر، یان مۆبایلێکی تر، دوای تۆ شتێکی بڵاو کردووەتەوە. دەتەوێت هی تۆ جێی ئەو بگرێتەوە؟ ئەوەی ئەو لە مێژوودا دەمێنێتەوە.', 'هی من دابنێ')) { M.rev = now.rev; M.base = now.data; return publish(quiet) } return false;
  }
  M.base = copyOf(d); if (same(clean(M.d), d)) M.d = copyOf(d); if (!pending()) { queued = false; keep.drop('menu-edit:' + M.r.slug) } if (!auth.dev) keep.set('menu-cache:' + M.r.slug, { ...M.r, rev: M.rev, data: M.base });
  if (!quiet) draw(); if (!quiet) toast(M.r.status === 'paused' ? 'هەڵگیرا. مینۆکە هێشتا بۆ کڕیار داخراوە' : 'بڵاوکرایەوە. کڕیار ئێستا دەیبینێت');
  if (auth.dev && was !== d.options?.intro) sweepFilms(M.r.id, d.options?.intro || '-').catch(() => {});
  rpc('unused', { r: M.r.id }).then(l => l.length && erase(l)).catch(() => {});
  return true;
}
function review() {
  const d = sheet('گۆڕانکارییەکان', `<ul class="diff">${(changes(M.base, M.d)).map(x => `<li>${esc(x)}</li>`).join('')}</ul><button class="big danger" data-x>هەڵوەشاندنەوەی هەمووی</button><div class="stick"><button class="big go" data-close>باشە</button></div>`);
  $('[data-x]', d).onclick = () => { const was = M.d; M.d = copyOf(M.base); useTheme(M.d.theme); touched(); d.close(); draw(); toast('هەڵوەشێنرایەوە', 'گەڕاندنەوە', () => { M.d = was; useTheme(was.theme); touched(); draw() }) };
}

app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const id = b.closest('[data-id]')?.dataset.id, t = b.dataset, deal = (M.d?.offers || []).find(o => o.id === b.closest('[data-offer]')?.dataset.offer);
  if (t.tab) { $('#toast').classList.remove('on'); M.tab = t.tab; $('#tabs').querySelectorAll('button').forEach(x => x.setAttribute('aria-current', x.dataset.tab === M.tab)); scrollTo(0, 0); return view() }
  if (t.back) { const v = M.old[t.back]; M.d = copyOf(v.data); if (!auth.dev) { M.d.theme = M.base.theme; M.d.options = M.base.options } useTheme(M.d.theme); touched(); draw(); return toast('ئامادەیە. سەیری بکە و بڵاوی بکەرەوە', 'پیشاندان', preview) }
  if (t.jump) return scrollTo({ top: $('#s-' + t.jump).offsetTop - 84, behavior: 'smooth' });
  ({ newOffer: () => pickOffer(), offer: () => anyFood(M.d)(deal.item || deal.items[0].id) && offerForm(deal), story: () => storySheet(deal), add: () => editFood(null, t.cat), edit: () => editFood(id), price: () => editPrice(id), cats: catsSheet, preview, review, publish: () => busy(b, publish), password: passwordSheet,
    off() { const { m } = spot(id), out = soldOut(m); keep.set('menu-knows', 1); change(out ? `${m.name[0]} هەیە` : `${m.name[0]} ئەمڕۆ نەماوە. بەیانی خۆی دەگەڕێتەوە`, () => { const x = spot(id).m; out ? delete x.off : x.off = workday() }, paintRow(id)) },
    show() { const { m } = spot(id); change(`${m.name[0]} دیارە`, () => { delete spot(id).m.hide }, paintRow(id)) },
    out: () => busy(b, async () => { if (!same(M.d, M.base) && !await ask('دەرچوون', 'گۆڕانکارییەکانت بڵاو نەکراونەتەوە. لەسەر ئەم مۆبایلە دەمێننەوە.', 'دەرچوون')) return; await signOut(); start() }), home: () => devHome(), install: installSheet, later() { keep.set('menu-app-later', 1); $('.install')?.remove() } })[t.do]?.();
});
