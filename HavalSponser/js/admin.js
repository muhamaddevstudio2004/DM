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
  let box = null, body = null, tab = 'v', note = null, noteT = 0;
  const say = (t, bad) => { clearTimeout(noteT); note.textContent = t; note.className = 'note show' + (bad ? ' bad' : ''); noteT = setTimeout(() => note.classList.remove('show'), bad ? 5200 : 2600); };
  const work = async (b, fn) => { if (b.disabled) return; b.disabled = true; b.classList.add('wait'); try { await fn(); } catch (e) { if (e.message) say(e.message, true); } finally { b.disabled = false; b.classList.remove('wait'); } };
  const live = () => HS.load().catch(() => {});

  HS.panel = () => {
    if (box) return; HS.hold = true;
    box = tag('dialog', 'adm'); note = tag('p', 'note'); note.setAttribute('role', 'status'); body = tag('div', 'body');
    const x = btn('ax', '✕', () => box.close()); x.setAttribute('aria-label', 'داخستن');
    box.append(tag('div', 'bar', '', [el('b', 'بەڕێوەبردنی وێبسایت'), x]), body, note); document.body.append(box);
    box.oncancel = e => { e.preventDefault(); if (sub) shut(); else box.close(); };
    box.onclose = () => { box.remove(); box = sub = null; HS.hold = false; HS.wake(); };
    box.showModal(); draw();
  };
  function draw() {
    if (!box) return; shut(); body.replaceChildren(); if (!ses) return login();
    const tabs = tag('div', 'tabs'), view = tag('div', 'view');
    [['v', 'ڤیدیۆکان'], ['p', 'نرخەکان'], ['o', 'ئۆفەرەکان']].forEach(([k, t]) => { const b = btn('', t, () => { if (k !== tab) { tab = k; draw(); } }); b.setAttribute('aria-pressed', k === tab); tabs.append(b); });
    body.append(tabs, view, btn('out', 'چوونە دەرەوە', () => { const t = ses && ses.a; keep(null); draw(); if (t) send('/auth/v1/logout?scope=local', { method: 'POST', headers: { authorization: 'Bearer ' + t } }).catch(() => {}); }));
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
      if (bad) throw Err((done ? `${done} ڤیدیۆ زیادکرا، بەڵام یەکێکیان نەکرا: ` : '') + bad); say('زیادکرا و ئێستا لە وێبەکە دیارە'); if (bare) heal();
    });
    /* fills in whatever is missing: picture and number of viewers */
    const fresh = async v => { const d = await look(v.url), n = {}; if (d.views && d.views !== v.views) n.views = d.views; if (!v.cover && d.cover) n.cover = await cover(v.tiktok_id, d.cover); if (Object.keys(n).length) { await patch(v.id, n); Object.assign(v, n); } return Object.keys(n).length; };
    up.onclick = () => work(up, async () => { let n = 0; for (const v of list) { say(`${++n} لە ${list.length}...`); clearTimeout(noteT); await fresh(v).catch(e => { if (e.c === 'out') throw e; }); } rows(); live(); say('ژمارەکان نوێکرانەوە'); });
    async function heal() { let n = 0; for (const v of list.filter(v => !v.cover)) { v.busy = true; rows(); n += await fresh(v).catch(() => 0); v.busy = false; v.tried = true; if (!box) return; rows(); } if (n) live(); }
    const swap = async (i, j) => { const l = list.slice(); [l[i], l[j]] = [l[j], l[i]]; for (let k = 0; k < l.length; k++) if (l[k].sort !== k) { await patch(l[k].id, { sort: k }); l[k].sort = k; } list = l; rows(); live(); };
    function rows() {
      up.hidden = !list.length;
      ul.replaceChildren(...(list.length ? list.map((v, i) => {
        const file = el('input'), th = tag('label', 'th'), name = el('input'); file.type = 'file'; file.accept = 'image/*'; file.className = 'file'; file.setAttribute('aria-label', 'گۆڕینی وێنە');
        if (v.cover) { const g = new Image(); g.src = `${api}/storage/v1/object/public/covers/${v.cover}`; g.alt = ''; th.append(g); } if (v.busy) { th.classList.add('wait'); th.append(tag('span', '', 'وێنەکە دێت...')); } else if (!v.cover && v.tried) th.append(tag('span', '', 'وێنە دابنێ'), file); /* only when TikTok gives none */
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
    rows(); view.replaceChildren(tag('p', 'hint', 'لینکی ڤیدیۆکە لە تیکتۆک کۆپی بکە و لێرە دایبنێ. دەتوانیت چەند لینکێک پێکەوە دابنێیت.'), box1, tag('div', 'two', '', paste ? [paste, add] : [add]), ul, up); heal();
  }
  /* deleting asks once more on the same button */
  function sure(b, fn) { let t = 0; const txt = b.textContent; b.onclick = () => { if (t) { clearTimeout(t); t = 0; return work(b, fn); } b.textContent = 'دڵنیایت؟'; b.classList.add('ask'); t = setTimeout(() => { t = 0; b.textContent = txt; b.classList.remove('ask'); }, 3200); }; }

  /* ---------- prices and offers: a plain list, and one page to edit one thing ---------- */
  let sub = null;
  const page = (title, nodes) => {
    if (sub) sub.remove(); const back = btn('ax', '›', () => { sub.remove(); sub = null; }); back.setAttribute('aria-label', 'گەڕانەوە');
    sub = tag('div', 'pg', '', [tag('div', 'bar', '', [el('b', title), back]), tag('div', 'body form', '', nodes)]); box.insertBefore(sub, note);
  };
  const shut = () => { if (sub) sub.remove(); sub = null; };
  const field = (label, value, o = {}) => {
    const i = el(o.long ? 'textarea' : 'input'), l = tag('label', 'fl', '', [el('span', label), tag('span', 'inp', '', o.unit ? [i, el('em', o.unit)] : [i])]);
    if (o.date) i.type = 'date'; else if (!o.text) { i.inputMode = 'decimal'; i.dir = 'ltr'; i.autocomplete = 'off'; } if (o.long) i.rows = 2; if (o.max) i.maxLength = o.max; i.placeholder = o.ph || ''; i.value = value ?? '';
    i.addEventListener('input', () => i.classList.remove('bad')); l.i = i; return l;
  };
  const fail = (f, m) => { f.i.classList.add('bad'); f.i.focus(); throw Err(m); };
  const price = f => { const n = num(f.i.value); return n > 0 ? n : fail(f, 'نرخەکە بە ژمارە بنووسە'); };
  /* a switch that opens the old-price field */
  const sale = d => {
    const f = field('نرخی پێش داشکاندن', d.old, { unit: 'هەزار' }), sw = btn('sw', 'داشکاندنی هەیە', () => set(sw.getAttribute('aria-checked') !== 'true')); sw.setAttribute('role', 'switch');
    const set = on => { sw.setAttribute('aria-checked', on); f.hidden = !on; if (f.onflip) f.onflip(); }; set(!!d.old);
    return { nodes: [sw, f], f, read: p => { if (f.hidden) return null; const n = num(f.i.value); return n > p ? n : fail(f, 'نرخی پێش داشکاندن دەبێت لە نرخی ئێستا زیاتر بێت'); } };
  };
  const pills = (list, pick) => tag('div', 'pills', '', list.map(([t, v]) => btn('', t, () => pick(v))));
  const span = HS.range;
  const line = (main, old, side, small, fn) => { const b = btn('ln', '', fn), m = tag('span', 'lp', '', [el('b', main), el('small', 'هەزار')]); if (old) m.append(el('s', old)); b.append(m, tag('span', 'ls', '', small ? [el('b', side), el('small', small)] : [el('b', side)]), tag('i', 'go2', 'گۆڕین')); return b; };

  let kind = 'video';
  async function prices(view) {
    const all = await call('/rest/v1/prices?select=*&order=sort,id'), L = { video: all.filter(d => d.kind === 'video'), business: all.filter(d => d.kind === 'business') }, MAX = { video: 9, business: 4 };
    const store = async (list, done) => { /* always in order of price, so there is nothing to arrange by hand */
      const r = list.slice().sort((a, b) => a.p - b.p || a.hi - b.hi).map(({ p, old, lo, hi, d }) => ({ p, old: old || null, lo, hi, d: d || '' }));
      await call('/rest/v1/rpc/save_prices', { method: 'POST', json: { k: kind, r } }); L[kind] = r; shut(); show(); live(); say(done);
    };
    const kilo = f => { const t = west(f.i.value).trim().toLowerCase(), n = num(t.replace(/\s*[km]$/, '')) * (t.endsWith('m') ? 1000 : 1); return n > 0 && n <= 100000 ? Math.round(n) : NaN; };
    function edit(d) {
      const isNew = !d, biz = kind === 'business'; d = d || {}; const f = { p: field('نرخ', d.p, { unit: 'هەزار' }), lo: field('لە', d.lo, { unit: 'K' }), hi: field('تا', d.hi, { unit: 'K' }), d: field('ماوە', d.d, { text: 1, max: 30, ph: 'یەک ڕۆژ' }) }, s = sale(d);
      const prev = tag('div', 'prev' + (biz ? ' biz' : '')), draft = () => { const p = num(f.p.i.value), a = kilo(f.lo), b = kilo(f.hi), lo = a || b, hi = b || a, o = s.f.hidden ? NaN : num(s.f.i.value); prev.replaceChildren(tag('p', '', '', [el('b', p > 0 ? p : '؟'), el('small', ' هەزار')]), el('span', lo ? span({ lo, hi }) + ' بینەر' : 'ژمارەی بینەر')); if (biz) prev.append(el('span', 'ماوە: ' + (f.d.i.value.trim() || '؟'))); if (o > p) prev.append(el('s', o)); };
      s.f.onflip = draft; [f.p, f.lo, f.hi, f.d, s.f].forEach(x => x.i.addEventListener('input', draft)); draft();
      const save = btn('main', 'پاشەکەوتکردن', () => work(save, async () => {
        const p = price(f.p), a = kilo(f.lo), b = kilo(f.hi); if (!a && !b) fail(f.lo, 'ژمارەی بینەر بنووسە، بۆ نموونە 50'); const lo = a || b, hi = b || a; if (hi < lo) fail(f.hi, 'ژمارەی دووەم دەبێت گەورەتر بێت');
        const n = { p, old: s.read(p), lo, hi, d: biz ? f.d.i.value.trim() : '' }; await store(isNew ? [...L[kind], n] : L[kind].map(x => x === d ? n : x), isNew ? 'نرخی نوێ زیادکرا' : 'نرخەکە گۆڕدرا');
      }));
      const nodes = [tag('p', 'hint mid0', 'لە وێبەکە بەم شێوەیە دەردەکەوێت:'), prev, f.p, tag('div', 'grp', '', [el('p', 'چەند بینەری بۆ دەچێت؟'), tag('div', 'pair', '', [f.lo, f.hi])])];
      if (biz) nodes.push(f.d, pills(['یەک ڕۆژ', 'دوو ڕۆژ', 'سێ ڕۆژ', 'یەک هەفتە'].map(t => [t, t]), v => { f.d.i.value = v; draft(); })); nodes.push(...s.nodes, save);
      if (!isNew && L[kind].length > 1) { const del = btn('rem', 'سڕینەوەی ئەم نرخە'); sure(del, () => store(L[kind].filter(x => x !== d), 'نرخەکە سڕایەوە')); nodes.push(del); }
      page(isNew ? 'نرخی نوێ' : 'گۆڕینی نرخ', nodes);
    }
    function show() {
      const seg = tag('div', 'seg'); [['video', 'ڕەسم و ڤیدیۆ'], ['business', 'ئیش و کار']].forEach(([k, t]) => { const b = btn('', t, () => { kind = k; show(); }); b.setAttribute('aria-pressed', k === kind); seg.append(b); });
      const add = btn('sec', '+ نرخی نوێ', () => edit()); add.hidden = L[kind].length >= MAX[kind];
      view.replaceChildren(seg, tag('div', 'lines', '', L[kind].map(d => line(d.p, d.old, span(d) + ' بینەر', d.d, () => edit(d)))), add);
    }
    show();
  }

  async function offers(view) {
    let list = await call('/rest/v1/offers?select=*&order=sort,id'); const pad = n => String(n).padStart(2, '0'), day = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }, over = o => o.ends_at && new Date(o.ends_at) < Date.now();
    const store = async (l, done) => { const r = l.map(({ title, note, p, old, ends_at, active }) => ({ title, note: note || '', p, old: old || null, ends_at: ends_at || null, active: active !== false })); await call('/rest/v1/rpc/save_offers', { method: 'POST', json: { r } }); list = r; shut(); show(); live(); say(done); };
    function edit(d) {
      const isNew = !d; d = d || {}; const f = { title: field('ناوی ئۆفەر', d.title, { text: 1, max: 60, ph: 'ئۆفەری سەری ساڵ' }), note: field('ڕوونکردنەوە (ئارەزوومەندانە)', d.note, { text: 1, max: 160, long: 1 }), p: field('نرخ', d.p, { unit: 'هەزار' }), end: field('تا کەی بەردەوامە؟', d.ends_at ? day(d.ends_at) : '', { date: 1 }) }, s = sale(d);
      const save = btn('main', 'پاشەکەوتکردن', () => work(save, async () => {
        const title = f.title.i.value.trim(); if (!title) fail(f.title, 'ناوێک بۆ ئۆفەرەکە بنووسە'); const p = price(f.p), e = f.end.i.value, ends_at = e ? new Date(e + 'T23:59:59').toISOString() : null; if (over({ ends_at })) fail(f.end, 'ئەم ڕۆژە تێپەڕیوە');
        const n = { title, note: f.note.i.value.trim(), p, old: s.read(p), ends_at, active: isNew ? true : d.active }; await store(isNew ? [n, ...list] : list.map(x => x === d ? n : x), isNew ? 'ئۆفەرەکە لە وێبەکە دانرا' : 'ئۆفەرەکە گۆڕدرا');
      }));
      const nodes = [f.title, f.note, f.p, ...s.nodes, f.end, pills([['بێ کۆتایی', 0], ['3 ڕۆژ', 3], ['یەک هەفتە', 7], ['یەک مانگ', 30]], v => { f.end.i.value = v ? day(Date.now() + v * 864e5) : ''; f.end.i.classList.remove('bad'); }), save];
      if (!isNew) { const h = btn('sec', d.active ? 'شاردنەوە لە وێبەکە' : 'پیشاندانەوە لە وێبەکە', () => work(h, () => store(list.map(x => x === d ? { ...d, active: !d.active } : x), d.active ? 'ئۆفەرەکە شاردرایەوە' : 'ئۆفەرەکە دەردەکەوێت'))), del = btn('rem', 'سڕینەوەی ئەم ئۆفەرە'); sure(del, () => store(list.filter(x => x !== d), 'ئۆفەرەکە سڕایەوە')); nodes.push(h, del); }
      page(isNew ? 'ئۆفەری نوێ' : 'گۆڕینی ئۆفەر', nodes);
    }
    function show() {
      const add = btn('sec', '+ ئۆفەری نوێ', () => edit()); add.hidden = list.length >= 12;
      view.replaceChildren(list.length ? tag('div', 'lines', '', list.map(d => { const b = line(d.p, d.old, d.title, !d.active ? 'شاراوەیە' : over(d) ? 'کاتی بەسەرچووە' : d.ends_at ? `تا \u2066${new Date(d.ends_at).getDate()}/${new Date(d.ends_at).getMonth() + 1}/${new Date(d.ends_at).getFullYear()}\u2069` : 'بێ کۆتایی', () => edit(d)); if (!d.active || over(d)) b.classList.add('hid'); return b; })) : tag('p', 'hint', 'هێشتا ئۆفەر نییە. کە یەکێک زیاد بکەیت، پێش نرخەکان دەردەکەوێت.'), add);
    }
    show();
  }

  HS.panel();
})();
