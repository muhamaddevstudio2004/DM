/* Owner's panel: videos, prices and offers. Loaded only after three taps on "Developed by".
   Nothing here is secret. The password is checked by the database, which also refuses every change from anyone else. */
(() => {
  'use strict';
  const { el, api, key, big } = HS, KEEP = 'hs-owner';
  const tag = (t, c, txt, kids) => { const e = el(t, txt, kids || []); if (c) e.className = c; return e; };
  const btn = (c, txt, fn) => { const b = tag('button', c, txt); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const west = s => String(s).replace(/[٠-٩۰-۹]/g, d => '٠١٢٣٤٥٦٧٨٩'.includes(d) ? '٠١٢٣٤٥٦٧٨٩'.indexOf(d) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace('٫', '.');
  const num = s => { const t = west(s).trim(); return /^\d+(\.\d+)?$/.test(t) ? +t : NaN; };

  /* ---------- session: kept for this tab only ---------- */
  let ses = null; try { ses = JSON.parse(sessionStorage.getItem(KEEP)); } catch { /* none */ }
  const keep = s => { ses = s; try { s ? sessionStorage.setItem(KEEP, JSON.stringify(s)) : sessionStorage.removeItem(KEEP); } catch { /* private mode */ } };
  const take = j => keep({ a: j.access_token, r: j.refresh_token, e: Date.now() + j.expires_in * 1000 });
  const Err = (m, c) => Object.assign(new Error(m), { c });
  const send = async (path, o = {}) => {
    let r; try { r = await fetch(api + path, { cache: 'no-store', ...o, headers: { apikey: key, ...(o.json ? { 'content-type': 'application/json' } : {}), ...o.headers }, body: o.json ? JSON.stringify(o.json) : o.body }); } catch { throw Err('ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەوە', 'net'); }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* not json */ }
    if (!r.ok) throw Object.assign(Err('نەکرا، دووبارە هەوڵ بدەوە', (j && (j.code || j.error)) || r.status), { status: r.status }); return j;
  };
  let renew = null;
  const token = async () => {
    if (!ses) throw Err('', 'out'); if (ses.e - Date.now() > 6e4) return ses.a;
    renew = renew || send('/auth/v1/token?grant_type=refresh_token', { method: 'POST', json: { refresh_token: ses.r } }).then(take).finally(() => renew = null);
    try { await renew; } catch (e) { if (e.c === 'net') throw e; throw Err('', 'out'); } return ses.a;
  };
  const call = async (path, o = {}) => {
    try { return await send(path, { ...o, headers: { ...o.headers, authorization: 'Bearer ' + await token() } }); }
    catch (e) { if (e.c === 'out' || e.status === 401) { keep(null); draw(); throw Err('کاتەکەت تەواو بوو، دووبارە بچۆ ژوورەوە', 'out'); } throw e; }
  };

  /* ---------- frame ---------- */
  let box = null, body = null, tab = 'v', dirty = false, note = null, noteT = 0;
  const say = (t, bad) => { clearTimeout(noteT); note.textContent = t; note.className = 'note show' + (bad ? ' bad' : ''); noteT = setTimeout(() => note.classList.remove('show'), bad ? 5200 : 2600); };
  const work = async (b, fn) => { if (b.disabled) return; b.disabled = true; b.classList.add('wait'); try { await fn(); } catch (e) { if (e.message) say(e.message, true); } finally { b.disabled = false; b.classList.remove('wait'); } };
  const live = () => HS.load().catch(() => {});
  /* leaving with unsaved prices needs a second tap */
  let warned = 0; const leave = fn => { if (dirty && Date.now() - warned > 4000) { warned = Date.now(); say('گۆڕانکارییەکەت پاشەکەوت نەکردووە. بۆ دەرچوون دووبارە دەستی لێ بدەوە', true); return; } dirty = false; fn(); };

  HS.panel = () => {
    if (box) return; HS.hold = true;
    box = tag('dialog', 'adm'); note = tag('p', 'note'); note.setAttribute('role', 'status'); body = tag('div', 'body');
    const x = btn('ax', '✕', () => leave(() => box.close())); x.setAttribute('aria-label', 'داخستن');
    box.append(tag('div', 'bar', '', [el('b', 'بەڕێوەبردنی وێبسایت'), x]), body, note); document.body.append(box);
    box.oncancel = e => { e.preventDefault(); leave(() => box.close()); };
    box.onclose = () => { box.remove(); box = null; dirty = false; HS.hold = false; HS.wake(); };
    box.showModal(); draw();
  };
  function draw() {
    if (!box) return; body.replaceChildren(); if (!ses) return login();
    const tabs = tag('div', 'tabs'), view = tag('div', 'view');
    [['v', 'ڤیدیۆکان'], ['p', 'نرخەکان'], ['o', 'ئۆفەرەکان']].forEach(([k, t]) => { const b = btn('', t, () => { if (k !== tab) leave(() => { tab = k; draw(); }); }); b.setAttribute('aria-pressed', k === tab); tabs.append(b); });
    body.append(tabs, view, btn('out', 'چوونە دەرەوە', () => leave(() => { const t = ses && ses.a; keep(null); draw(); if (t) send('/auth/v1/logout?scope=local', { method: 'POST', headers: { authorization: 'Bearer ' + t } }).catch(() => {}); })));
    view.append(tag('p', 'hint', 'چاوەڕێ بە...'));
    ({ v: videos, p: prices, o: offers })[tab](view).catch(e => { if (e.message) view.replaceChildren(tag('p', 'hint', e.message), btn('sec', 'دووبارە هەوڵ بدەوە', draw)); });
  }

  function login() {
    const f = el('form'), u = el('input'), i = el('input'), go = tag('button', 'main', 'چوونە ژوورەوە'), eye = btn('eye', 'پیشاندان', () => { const s = i.type === 'password'; i.type = s ? 'text' : 'password'; eye.textContent = s ? 'شاردنەوە' : 'پیشاندان'; });
    f.className = 'login'; u.type = 'text'; u.value = HS.owner; u.autocomplete = 'username'; u.hidden = true; u.readOnly = true; i.type = 'password'; i.autocomplete = 'current-password'; i.required = true; i.dir = 'ltr'; i.setAttribute('aria-label', 'پاسۆرد');
    f.append(el('h2', 'پاسۆردەکەت بنووسە'), tag('p', 'hint', 'تەنها خاوەنکار دەتوانێت بچێتە ژوورەوە.'), u, tag('div', 'pw', '', [i, eye]), go);
    f.onsubmit = e => { e.preventDefault(); work(go, async () => {
      try { take(await send('/auth/v1/token?grant_type=password', { method: 'POST', json: { email: HS.owner, password: i.value } })); }
      catch (e) { if (e.c === 'net') throw e; i.select(); throw Err(e.status === 429 ? 'زۆر هەوڵت دا. کەمێکی تر دووبارە هەوڵ بدەوە' : e.status === 400 ? 'پاسۆردەکە هەڵەیە' : 'نەکرا، دووبارە هەوڵ بدەوە'); }
      if (await call('/rest/v1/rpc/me', { method: 'POST', json: {} }) !== true) { keep(null); throw Err('ئەم هەژمارە ڕێگەپێدراو نییە'); }
      draw();
    }); };
    body.append(f); i.focus();
  }

  /* ---------- videos ---------- */
  const picture = src => new Promise((ok, no) => { const g = new Image(); g.onload = () => ok(g); g.onerror = () => no(Err('ئەم وێنەیە ناکرێتەوە، وێنەیەکی تر هەڵبژێرە')); g.src = src; });
  /* every cover becomes one small 9:16 picture, so the page stays fast */
  async function cover(id, src) {
    const g = await picture(src), W = 540, H = 960, c = el('canvas'), k = Math.max(W / g.naturalWidth, H / g.naturalHeight); c.width = W; c.height = H;
    c.getContext('2d').drawImage(g, (W - g.naturalWidth * k) / 2, (H - g.naturalHeight * k) / 2, g.naturalWidth * k, g.naturalHeight * k);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)), name = `${id}-${Date.now()}.jpg`;
    await call('/storage/v1/object/covers/' + name, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'cache-control': 'max-age=31536000' }, body: b }); return name;
  }
  const drop = name => name ? call('/storage/v1/object/covers', { method: 'DELETE', json: { prefixes: [name] } }).catch(() => {}) : 0;
  const look = url => call('/functions/v1/tiktok', { method: 'POST', json: { url } }).catch(e => { if (e.c === 'net' || e.c === 'out') throw e; throw Err(e.c === 'link' ? 'ئەمە لینکی ڤیدیۆی تیکتۆک نییە' : 'تیکتۆک وەڵامی نەدایەوە، دووبارە هەوڵ بدەوە', e.c); });
  const V = '/rest/v1/videos', patch = (id, d) => call(`${V}?id=eq.${id}`, { method: 'PATCH', json: d });

  async function videos(view) {
    let list = await call(V + '?select=*&order=sort,id.desc');
    const box1 = el('textarea'), ul = tag('div', 'rows'), add = btn('main', 'زیادکردن'), up = btn('sec', 'نوێکردنەوەی ژمارەی بینەر');
    box1.rows = 2; box1.dir = 'ltr'; box1.placeholder = 'https://vt.tiktok.com/...'; box1.setAttribute('aria-label', 'لینکی ڤیدیۆ'); box1.autocapitalize = 'off'; box1.spellcheck = false;
    const paste = navigator.clipboard && navigator.clipboard.readText ? btn('sec', 'پەیستکردنی لینک', async () => { try { box1.value = (box1.value + ' ' + await navigator.clipboard.readText()).trim(); } catch { box1.focus(); } }) : null;
    add.onclick = () => work(add, async () => {
      const links = [...new Set((box1.value.match(/(?:https?:\/\/)?(?:[a-z]+\.)?tiktok\.com\/[^\s]+/gi) || []).map(u => u.replace(/^(?:https?:\/\/)?/i, 'https://')))];
      if (!links.length) throw Err('سەرەتا لینکی ڤیدیۆکە لە تیکتۆک کۆپی بکە و لێرە دایبنێ');
      let done = 0, bad = '', left = [], bare = false;
      for (const u of links) {
        say(links.length > 1 ? `ڤیدیۆی ${done + left.length + 1} لە ${links.length} دەهێنرێت...` : 'ڤیدیۆکە لە تیکتۆک دەهێنرێت...'); clearTimeout(noteT);
        try {
          const d = await look(u); if (list.some(v => v.tiktok_id === d.id)) throw Err('ئەم ڤیدیۆیە پێشتر زیادکراوە', 'twice');
          let c = null; if (d.cover) c = await cover(d.id, d.cover).catch(e => { if (e.c === 'out') throw e; return null; }); if (!c) bare = true;
          let r; try { r = await call(V, { method: 'POST', headers: { prefer: 'return=representation' }, json: { tiktok_id: d.id, url: d.url, author: d.author, views: d.views, cover: c, sort: Math.min(0, ...list.map(v => v.sort)) - 1 } }); } catch (e) { drop(c); throw e; }
          list.unshift(r[0]); done++; rows();
        } catch (e) { if (e.c === 'out') throw e; bad = e.message; if (e.c !== 'twice') left.push(u); }
      }
      box1.value = left.join('\n'); if (done) live();
      if (bad) throw Err((done ? `${done} ڤیدیۆ زیادکرا، بەڵام یەکێکیان نەکرا: ` : '') + bad); say(bare ? 'زیادکرا. وێنەکەی نەهات، دەست لە چوارگۆشەکەی بدە و وێنەیەک هەڵبژێرە' : 'زیادکرا و ئێستا لە وێبەکە دیارە');
    });
    up.onclick = () => work(up, async () => { let n = 0; for (const v of list) { say(`${++n} لە ${list.length}...`); clearTimeout(noteT); const d = await look(v.url).catch(e => { if (e.c === 'out') throw e; return {}; }); if (d.views && d.views !== v.views) { await patch(v.id, { views: d.views }); v.views = d.views; } } rows(); live(); say('ژمارەکان نوێکرانەوە'); });
    const swap = async (i, j) => { const l = list.slice(); [l[i], l[j]] = [l[j], l[i]]; for (let k = 0; k < l.length; k++) if (l[k].sort !== k) { await patch(l[k].id, { sort: k }); l[k].sort = k; } list = l; rows(); live(); };
    function rows() {
      up.hidden = !list.length;
      ul.replaceChildren(...(list.length ? list.map((v, i) => {
        const file = el('input'), th = tag('label', 'th'), name = el('input'); file.type = 'file'; file.accept = 'image/*'; file.className = 'file'; file.setAttribute('aria-label', 'گۆڕینی وێنە');
        if (v.cover) { const g = new Image(); g.src = `${api}/storage/v1/object/public/covers/${v.cover}`; g.alt = ''; th.append(g); } th.append(tag('span', '', v.cover ? 'گۆڕینی وێنە' : 'وێنە دابنێ'), file);
        file.onchange = () => { const f = file.files[0]; if (!f) return; const u = URL.createObjectURL(f); say('وێنەکە دادەنرێت...'); cover(v.tiktok_id, u).then(async c => { const old = v.cover; await patch(v.id, { cover: c }); v.cover = c; drop(old); rows(); live(); say('وێنەکە گۆڕدرا'); }).catch(e => { if (e.message) say(e.message, true); }).finally(() => URL.revokeObjectURL(u)); };
        name.value = v.title; name.maxLength = 80; name.placeholder = 'ناوێک (ئارەزوومەندانە)'; name.setAttribute('aria-label', 'ناوی ڤیدیۆ');
        name.onchange = () => patch(v.id, { title: name.value.trim() }).then(() => { v.title = name.value.trim(); live(); say('پاشەکەوت کرا'); }).catch(e => { if (e.message) say(e.message, true); });
        const u = btn('', '↑'), d = btn('', '↓'), s = btn('', v.active ? 'شاردنەوە' : 'پیشاندان'), del = btn('del', 'سڕینەوە');
        u.disabled = !i; d.disabled = i === list.length - 1; u.setAttribute('aria-label', 'بردنە سەرەوە'); d.setAttribute('aria-label', 'بردنە خوارەوە');
        u.onclick = () => work(u, () => swap(i, i - 1)); d.onclick = () => work(d, () => swap(i, i + 1));
        s.onclick = () => work(s, async () => { await patch(v.id, { active: !v.active }); v.active = !v.active; rows(); live(); });
        sure(del, async () => { await call(`${V}?id=eq.${v.id}`, { method: 'DELETE' }); drop(v.cover); list = list.filter(q => q !== v); rows(); live(); say('سڕایەوە'); });
        return tag('div', 'item' + (v.active ? '' : ' hid'), '', [th, tag('div', 'mid', '', [tag('p', 'by', '', [el('b', '@' + v.author), el('span', v.views ? big(v.views) + ' بینەر' : '')]), name, tag('div', 'acts', '', [u, d, s, del])])]);
      }) : [tag('p', 'hint', 'هێشتا ڤیدیۆ نییە. یەکەم لینک زیاد بکە و بەشی فیدباک لە وێبەکە دەردەکەوێت.')]));
    }
    rows(); view.replaceChildren(tag('p', 'hint', 'لینکی ڤیدیۆکە لە تیکتۆک کۆپی بکە و لێرە دایبنێ. دەتوانیت چەند لینکێک پێکەوە دابنێیت.'), box1, tag('div', 'two', '', paste ? [paste, add] : [add]), ul, up);
  }
  /* deleting asks once more on the same button */
  function sure(b, fn) { let t = 0; const txt = b.textContent; b.onclick = () => { if (t) { clearTimeout(t); t = 0; return work(b, fn); } b.textContent = 'دڵنیایت؟'; b.classList.add('ask'); t = setTimeout(() => { t = 0; b.textContent = txt; b.classList.remove('ask'); }, 3200); }; }

  /* ---------- lists that are saved whole: prices and offers ---------- */
  const field = (label, value, o = {}) => { const i = el(o.long ? 'textarea' : 'input'), l = tag('label', 'fl' + (o.wide ? ' wide' : ''), '', [el('span', label), i]); if (o.date) i.type = 'date'; else if (!o.text) { i.inputMode = 'decimal'; i.dir = 'ltr'; } if (o.long) i.rows = 2; i.value = value ?? ''; if (o.max) i.maxLength = o.max; i.placeholder = o.ph || ''; i.oninput = () => { dirty = true; i.classList.remove('bad'); }; l.i = i; return l; };
  const fail = (f, m) => { f.i.classList.add('bad'); f.i.focus(); throw Err(m); };
  const need = (f, m, min = 0) => { const n = num(f.i.value); if (!(n > min)) fail(f, m); return n; };
  const old = (f, p) => { if (!f.i.value.trim()) return null; const n = num(f.i.value); if (!(n > p)) fail(f, 'نرخی پێشوو دەبێت لە نرخی ئێستا زیاتر بێت، یان بەتاڵی بهێڵەرەوە'); return n; };
  function editor(items, make, max, min, blank, word) {
    const ul = tag('div', 'rows'), more = btn('sec', word, () => { dirty = true; items.push(make(blank())); show(); items[items.length - 1].node.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    const move = (i, j) => { dirty = true; [items[i], items[j]] = [items[j], items[i]]; show(); };
    function show() {
      ul.replaceChildren(...items.map((it, i) => {
        const u = btn('', '↑', () => move(i, i - 1)), d = btn('', '↓', () => move(i, i + 1)), del = btn('del', 'لابردن'); u.disabled = !i; d.disabled = i === items.length - 1; del.disabled = items.length <= min; u.setAttribute('aria-label', 'بردنە سەرەوە'); d.setAttribute('aria-label', 'بردنە خوارەوە');
        sure(del, async () => { dirty = true; items.splice(items.indexOf(it), 1); show(); });
        it.node = tag('div', 'card', '', [it.form, tag('div', 'acts', '', [...(it.extra || []), u, d, del])]); return it.node;
      })); more.hidden = items.length >= max;
    }
    show(); return { items, node: tag('div', 'ed', '', [ul, more]) };
  }

  async function prices(view) {
    const all = await call('/rest/v1/prices?select=*&order=sort,id');
    const make = biz => d => { const f = { p: field('نرخ (هەزار)', d.p), old: field('نرخی پێشوو', d.old, { ph: 'بەتاڵ' }), lo: field('لە (K بینەر)', d.lo), hi: field('تا (K بینەر)', d.hi) }; if (biz) f.d = field('ماوە', d.d, { text: 1, max: 30, wide: 1, ph: 'یەک ڕۆژ' }); return { f, form: tag('div', 'grid', '', Object.values(f)) }; };
    const A = editor(all.filter(d => d.kind === 'video').map(make(false)), make(false), 9, 1, () => ({}), '+ نرخی نوێ'), B = editor(all.filter(d => d.kind === 'business').map(make(true)), make(true), 4, 1, () => ({}), '+ نرخی نوێ');
    const read = ({ f }) => { const p = need(f.p, 'نرخەکە بە ژمارە بنووسە'), lo = Math.round(need(f.lo, 'ژمارەی بینەر بە K بنووسە، بۆ نموونە 50')), hi = Math.round(need(f.hi, 'ژمارەی بینەر بە K بنووسە، بۆ نموونە 65')); if (hi < lo) fail(f.hi, 'ژمارەی «تا» دەبێت لە «لە» کەمتر نەبێت'); if (hi > 100000) fail(f.hi, 'ژمارەکە زۆر گەورەیە. 1000K واتە یەک ملیۆن'); return { p, old: old(f.old, p), lo, hi, d: f.d ? f.d.i.value.trim() : '' }; };
    const save = btn('main', 'پاشەکەوتکردنی نرخەکان', () => work(save, async () => {
      const a = A.items.map(read), b = B.items.map(read);
      await call('/rest/v1/rpc/save_prices', { method: 'POST', json: { k: 'video', r: a } }); await call('/rest/v1/rpc/save_prices', { method: 'POST', json: { k: 'business', r: b } }); dirty = false; await live(); say('نرخەکان لە وێبەکە گۆڕدران');
    }));
    view.replaceChildren(tag('p', 'hint', 'نرخ بە هەزار بنووسە و بینەر بە K. «نرخی پێشوو» تەنها بۆ داشکاندنە: لە وێبەکە بە هێڵێک بەسەریدا نیشان دەدرێت.'), el('h3', 'بۆ ڕەسم یاخود ڤیدیۆ'), A.node, el('h3', 'تایبەت بە ئیش و کار'), B.node, tag('div', 'foot', '', [save]));
  }

  async function offers(view) {
    const all = await call('/rest/v1/offers?select=*&order=sort,id'), pad = n => String(n).padStart(2, '0');
    const day = t => { if (!t) return ''; const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
    const make = d => {
      const f = { title: field('ناوی ئۆفەر', d.title, { text: 1, max: 60, wide: 1, ph: 'بۆ نموونە: ئۆفەری سەری ساڵ' }), note: field('ڕوونکردنەوە', d.note, { text: 1, max: 160, wide: 1, long: 1, ph: 'ئارەزوومەندانە' }), p: field('نرخ (هەزار)', d.p), old: field('نرخی پێشوو', d.old, { ph: 'بەتاڵ' }), end: field('دوا ڕۆژی ئۆفەر', day(d.ends_at), { date: 1, wide: 1 }) };
      const it = { f, on: d.active !== false }, t = btn('', '', () => { it.on = !it.on; dirty = true; lab(); }), lab = () => { t.textContent = it.on ? 'شاردنەوە' : 'پیشاندان'; it.form.classList.toggle('hid', !it.on); };
      it.form = tag('div', 'grid', '', Object.values(f)); it.extra = [t]; lab(); return it;
    };
    const E = editor(all.map(make), make, 12, 0, () => ({}), '+ ئۆفەری نوێ');
    const read = it => { const f = it.f, title = f.title.i.value.trim(); if (!title) fail(f.title, 'ناوێک بۆ ئۆفەرەکە بنووسە'); const p = need(f.p, 'نرخەکە بە ژمارە بنووسە'), e = f.end.i.value; return { title, note: f.note.i.value.trim(), p, old: old(f.old, p), ends_at: e ? new Date(e + 'T23:59:59').toISOString() : null, active: it.on }; };
    const save = btn('main', 'پاشەکەوتکردنی ئۆفەرەکان', () => work(save, async () => { const r = E.items.map(read); await call('/rest/v1/rpc/save_offers', { method: 'POST', json: { r } }); dirty = false; await live(); say(r.some(o => o.active && o.ends_at && new Date(o.ends_at) < Date.now()) ? 'پاشەکەوت کرا، بەڵام کاتی ئۆفەرێک بەسەرچووە و دیار نییە' : 'ئۆفەرەکان لە وێبەکە نوێکرانەوە'); }));
    view.replaceChildren(tag('p', 'hint', 'ئۆفەرەکان پێش نرخەکان دەردەکەون. ئەگەر دوا ڕۆژی بۆ دابنێیت، ماوەکەی نیشان دەدات و کە تەواو بوو خۆی لادەچێت.'), E.node, tag('div', 'foot', '', [save]));
  }

  HS.panel();
})();
