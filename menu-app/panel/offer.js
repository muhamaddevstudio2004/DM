/* وێنەی پاکێج و وێنەی ستۆری: هەردووکیان لەسەر مۆبایلەکە دروست دەکرێن */
/* خواردنەکە بەبێ سێبەرەکەی: وێنە گەورەکە + دەمامکی وێنەی لیستەکە کە سێبەری نییە */
const bareOnes = new Map;
function bare(m) {
  if (!bareOnes.has(m.img)) bareOnes.set(m.img, (async () => {
    const [big, th] = await Promise.all([openImage(imageURL(m.img, 'l')), openImage(imageURL(m.img, 't'))]), tw = th.naturalWidth, t = th.naturalHeight, box = big.naturalWidth / PAD, k = box / Math.max(tw, t), w = tw * k, h = t * k;
    const c = canvasOf(w, h), x = pen(c); x.drawImage(big, (box * PAD - w) / 2, (box * PAD - h) / 2, w, h, 0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(th, 0, 0, c.width, c.height); return c;
  })().catch(e => { bareOnes.delete(m.img); throw e }));
  return bareOnes.get(m.img);
}
/* parts: [{m, n}] → یەک وێنە: پیتزاکان لە پشتەوە، خواردنەوەکان لە تەنیشت، ئەوانی تر لە پێشەوە */
async function together(parts) {
  const want = parts.map(p => p.n); while (want.reduce((a, b) => a + b, 0) > 8) want[want.indexOf(Math.max(...want))]--;
  const units = []; for (const [i, p] of parts.entries()) { const c = await bare(p.m); for (let k = 0; k < want[i]; k++) units.push({ c, r: c.height / c.width, kind: p.m.shape === 'round' ? 'round' : p.m.shape === 'tall' || c.height / c.width > 1.5 ? 'tall' : 'flat' }) }
  const R = units.filter(u => u.kind === 'round'), T = units.filter(u => u.kind === 'tall'), F = units.filter(u => u.kind === 'flat'), all = [];
  const add = (u, x, base, w) => all.push({ c: u.c, x, y: base - w * u.r, w, h: w * u.r });      // x ناوەڕاستە، base ژێرەوەی
  /* چەند دانەیەک وەک کۆمەڵێک، نەک ڕیزێکی درێژ: لە پشتەوە کەمتر، لە پێشەوە زیاتر */
  const rowsOf = L => { const n = L.length, back = n < 3 ? 0 : n >> 1; return back ? [L.slice(0, back), L.slice(back)] : [L] };
  const pile = (L, base, size, lap, lift) => { const out = [], R = rowsOf(L); R.forEach((row, j) => { const W = row.map(u => u.r > 1 ? size / u.r * .92 : size), full = W.reduce((s, w, i) => s + (i ? (W[i - 1] + w) / 2 * lap : 0), 0); let x = -full / 2; row.forEach((u, i) => { if (i) x += (W[i - 1] + W[i]) / 2 * lap; out.push([u, x, base - (R.length - 1 - j) * size * lift, W[i]]) }) }); return out };
  let half = 0; const floor = 1000;
  if (R.length) {
    const n = Math.min(R.length, 4), D = [780, 660, 570, 520][n - 1], at = n === 1 ? [[0, 0]] : n === 2 ? [[-.21, -.3], [.21, 0]] : n === 3 ? [[0, -.52], [-.31, 0], [.31, -.04]] : [[-.3, -.56], [.3, -.6], [-.34, 0], [.34, -.04]];
    R.slice(0, 4).forEach((u, i) => { add(u, at[i][0] * D, floor + at[i][1] * D, D); half = Math.max(half, Math.abs(at[i][0]) * D + D / 2) });
  }
  const size = R.length ? [420, 350, 320, 300][Math.min(F.length, 4) - 1] : [640, 500, 480, 440][Math.min(F.length, 4) - 1], flats = F.length ? pile(F, floor + (R.length ? 90 : 0), size, .86, .52) : [];
  if (!R.length) for (const [, x, , w] of flats) half = Math.max(half, Math.abs(x) + w / 2);
  /* خواردنەوەکان: لەگەڵ پیتزا لە پێشەوە و لە گۆشەکان، لەگەڵ ئەوانی تر لە پشتەوە */
  if (R.length) T.forEach((u, i) => { const h = 520, w = h / u.r, s = i % 2 ? -1 : 1, k = i >> 1; add(u, s * (half - w * .34 - k * w * .7), floor + 70 + k * 34, w) });
  else if (F.length) T.forEach((u, i) => { const h = rowsOf(F).length > 1 ? 720 : 640, w = h / u.r, row = T.length > 2 || F.length === 1 && T.length === 1; add(u, row && T.length > 1 ? (i - (T.length - 1) / 2) * w * .86 : (i % 2 ? -1 : 1) * (half - w * (F.length > 1 ? .5 : -.12)), floor - (F.length > 1 ? 90 : 24), w) });
  else pile(T, floor, 860, .9, .24).forEach(a => add(...a));
  flats.forEach(a => add(...a));
  const l = Math.min(...all.map(a => a.x - a.w / 2)), r = Math.max(...all.map(a => a.x + a.w / 2)), t = Math.min(...all.map(a => a.y)), b = Math.max(...all.map(a => a.y + a.h)), k = 900 / Math.max(r - l, b - t), out = canvasOf((r - l) * k, (b - t) * k), x = pen(out);
  all.forEach((a, i) => {
    const im = resized(a.c, a.w * k, a.h * k), X = (a.x - a.w / 2 - l) * k, Y = (a.y - t) * k;
    if (i) { const s = canvasOf(out.width, out.height), q = pen(s); q.shadowColor = 'rgba(26,6,4,.5)'; q.shadowBlur = 26 * k; q.shadowOffsetY = 8 * k; q.drawImage(im, X, Y); q.shadowColor = 'transparent'; q.globalCompositeOperation = 'destination-in'; /* سێبەرەکە تەنها دەکەوێتە سەر خواردنی پشتەوە */ const mask = canvasOf(out.width, out.height), z = pen(mask); z.drawImage(out, 0, 0); z.drawImage(im, X, Y); q.drawImage(mask, 0, 0); x.drawImage(s, 0, 0) } else x.drawImage(im, X, Y);
  });
  return out;
}

/* ───── ئۆفەر لە پەنێلدا ───── */
const anyFood = d => id => items(d).find(m => m.id === id), openFood = d => id => items(d).find(m => m.id === id && !m.hide && !soldOut(m));
const offerOf = o => readOffer(o, openFood(M.d), workday()), offerName = (o, d = M.d) => readOffer(o, anyFood(d), workday()).name?.[0] || o.name?.[0] || anyFood(d)(o.item)?.name[0] || 'ئۆفەر';
/* ئەگەر خواردنەکە سڕایەوە یان نرخەکەی دابەزی، ئۆفەرێک کە ئیتر ڕاست نییە لادەبرێت. ناوەکانیان دەداتەوە */
function mend(d) { if (!d.offers) return []; const gone = []; d.offers = d.offers.filter(o => { const why = readOffer(o, anyFood(d), workday()).why, ok = !why || why === 'over'; if (!ok) gone.push(offerName(o, M.base || d)); return ok }); if (!d.offers.length) delete d.offers; return gone }
const plusDays = n => new Date(Date.parse(workday() + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const cutNow = m => { const o = (M.d.offers || []).find(o => o.kind === 'cut' && o.item === m.id); return o && !offerOf(o).why ? offerOf(o) : null };

function offersPart() {
  const l = M.d.offers || []; if (!l.length) return '';
  const say = r => r.why === 'over' ? 'کاتەکەی تەواو بوو' : r.why === 'gone' ? 'ئێستا نادیارە: خواردنێکی نەماوە' : `${money(r.now)}، ${r.till[0] || 'بەردەوام'}`;
  return `<section id="s-offers"><h2>ئۆفەر</h2>${l.map(o => { const r = offerOf(o), m = o.kind === 'pack' ? o : anyFood(M.d)(o.item), live = !r.why; return `<div class="row offer${live ? '' : ' dim'}" data-offer="${o.id}"><button class="pick" data-do="offer">${tile(m)}<span class="nm"><strong>${esc(offerName(o))}</strong><small>${say(r)}</small></span></button>${live ? `<button class="pill go" data-do="story" aria-label="وێنەی ستۆری بۆ ${esc(offerName(o))}">${icon('share', 20)} ستۆری</button>` : r.why === 'over' ? '<button class="tag" data-do="offer">نوێکردنەوە</button>' : ''}</div>` }).join('')}</section>`;
}

/* هەنگاوی 1: کام خواردن؟ */
function pickOffer(o, mine) {
  const count = new Map((o?.items || []).map(p => [p.id + '|' + (+p.s || 0), p.n])); let kind = o ? 'pack' : 'cut';
  const d = sheet(o ? 'خواردنەکانی پاکێج' : 'ئۆفەری نوێ', `${o ? '' : `<fieldset class="seg"><label><input type="radio" name="kind" value="cut" checked><span>داشکانی یەک خواردن</span></label><label><input type="radio" name="kind" value="pack"><span>پاکێج</span></label></fieldset>`}<p class="hint"></p><div id="ol"></div><div class="stick"><button class="big go" data-next></button></div>`, 'tall'), l = $('#ol', d), go = $('[data-next]', d);
  const on = M.d.cats.map(c => ({ c, l: c.items.filter(m => !m.hide && !soldOut(m) && [].concat(m.price).every(Boolean)) })).filter(x => x.l.length), one = k => { const [id, s] = k.split('|'); return [].concat(anyFood(M.d)(id).price)[s] };
  const total = () => { let n = 0, sum = 0; for (const [k, v] of count) { n += v; sum += one(k) * v } go.disabled = n < 2; go.textContent = n < 2 ? 'لانیکەم دوو دانە هەڵبژێرە' : `دواتر، نرخی ئاسایی ${number(sum)}` };
  const put = () => {
    $('.hint', d).textContent = kind === 'cut' ? 'دەست لەو خواردنە بدە کە هەرزانی دەکەیت.' : 'چەند دانە لە هەر خواردنێک؟'; go.parentNode.hidden = kind === 'cut';
    l.innerHTML = on.map(({ c, l }) => `<h3>${esc(c.name[0])}</h3>` + l.map(m => kind === 'cut' ? `<button class="row pick" data-cut="${m.id}">${tile(m)}<strong>${esc(m.name[0])}</strong><span class="was">${(M.d.offers || []).some(o => o.item === m.id) ? 'ئۆفەری هەیە' : money(m.price)}</span></button>`
      : [].concat(m.price).map((p, s, all) => { const k = m.id + '|' + s, n = count.get(k) || 0; return `<div class="row" data-k="${k}">${tile(m)}<span class="nm"><strong>${esc(m.name[0])}</strong><small>${all.length > 1 ? esc(sizeNames(m)[s][0]) + '، ' : ''}${number(p)}</small></span><span class="count3" dir="ltr"><button class="round" data-n="-1" aria-label="کەمتر"${n ? '' : ' disabled'}>−</button><b>${n}</b><button class="round" data-n="1" aria-label="زیاتر">+</button></span></div>` }).join('')).join('')).join('');
    total();
  };
  put(); d.addEventListener('change', e => { if (e.target.name === 'kind') { kind = e.target.value; put() } });
  l.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cut) { const id = b.dataset.cut, old = (M.d.offers || []).find(o => o.item === id); d.close(); return offerForm(old || { id: newId(), kind: 'cut', item: id, price: 0, until: plusDays(6) }, !old) }
    if (b.dataset.n) { const r = b.closest('[data-k]'), k = r.dataset.k, n = Math.max(0, Math.min(9, (count.get(k) || 0) + +b.dataset.n)); if (n && !count.has(k) && count.size >= 6) return toast('زۆرترین 6 جۆر خواردن'); n ? count.set(k, n) : count.delete(k); $('b', r).textContent = n; $('[data-n="-1"]', r).disabled = !n; total() }
  });
  go.onclick = () => { const parts = [...count].map(([k, n]) => { const [id, s] = k.split('|'); return +s ? { id, n, s: +s } : { id, n } }); d.close(); offerForm({ ...(o || { id: newId(), kind: 'pack', name: ['', '', ''], price: 0, color: 2, img: '', until: plusDays(6) }), items: parts }, !o || !(M.d.offers || []).some(x => x.id === o.id), true, mine) };
}

/* هەنگاوی 2 و 3: نرخی نوێ، و تا کەی */
/* وێنەی پاکێج: خۆکار لە وێنەی خواردنەکانەوە، یان وێنەیەک کە خاوەنکار خۆی دایدەنێت (own). mine: وێنەی نوێی خۆی کە هێشتا هەڵنەگیراوە */
function offerForm(old, fresh, remake, mine) {
  const o = copyOf(old), pack = o.kind === 'pack', food = pack ? null : anyFood(M.d)(o.item), today = workday(); if (o.until && o.until < today) o.until = plusDays(6);
  const usual = pack ? [o.items.reduce((t, p) => t + [].concat(anyFood(M.d)(p.id).price)[+p.s || 0] * p.n, 0)] : [].concat(food.price), names = pack ? [''] : sizeNames(food).map(s => s[0]), many = usual.length > 1;
  const spans = [[0, 'ئەمڕۆ'], [2, '3 ڕۆژ'], [6, '7 ڕۆژ']], known = spans.find(([n]) => plusDays(n) === o.until), pick = known ? known[0] : o.until ? 'date' : 'none'; let picture = null, tapped = o.off || 0, photo = null, use = mine ? 'mine' : o.img && (o.own || !remake) ? 'keep' : 'auto';
  const d = sheet(fresh ? 'نرخی ئۆفەر' : 'گۆڕینی ئۆفەر', `<form>
   <div class="plate deal c${pack ? o.color : food.color}"><b class="burst" hidden></b></div><p class="sum"></p>
   ${pack ? `<div class="warn"></div><fieldset class="seg tol" hidden><legend>ئەگەر پشتەوەکە باش لانەبرا</legend>${[[8, 'کەم'], [16, 'ئاسایی'], [34, 'زۆر']].map(([v, w]) => `<label><input type="radio" name="tol" value="${v}"${v === 16 ? ' checked' : ''}><span>${w}</span></label>`).join('')}</fieldset>
   <div class="two"><label class="big soft file">${icon('camera')} <span>وێنەی خۆم</span><input type="file" accept="image/*"></label><button type="button" class="big soft" data-items>${icon('pen', 20)} خواردنەکان</button></div><div class="links"><button type="button" class="link" data-prompt>پرۆمپتی وێنە</button><button type="button" class="link" data-auto hidden>وێنەی خۆکار</button></div>` : ''}
   <fieldset class="off"><legend>داشکان</legend><div class="steps5">${[10, 15, 20, 25, 30].map(n => `<button type="button" data-off="${n}" dir="ltr">${n}%</button>`).join('')}</div></fieldset>
   ${usual.map((p, i) => `<label>${many ? `نرخی نوێ، ${esc(names[i])} (ئێستا ${number(p)})` : 'نرخی نوێ بە دینار'}<input class="num op" inputmode="numeric" autocomplete="off" value="${[].concat(o.price)[i] ? number([].concat(o.price)[i]) : ''}"></label>`).join('')}
   <fieldset class="seg five"><legend>تا کەی؟</legend>${[...spans, ['date', 'بەروار'], ['none', 'بەردەوام']].map(([v, w]) => `<label><input type="radio" name="span" value="${v}"${v === pick ? ' checked' : ''}><span>${w}</span></label>`).join('')}</fieldset>
   <label class="dt"${pick === 'date' ? '' : ' hidden'}>دوایین ڕۆژ<input type="date" name="day" min="${today}" max="${plusDays(365)}" value="${o.until || plusDays(6)}"></label>
   ${pack ? `<details class="moreopt"><summary>زیاتر: ناوی تایبەت، ڕەنگ</summary><div>${LANGS.map((w, i) => `<label>ناوی پاکێج، ${w}<input name="n${i}" value="${esc(o.name[i])}" maxlength="40" ${i === 2 ? 'dir="ltr" lang="en"' : ''} placeholder="${i ? 'ئەگەر بەتاڵ بێت، کوردییەکە دەردەکەوێت' : 'بۆ نموونە: پاکێجی خێزانی'}"></label>`).join('')}<fieldset class="dots"><legend>ڕەنگی پشتەوە</legend>${[0, 1, 2, 3].map(i => `<label><input type="radio" name="color" value="${i}"${+o.color === i ? ' checked' : ''}><span class="c${i}"></span></label>`).join('')}</fieldset></div></details>` : ''}
   ${fresh ? '' : '<button type="button" class="link red" data-end>کۆتایی بهێنە بەم ئۆفەرە</button>'}
   <div class="stick"><button class="big go">${word()}</button></div></form>`, 'tall');
  const f = $('form', d), plate = $('.plate', d), burst = $('.burst', d), inputs = [...d.querySelectorAll('.op')]; inputs.forEach(commas);
  const read = () => { const v = inputs.map(i => priceOf(i.value)); o.price = many || (!pack && Array.isArray(food.price)) ? v : v[0]; const s = f.span.value; o.until = s === 'none' ? '' : s === 'date' ? f.day.value : plashed(s); if (pack) { o.color = +f.color.value; o.name = [0, 1, 2].map(i => f['n' + i].value.trim()); if (!o.name[0]) o.name = ['', '', ''] } return readOffer(o, anyFood(M.d), today) }, plashed = s => plusDays(+s);
  const look = () => {
    const r = read(); $('.dt', d).hidden = f.span.value !== 'date'; if (pack) plate.className = `plate deal c${o.color}`;
    burst.hidden = !!r.why || !r.off; burst.textContent = r.off ? `-${r.off}%` : ''; const nm = offerName(r.why ? { ...o, price: pack ? 1 : 0 } : o);
    $('.sum', d).innerHTML = `<strong>${esc(nm)}</strong><span>${r.why ? `نرخی ئاسایی ${money(usual)}` : `${many ? '' : `<s>${number(usual[0])}</s> <b>${number(r.now[0])}</b>، `}${r.save ? cheaper(r.save)[0] + '، ' : ''}${r.till[0] || 'بەردەوام'}`}</span>`;
    d.querySelectorAll('[data-off]').forEach(b => b.setAttribute('aria-pressed', !r.why && tapped === +b.dataset.off));
  };
  /* نرخێکی ڕێک بۆ 250 دینار، هەمیشە لە قازانجی کڕیار: 25% هەرگیز نابێت بە 22% */
  const less = (p, n) => { const step = p > 250 ? 250 : 1, v = Math.floor(p * (1 - n / 100) / step + 1e-9) * step; return Math.max(step, v) };
  const put = e => { plate.querySelectorAll('img,canvas').forEach(x => x.remove()); plate.prepend(e) }, asImage = ref => Object.assign(new Image, { src: imageURL(ref, 's'), alt: '' });
  const showPicture = async () => { if (!pack) { put(asImage(food.img)); return } $('[data-auto]', d).hidden = use === 'auto' || use === 'keep' && !o.own; if (use === 'mine') { put(dressed(mine, 420, isRound(mine) ? 'round' : '')); return } if (use === 'keep') { put(asImage(o.img)); if (o.own && remake) $('.warn', d).textContent = 'وێنەکە هی خۆتە. ئەگەر لەگەڵ خواردنە نوێیەکان ناگونجێت، بیگۆڕە'; return } $('.warn', d).textContent = ''; $('.tol', d).hidden = true; plate.classList.add('busy'); try { picture = await together(o.items.map(p => ({ m: anyFood(M.d)(p.id), n: p.n }))); if (use === 'auto') put(dressed(picture, 420, 'round')) } catch (e) { toast(sayError(e)) } finally { plate.classList.remove('busy') } };
  const cutPhoto = async () => { plate.classList.add('busy'); $('.warn', d).textContent = ''; try { webpReady().catch(() => {}); await new Promise(r => setTimeout(r, 30)); const c = await cutout(photo, +f.tol.value); mine = c.cut; use = 'mine'; $('.tol', d).hidden = false; await showPicture(); $('.warn', d).textContent = c.warn.join('. ') } catch (e) { $('.warn', d).textContent = sayError(e) } finally { plate.classList.remove('busy') } };
  look(); showPicture(); f.addEventListener('input', e => { if (e.target.classList.contains('op')) { delete o.off; tapped = 0 } look() }); f.addEventListener('change', e => { if (e.target.type === 'file') { if (e.target.files[0]) { photo = e.target.files[0]; cutPhoto() } } else if (e.target.name === 'tol') cutPhoto(); else look() });
  f.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.off) { const n = tapped = +b.dataset.off; delete o.off; inputs.forEach((i, k) => i.value = number(less(usual[k], n))); if (read().off - n <= 5) o.off = n; look() }
    if ('items' in b.dataset) { read(); delete o.off; d.close(); pickOffer(o, use === 'mine' ? mine : null) }
    if ('prompt' in b.dataset) promptSheet('pack');
    if ('auto' in b.dataset) { use = 'auto'; mine = null; $('input[type=file]', d).value = ''; showPicture() }
    if ('end' in b.dataset) { d.close(); change(`ئۆفەری «${offerName(old)}» کۆتایی هات`, () => { M.d.offers = M.d.offers.filter(x => x.id !== old.id); if (!M.d.offers.length) delete M.d.offers }, redrawFoods) }
  });
  f.onsubmit = e => { e.preventDefault(); busy($('.stick button', d), async () => {
    const r = read(); if (inputs.some(i => !priceOf(i.value))) return toast('نرخی نوێ بنووسە، یان داشکانێک هەڵبژێرە'); if (r.why === 'dear') return toast('نرخی نوێ دەبێت لە نرخی ئاسایی کەمتر بێت'); if (r.why) return toast('بەروارەکە تەواو بووە'); if (f.span.value === 'date' && !o.until) return toast('بەروارێک هەڵبژێرە');
    if (pack && use !== 'keep') { if (use === 'auto' && !picture) picture = await together(o.items.map(p => ({ m: anyFood(M.d)(p.id), n: p.n }))); const four = await (use === 'mine' ? fourSizes(mine, isRound(mine) ? 'round' : '') : fourSizes(picture, 'round')), ref = `${M.r.id}/${newId()}`; await Promise.all(Object.entries(four).map(([k, b]) => upload(`${ref}/${k}.webp`, b))); o.img = ref; if (use === 'mine') o.own = true; else delete o.own; new Image().src = imageURL(ref, 't') }
    d.close(); if (same(o, (M.d.offers || []).find(x => x.id === o.id))) return; const nm = offerName(o);
    change(fresh ? `ئۆفەری «${nm}» دانرا` : `ئۆفەری «${nm}» نوێ کرایەوە`, () => { const l = M.d.offers || [], i = l.findIndex(x => x.id === o.id); if (i < 0) l.unshift(o); else l[i] = o; let past = 0; M.d.offers = l.filter(x => !(x.until && x.until < today) || ++past <= 8).slice(0, 30) }, redrawFoods); if (fresh) scrollTo(0, 0);
  }) };
}

/* ───── وێنەی ستۆری و پۆست ───── */
const BURST = [50, 0, 58.4, 7.7, 69.1, 3.8, 73.9, 14.2, 85.4, 14.6, 85.8, 26.1, 96.2, 30.9, 92.3, 41.6, 100, 50, 92.3, 58.4, 96.2, 69.1, 85.8, 73.9, 85.4, 85.4, 73.9, 85.8, 69.1, 96.2, 58.4, 92.3, 50, 100, 41.6, 92.3, 30.9, 96.2, 26.1, 85.8, 14.6, 85.4, 14.2, 73.9, 3.8, 69.1, 7.7, 58.4, 0, 50, 7.7, 41.6, 3.8, 30.9, 14.2, 26.1, 14.6, 14.6, 26.1, 14.2, 30.9, 3.8, 41.6, 7.7];
/* فۆنتی خۆی: تەنها لەسەر ئەم مۆبایلە هەڵدەگیرێت و تەنها بۆ وێنەکان بەکاردێت، هەرگیز بۆ سایتەکە نانێردرێت */
let ownFace = null;
function lettersOf(buf) {      // کام پیت لە فۆنتەکەدایە (cmap 4 و 12)
  const v = new DataView(buf), n = v.getUint16(4), has = new Set; let at = 0; for (let i = 0; i < n; i++) if (v.getUint32(12 + i * 16) === 0x636d6170) at = v.getUint32(20 + i * 16); if (!at) return has;
  for (let i = 0; i < v.getUint16(at + 2); i++) {
    const p = at + v.getUint32(at + 8 + i * 8), f = v.getUint16(p);
    if (f === 4) { const c = v.getUint16(p + 6), E = p + 14, S = E + c + 2, D = S + c, R = D + c; for (let k = 0; k < c; k += 2) { const e = v.getUint16(E + k), s = v.getUint16(S + k), d = v.getUint16(D + k), r = v.getUint16(R + k); for (let u = s; u <= e && u < 65535; u++) { const g = r ? v.getUint16(R + k + r + (u - s) * 2) : (u + d) & 65535; if (g) has.add(u) } } }
    if (f === 12) for (let k = 0, m = v.getUint32(p + 12); k < m; k++) { const s = v.getUint32(p + 16 + k * 12), e = v.getUint32(p + 20 + k * 12); for (let u = s; u <= e && u - s < 70000; u++) has.add(u) }
  }
  return has;
}
async function useOwnFont(buf, name) { const has = lettersOf(buf); if (![...'ئبپتجچخدرڕسشعفڤکگلڵمنوۆهەیێ0123456789'].every(k => has.has(k.codePointAt(0)))) throw fail('bad_font'); const f = new FontFace('Own', buf); await f.load(); if (ownFace) document.fonts.delete(ownFace.f); document.fonts.add(f); ownFace = { f, has, name } }
const ownFontReady = async () => { const k = keep.get('own-font'); if (ownFace || !k) return; try { await useOwnFont(Uint8Array.from(atob(k.data), c => c.charCodeAt(0)).buffer, k.name) } catch { keep.set('own-font', null) } };

const DRIP = 'M0 0H260V6C250 6 248 15 239 15S230 6 220 6 212 25 201 25 192 7 180 7 171 12 162 12 153 5 142 5 133 20 122 20 113 6 101 6 93 13 84 13 76 5 64 5 55 27 44 27 35 6 24 6 16 11 9 11 4 6 0 6Z';
const TEETH = 'M0 0H260V4' + Array.from({ length: 10 }, (_, i) => `L${247 - i * 26} 20 ${234 - i * 26} 4`).join('') + 'Z';
/* پۆستەر: سەرەوە ڕەنگ و خواردنەکە، خوارەوە سپی بۆ ناو و نرخ، وەک کارتەکانی مینۆکە.
   هەموو نووسینەکان لەسەر یەک لێواری ڕاستن (بۆ ئینگلیزی چەپ)، لۆگۆکەش هەر لەوێ */
async function storyImage(r, d, folder, L, H) {
  const W = 1080, T = d.theme, pack = r.o.kind === 'pack', m = pack ? r.o : r.m, bg = T[m.color] || T[0], fg = onColor(bg, T), ink = inkOf(T), rtl = L < 2, tall = H > 1600, G = 72, side = rtl ? W - G : G, dir = rtl ? -1 : 1, start = rtl ? 'right' : 'left';
  await Promise.all([document.fonts.load("900 60px 'Noto Kufi Arabic'", 'ئۆفەر 0'), document.fonts.load('900 60px Archivo', 'Offer 0'), ownFontReady()]).catch(() => {});
  const [pic, logo, pat] = await Promise.all([openImage(imageURL(m.img, 'l')), openImage(logoURL(d, folder)), openImage(ENGINE + `img/brand/${lookOf(d.options) ? 'grill' : 'pattern'}-${fg === '#ffffff' ? 'light' : 'dark'}.svg`).catch(() => null)]);
  /* شوێنەکان: ستۆری سەرەوەی چۆڵ دەبێت، چونکە ئینستاگرام ناو و وێنەی خۆی لەوێ دادەنێت */
  const A = tall ? { logo: 156, top: 176, name: 46, sub: 29, S: 780, cy: 722, edge: 1062, drip: 2.1, tag: 232, title: 88, low: 48, price: 138, pill: 36, foot: 1640, qr: 184, f1: 42, f2: 30, f3: 34 } : { logo: 118, top: 44, name: 38, sub: 24, S: 560, cy: 436, edge: 690, drip: 1.6, tag: 178, title: 64, low: 38, price: 100, pill: 28, foot: 1140, qr: 146, f1: 34, f2: 25, f3: 28 };
  const c = canvasOf(W, H), x = pen(c); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
  const face = s => ownFace && [...s].every(k => k === ' ' || k === '\u00a0' || ownFace.has.has(k.codePointAt(0))) ? 'Own' : /[؀-ۿ]/.test(s) ? "'Noto Kufi Arabic',Archivo,sans-serif" : "Archivo,'Noto Kufi Arabic',sans-serif";
  const set = (s, px, w) => { x.font = `${w} ${px}px ${face(s)}`; return x.measureText(s) };
  /* X و Y: Y هێڵی ژێر نووسینەکەیە. right: ڕاستەوخۆ لەسەر لێوارەکە، بەبێ بۆشایی شاراوەی پیتەکان */
  const put = (s, px, w, X, Y, al = start, edge) => { const ar = /[؀-ۿ]/.test(s); x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = al; const t = set(s, px, w), off = edge ? al === 'right' ? -(t.actualBoundingBoxRight) : t.actualBoundingBoxLeft : 0; x.fillText(s, X + off, Y); return t };
  const inkBox = (s, px, w) => { x.direction = /[؀-ۿ]/.test(s) ? 'rtl' : 'ltr'; x.textAlign = 'left'; const t = set(s, px, w); return { up: t.actualBoundingBoxAscent, down: t.actualBoundingBoxDescent, w: t.actualBoundingBoxRight + t.actualBoundingBoxLeft } };
  const centred = (s, px, w, X, Y) => { const b = inkBox(s, px, w); x.textAlign = 'left'; const t = x.measureText(s); x.fillText(s, X - b.w / 2 + t.actualBoundingBoxLeft, Y + (b.up - b.down) / 2) };

  /* ڕەنگی سەرەوە، بە لێواری سۆسەکە */
  const grill = lookOf(d.options), edge = grill ? TEETH : DRIP, area = new Path2D; area.rect(0, 0, W, A.edge + 1); for (let X = -90; X < W; X += 260 * A.drip) area.addPath(new Path2D(edge), new DOMMatrix([A.drip, 0, 0, A.drip, X, A.edge]));
  x.save(); x.clip(area); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  if (pat) { x.globalAlpha = .6; for (let X = -80; X < W; X += 520) for (let Y = -60; Y < A.edge + 80; Y += 520) x.drawImage(pat, X, Y, 520, 520); x.globalAlpha = 1 }
  const q = canvasOf(W, H), y = pen(q); y.fillStyle = '#fff'; for (let a = 0; a < 20; a++) { const t = a * Math.PI / 10 + .07; y.beginPath(); y.moveTo(W / 2, A.cy); y.arc(W / 2, A.cy, H, t, t + Math.PI / 20); y.fill() }
  y.globalCompositeOperation = 'destination-in'; const g = y.createRadialGradient(W / 2, A.cy, A.S * .3, W / 2, A.cy, A.S); g.addColorStop(0, 'rgba(0,0,0,.24)'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect(0, 0, W, H); x.drawImage(q, 0, 0); x.restore();

  /* خواردنەکە */
  const t0 = canvasOf(100, 100), p0 = pen(t0); p0.drawImage(pic, 0, 0, 100, 100); const a0 = p0.getImageData(0, 0, 100, 100).data, box = [99, 99, 0, 0]; for (let i = 0; i < 1e4; i++) if (a0[i * 4 + 3] > 215) { const u = i % 100, v = i / 100 | 0; box[0] = Math.min(box[0], u); box[1] = Math.min(box[1], v); box[2] = Math.max(box[2], u); box[3] = Math.max(box[3], v) }
  const P = A.S * 100 / Math.max(40, box[2] - box[0] + 1, box[3] - box[1] + 1), foot = box[3];
  const sit = A.edge + (tall ? 30 : 18) - ((foot + 1) / 100 - .5) * P, cy = Math.max(A.cy, sit); x.drawImage(pic, W / 2 - (box[0] + box[2] + 1) / 200 * P, cy - P / 2, P, P);      // خواردنەکە لەسەر لێواری سۆسەکە دادەنیشێت، ناوەستێتە هەوا
  /* لۆگۆ لە گۆشەیە، ناو و دروشم لە تەنیشتی */
  const lr = A.logo / 2, lx = side + dir * lr, ly = A.top + lr; x.save(); x.beginPath(); x.arc(lx, ly, lr, 0, 7); x.clip(); x.fillStyle = '#fff'; x.fillRect(lx - lr, ly - lr, A.logo, A.logo); x.drawImage(logo, lx - lr, ly - lr, A.logo, A.logo); x.restore();
  const nx = side + dir * (A.logo + 24), sub = d.slogan?.[L] || ''; x.fillStyle = fg; const nm = d.name[L] || d.name[0]; put(nm, A.name, 900, nx, ly + (sub ? -A.name * .12 : A.name * .32)); if (sub) put(sub, A.sub, 600, nx, ly + A.sub * 1.42);
  /* ستیکەر: لە لای بەرامبەری لۆگۆکە */
  const tag = pack ? ['پاکێج', 'كومبو', 'Combo'][L] : r.off ? `-${r.off}%` : ['ئۆفەر', 'عرض', 'Offer'][L], sb = bg === T[1] ? T[0] : T[1], B = A.tag; x.save(); x.translate(W / 2 + (rtl ? -1 : 1) * A.S * .4, A.cy - A.S * .34); x.rotate(rtl ? -.14 : .14); x.fillStyle = sb; x.beginPath(); for (let i = 0; i < BURST.length; i += 2) x.lineTo((BURST[i] / 100 - .5) * B, (BURST[i + 1] / 100 - .5) * B); x.fill(); x.fillStyle = onColor(sb, T); let tp = B * .32; while (inkBox(tag, tp, 900).w > B * .66) tp -= 2; centred(tag, tp, 900, 0, 0); x.restore();

  /* ناو: یەک یان دوو دێڕ. «و» هەرگیز بە تەنیا لە کۆتایی دێڕ نامێنێتەوە */
  /* پێش هەموو شت ناوی خواردنێک نابڕدرێت: دێڕەکان لە نێوان خواردنەکاندا دەشکێن */
  const glued = r.name[L].replace(/ و /g, ' و\u00a0').replace(/ \+ /g, ' +\u00a0'), whole = r.name[L].split(L < 2 ? ' و ' : ' + ').map((s, i) => (i ? (L < 2 ? 'و ' : '+ ') : '') + s).map(s => s.replace(/ /g, '\u00a0')); let words = pack && !r.inside ? whole : glued.split(' '); const max = W - 2 * G, wide = (s, px) => set(s, px, 900).width;
  const split = (px, n) => { if (n === 1) return wide(words.join(' '), px) <= max ? [words.join(' ')] : null; let best = null; const go = (from, left, acc) => { if (left === 1) { const l = [...acc, words.slice(from).join(' ')], ws = l.map(s => wide(s, px)), z = Math.max(...ws); if (z <= max && (!best || z < best.z)) best = { z, l }; return } for (let i = from + 1; i <= words.length - left + 1; i++) go(i, left - 1, [...acc, words.slice(from, i).join(' ')]) }; if (words.length >= n) go(0, n, []); return best && best.l };
  let px = A.title, lines = null; const both = pack && !r.inside ? [whole, glued.split(' ')] : [glued.split(' ')];
  for (let k = 1; k < 6 && !lines; k++) for (const w of both) { words = w; const top = k === 1 ? A.title : k === 2 ? A.title * .86 : A.low, low = k < 3 ? A.low : A.low * .72; for (px = Math.floor(top); px >= low && !lines; px -= 2) lines = split(px, k); if (lines) break }
  if (!lines) lines = [words.join(' ')]; px += 2;
  const lh = px * (rtl ? 1.45 : 1.16), many = r.now.length > 1, pill = sayDeal(r.save ? cheaper(r.save)[L] : '', untilText(r.o.until, workday(), true)[L], L), pillH = pill ? A.pill * 1.95 : 0, inside = r.inside?.[L], inPx = A.pill * .95, z = many ? A.price * .5 : A.price;
  /* چوار پارچە: ناو، ناوەڕۆک، نرخ، ماوە. بۆشایی نێوانیان یەکسانە */
  const tU = inkBox(lines[0], px, 900), tL = inkBox(lines[lines.length - 1], px, 900), titleH = tU.up + (lines.length - 1) * lh + tL.down, inB = inside ? inkBox(inside, inPx, 600) : null, inH = inB ? inB.up + inB.down : 0, num = inkBox(number(r.now[0]), z, 900), priceH = many ? z * .62 + z * .75 + num.up + z * .2 : num.up + num.down;
  const from = A.edge + 27 * A.drip, parts = [titleH, inH, priceH, pillH].filter(Boolean), gap = Math.min(tall ? 58 : 40, (A.foot - from - parts.reduce((a, b) => a + b, 0)) / (parts.length + 1)); let Y = from + (A.foot - from - parts.reduce((a, b) => a + b, 0) - gap * (parts.length - 1)) / 2;
  x.fillStyle = ink; lines.forEach((s, i) => put(s, px, 900, side, Y + tU.up + i * lh, start, true)); Y += titleH + gap;
  if (inB) { x.globalAlpha = .78; put(inside, inPx, 600, side, Y + inB.up, start, true); x.globalAlpha = 1; Y += inH + gap }
  /* نرخی کۆن بە هێڵ، نوێ گەورە، دراو بچووک: هەموویان لەسەر یەک هێڵ */
  const left = (s, px, w, X, Yb) => { const b = inkBox(s, px, w), at = rtl ? X - b.w : X; x.textAlign = 'left'; x.fillText(s, at + x.measureText(s).actualBoundingBoxLeft, Yb); return b }, strike = (s, px, X, Yb) => { x.globalAlpha = .6; const b = left(s, px, 700, X, Yb), t = Math.max(4, px * .085); x.fillRect((rtl ? X - b.w : X) - 7, Yb - b.up / 2 - t / 2 + b.down * .3, b.w + 14, t); x.globalAlpha = 1; return b };
  if (many) { const col = max / Math.max(3, r.now.length), sz = sizeNames(r.m); let b = Y; r.now.forEach((p, i) => { const X = side + dir * i * col; left(sz[i][L], z * .5, 700, X, b + z * .45); strike(number(r.was[i]), z * .55, X, b + z * 1.17); left(number(p), z, 900, X, b + z * 1.37 + num.up + z * .1) }) }
  else { const b = Y + num.up, n = left(number(r.now[0]), z, 900, side, b); let X = side + dir * (n.w + z * .16); const u = left(['دینار', 'دينار', 'IQD'][L], z * .3, 800, X, b); X += dir * (u.w + z * .3); strike(number(r.was[0]), z * .42, X, b) }
  Y += priceH + gap;
  if (pill) { const b = inkBox(pill, A.pill, 800), w = b.w + A.pill * 1.7; x.fillStyle = bg; x.beginPath(); x.roundRect(rtl ? side - w : side, Y, w, pillH, pillH / 2); x.fill(); x.fillStyle = fg; centred(pill, A.pill, 800, side + dir * w / 2, Y + pillH / 2) }

  /* خوارەوە: QR لە لایەک، ناونیشان لە لایەک */
  x.fillStyle = ink; x.globalAlpha = .14; x.fillRect(G, A.foot, W - 2 * G, 3); x.globalAlpha = 1;
  const M2 = qrMatrix(SITE + folder + '/'), n = M2.length, u = Math.max(1, Math.round(A.qr / n)), Q = u * n, qx = rtl ? G : W - G - Q, qy = A.foot + (tall ? 42 : 30); x.fillStyle = light(ink) < .12 ? ink : '#000'; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (M2[a][b]) x.fillRect(qx + b * u, qy + a * u, u, u);
  const at = [d.contact.street[L] || d.contact.street[0], d.contact.city[L] || d.contact.city[0]].filter(Boolean).join(rtl ? '، ' : ', '), rows = [[['مینۆکەمان ببینە', 'شوف المنيو', 'See our menu'][L], A.f1, 900], [at, A.f2, 600], [d.contact.phones.slice(0, 2).join('    '), A.f3, 700]].filter(k => k[0]).map(k => [...k, inkBox(k[0], k[1], k[2])]), free = (Q - rows.reduce((s, k) => s + k[3].up + k[3].down, 0)) / Math.max(1, rows.length - 1); let yy = qy; x.fillStyle = ink;
  for (const [s, p, w, b] of rows) { left(s, p, w, side, yy + b.up); yy += b.up + b.down + free }
  return c;
}
function storySheet(o) {
  const r = offerOf(o), d = sheet('وێنەی ئۆفەر', `<fieldset class="seg"><label><input type="radio" name="fmt" value="1920" checked><span>ستۆری</span></label><label><input type="radio" name="fmt" value="1350"><span>پۆست</span></label></fieldset><fieldset class="seg">${LANGS.map((w, i) => `<label><input type="radio" name="lang" value="${i}"${i ? '' : ' checked'}><span>${w}</span></label>`).join('')}</fieldset><div class="cardview story"><span class="spin"></span></div><div class="links font"></div><div class="stick"><button class="big go" data-send disabled>${icon('share')} ناردن یان هەڵگرتن</button></div>`, 'tall'), b = $('[data-send]', d); let file = null, turn = 0;
  const make = async () => { const my = ++turn; b.disabled = true; try { const L = +$('[name=lang]:checked', d).value, H = +$('[name=fmt]:checked', d).value, c = await storyImage(r, M.d, M.r.folder, L, H), blob = await new Promise(k => c.toBlob(k, 'image/jpeg', .93)); if (my !== turn) return; c.className = 'card'; $('.cardview', d).replaceChildren(c); file = new File([blob], `${M.r.slug}-offer-${H > 1600 ? 'story' : 'post'}.jpg`, { type: 'image/jpeg' }); b.disabled = false } catch (e) { if (my === turn) $('.cardview', d).textContent = sayError(e) } };
  /* فۆنتی خۆی، یەک جار لەسەر هەر مۆبایلێک */
  const fontLine = () => $('.font', d).innerHTML = `<label class="link file">${ownFace ? 'فۆنتێکی تر' : 'فۆنتی خۆم'}<input type="file" data-font></label>${ownFace ? '<button type="button" class="link" data-nofont>لابردنی فۆنت</button>' : ''}`;
  ownFontReady().then(fontLine); make();
  d.addEventListener('change', async e => {
    if (!('font' in e.target.dataset)) return make(); const f = e.target.files[0]; if (!f) return;
    try { if (f.size > 1.5e6) throw fail('bad_font'); const buf = await f.arrayBuffer(); await useOwnFont(buf.slice(0), f.name).catch(() => { throw fail('bad_font') }); let t = ''; for (const k of new Uint8Array(buf)) t += String.fromCharCode(k); keep.set('own-font', { name: f.name, data: btoa(t) }); toast('فۆنتەکە دانرا') } catch (x) { toast(sayError(x)) } fontLine(); make();
  });
  d.addEventListener('click', e => { if ('nofont' in e.target.dataset) { document.fonts.delete(ownFace.f); ownFace = null; keep.set('own-font', null); fontLine(); make() } });
  /* لە مۆبایلدا پەنجەرەی ناردن دەکرێتەوە: ئینستاگرام، واتساپ، تیکتۆک، یان هەڵگرتنی وێنە */
  b.onclick = async () => { if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } } download(file, file.name) };
}
