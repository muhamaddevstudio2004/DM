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
async function storyImage(r, d, folder, L, H) {
  const W = 1080, T = d.theme, pack = r.o.kind === 'pack', m = pack ? r.o : r.m, bg = T[m.color] || T[0], fg = onColor(bg, T), rtl = L < 2, F = "'Noto Kufi Arabic',Archivo,sans-serif", FE = "Archivo,'Noto Kufi Arabic',sans-serif", face = L === 2 ? FE : F, tall = H > 1600;
  await Promise.all([document.fonts.load(`900 60px ${F}`, 'ئۆفەر 0'), document.fonts.load('900 60px Archivo', 'Offer 0')]).catch(() => {});
  const [pic, logo, pat] = await Promise.all([openImage(imageURL(m.img, 'l')), openImage(logoURL(d, folder)), openImage(ENGINE + 'img/brand/pattern-light.svg').catch(() => null)]);
  const c = canvasOf(W, H), x = pen(c), base = H - (tall ? 330 : 214), cy = tall ? 760 : 440, S = tall ? 860 : 560; x.fillStyle = bg; x.fillRect(0, 0, W, H);
  /* تیشک */
  const q = canvasOf(W, H), y = pen(q); y.fillStyle = '#ffffff'; for (let a = 0; a < 20; a++) { const t = a * Math.PI / 10 + .07; y.beginPath(); y.moveTo(W / 2, cy); y.arc(W / 2, cy, H, t, t + Math.PI / 20); y.fill() }
  y.globalCompositeOperation = 'destination-in'; const g = y.createRadialGradient(W / 2, cy, S * .3, W / 2, cy, S * 1.15); g.addColorStop(0, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect(0, 0, W, H); x.drawImage(q, 0, 0);
  if (pat) { x.globalAlpha = .55; for (let X = -80; X < W; X += 520) for (let Y = -60; Y < base; Y += 520) x.drawImage(pat, X, Y, 520, 520); x.globalAlpha = 1 }
  /* خواردنەکە */
  const sc = (m.scale || 1) * (pack ? 1.06 : 1), P = S * PAD * sc; x.drawImage(pic, (W - P) / 2, cy - P / 2, P, P);
  const lg = tall ? 200 : 150, ly = tall ? 130 : 36, lx = tall ? (W - lg) / 2 : rtl ? W - lg - 44 : 44; x.save(); x.beginPath(); x.arc(lx + lg / 2, ly + lg / 2, lg / 2, 0, 7); x.clip(); x.fillStyle = '#fff'; x.fillRect(lx, ly, lg, lg); x.drawImage(logo, lx, ly, lg, lg); x.restore();
  const type = (px, w, face) => { x.font = `${w} ${px}px ${face}` }, text = (s, X, Y, max) => { x.direction = rtl ? 'rtl' : 'ltr'; x.fillText(s, X, Y, max) }; x.textAlign = 'center';
  /* ستیکەر */
  const tag = pack ? ['پاکێج', 'كومبو', 'Combo'][L] : r.off ? `-${r.off}%` : ['ئۆفەر', 'عرض', 'Offer'][L], B = tall ? 250 : 190, sb = bg === T[1] ? T[0] : T[1]; x.save(); x.translate(W / 2 + S * .36, cy - S * .33); x.rotate(.16); x.fillStyle = sb; x.beginPath(); for (let i = 0; i < BURST.length; i += 2) x.lineTo((BURST[i] / 100 - .5) * B, (BURST[i + 1] / 100 - .5) * B); x.fill(); x.fillStyle = onColor(sb, T); x.direction = 'ltr'; type(B * (r.off && !pack ? .3 : L === 2 ? .2 : .235), 900, r.off && !pack ? FE : face); x.textBaseline = 'middle'; x.fillText(tag, 0, B * .02); x.restore();
  /* ناو: یەک یان دوو دێڕ */
  const wrap = (s, px, w, max) => { type(px, w, face); const out = ['']; for (const k of s.split(' ')) { const t = (out[out.length - 1] + ' ' + k).trim(); if (x.measureText(t).width > max && out[out.length - 1]) out.push(k); else out[out.length - 1] = t } if (out.length === 2) { const ws = s.split(' '); let best = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), z = Math.max(x.measureText(a).width, x.measureText(b).width); if (z <= max && (!best || z < best[0])) best = [z, a, b] } if (best) return best.slice(1) } return out };
  let px = tall ? 92 : 70, lines; do { lines = wrap(r.name[L], px, 900, 960); px -= 4 } while (lines.length > (px > 58 ? 1 : 2) && px > 36); px += 4;
  const many = r.now.length > 1, priceH = many ? (tall ? 190 : 150) : tall ? 170 : 124, pill = sayDeal(r.save ? cheaper(r.save)[L] : '', untilText(r.o.until, workday(), true)[L], L), pillH = pill ? (tall ? 84 : 62) : 0, inH = r.inside ? (tall ? 58 : 44) : 0, lh = px * (rtl ? 1.42 : 1.12), need = pillH + lines.length * lh + inH + priceH, top = cy + S * .5 * Math.min(1.02, sc), room = base - top; let Y = top + Math.max(tall ? 20 : 8, (room - need) / 2);
  if (pill) { const z = tall ? 36 : 28; type(z, 800, face); const w = x.measureText(pill).width + z * 2, h = z * 1.75; x.fillStyle = fg; x.beginPath(); x.roundRect((W - w) / 2, Y, w, h, h / 2); x.fill(); x.fillStyle = bg; x.textBaseline = 'middle'; text(pill, W / 2, Y + h * .52); Y += pillH }
  x.fillStyle = fg; x.textBaseline = 'middle'; for (const s of lines) { type(px, 900, face); text(s, W / 2, Y + lh / 2, 990); Y += lh }
  if (r.inside) { type(tall ? 36 : 28, 600, face); text(r.inside[L], W / 2, Y + inH / 2, 980); Y += inH }
  const strike = (s, X, Yc, z) => { x.globalAlpha = .72; type(z, 600, FE); x.direction = 'ltr'; const w = x.measureText(s).width; x.fillText(s, X, Yc); x.fillRect(X - w / 2 - 6, Yc - z * .02, w + 12, Math.max(4, z * .08)); x.globalAlpha = 1; return w };
  if (many) { const n = r.now.length, w = Math.min(300, 980 / n), z = tall ? 62 : 48; r.now.forEach((p, i) => { const X = W / 2 + (rtl ? -1 : 1) * (i - (n - 1) / 2) * w; type(z * .52, 700, face); text(sizeNames(r.m)[i][L], X, Y + z * .6); strike(number(r.was[i]), X, Y + z * 1.3, z * .55); type(z, 900, FE); x.fillText(number(p), X, Y + z * 2.2) }) }
  else {
    const z = tall ? 132 : 96, a = number(r.now[0]), b = number(r.was[0]), u = ['دینار', 'دينار', 'IQD'][L]; type(z, 900, FE); const wa = x.measureText(a).width; type(z * .46, 600, FE); const wb = x.measureText(b).width; type(z * .32, 700, face); const wu = x.measureText(u).width, gp = z * .24, full = wa + wb + wu + 2 * gp, s = rtl ? -1 : 1, Yc = Y + priceH * .52; let X = W / 2 - s * full / 2;
    strike(b, X + s * wb / 2, Yc + z * .1, z * .46); X += s * (wb + gp); type(z, 900, FE); x.direction = 'ltr'; x.fillText(a, X + s * wa / 2, Yc); X += s * (wa + gp); type(z * .32, 700, face); text(u, X + s * wu / 2, Yc + z * .12);
  }
  /* خوارەوە: QR، ژمارە و ناونیشان */
  const ink = inkOf(T); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(0, base, W, H - base + 80, 56); x.fill(); const url = SITE + folder + '/', M2 = qrMatrix(url), n = M2.length, Q = tall ? 196 : 146, u = Q / n, qx = rtl ? 60 : W - 60 - Q, qy = base + (tall ? 36 : 34); x.fillStyle = light(ink) < .12 ? ink : '#000';
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (M2[a][b]) { const X0 = Math.round(qx + b * u), Y0 = Math.round(qy + a * u); x.fillRect(X0, Y0, Math.round(qx + (b + 1) * u) - X0, Math.round(qy + (a + 1) * u) - Y0) }
  x.fillStyle = ink; x.textAlign = rtl ? 'right' : 'left'; const X = rtl ? W - 60 : 60, z = tall ? 46 : 36, at = [d.contact.street[L] || d.contact.street[0], d.contact.city[L] || d.contact.city[0]].filter(Boolean).join(rtl ? '، ' : ', '), rowsOf = [[['مینۆکەمان ببینە', 'شوف المنيو', 'See our menu'][L], z, 900, face], [at, z * .66, 600, face], [d.contact.phones.slice(0, 2).join('   '), z * .72, 700, FE]].filter(k => k[0]); let yy = qy + Q / 2 - (rowsOf.length - 1) * z * .72;
  for (const [s, p, w, ff] of rowsOf) { type(p, w, ff); if (ff === FE) { x.direction = 'ltr'; x.fillText(s, X, yy, 720) } else text(s, X, yy, 720); yy += z * 1.44 }
  return c;
}
function storySheet(o) {
  const r = offerOf(o), d = sheet('وێنەی ئۆفەر', `<fieldset class="seg"><label><input type="radio" name="fmt" value="1920" checked><span>ستۆری</span></label><label><input type="radio" name="fmt" value="1350"><span>پۆست</span></label></fieldset><fieldset class="seg">${LANGS.map((w, i) => `<label><input type="radio" name="lang" value="${i}"${i ? '' : ' checked'}><span>${w}</span></label>`).join('')}</fieldset><div class="cardview story"><span class="spin"></span></div><div class="stick"><button class="big go" data-send disabled>${icon('share')} ناردن یان هەڵگرتن</button></div>`, 'tall'), b = $('[data-send]', d); let file = null, turn = 0;
  const make = async () => { const my = ++turn; b.disabled = true; try { const L = +$('[name=lang]:checked', d).value, H = +$('[name=fmt]:checked', d).value, c = await storyImage(r, M.d, M.r.folder, L, H), blob = await new Promise(k => c.toBlob(k, 'image/jpeg', .93)); if (my !== turn) return; c.className = 'card'; $('.cardview', d).replaceChildren(c); file = new File([blob], `${M.r.slug}-offer-${H > 1600 ? 'story' : 'post'}.jpg`, { type: 'image/jpeg' }); b.disabled = false } catch (e) { if (my === turn) $('.cardview', d).textContent = sayError(e) } };
  make(); d.addEventListener('change', make);
  /* لە مۆبایلدا پەنجەرەی ناردن دەکرێتەوە: ئینستاگرام، واتساپ، تیکتۆک، یان هەڵگرتنی وێنە */
  b.onclick = async () => { if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } } download(file, file.name) };
}
