/* پەنێلی گەشەپێدەر: هەموو خواردنگەکان */
const LIMIT = { db: 500 * 1048576, files: 1024 * 1048576 };
const LIB = [['pepperoni', 'پیتزای پەپەرۆنی', 'بيتزا بيبروني', 'Pepperoni pizza', 'pizza', 'round'], ['chicken', 'پیتزای مریشک', 'بيتزا دجاج', 'Chicken pizza', 'pizza', 'round'], ['supreme', 'پیتزای تێکەڵ', 'بيتزا مشكّلة', 'Mixed pizza', 'pizza', 'round'], ['burger', 'چیزبەرگر', 'چيز برگر', 'Cheeseburger', 'fastfood', '', .86], ['crispy', 'ساندویچی کریسپی', 'سندويچ كرسبي', 'Crispy sandwich', 'fastfood'], ['shawarma', 'شاورمە', 'شاورما', 'Shawarma', 'fastfood'], ['bowl', 'باوڵی کریسپی', 'بول كرسبي', 'Crispy bowl', 'fastfood', '', .92], ['fries', 'فینگەر', 'فنگر', 'French fries', 'fastfood', '', .9], ['pepsi', 'پێپسی', 'بيبسي', 'Pepsi', 'drinks', 'tall'], ['cocacola', 'کۆکا کۆلا', 'كوكا كولا', 'Coca-Cola', 'drinks', 'tall'], ['sprite', 'سپرایت', 'سبرايت', 'Sprite', 'drinks', 'tall'], ['cocacola-original', 'کۆکا کۆلا ئۆریجیناڵ', 'كوكا كولا أوريجينال', 'Coca-Cola Original', 'drinks', 'tall'], ['water', 'ئاو', 'مي', 'Water', 'drinks', 'tall']];
const LIBCATS = [['pizza', 'پیتزا', 'بيتزا', 'Pizza'], ['fastfood', 'فاست فوود', 'فاست فود', 'Fast food'], ['drinks', 'خواردنەوە', 'مشروبات', 'Drinks']];
let O = null, gitState = '';
const daysTo = d => d ? Math.round((Date.parse(d) - Date.parse(day())) / 864e5) : null;
const paid = r => { const n = daysTo(r.paid_until); return n === null ? ['بەرواری بەشداری دانەنراوە', ''] : n < 0 ? [`بەشداری ${-n} ڕۆژە تەواو بووە`, 'red'] : n <= 14 ? [`${n} ڕۆژ ماوە لە بەشداری`, 'yellow'] : [`بەشداری تا ${r.paid_until}`, ''] };

async function devHome() {
  M.r = null; useTheme(['#f58030', '#18b7b2', '#1f2b33', '#f7881f']); app.innerHTML = '<div class="center"><span class="spin"></span></div>';
  try { O = await rpc('overview') } catch (e) { if (['signed_out', 'not_allowed'].includes(e.code)) return start(sayError(e)); app.innerHTML = `<div class="center"><p>${esc(sayError(e))}</p><button class="big soft" data-dev="again">دووبارە</button></div>`; return }
  if (M.r) return;
  const ping = (Date.now() - Date.parse(O.ping)) / 36e5, meter = (w, n, max, note) => { const p = n / max * 100, c = p >= 90 ? 'red' : p >= 70 ? 'yellow' : 'green'; return `<div class="gauge"><p><strong>${w}</strong><span dir="ltr">${size(n)} / ${max > 1e9 ? '1 GB' : '500 MB'}</span></p><span class="meter ${c}"><b data-w="${Math.max(1, p)}"></b></span><small>${note}</small></div>` };
  const soon = O.list.filter(r => { const n = daysTo(r.paid_until); return n !== null && n <= 14 });
  app.innerHTML = `<header class="top"><h1>خواردنگەکان</h1><button class="see" data-dev="out">دەرچوون</button></header><main class="home">
   ${gitState && gitState !== 'ok' ? `<button class="alert" data-dev="git">${gitState === 'missing' ? 'کلیلی GitHub دانەنراوە، بۆیە هێشتا ناتوانیت خواردنگەی نوێ دروست بکەیت. لێرە دابنێ' : 'کلیلی GitHub کار ناکات یان بەسەرچووە. لێرە نوێی بکەرەوە'}</button>` : ''}
   ${soon.map(r => `<p class="alert">${esc(r.name)}: ${paid(r)[0]}</p>`).join('')}
   <div class="tools"><button class="big go" data-dev="new">${icon('plus')} خواردنگەی نوێ</button></div>
   <section>${O.list.map(r => `<button class="place" data-dev="open" data-r="${r.id}"><img src="${esc(logoURL({ logo: r.logo }, r.folder))}" alt="" width="58" height="58"><span><strong>${esc(r.name)}</strong><small dir="ltr">/${esc(r.folder)}/</small><small class="${paid(r)[1]}">${r.status === 'paused' ? 'ڕاگیراوە. ' : ''}${paid(r)[0]}</small></span><em>${number(r.opens)}<small>کردنەوە</small></em></button>`).join('') || '<p class="none">هێشتا هیچ خواردنگەیەک نییە.</p>'}</section>
   <section><h2>شوێنی ماوە لە Supabase</h2>${meter('داتابەیس', O.db, LIMIT.db, 'نزیکەی 11 MB ـی هی سیستەمەکە خۆیەتی')}${meter('وێنە', O.files, LIMIT.files, 'وێنەی بەکارنەهاتوو خۆی دەسڕێتەوە')}
   <div class="gauge"><p><strong>چالاکهێشتنەوە</strong><span>${when(O.ping)}</span></p><small class="${ping > 30 ? 'red' : ''}">${ping > 30 ? 'زیاتر لە ڕۆژێکە کاری نەکردووە. لە GitHub بەشی Actions سەیری Supabase Keep-Alive بکە' : 'ڕۆژی چەند جارێک خۆی کار دەکات، بۆیە Supabase ناوەستێت'}</small></div></section></main>`;
  document.querySelectorAll('.meter b').forEach(b => b.style.width = b.dataset.w + '%');
  if (!gitState) server('github').then(x => { gitState = x.state; if (gitState !== 'ok' && $('.home') && !$('dialog[open]')) devHome() }).catch(() => {});
}

function placeSheet(id) {
  const r = O.list.find(x => x.id === id), link = SITE + r.folder + '/', d = sheet(r.name, `
   <button class="big go" data-a="edit">گۆڕینی مینۆ</button>
   <div class="two"><button class="big soft" data-a="card">${icon('qr')} کارتی QR</button><button class="big soft" data-a="link">${icon('link')} کۆپی لینک</button></div>
   <h3>چوونەژوورەوەی خاوەنکار</h3><p class="hint">${r.owner ? 'خاوەنکار وشەی نهێنی خۆی هەیە. لینکی نوێ وشە کۆنەکە دەگۆڕێت کاتێک بەکاردێت.' : 'لینکێک دروست بکە و بۆی بنێرە. خۆی وشەی نهێنی دادەنێت، تۆ نایبینیت.'}</p><button class="big soft" data-a="invite">${r.owner ? 'لینک بۆ وشەی نهێنی نوێ' : 'لینکی چوونەژوورەوە بۆ خاوەنکار'}</button><div class="invite"></div>
   <form><h3>بەشداری</h3><div class="two"><label>تا بەرواری<input type="date" name="until" value="${r.paid_until || ''}"></label><label>نرخ<input name="cost" maxlength="60" value="${esc(r.price || '')}" placeholder="250$ / ساڵ"></label></div><label>تێبینی، تەنها تۆ دەیبینیت<textarea name="memo" rows="2" maxlength="1000">${esc(r.note || '')}</textarea></label><button class="big soft">هەڵگرتن</button></form>
   <p class="hint">بەکارهێنان: وێنە ${size(r.files)}، مێژوو ${size(r.db)}، ${number(r.opens)} کردنەوە لە 30 ڕۆژدا.</p>
   <button class="big ${r.status === 'paused' ? 'go' : 'soft'}" data-a="pause">${r.status === 'paused' ? 'کردنەوەی مینۆ بۆ کڕیار' : 'ڕاگرتنی مینۆ'}</button><button class="big danger" data-a="remove">سڕینەوەی یەکجارەکی</button>`, 'tall'), f = $('form', d);
  const save = status => rpc('settings', { r: id, new_status: status, until: f.until.value || null, cost: f.cost.value.trim(), memo: f.memo.value.trim() });
  f.onsubmit = e => { e.preventDefault(); busy($('button', f), async () => { await save(r.status); toast('هەڵگیرا'); Object.assign(r, { paid_until: f.until.value || null, price: f.cost.value, note: f.memo.value }) }) };
  d.addEventListener('close', () => { if (!M.r && d.dirty) devHome() }); f.addEventListener('input', () => d.dirty = true);
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    ({
      edit: () => busy(b, async () => { d.dirty = false; await openMenu(id); d.close() }), link: async () => { await copyText(link); toast('لینکەکە کۆپی کرا') }, card: () => openCard(r, r.theme, logoURL({ logo: r.logo }, r.folder)),
      invite: () => busy(b, async () => { const u = `${ENGINE}panel/?r=${r.slug}#setup=${await rpc('invite', { r: id })}`; $('.invite', d).innerHTML = `<p class="link-box" dir="ltr">${esc(u)}</p><p class="hint">تا 7 ڕۆژ، و تەنها یەک جار کار دەکات. تەنها بۆ خاوەنکار بینێرە.</p>`; await copyText(u); toast('لینکەکە کۆپی کرا') }),
      pause: () => busy(b, async () => { const stop = r.status === 'active'; if (stop && !await ask('ڕاگرتنی مینۆ', `کڕیارەکانی ${r.name} تەنها نووسینی «بەردەست نییە» دەبینن. هیچ شتێک ناسڕێتەوە و هەر کاتێک بتەوێت دەیکەیتەوە.`, 'ڕایبگرە')) return; await save(stop ? 'paused' : 'active'); d.dirty = true; d.close(); toast(stop ? 'ڕاگیرا' : 'کرایەوە') }),
      remove: () => removeSheet(r, d)
    })[b.dataset.a]();
  });
}
function removeSheet(r, under) {
  const d = sheet('سڕینەوەی ' + r.name, `<p class="say">مینۆ، وێنەکان، مێژوو، هەژماری خاوەنکار و فۆڵدەری <b dir="ltr">${esc(r.folder)}</b> لە GitHub هەمووی دەسڕێنەوە و ناگەڕێنەوە. کارتە QR چاپکراوەکانیش ئیتر کار ناکەن.</p><p class="hint">ئەگەر تەنها بۆ ماوەیەک دەتەوێت، «ڕاگرتن» بەکاربهێنە.</p><form><label>بۆ دڵنیایی بنووسە <b dir="ltr">${esc(r.folder)}</b><input name="t" dir="ltr" autocomplete="off" autocapitalize="none"></label><button class="big danger" disabled>سڕینەوە</button></form>`, 'small'), f = $('form', d), b = $('button', f);
  f.t.oninput = () => b.disabled = f.t.value !== r.folder;
  f.onsubmit = e => { e.preventDefault(); busy(b, async () => { await server('remove', { restaurant: r.id, typed: f.t.value }); keep.drop('menu-edit:' + r.slug); d.close(); under.close(); toast('سڕایەوە'); devHome() }) };
}

function newPlace() {
  if (gitState && gitState !== 'ok') return gitSheet();
  let set = null, own = false; const year = day(new Date(Date.now() + 365 * 864e5)), theme = ['#f58030', '#18b7b2', '#3c2213', '#f7881f'];
  const d = sheet('خواردنگەی نوێ', `<form><fieldset class="seg"><label><input type="radio" name="how" value="" checked><span>لە سەرەتاوە</span></label><label><input type="radio" name="how" value="copy"${O.list.length ? '' : ' disabled'}><span>لقێک، یان کۆپی</span></label></fieldset>
   <label class="copyof" hidden>کۆپی لە<select name="copy">${O.list.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select><small class="hint">خواردن، نرخ، وێنە و لۆگۆی کۆپی دەبن. دوای ئەوە هەر یەکەیان جیایە.</small></label>
   <label>ناوی کوردی<input name="ku" required maxlength="60"></label><label>ناوی ئینگلیزی<input name="en" dir="ltr" required maxlength="60"></label>
   <label>لینک<span class="url" dir="ltr">devmuhamad.com/<input name="folder" required pattern="[A-Za-z0-9][A-Za-z0-9\\-]{1,30}" autocapitalize="none" spellcheck="false">/</span></label>
   <div class="fresh"><div class="logo"><img alt="" width="104" height="104" hidden><label class="big soft file">${icon('camera')} <span>لۆگۆ</span><input type="file" accept="image/*"></label></div>
    <fieldset class="paints"><legend>ڕەنگەکان، لە لۆگۆکەوە وەردەگیرێن</legend>${theme.map((t, i) => `<input type="color" data-paint="${i}" value="${t}" aria-label="ڕەنگی ${i + 1}">`).join('')}</fieldset>
    <fieldset class="pics"><legend>کام لەمانەی هەیە؟ دواتر نرخ دادەنێیت و هی تریش زیاد دەکەیت</legend>${LIB.map((l, i) => `<label><input type="checkbox" value="${i}"${['burger', 'fries', 'pepsi'].includes(l[0]) ? ' checked' : ''}><img src="${ENGINE}img/food/thumb/${l[0]}.webp" alt="" width="70" height="70" loading="lazy"><span>${l[1]}</span></label>`).join('')}</fieldset>
    <label class="check"><input type="checkbox" name="fast"><span>ڤیدیۆ و بەشی بەرگری هەبێت (بۆ فاست فوود)</span></label></div>
   <div class="two"><label>بەشداری تا<input type="date" name="until" value="${year}"></label><label>نرخ<input name="cost" maxlength="60" placeholder="250$ / ساڵ"></label></div>
   <p class="hint">بە داخراوی دروست دەبێت. کە نرخەکانت دانا، «کردنەوەی مینۆ بۆ کڕیار» لێبدە.</p><div class="stick"><button class="big go">دروستکردن</button></div></form>`, 'tall'), f = $('form', d);
  f.en.oninput = () => { if (!own) f.folder.value = f.en.value.trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 31) }; f.folder.oninput = () => own = true;
  f.addEventListener('change', async e => {
    if (e.target.name === 'how') { const c = f.how.value === 'copy'; $('.copyof', d).hidden = !c; $('.fresh', d).hidden = c }
    if (e.target.type === 'file' && e.target.files[0]) { const box = $('.fresh .logo', d); box.classList.add('busy'); try { const file = e.target.files[0]; set = await logoSet(file, theme); set.file = file; set.colors.forEach((c, i) => $(`[data-paint="${i}"]`, d).value = c); const i = $('img', box); i.src = set.preview.toDataURL(); i.hidden = false } catch (x) { toast(sayError(x)) } finally { box.classList.remove('busy') } }
  });
  f.onsubmit = e => { e.preventDefault(); busy($('.stick button', d), async () => {
    const copy = f.how.value === 'copy', ku = f.ku.value.trim(), en = f.en.value.trim(), folder = f.folder.value.trim(), body = { folder, paid_until: f.until.value, price: f.cost.value.trim(), data: { name: [ku, ku, en] } };
    if (copy) body.copy = f.copy.value;
    else {
      if (!set) return toast('لۆگۆکە باربکە'); const t = [...f.querySelectorAll('[data-paint]')].map(i => i.value.toLowerCase()), pick = [...f.querySelectorAll('.pics input:checked')].map(i => LIB[i.value]); if (!pick.length) return toast('لانیکەم یەک خواردن هەڵبژێرە');
      const pics = await logoSet(set.file, t), refs = {}; body.files = {};
      for (const [k, ext] of [['logo', 'webp'], ['icon', 'png'], ['og', 'jpg']]) { const n = newId(12) + '.' + ext; refs[k] = '{{id}}/' + n; body.files[n] = { type: pics[k].type, body: await new Promise(r => { const R = new FileReader; R.onload = () => r(R.result.split(',')[1]); R.readAsDataURL(pics[k]) }) } }
      let n = 0; body.data = { v: 1, name: [ku, ku, en], slogan: ['', '', ''], theme: t, options: { video: f.fast.checked, burger: f.fast.checked }, ...refs, contact: { city: ['هەولێر', 'أربيل', 'Erbil'], street: ['', '', ''], phones: [], tiktok: '', map: '', open: '09:00', close: '00:00' },
        cats: LIBCATS.map((c, i) => ({ id: c[0], name: c.slice(1), color: i, items: pick.filter(p => p[4] === c[0]).map(p => ({ id: p[0], img: 'lib/' + p[0], name: p.slice(1, 4), price: 0, color: n++ % 4, ...(p[5] ? { shape: p[5] } : {}), ...(p[6] ? { scale: p[6] } : {}) })) })).filter(c => c.items.length) };
    }
    const r = await server('create', body); d.close(); await devHome(); toast('دروست بوو. لینکەکە دوای نزیکەی یەک خولەک کار دەکات', 'نرخەکان دابنێ', () => openMenu(r.id));
  }) };
}
function gitSheet() {
  const d = sheet('کلیلی GitHub', `<p class="say">پەنێلەکە پێویستی بە کلیلێک هەیە بۆ ئەوەی فۆڵدەری خواردنگەکان دروست بکات و بسڕێتەوە. کلیلەکە تەنها لە Supabase دەمێنێتەوە و هیچ کەس نایبینێت.</p><ol class="steps"><li>لە GitHub کلیلێکی نوێ دروست بکە. ناوی: <b dir="ltr">menus</b>، ماوە: <b>1 ساڵ</b>.</li><li>لە <b dir="ltr">Repository access</b>: <b dir="ltr">Only select repositories</b> و تەنها <b dir="ltr">DM</b> هەڵبژێرە.</li><li>لە <b dir="ltr">Permissions</b>: <b dir="ltr">Contents</b> بکە بە <b dir="ltr">Read and write</b>. هیچی تر مەگۆڕە.</li><li>کلیلەکە کۆپی بکە و لە Supabase بە ناوی <b dir="ltr">GITHUB_TOKEN</b> دایبنێ.</li></ol><div class="two"><a class="big soft" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new">1. کردنەوەی GitHub</a><a class="big soft" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/ofhecgnugfphvripfapj/functions/secrets">2. کردنەوەی Supabase</a></div><div class="stick"><button class="big go">دامنا، تاقی بکەرەوە</button></div>`, 'tall'), b = $('.stick button', d);
  b.onclick = () => busy(b, async () => { gitState = (await server('github')).state; if (gitState === 'ok') { d.close(); toast('کلیلەکە کار دەکات'); devHome() } else toast(gitState === 'missing' ? 'هێشتا دانەنراوە' : 'GitHub کلیلەکەی قبوڵ نەکرد. مۆڵەتەکان ببینەوە') });
}
app.addEventListener('click', e => { const b = e.target.closest('[data-dev]'); if (!b) return; ({ again: devHome, new: newPlace, git: gitSheet, open: () => placeSheet(b.dataset.r), out: () => busy(b, async () => { await signOut(); start() }) })[b.dataset.dev]() });
