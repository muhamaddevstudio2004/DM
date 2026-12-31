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
  const OLD = 5 * 36e5, stale = () => ses && !(Date.now() - ses.e < OLD); /* unused for about six hours: the password is asked again */
  const keep = s => { ses = s; try { s ? sessionStorage.setItem(KEEP, JSON.stringify(s)) : sessionStorage.removeItem(KEEP); } catch { /* private mode */ } };
  const take = j => keep({ a: j.access_token, r: j.refresh_token, e: Date.now() + j.expires_in * 1000 });
  if (stale()) keep(null);
  const Err = (m, c) => Object.assign(new Error(m), { c });
  const send = async (path, o = {}) => {
    let r; try { r = await fetch(api + path, { cache: 'no-store', ...o, headers: { apikey: key, ...(o.json ? { 'content-type': 'application/json' } : {}), ...o.headers }, body: o.json ? JSON.stringify(o.json) : o.body }); } catch { throw Err('ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەوە', 'net'); }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* not json */ }
    if (!r.ok) throw Object.assign(Err('نەکرا، دووبارە هەوڵ بدەوە', (j && (j.code || j.error)) || r.status), { status: r.status }); return j;
  };
  let renew = null;
  const token = async () => {
    if (!ses || stale()) throw Err('', 'out'); if (ses.e - Date.now() > 6e4) return ses.a;
    renew = renew || send('/auth/v1/token?grant_type=refresh_token', { method: 'POST', json: { refresh_token: ses.r } }).then(take).finally(() => renew = null);
    try { await renew; } catch (e) { if (e.c === 'net') throw e; throw Err('', 'out'); } return ses.a;
  };
  const call = async (path, o = {}) => {
    try { return await send(path, { ...o, headers: { ...o.headers, authorization: 'Bearer ' + await token() } }); }
    catch (e) { if (e.c === 'out' || e.status === 401) { if (ses) { keep(null); draw(); } throw Err('کاتەکەت تەواو بوو، دووبارە بچۆ ژوورەوە', 'out'); } throw e; }
  };

  /* ---------- frame ---------- */
  let box = null, body = null, tab = 'v', note = null, noteT = 0;
  const say = (t, bad) => { clearTimeout(noteT); note.textContent = t; note.className = 'note show' + (bad ? ' bad' : ''); noteT = setTimeout(() => note.classList.remove('show'), bad ? 5200 : 2600); };
  const work = async (b, fn) => { if (b.disabled) return; b.disabled = true; b.classList.add('wait'); try { await fn(); } catch (e) { if (e.message) say(e.message, true); } finally { b.disabled = false; b.classList.remove('wait'); } };
  const live = () => HS.load().catch(() => {});

  HS.panel = () => {
    if (box) return; HS.hold = true;
    box = tag('dialog', 'adm'); box.dir = 'rtl'; box.lang = 'ckb'; /* the panel is always in Kurdish */ note = tag('p', 'note'); note.setAttribute('role', 'status'); body = tag('div', 'body');
    const x = btn('ax', '✕', () => box.close()); x.setAttribute('aria-label', 'داخستن');
    box.append(tag('div', 'bar', '', [el('b', 'بەڕێوەبردنی وێبسایت'), x]), body, note); document.body.append(box);
    box.oncancel = e => { e.preventDefault(); if (sub) shut(); else box.close(); };
    box.onclose = () => { box.remove(); box = sub = null; HS.hold = false; HS.wake(); };
    box.showModal(); draw();
  };
  /* every section is loaded at once when the panel opens and then stays ready, so changing tabs never waits */
  let views = {}; const FRESH = 3e5;
  function make(k) {
    const v = tag('div', 'view'), o = { v, t: Date.now() }, idle = () => tag('i', 'bone'); v.append(idle(), idle(), idle());
    ['input', 'click'].forEach(e => v.addEventListener(e, () => { o.used = true; }));
    o.done = ({ v: videos, p: prices, o: offers, c: moods, i: info })[k](v).then(() => { o.ok = true; }).catch(e => { if (e.message && e.c !== 'out') v.replaceChildren(tag('p', 'hint', e.message), btn('sec', 'دووبارە هەوڵ بدەوە', () => { const n = views[k] = make(k); v.replaceWith(n.v); })); });
    return o;
  }
  function draw() {
    if (!box) return; shut(); body.replaceChildren(); if (!ses) { views = {}; return login(); }
    const tabs = tag('div', 'tabs'), place = tag('div', 'view'), T = [['v', 'ڤیدیۆ'], ['p', 'نرخ'], ['o', 'ئۆفەر'], ['c', 'ڕەنگ'], ['i', 'زانیاری']];
    const old = o => !o || !o.ok || Date.now() - o.t > FRESH;
    const open = k => {
      tab = k; [...tabs.children].forEach((b, n) => b.setAttribute('aria-pressed', T[n][0] === k)); const o = views[k]; place.replaceChildren(o.v); box.scrollTop = 0;
      if (o.ok && old(o) && !o.used) { const n = make(k); n.done.then(() => { if (n.ok && views[k] === o && !o.used && !sub) { views[k] = n; if (o.v.isConnected) o.v.replaceWith(n.v); } }); } /* renewed quietly behind the one on screen */
    };
    T.forEach(([k, t]) => tabs.append(btn('', t, () => { if (k !== tab) open(k); })));
    body.append(tabs, place, btn('out', 'چوونە دەرەوە', () => { const t = ses && ses.a; keep(null); draw(); if (t) send('/auth/v1/logout?scope=local', { method: 'POST', headers: { authorization: 'Bearer ' + t } }).catch(() => {}); }));
    [tab, ...T.map(t => t[0]).filter(k => k !== tab)].forEach(k => { if (old(views[k])) views[k] = make(k); }); open(tab);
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
  const picture = src => new Promise((ok, no) => { const g = new Image(); g.onload = () => ok(g); g.onerror = () => no(Err('ئەم وێنەیە ناکرێتەوە، وێنەیەکی تر هەڵبژێرە')); if (/^http/.test(src)) g.crossOrigin = 'anonymous'; g.src = src; });
  /* every cover becomes one small 9:16 picture, so the page stays fast */
  async function cover(id, src) {
    const g = await picture(src), W = 540, H = 960, c = el('canvas'), k = Math.max(W / g.naturalWidth, H / g.naturalHeight); c.width = W; c.height = H;
    c.getContext('2d').drawImage(g, (W - g.naturalWidth * k) / 2, (H - g.naturalHeight * k) / 2, g.naturalWidth * k, g.naturalHeight * k);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)), name = `${id}-${Date.now()}.jpg`;
    await call('/storage/v1/object/covers/' + name, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'cache-control': 'max-age=31536000' }, body: b }); return name;
  }
  const drop = name => name ? call('/storage/v1/object/covers', { method: 'DELETE', json: { prefixes: [name] } }).catch(() => {}) : 0;
  const SAY = { link: 'ئەمە لینکی تیکتۆک نییە', twice: 'ئەم ڤیدیۆیە پێشتر زیادکراوە', tiktok: 'تیکتۆک وەڵامی نەدایەوە' };
  const own = json => call('/functions/v1/owner', { method: 'POST', json }).catch(e => { if (e.c === 'net' || e.c === 'out') throw e; throw Err(SAY[e.c] || 'نەکرا، دووبارە هەوڵ بدەوە', e.c); });
  const V = '/rest/v1/videos', patch = (id, d) => call(`${V}?id=eq.${id}`, { method: 'PATCH', json: d });

  async function videos(view) {
    let list = await call(V + '?select=*&order=sort,id.desc');
    const box1 = el('textarea'), ul = tag('div', 'rows'), up = btn('sec', 'نوێکردنەوەی ژمارەی بینەر'), pub = c => `${api}/storage/v1/object/public/covers/${c}`;
    box1.rows = 1; box1.dir = 'ltr'; box1.placeholder = 'https://vt.tiktok.com/...'; box1.setAttribute('aria-label', 'لینکی ڤیدیۆ'); box1.autocapitalize = 'off'; box1.spellcheck = false;
    const links = t => [...new Set((t.match(/(?:https?:\/\/)?(?:[a-z]+\.)?tiktok\.com\/[^\s]+/gi) || []).map(u => u.replace(/^(?:https?:\/\/)?/i, 'https://')))];
    const show1 = v => { const k = list.indexOf(v), n = ul.children[k]; if (box && n) n.replaceWith(item(v, k)); }; /* only this row: typing elsewhere is not disturbed */
    const oops = e => { if (e.message) say(e.message, true); };

    /* a big or unusual picture is made light in the background, after the post is already on the website */
    const slim = async (v, d) => { if (!d.raw && !(d.size > 190000)) return; const old = v.cover, c = await cover(v.tiktok_id, d.raw || pub(v.cover) + '?s'); await patch(v.id, { cover: c }); v.cover = c; drop(old); show1(v); live(); };
    /* the row appears at once; saving goes on behind it, three posts at a time */
    async function save1(v) {
      v.bad = ''; show1(v);
      try { const d = await own({ add: v.link, sort: v.sort }), k = list.indexOf(v); list[k] = d.row; if (ul.children[k]) ul.children[k].replaceWith(item(d.row, k)); live(); slim(d.row, d).catch(() => {}); return true; }
      catch (e) { if (e.c === 'out') return; if (e.c === 'twice') { list = list.filter(q => q !== v); rows(); oops(e); } else { v.bad = e.message || 'نەکرا'; show1(v); } }
    }
    async function start(text) {
      const l = links(text); if (!l.length) return say('سەرەتا لە تیکتۆک لینکی ڤیدیۆکە کۆپی بکە', true);
      box1.value = ''; add.hidden = !!paste; const base = Math.min(0, ...list.map(v => v.sort)) - l.length, fresh = l.map((link, i) => ({ link, wait: true, sort: base + i, title: '', author: '' }));
      list = [...fresh, ...list]; rows(); const q = fresh.slice(); await Promise.all([0, 1, 2].map(async () => { while (q.length) await save1(q.shift()); }));
    }
    const add = btn('main', 'زیادکردن', () => start(box1.value));
    box1.addEventListener('paste', () => setTimeout(() => { if (links(box1.value).length) start(box1.value); }));
    const paste = navigator.clipboard && navigator.clipboard.readText ? btn('main', 'پەیستکردن و زیادکردن', async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { return box1.focus(); } start(t); }) : null;
    if (paste) { add.className = 'sec'; add.hidden = true; box1.addEventListener('input', () => { add.hidden = !box1.value.trim(); }); }

    /* fills in whatever is missing: picture and number of viewers */
    const fresh = async v => { const d = await own({ look: v.url, cover: !v.cover }), n = {}; if (d.views && d.views !== v.views) n.views = d.views; if (!v.cover && d.cover) n.cover = d.cover; if (!v.cover && d.raw) n.cover = await cover(v.tiktok_id, d.raw); if (Object.keys(n).length) { await patch(v.id, n); Object.assign(v, n); } return Object.keys(n).length; };
    const saved = () => list.filter(v => v.id);
    up.onclick = () => work(up, async () => { const q = saved(); await Promise.all([0, 1, 2].map(async () => { while (q.length) { const v = q.shift(); await fresh(v).then(n => { if (n) show1(v); }).catch(e => { if (e.c === 'out') throw e; }); } })); live(); say('ژمارەکان نوێکرانەوە'); });
    async function heal() { let n = 0; for (const v of saved().filter(v => !v.cover)) { v.busy = true; show1(v); n += await fresh(v).catch(() => 0); v.busy = false; v.tried = true; if (!box) return; show1(v); } if (n) live(); }
    const swap = async (v, by) => { const i = list.indexOf(v), j = i + by; if (j < 0 || j >= list.length) return; if (list.some(q => !q.id)) return say('با ڤیدیۆ نوێیەکە تەواو بێت'); const l = list.slice(); [l[i], l[j]] = [l[j], l[i]]; list = l; rows(); await Promise.all(l.map((q, k) => { if (q.sort === k) return 0; q.sort = k; return patch(q.id, { sort: k }); })); live(); };

    function item(v, i) {
      if (!v.id) { /* not saved yet */
        const again = btn('', 'دووبارە', () => save1(v)), no = btn('del', 'لابردن', () => { list = list.filter(q => q !== v); rows(); });
        return tag('div', 'item' + (v.bad ? '' : ' wait'), '', [tag('span', 'th'), tag('div', 'mid', '', [tag('p', v.bad ? 'err' : '', v.bad || 'زیاد دەکرێت...'), tag('p', 'url', v.link.replace('https://', '')), tag('div', 'acts', '', v.bad ? [again, no] : [])])]);
      }
      const file = el('input'), th = tag('label', 'th'), name = el('input'); file.type = 'file'; file.accept = 'image/*'; file.className = 'file'; file.setAttribute('aria-label', 'دانانی وێنە');
      if (v.cover) { const g = new Image(); g.src = pub(v.cover); g.alt = ''; th.append(g); } if (v.busy) { th.classList.add('wait'); th.append(tag('span', '', 'وێنەکە دێت...')); } else if (!v.cover && v.tried) th.append(tag('span', '', 'وێنە دابنێ'), file); /* only when TikTok gives none */
      file.onchange = () => { const f = file.files[0]; if (!f) return; const u = URL.createObjectURL(f); cover(v.tiktok_id, u).then(async c => { await patch(v.id, { cover: c }); v.cover = c; show1(v); live(); say('وێنەکە دانرا'); }).catch(oops).finally(() => URL.revokeObjectURL(u)); };
      name.value = v.title; name.maxLength = 80; name.placeholder = 'ناوێک (ئارەزوومەندانە)'; name.setAttribute('aria-label', 'ناوی ڤیدیۆ');
      name.onchange = () => { const t = name.value.trim(); patch(v.id, { title: t }).then(() => { v.title = t; live(); say('پاشەکەوت کرا'); }).catch(oops); };
      const u = btn('', '↑', () => swap(v, -1).catch(oops)), d = btn('', '↓', () => swap(v, 1).catch(oops)), s = btn('', v.active ? 'شاردنەوە' : 'پیشاندان', () => { v.active = !v.active; show1(v); patch(v.id, { active: v.active }).then(live).catch(e => { v.active = !v.active; show1(v); oops(e); }); }), del = btn('del', 'سڕینەوە');
      u.disabled = !i; d.disabled = i === list.length - 1; u.setAttribute('aria-label', 'بردنە سەرەوە'); d.setAttribute('aria-label', 'بردنە خوارەوە');
      sure(del, async () => { await call(`${V}?id=eq.${v.id}`, { method: 'DELETE' }); drop(v.cover); list = list.filter(q => q !== v); rows(); live(); say('سڕایەوە'); });
      return tag('div', 'item' + (v.active ? '' : ' hid'), '', [th, tag('div', 'mid', '', [tag('p', 'by', '', [el('b', '@' + v.author), el('span', v.views ? big(v.views) + ' بینەر' : '')]), name, tag('div', 'acts', '', [u, d, s, del])])]);
    }
    function rows() { up.hidden = !saved().length; ul.replaceChildren(...(list.length ? list.map(item) : [tag('p', 'hint', 'هێشتا ڤیدیۆ نییە. یەکەم لینک زیاد بکە و بەشی فیدباک لە وێبەکە دەردەکەوێت.')])); }
    rows(); view.replaceChildren(tag('p', 'hint', 'لە تیکتۆک لینکەکە کۆپی بکە و ئەم دوگمەیە دابگرە. وێنە و ژمارەی بینەر خۆیان دێن.'), ...(paste ? [paste] : []), box1, add, ul, up); heal();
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
  const span = d => HS.range(d, HS.LANGS.ku);
  /* Arabic and English beside the Kurdish text: optional; without them everyone reads the Kurdish */
  const extra = (open, nodes) => { const g = tag('div', 'cost', '', nodes), sw = btn('sw', 'بە عەرەبی و ئینگلیزیش بنووسە', () => flip(g.hidden)), flip = on => { sw.setAttribute('aria-checked', on); g.hidden = !on; }; sw.setAttribute('role', 'switch'); flip(open); return [sw, g]; };
  const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {}), LATER = '. عەرەبی و ئینگلیزییەکەش نوێ بکەرەوە';
  const line = (main, old, side, small, fn) => { const b = btn('ln', '', fn), m = tag('span', 'lp', '', main ? [el('b', main), el('small', 'هەزار')] : [el('small', 'بێ نرخ')]); if (old) m.append(el('s', old)); b.append(m, tag('span', 'ls', '', small ? [el('b', side), el('small', small)] : [el('b', side)]), tag('i', 'go2', 'گۆڕین')); return b; };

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
    const store = async (l, done) => { const r = l.map(({ title, note, p, old, ends_at, active, tr }) => ({ title, note: note || '', p: p || null, old: p && old || null, ends_at: ends_at || null, active: active !== false, tr: tr || {} })); await call('/rest/v1/rpc/save_offers', { method: 'POST', json: { r } }); list = r; shut(); show(); live(); say(done); };
    function edit(d) {
      const isNew = !d; d = d || {}; const f = { title: field('ناوی ئۆفەر', d.title, { text: 1, max: 60, ph: 'ئۆفەری سەری ساڵ' }), note: field('ڕوونکردنەوە (ئارەزوومەندانە)', d.note, { text: 1, max: 160, long: 1, ph: 'دوو جار سپۆنسەر بکە، جاری سێیەم بەخۆڕاییە' }), p: field('نرخ', d.p, { unit: 'هەزار' }), end: field('تا کەی بەردەوامە؟', d.ends_at ? day(d.ends_at) : '', { date: 1 }) }, s = sale(d);
      /* the price is optional: many offers are only words */
      const cost = tag('div', 'cost', '', [f.p, ...s.nodes]), has = btn('sw', 'نرخ لەگەڵ ئۆفەرەکە بنووسرێت', () => flip(has.getAttribute('aria-checked') !== 'true')), flip = on => { has.setAttribute('aria-checked', on); cost.hidden = !on; }; has.setAttribute('role', 'switch'); flip(!!d.p);
      const was = d.tr || {}, w = (l, k) => (was[l] || {})[k], g = { ar: { title: field('ناوی ئۆفەر بە عەرەبی', w('ar', 'title'), { text: 1, max: 60, ph: 'عرض راس السنة' }), note: field('ڕوونکردنەوە بە عەرەبی', w('ar', 'note'), { text: 1, max: 160, long: 1 }) }, en: { title: field('ناوی ئۆفەر بە ئینگلیزی', w('en', 'title'), { text: 1, max: 60, ph: 'New Year offer' }), note: field('ڕوونکردنەوە بە ئینگلیزی', w('en', 'note'), { text: 1, max: 160, long: 1 }) } }; [g.en.title, g.en.note].forEach(x => { x.i.dir = 'ltr'; x.i.classList.add('url2'); });
      const more = extra(!!(was.ar || was.en), [g.ar.title, g.ar.note, g.en.title, g.en.note]), words = () => { const o = {}; for (const l of ['ar', 'en']) for (const k of ['title', 'note']) { const v = g[l][k].i.value.trim(); if (v) (o[l] = o[l] || {})[k] = v; } return o; };
      const save = btn('main', 'پاشەکەوتکردن', () => work(save, async () => {
        const title = f.title.i.value.trim(); if (!title) fail(f.title, 'ناوێک بۆ ئۆفەرەکە بنووسە'); const p = cost.hidden ? null : price(f.p), e = f.end.i.value, ends_at = e ? new Date(e + 'T23:59:59').toISOString() : null; if (over({ ends_at })) fail(f.end, 'ئەم ڕۆژە تێپەڕیوە');
        const n = { title, note: f.note.i.value.trim(), p, old: p ? s.read(p) : null, ends_at, active: isNew ? true : d.active, tr: words() };
        const stale = !isNew && (n.title !== d.title || n.note !== d.note) && same(n.tr, was) && !same(was, {}); if (stale) n.tr = {}; /* an old translation of a new text would mislead */ await store(isNew ? [n, ...list] : list.map(x => x === d ? n : x), isNew ? 'ئۆفەرەکە لە وێبەکە دانرا' : 'ئۆفەرەکە گۆڕدرا' + (stale ? LATER : ''));
      }));
      const nodes = [f.title, f.note, ...more, has, cost, f.end, pills([['بێ کۆتایی', 0], ['3 ڕۆژ', 3], ['یەک هەفتە', 7], ['یەک مانگ', 30]], v => { f.end.i.value = v ? day(Date.now() + v * 864e5) : ''; f.end.i.classList.remove('bad'); }), save];
      if (!isNew) { const h = btn('sec', d.active ? 'شاردنەوە لە وێبەکە' : 'پیشاندانەوە لە وێبەکە', () => work(h, () => store(list.map(x => x === d ? { ...d, active: !d.active } : x), d.active ? 'ئۆفەرەکە شاردرایەوە' : 'ئۆفەرەکە دەردەکەوێت'))), del = btn('rem', 'سڕینەوەی ئەم ئۆفەرە'); sure(del, () => store(list.filter(x => x !== d), 'ئۆفەرەکە سڕایەوە')); nodes.push(h, del); }
      page(isNew ? 'ئۆفەری نوێ' : 'گۆڕینی ئۆفەر', nodes);
    }
    function show() {
      const add = btn('sec', '+ ئۆفەری نوێ', () => edit()); add.hidden = list.length >= 12;
      view.replaceChildren(list.length ? tag('div', 'lines', '', list.map(d => { const b = line(d.p, d.old, d.title, !d.active ? 'شاراوەیە' : over(d) ? 'کاتی بەسەرچووە' : d.ends_at ? `تا \u2066${new Date(d.ends_at).getDate()}/${new Date(d.ends_at).getMonth() + 1}/${new Date(d.ends_at).getFullYear()}\u2069` : 'بێ کۆتایی', () => edit(d)); if (!d.active || over(d)) b.classList.add('hid'); return b; })) : tag('p', 'hint', 'هێشتا ئۆفەر نییە. کە یەکێک زیاد بکەیت، پێش نرخەکان دەردەکەوێت.'), add);
    }
    show();
  }

  /* ---------- colour mood of the whole website ---------- */
  async function moods(view) {
    let now = (await call('/rest/v1/settings?select=theme&id=eq.1'))[0].theme, busy = false; HS.useTheme(now);
    const NS = 'http://www.w3.org/2000/svg', shape = (t, o) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); return e; };
    const draw1 = t => { /* a small picture of the website in that mood */
      const s = shape('svg', { viewBox: '0 0 160 112', 'aria-hidden': 'true' }), c = t.css, dot = [c.a, c.bt, c.mute];
      for (let i = 0; i < 84; i++) { const k = Math.floor(i / 21), x = (i % 21) * 8 + (k % 2) * 4, y = 16 + k * 9 + Math.pow((x - 80) / 80, 2) * -7; s.append(shape('circle', { cx: x, cy: y, r: 1.9, fill: dot[(i * 7 + k * 3) % 3], opacity: .45 + (i * 5 % 6) / 11 })); }
      s.append(shape('rect', { x: 63, y: 14, width: 34, height: 66, rx: 8, fill: '#0b0b0e', stroke: '#8b8b93', 'stroke-width': 1.5 }), shape('rect', { x: 66, y: 17, width: 28, height: 60, rx: 5.5, fill: c.a, opacity: .85 }), shape('rect', { x: 12, y: 88, width: 42, height: 18, rx: 6, fill: c.p2 }), shape('rect', { x: 59, y: 88, width: 42, height: 18, rx: 6, fill: c.c2 }), shape('rect', { x: 106, y: 88, width: 42, height: 18, rx: 6, fill: c.a })); return s;
    };
    const grid = tag('div', 'moods'), show = () => grid.replaceChildren(...Object.entries(HS.THEMES).map(([id, t]) => {
      const b = tag('button', 'mood', '', [draw1(t), tag('span', '', '', [el('b', t.n), el('small', t.s)])]); b.type = 'button'; ['i', 'fg', 'mute', 'a', 'on', 'line'].forEach(k => b.style.setProperty('--' + k, t.css[k])); b.setAttribute('aria-pressed', id === now); if (id === now) b.append(tag('em', '', 'ئێستا'));
      b.onclick = async () => { if (busy || id === now) return; busy = true; const was = now; now = id; HS.useTheme(id); show(); try { await call('/rest/v1/settings?id=eq.1', { method: 'PATCH', json: { theme: id } }); live(); say(`وێبەکە بوو بە «${t.n}»`); } catch (e) { now = was; HS.useTheme(was); if (box) show(); if (e.message) say(e.message, true); } busy = false; };
      return b;
    })); show();
    view.replaceChildren(tag('p', 'hint', 'ڕەنگێک هەڵبژێرە. یەکسەر بۆ هەموو سەردانکەران دەگۆڕێت.'), grid);
  }

  /* ---------- name, number and address ---------- */
  async function info(view) {
    const d = (await call('/rest/v1/settings?select=*&id=eq.1'))[0];
    const f = { name: field('ناوی بازرگانی', d.name, { text: 1, max: 24 }), phone: field('ژمارەی واتسئاپ', '0' + d.phone.replace(/^964/, ''), {}), address: field('ناونیشانی ئۆفیس', d.address, { text: 1, max: 60, ph: 'شار، شەقام' }), ar: field('ناونیشان بە عەرەبی', (d.tr || {}).ar, { text: 1, max: 60, ph: 'أربيل، شارع...' }), en: field('ناونیشان بە ئینگلیزی', (d.tr || {}).en, { text: 1, max: 60, ph: 'Erbil, ... Street' }), map: field('لینکی نەخشە (Apple یان Google)', d.map, { text: 1, max: 600, ph: 'https://maps...' }) };
    f.en.i.dir = 'ltr'; f.en.i.classList.add('url2'); const more = extra(!!(d.tr && (d.tr.ar || d.tr.en)), [f.ar, f.en]);
    if (!/^964/.test(d.phone)) f.phone.i.value = '+' + d.phone; f.phone.i.type = 'tel'; f.phone.i.inputMode = 'tel'; f.map.i.dir = 'ltr'; f.map.i.classList.add('url2'); f.map.i.inputMode = 'url'; f.map.i.autocapitalize = 'off';
    const tel = () => { let n = west(f.phone.i.value).replace(/[^\d]/g, '').replace(/^00/, ''); if (/^0?7\d{9}$/.test(n)) n = '964' + n.replace(/^0/, ''); return /^964/.test(n) ? (/^9647\d{9}$/.test(n) ? n : '') : /^[1-9]\d{9,14}$/.test(n) ? n : ''; };
    const see = tag('p', 'hint'), test = tag('a', 'try', 'تاقیکردنەوەی نەخشە'); see.dir = 'ltr'; test.target = '_blank'; test.rel = 'noopener noreferrer';
    const draft = () => { see.textContent = tel() ? HS.phone(tel()) : '...'; const m = f.map.i.value.trim(); test.hidden = !/^https:\/\//.test(m); if (!test.hidden) test.href = m; }; f.phone.i.addEventListener('input', draft); f.map.i.addEventListener('input', draft); draft();
    const save = btn('main', 'پاشەکەوتکردن', () => work(save, async () => {
      const name = f.name.i.value.trim(), phone = tel(), map = f.map.i.value.trim() || null, n = { name, phone, address: f.address.i.value.trim(), map, tr: {} }; for (const l of ['ar', 'en']) { const v = f[l].i.value.trim(); if (v) n.tr[l] = v; }
      const stale = n.address !== d.address && same(n.tr, d.tr) && !same(d.tr, {}); if (stale) n.tr = {};
      if (name.length < 2) fail(f.name, 'ناوەکە بنووسە'); if (!phone) fail(f.phone, 'ژمارەکە تەواو نییە. بۆ نموونە 0750 123 4567'); if (n.address && !map) fail(f.map, 'لینکی نەخشەکەش دابنێ');
      if (map && !/^https:\/\/(maps\.apple|maps\.apple\.com|maps\.app\.goo\.gl|goo\.gl|(www|maps)?\.?google\.com)\/\S+$/.test(map)) fail(f.map, 'لینکەکە لە Apple Maps یان Google Maps کۆپی بکە');
      if (map !== d.map) n.geo = map ? await own({ map }).then(r => r.geo || null).catch(e => { if (e.c === 'out') throw e; return null; }) : null;
      await call('/rest/v1/settings?id=eq.1', { method: 'PATCH', json: n }); Object.assign(d, n); if (stale) f.ar.i.value = f.en.i.value = ''; live(); say('لە هەموو وێبەکەدا گۆڕدرا' + (stale ? LATER : ''));
    }));
    view.replaceChildren(tag('div', 'form2', '', [f.name, tag('div', 'grp', '', [f.phone, see]), f.address, ...more, tag('div', 'grp', '', [f.map, test]), save]));
  }

  HS.panel();
})();
