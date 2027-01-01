/* پەنێلی گەشەپێدەر: هەموو خواردنگەکان */
const LIMIT = { db: 500 * 1048576, files: 1024 * 1048576 };
const LIB = [['km-kebab', 'کەباب', 'كباب', 'Kebab', 'grill'], ['km-wings', 'باڵی مریشکی برژاو', 'جناح دجاج مشوي', 'Grilled wings', 'grill'], ['km-mixed', 'کەباب و تکەی مریشک', 'كباب وتكة دجاج', 'Kebab & chicken tikka', 'trays', 'round'], ['km-tray', 'سینی برژاوی تێکەڵ', 'صينية مشاوي مشكّلة', 'Mixed grill tray', 'trays', 'round'], ['pepperoni', 'پیتزای پەپەرۆنی', 'بيتزا بيبروني', 'Pepperoni pizza', 'pizza', 'round'], ['chicken', 'پیتزای مریشک', 'بيتزا دجاج', 'Chicken pizza', 'pizza', 'round'], ['supreme', 'پیتزای تێکەڵ', 'بيتزا مشكّلة', 'Mixed pizza', 'pizza', 'round'], ['burger', 'چیزبەرگر', 'چيز برگر', 'Cheeseburger', 'fastfood', '', .86], ['crispy', 'ساندویچی کریسپی', 'سندويچ كرسبي', 'Crispy sandwich', 'fastfood'], ['shawarma', 'شاورمە', 'شاورما', 'Shawarma', 'fastfood'], ['bowl', 'باوڵی کریسپی', 'بول كرسبي', 'Crispy bowl', 'fastfood', '', .92], ['fries', 'فینگەر', 'فنگر', 'French fries', 'fastfood', '', .9], ['pepsi', 'پێپسی', 'بيبسي', 'Pepsi', 'drinks', 'tall'], ['cocacola', 'کۆکا کۆلا', 'كوكا كولا', 'Coca-Cola', 'drinks', 'tall'], ['sprite', 'سپرایت', 'سبرايت', 'Sprite', 'drinks', 'tall'], ['cocacola-original', 'کۆکا کۆلا ئۆریجیناڵ', 'كوكا كولا أوريجينال', 'Coca-Cola Original', 'drinks', 'tall'], ['water', 'ئاو', 'مي', 'Water', 'drinks', 'tall']];
const LIBCATS = [['grill', 'کەباب', 'كباب', 'Kebab'], ['trays', 'سینی', 'صواني', 'Trays'], ['pizza', 'پیتزا', 'بيتزا', 'Pizza'], ['fastfood', 'فاست فوود', 'فاست فود', 'Fast food'], ['drinks', 'خواردنەوە', 'مشروبات', 'Drinks']];
const inLook = (l, look) => l[4] === 'drinks' || (look === 'grill') === ['grill', 'trays'].includes(l[4]);
const FIRST_PICK = ['burger', 'fries', 'pepsi', 'km-kebab', 'km-wings', 'km-mixed'];
let O = null;
const daysTo = d => d ? Math.round((Date.parse(d) - Date.parse(day())) / 864e5) : null;
const paid = r => { const n = daysTo(r.paid_until); return n === null ? ['', ''] : n < 0 ? [`${-n} ڕۆژە بەسەرچووە`, 'red'] : n <= 14 ? [`${n} ڕۆژی ماوە`, 'yellow'] : [`تا ${r.paid_until}`, ''] };

async function devHome() {
  M.r = null; appIcon(SITE + 'apple-touch-icon.png', 'مینۆکان'); useTheme(['#f58030', '#18b7b2', '#1f2b33', '#f7881f']); lookClass(''); app.innerHTML = '<div class="center"><span class="spin"></span></div>';
  const [b0] = auth.box(); try { O = await rpc('overview'); keep.set('menu-over', O, b0) } catch (e) { if (['signed_out', 'not_allowed'].includes(e.code)) return start(sayError(e)); if (e.code === 'offline' || e.code === 'slow') O = keep.get('menu-over', b0); if (!O || e.code !== 'offline' && e.code !== 'slow') { app.innerHTML = `<div class="center"><p>${esc(sayError(e))}</p><button class="big soft" data-dev="again">دووبارە</button></div>`; return } }
  if (M.r) return;
  const asleep = (Date.now() - Date.parse(O.ping)) / 36e5 > 30, full = Math.max(O.db / LIMIT.db, O.files / LIMIT.files) * 100, meter = (w, n, max) => { const p = n / max * 100; return `<div class="gauge"><p><strong>${w}</strong><span dir="ltr">${size(n)} / ${max > 1e9 ? '1 GB' : '500 MB'}</span></p><span class="meter ${p >= 90 ? 'red' : p >= 70 ? 'yellow' : 'green'}"><b data-w="${Math.max(1, p)}"></b></span></div>` };
  app.innerHTML = `<header class="top"><h1>خواردنگەکان</h1><button class="round" data-dev="out" aria-label="دەرچوون">${icon('out')}</button></header><main class="home">
   ${installCard()}${asleep ? '<p class="alert">Supabase زیاتر لە ڕۆژێکە بێدەنگە. لە GitHub، بەشی Actions سەیری Keep-Alive بکە.</p>' : ''}
   <button class="big go wide" data-dev="new">${icon('plus')} خواردنگەی نوێ</button>
   <section>${O.list.map(r => `<button class="place" data-dev="open" data-r="${r.id}"><img src="${esc(logoURL({ logo: r.logo }, r.folder))}" alt="" width="58" height="58"><span><strong>${esc(r.name)}</strong><small class="${r.status === 'paused' ? 'red' : paid(r)[1]}">${r.status === 'paused' ? 'داخراوە' : paid(r)[0] || 'کراوەیە'}</small></span><em>${number(r.opens)}<small>بینین</small></em></button>`).join('') || '<p class="none">هێشتا هیچ نییە.</p>'}</section>
   <details class="part room"><summary><span><strong>شوێنی هەڵگرتن</strong><small class="${full >= 70 ? 'red' : ''}">${full < 1 ? 'کەمتر لە 1' : Math.round(full)}٪ پڕ بووە</small></span></summary><div>${meter('زانیاری', O.db, LIMIT.db)}${meter('وێنە و ڤیدیۆ', O.files, LIMIT.files)}</div></details></main>`;
  document.querySelectorAll('.meter b').forEach(b => b.style.width = b.dataset.w + '%');
}

function placeSheet(id) {
  const r = O.list.find(x => x.id === id), link = SITE + r.folder + '/', open = r.status === 'active', d = sheet(r.name, `
   <button class="big go wide" data-a="edit">${icon('pen')} گۆڕینی مینۆ</button>
   <div class="acts"><button data-a="see">${icon('eye', 26)}بینین</button><button data-a="card">${icon('qr', 26)}کارتی QR</button><button data-a="link">${icon('link', 26)}لینک</button><button data-a="invite">${icon('key', 26)}خاوەنکار</button></div><div class="invite"></div>
   <label class="check wideopen"><span>کڕیار دەیبینێت</span><span class="switch ${open ? 'on' : ''}"><input type="checkbox" data-a="pause"${open ? ' checked' : ''}><i></i></span></label>
   <details class="part"><summary><span><strong>بەشداری</strong><small class="${paid(r)[1]}">${[paid(r)[0], esc(r.price || '')].filter(Boolean).join('، ') || 'دانەنراوە'}</small></span></summary><div><form><div class="two"><label>تا<input type="date" name="until" value="${r.paid_until || ''}"></label><label>نرخ<input name="cost" maxlength="60" value="${esc(r.price || '')}" placeholder="250$ / ساڵ"></label></div><label>تێبینی<textarea name="memo" rows="2" maxlength="1000">${esc(r.note || '')}</textarea></label><button class="big soft">هەڵگرتن</button></form></div></details>
   <button class="link red" data-a="remove">سڕینەوەی ئەم خواردنگەیە</button>`, 'tall'), f = $('form', d);
  const save = status => rpc('settings', { r: id, new_status: status, until: f.until.value || null, cost: f.cost.value.trim(), memo: f.memo.value.trim() });
  f.onsubmit = e => { e.preventDefault(); busy($('button', f), async () => { await save(r.status); toast('هەڵگیرا'); d.dirty = true; Object.assign(r, { paid_until: f.until.value || null, price: f.cost.value, note: f.memo.value }) }) };
  d.addEventListener('close', () => { if (!M.r && d.dirty) devHome() });
  $('[data-a=pause]', d).onchange = async e => {
    const i = e.target, on = i.checked, s = i.parentNode; i.checked = !on; if (!on && !await ask('داخستنی مینۆ', `کڕیار تەنها «بەردەست نییە» دەبینێت. هیچ شتێک ناسڕێتەوە.`, 'دایبخە')) return;
    i.disabled = true; try { if (on) { const [q] = await rows(`restaurants?select=data&id=eq.${id}`), bad = wrong(q.data); if (bad) throw fail('not_ready', { say: bad }) } await save(on ? 'active' : 'paused'); r.status = on ? 'active' : 'paused'; i.checked = on; s.classList.toggle('on', on); d.dirty = true; toast(on ? 'کرایەوە' : 'داخرا') } catch (x) { toast(x.say || sayError(x)) } i.disabled = false;
  };
  d.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    ({
      edit: () => busy(b, async () => { d.dirty = false; await openMenu(id); d.close() }), see: () => open_(link), link: async () => { await copyText(link); toast('لینکەکە کۆپی کرا') }, card: () => openCard(r, r.theme, logoURL({ logo: r.logo }, r.folder), lookOf(r.options)),
      invite: async () => { if (r.owner && !await ask('لینکی نوێ', 'کاتێک خاوەنکار بەکاریدەهێنێت، وشەی نهێنی کۆنەکەی دەگۆڕێت.', 'دروستی بکە')) return; busy(b, async () => { const u = `${ENGINE}panel/?r=${r.slug}#setup=${await rpc('invite', { r: id })}`; $('.invite', d).innerHTML = `<p class="link-box" dir="ltr">${esc(u)}</p><p class="hint">بۆ خاوەنکاری بنێرە. 7 ڕۆژ و یەک جار کار دەکات.</p>`; await copyText(u); toast('لینکەکە کۆپی کرا') }) },
      remove: () => removeSheet(r, d)
    })[b.dataset.a]();
  });
}
const open_ = u => { const a = document.createElement('a'); Object.assign(a, { href: u, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove() };
function removeSheet(r, under) {
  const d = sheet('سڕینەوەی ' + r.name, `<p class="say">مینۆ، وێنەکان، مێژوو، هەژماری خاوەنکار و لینکی <b dir="ltr">/${esc(r.folder)}/</b> هەمووی دەسڕێنەوە و ناگەڕێنەوە. کارتە QR چاپکراوەکانیش ئیتر کار ناکەن.</p><p class="hint">ئەگەر تەنها بۆ ماوەیەک دەتەوێت، «ڕاگرتن» بەکاربهێنە.</p><form><label>بۆ دڵنیایی بنووسە <b dir="ltr">${esc(r.folder)}</b><input name="t" dir="ltr" autocomplete="off" autocapitalize="none"></label><button class="big danger" disabled>سڕینەوە</button></form>`, 'small'), f = $('form', d), b = $('button', f);
  f.t.oninput = () => b.disabled = f.t.value !== r.folder;
  f.onsubmit = e => { e.preventDefault(); busy(b, async () => { await server('remove', { restaurant: r.id, typed: f.t.value }); keep.drop('menu-edit:' + r.slug); d.close(); under.close(); toast('سڕایەوە'); devHome() }) };
}


/* ───── خواردنگەی نوێ: چوار هەنگاو، هەر جارە یەک شت ───── */
function newPlace() {
  const S = { look: '', intro: { mode: 'ready', pct: null }, scroll: { mode: 'ready', pct: null }, copy: false }, year = day(new Date(Date.now() + 365 * 864e5)); let step = 1, set = null, own = false, theme = ['#f58030', '#18b7b2', '#3c2213', '#f7881f'];
  const d = sheet('خواردنگەی نوێ', `<form class="wiz" novalidate><p class="pips" aria-hidden="true">${'<i></i>'.repeat(4)}</p>
   <section data-s="1"><h3>چ جۆرێکە؟</h3>${kindsHTML('')}${O.list.length ? '<button type="button" class="link" data-copy>کۆپی لە خواردنگەیەکی تر</button>' : ''}</section>
   <section data-s="2"><label class="copyof" hidden>کۆپی لە<select name="copy">${O.list.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label>
    <div class="fresh"><div class="logo mid"><label class="file"><img alt="" width="112" height="112" hidden><span class="ring">${icon('camera', 30)}</span><em>لۆگۆ</em><input type="file" accept="image/*"></label></div><fieldset class="paints" hidden>${theme.map((t, i) => `<input type="color" data-paint="${i}" value="${t}" aria-label="ڕەنگی ${i + 1}">`).join('')}</fieldset></div>
    <label>ناو بە کوردی<input name="ku" maxlength="60" autocomplete="off"></label><label>ناو بە ئینگلیزی<input name="en" dir="ltr" maxlength="60" autocomplete="off" autocapitalize="words"></label>
    <label>لینک<span class="url" dir="ltr">devmuhamad.com/<input name="folder" maxlength="31" autocapitalize="none" autocomplete="off" spellcheck="false"></span></label></section>
   <section data-s="3"><h3>دوو ڤیدیۆکە</h3><div class="filmbox"></div><label class="title">نووسینی سەر ڤیدیۆی ناوەڕاست<input name="film" maxlength="40"></label></section>
   <section data-s="4"><h3>کام لەمانەی هەیە؟</h3><fieldset class="pics"></fieldset></section>
   <div class="stick row2"><button type="button" class="big soft" data-back aria-label="گەڕانەوە">${icon('back')}</button><button class="big go" data-next>دواتر</button></div></form>`, 'tall'), f = $('form', d), go = $('[data-next]', d), all = k => [...d.querySelectorAll(k)];
  const word = () => S.look === 'grill' ? 'لەسەر خەڵووز' : 'بەرگرەکەمان', last = () => S.copy ? 2 : 4;
  const foods = () => $('.pics', d).innerHTML = LIB.map((l, i) => inLook(l, S.look) ? `<label><input type="checkbox" value="${i}"${FIRST_PICK.includes(l[0]) ? ' checked' : ''}><img src="${ENGINE}img/food/thumb/${l[0]}.webp" alt="" width="70" height="70"><span>${l[1]}</span></label>` : '').join('');
  const redraw = filmBox($('.filmbox', d), S, () => {}, k => { if (k === 'scroll') $('.title', d).hidden = S.scroll.mode === 'none' });
  const style = () => { f.film.placeholder = word(); foods(); redraw() };
  const show = n => { step = n; all('[data-s]').forEach(s => s.hidden = +s.dataset.s !== n); all('.pips i').forEach((p, i) => { p.className = i < n ? 'on' : ''; p.hidden = i >= last() }); $('[data-back]', d).hidden = n === 1; go.textContent = n === last() ? 'دروستکردن' : 'دواتر'; d.scrollTo(0, 0) };
  f.en.oninput = () => { if (!own) f.folder.value = f.en.value.trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 26); if (f.folder.value && !f.folder.value.includes('-')) f.folder.value += '-Menu' }; f.folder.oninput = () => own = true;
  f.addEventListener('change', async e => {
    const t = e.target; if (t.name === 'look') { S.look = t.value; style(); setTimeout(() => step === 1 && show(2), 220) }
    if (t.closest('.logo') && t.files?.[0]) { const box = $('.logo', d); box.classList.add('busy'); try { const file = t.files[0]; set = await logoSet(file, theme, S.look); set.file = file; theme = [...set.colors]; theme.forEach((c, i) => $(`[data-paint="${i}"]`, d).value = c); const i = $('img', box); i.src = set.preview.toDataURL(); i.hidden = false; $('.ring', box).hidden = true; $('.paints', d).hidden = false } catch (x) { toast(sayError(x)) } finally { box.classList.remove('busy') } }
    if (t.dataset.paint) theme[t.dataset.paint] = t.value.toLowerCase();
  });
  d.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) { if (step === 2) { S.copy = false; $('.copyof', d).hidden = true; $('.fresh', d).hidden = false } show(step - 1) }
    if (e.target.closest('[data-copy]')) { S.copy = true; $('.copyof', d).hidden = false; $('.fresh', d).hidden = true; show(2) }
    const k = e.target.closest('.kinds label'); if (k && $('input', k).checked && e.target !== $('input', k)) setTimeout(() => step === 1 && show(2), 220);      // هەمان جۆر دووبارە
  });
  const named = async () => {
    const folder = f.folder.value.trim(); if (!S.copy && !set) throw fail('no_logo'); if (!f.ku.value.trim()) throw fail('no_ku'); if (!f.en.value.trim()) throw fail('no_en');
    if (!/^(?=.{3,31}$)[A-Za-z0-9]+(-[A-Za-z0-9]+)+$/.test(folder)) throw fail('bad_folder'); if (O.list.some(r => r.folder.toLowerCase() === folder.toLowerCase()) || (await fetch(SITE + folder + '/', { method: 'HEAD', cache: 'no-store' })).ok) throw fail('folder_taken');
  };
  const create = async () => {
    const ku = f.ku.value.trim(), en = f.en.value.trim(), body = { folder: f.folder.value.trim(), paid_until: year, data: { name: [ku, ku, en] } };
    if (S.copy) { body.copy = f.copy.value; const r = await server('create', body); d.close(); await devHome(); return toast('دروست بوو', 'کردنەوە', () => openMenu(r.id)) }
    const pick = [...f.querySelectorAll('.pics input:checked')].map(i => LIB[i.value]); if (!pick.length) throw fail('no_pick');
    if (FILM_KINDS.some(([k]) => S[k].pct != null)) throw fail('film_wait');
    const pics = await logoSet(set.file, theme, S.look), refs = {}; body.files = {};
    for (const [k, ext] of [['logo', 'webp'], ['icon', 'png'], ['og', 'jpg']]) { const n = newId(12) + '.' + ext; refs[k] = '{{id}}/' + n; body.files[n] = { type: pics[k].type, body: await new Promise(r => { const R = new FileReader; R.onload = () => r(R.result.split(',')[1]); R.readAsDataURL(pics[k]) }) } }
    const title = f.film.value.trim(), options = { look: S.look, video: S.intro.mode !== 'none', burger: S.scroll.mode !== 'none', ...(title && title !== word() ? { film: [title, '', ''] } : {}) };
    let n = 0; body.data = { v: 1, name: [ku, ku, en], slogan: ['', '', ''], theme, options, ...refs, contact: { city: ['', '', ''], street: ['', '', ''], phones: [], tiktok: '', facebook: '', map: '', open: '00:00', close: '00:00', anytime: true },
      cats: LIBCATS.map((c, i) => ({ id: c[0], name: c.slice(1), color: i % 4, items: pick.filter(p => p[4] === c[0]).map(p => ({ id: p[0].replace(/^km-/, ''), img: 'lib/' + p[0], name: p.slice(1, 4), price: 0, color: n++ % 4, ...(p[5] ? { shape: p[5] } : {}), ...(p[6] ? { scale: p[6] } : {}) })) })).filter(c => c.items.length) };
    const r = await server('create', body);
    /* ڤیدیۆکان دوای دروستبوون دەچن، چونکە ئەوکات شوێنیان هەیە */
    const mine = FILM_KINDS.filter(([k]) => S[k].mode === 'own'); let lost = false;
    if (mine.length) { go.classList.remove('busy'); try { for (const [i, [k]] of mine.entries()) Object.assign(options, await sendFilm(r.id, k, S[k].made, v => go.textContent = `ڤیدیۆ ${i + 1} لە ${mine.length}: ${Math.round(v * 100)}%`)); const [now] = await rows(`restaurants?select=rev,data&id=eq.${r.id}`); await rpc('publish', { r: r.id, base: now.rev, d: { ...now.data, options } }) } catch { lost = true } }
    d.close(); await openMenu(r.id); toast(lost ? 'دروست بوو، بەڵام ڤیدیۆکە نەچوو. لە زانیاری، «ستایل و ڤیدیۆ» دووبارەی بکەرەوە' : 'دروست بوو. نرخەکان دابنێ');
  };
  f.onsubmit = e => { e.preventDefault(); if (go.classList.contains('busy')) return; busy(go, async () => { if (step === 2) await named(); if (step === last()) { f.classList.add('wait'); try { await create() } finally { f.classList.remove('wait'); if (d.open) show(step) } } else show(step + 1) }) };
  style(); show(1);
}
Object.assign(ERRORS, { no_logo: 'لۆگۆکە باربکە', no_ku: 'ناوی کوردی بنووسە', no_en: 'ناوی ئینگلیزی بنووسە', no_pick: 'لانیکەم یەک خواردن هەڵبژێرە', film_wait: 'چاوەڕێ بە، ڤیدیۆکە هێشتا ئامادە دەبێت', bad_options: 'ستایل یان ڤیدیۆکە دروست نییە' });
app.addEventListener('click', e => { const b = e.target.closest('[data-dev]'); if (!b) return; ({ again: devHome, new: newPlace, open: () => placeSheet(b.dataset.r), install: installSheet, out: () => busy(b, async () => { await signOut(); start() }) })[b.dataset.dev]() });
