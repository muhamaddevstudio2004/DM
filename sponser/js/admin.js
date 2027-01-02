/* Owner's panel, made for someone who does not work with computers: four places, one thing on each page, numbers change with − and +,
   and whatever is deleted can be brought back with one tap. Loaded only after three taps on "Developed by".
   Nothing here is secret. The password is checked by the database, which also refuses every change from anyone else. */
(() => {
  'use strict';
  const { el, api, key, big } = HS, KEEP = 'hs-owner';
  const AT = '?site=eq.' + HS.slug, DIR = HS.brand.home ? '' : HS.slug + '/'; /* every website has its own rows and its own folder of pictures; the database checks both */
  const tag = (t, c, txt, kids) => { const e = el(t, txt, kids || []); if (c) e.className = c; return e; };
  const btn = (c, txt, fn) => { const b = tag('button', c, txt); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const west = s => String(s).replace(/[٠-٩۰-۹]/g, d => '٠١٢٣٤٥٦٧٨٩'.includes(d) ? '٠١٢٣٤٥٦٧٨٩'.indexOf(d) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace('٫', '.');
  const num = s => { const t = west(s).trim(); return /^\d+(\.\d+)?$/.test(t) ? +t : NaN; };

  /* ---------- session: in a browser it is kept for this tab only. Opened from the home screen it stays, so the password is asked only the first time ---------- */
  const place = HS.alone ? localStorage : sessionStorage, MINE = HS.alone ? KEEP + '-' + HS.slug : KEEP, DEV = HS.alone ? KEEP + '-dev' : KEEP; /* an owner's and the developer's icons do not know about each other */
  const read = k => { try { return JSON.parse(place.getItem(k)); } catch { return null; } };
  let ses = (HS.app === 'room' ? null : read(MINE)) || read(DEV);
  const OLD = 5 * 36e5, stale = () => ses && !HS.alone && !(Date.now() - ses.e < OLD); /* in a browser, unused for about six hours: the password is asked again */
  const keep = s => { const k = (s || ses || {}).dev ? DEV : MINE; ses = s; if (s && !s.s) return; /* still being checked */ try { s ? place.setItem(k, JSON.stringify(s)) : place.removeItem(k); } catch { /* private mode */ } };
  const take = j => keep({ ...ses, a: j.access_token, r: j.refresh_token, e: Date.now() + j.expires_in * 1000 });
  if (stale() || (ses && !ses.dev && ses.s !== HS.slug)) keep(null);
  let room = HS.app === 'room' && !!ses && !!ses.dev; /* the developer's own room, where websites are made. An owner never gets this far */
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
    try { await renew; } catch (e) { if (e.c === 'net' || e.status === 429 || e.status >= 500) throw e; throw Err('', 'out'); } return ses.a; /* a server that is busy for a moment does not end the session */
  };
  const call = async (path, o = {}) => {
    try { return await send(path, { ...o, headers: { ...o.headers, authorization: 'Bearer ' + await token() } }); }
    catch (e) { if (e.c === 'out' || e.status === 401) { if (ses) { keep(null); draw(); } throw Err('کاتەکەت تەواو بوو، دووبارە بچۆ ژوورەوە', 'out'); } throw e; }
  };

  /* ---------- frame ---------- */
  const NS = 'http://www.w3.org/2000/svg', shape = (t, o) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); return e; };
  const icon = d => { const s = shape('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'a-i' }); s.append(shape('path', { d })); return s; };
  const ICONS = {
    disk: 'M12 3.500c4.400 0 8 1.300 8 3s-3.600 3-8 3-8-1.300-8-3 3.600-3 8-3zM4 6.500v11c0 1.700 3.600 3 8 3s8-1.300 8-3v-11M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
    t: 'M5 7V4.500h14V7M12 4.500v15M9 19.500h6', list: 'M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01',
    p: 'M3.500 12.300V4.700a1.200 1.200 0 0 1 1.200-1.200h7.600l8.300 8.300-8.800 8.800zM8.100 8.100h.01', o: 'M4.500 11h15v9.500h-15zM3 7h18v4H3zM12 7v13.500M12 7C8.800 7 7.200 5.900 7.200 4.600S8.800 2.600 10 3.500 12 7 12 7s.8-2.600 2-3.500 2.800-.2 2.800 1.100S15.200 7 12 7z',
    v: 'M5 4.500h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zM10 9l5 3-5 3z', m: 'M5 7h14M5 12h14M5 17h14',
    s: 'M8.500 2.500h7a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2zM10.500 18.300h3', c: 'M12 3s6.500 6.700 6.500 11.100a6.500 6.500 0 0 1-13 0C5.500 9.700 12 3 12 3z',
    call: 'M12 3a9 9 0 0 0-7.700 13.600L3 21l4.600-1.200A9 9 0 1 0 12 3z', pin: 'M12 21.500s7-6.300 7-11.700a7 7 0 0 0-14 0c0 5.400 7 11.700 7 11.700zM12 12.300a2.600 2.600 0 1 0 0-5.200 2.600 2.600 0 0 0 0 5.200z', name: 'M4 20h16M6 16l1-4L16.500 2.500l3 3L10 15z',
    back: 'M5 12h14M13 6l6 6-6 6', web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.300 9.500h17.400M3.300 14.500h17.400M12 3c5 5.400 5 12.600 0 18M12 3c-5 5.400-5 12.600 0 18', lock: 'M6 10.500h12v10H6zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    bin: 'M4 6.500h16M9 6.500V4h6v2.500M6 6.500l1 14h10l1-14M10 10.500v6M14 10.500v6', add: 'M12 5v14M5 12h14', less: 'M5 12h14', x: 'M6 6l12 12M18 6L6 18', out: 'M14 4h5v16h-5M4 12h10M8 8l-4 4 4 4', top: 'M12 20V5M6 11l6-6 6 6', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'
  };
  const iconed = (c, i, t, fn) => { const b = btn(c, '', fn); b.append(icon(ICONS[i])); if (t) b.append(el('span', t)); return b; };
  let box = null, body = null, nav = null, main = null, title = null, home = null, tab = 'p', note = null, noteT = 0;
  /* a short message at the top. With undo it carries a button that takes the last step back */
  const say = (t, bad, undo) => {
    clearTimeout(noteT); note.replaceChildren(el('span', t)); note.className = 'note on' + (bad ? ' bad' : '') + (undo ? ' has' : ''); if (undo) { const b = btn('', 'گەڕاندنەوە', () => { note.classList.remove('on'); undo(); }); note.append(b); }
    noteT = setTimeout(() => note.classList.remove('on'), undo ? 7000 : bad ? 5200 : 2400);
  };
  const oops = e => { if (e && e.message) say(e.message, true); };
  const work = async (b, fn) => { if (b.disabled) return; b.disabled = true; b.classList.add('wait'); try { await fn(); } catch (e) { oops(e); } finally { b.disabled = false; b.classList.remove('wait'); } };
  const live = () => HS.load().catch(() => {});
  const later = new Set(); /* deletions that can still be taken back; closing the panel finishes them */

  let back = null; /* on the panel's own page: the way back from the website */
  HS.panel = () => {
    if (box) return; HS.hold = true; if (back) { back.remove(); back = null; }
    box = tag('dialog', 'adm'); box.dir = 'rtl'; box.lang = 'ckb'; /* the panel is always in Kurdish */ note = tag('div', 'note'); note.setAttribute('role', 'status'); body = tag('div', 'body');
    title = el('b'); home = iconed('a-home', 'back', 'ژوورەکەم', () => { room = true; draw(); }); nav = tag('nav', 'nav'); main = tag('div', 'scroll', '', [body]);
    box.append(tag('div', 'bar', '', [title, home, btn('a-end', HS.app ? 'سایتەکە' : 'داخستن', () => box.close())]), main, nav, note); document.body.append(box); freeze(true); steady(box);
    box.oncancel = e => { e.preventDefault(); if (subs.length) subs[subs.length - 1].leave(); else box.close(); };
    box.onclose = () => { [...later].forEach(f => f()); box.remove(); box = null; subs = []; fit.off(); freeze(false); HS.hold = false; if (HS.app) { document.documentElement.classList.add('seen'); back = iconed('a-back', 'back', 'پەنێڵ', HS.panel); back.dir = 'rtl'; document.body.append(back); } HS.wake(); };
    box.showModal(); if (document.activeElement) document.activeElement.blur(); fit.on(); draw(); if (ses && !HS.alone && new URLSearchParams(location.search).has('add')) { try { history.replaceState(null, '', location.pathname); } catch { /* not allowed */ } guide(); }
  };
  /* like an app: a list stops at its first and last line, and nothing moves when everything already fits */
  function steady(root) {
    let y = 0; root.addEventListener('touchstart', e => { y = e.touches[0].clientY; }, { passive: true });
    root.addEventListener('touchmove', e => {
      if (e.target.type === 'range') return; const d = e.touches[0].clientY - y, t = e.target.closest('textarea'), s = t && t.scrollHeight > t.clientHeight + 1 ? t : e.target.closest('.scroll');
      if (e.cancelable && (e.touches.length > 1 || !s || s.scrollHeight <= s.clientHeight + 1 || (d > 0 && s.scrollTop <= 0) || (d < 0 && s.scrollTop + s.clientHeight >= s.scrollHeight - 1))) e.preventDefault();
    }, { passive: false });
  }
  /* The page under the panel is held at its own place and cannot scroll. Otherwise Safari moves the whole window to reach a field, and then
     draws the marks around selected letters, and the cursor, beside the letters instead of on them. */
  let at = 0; const freeze = on => { const r = document.documentElement, b = document.body; if (on) { at = scrollY; b.style.top = -at + 'px'; r.classList.add('app'); } else { r.classList.remove('app'); b.style.top = ''; scrollTo({ top: at, behavior: 'instant' }); } };
  /* while the keyboard is open the panel takes only the room above it, and the field being typed in stays in sight */
  const fit = (() => {
    const v = window.visualViewport; let wait = 0, tries = 0;
    const field = () => { const i = document.activeElement; return i && box && box.contains(i) && /^(INPUT|TEXTAREA)$/.test(i.tagName) ? i : null; };
    const set = () => { if (!box) return; const k = innerHeight - v.height > 130 && v.scale < 1.05; box.classList.toggle('kb', k); box.style.height = k ? v.height + 'px' : ''; box.style.top = k ? v.offsetTop + 'px' : ''; if (!k) tries = 0; clearTimeout(wait); wait = setTimeout(rest, 140); };
    /* when the keyboard has stopped moving: the window back in place, the field in sight, and the cursor drawn anew where the letters are */
    const rest = () => {
      if (!box || !box.classList.contains('kb')) return; if (v.offsetTop > 1 && tries++ < 3) { scrollTo(0, 0); return void (wait = setTimeout(set, 60)); } box.style.top = v.offsetTop + 'px';
      const i = field(); if (!i) return; const s = i.closest('.scroll'), a = i.getBoundingClientRect(); if (s) { const b = s.getBoundingClientRect(); if (a.top < b.top + 10 || a.bottom > b.bottom - 10) s.scrollTop += (a.top + a.bottom - b.top - b.bottom) / 2; }
      try { const x = i.selectionStart, y = i.selectionEnd; if (x !== null) { i.setSelectionRange(y, y); i.setSelectionRange(x, y); } } catch { /* a field without letters, like the slider */ }
    };
    const focus = e => { if (e.target.closest('input,textarea')) { tries = 0; clearTimeout(wait); wait = setTimeout(rest, 420); } };
    return { on: () => { if (v) { v.addEventListener('resize', set); v.addEventListener('scroll', set); box.addEventListener('focusin', focus); } }, off: () => { clearTimeout(wait); tries = 0; if (v) { v.removeEventListener('resize', set); v.removeEventListener('scroll', set); } } };
  })();
  /* a tap on a number selects all of it, but only after the keyboard is there and if nothing has been typed yet */
  const all = i => { const was = i.value; setTimeout(() => { if (document.activeElement === i && i.value === was) i.select(); }, matchMedia('(pointer:coarse)').matches ? 480 : 30); };
  /* what a phone's keyboard changes without being asked: Kurdish digits, long dashes, curly quotes, a space at the end */
  const plain = p => west(p).replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u200b-\u200f\u2066-\u2069\ufeff]/g, '').trim();
  /* every place is loaded at once when the panel opens and then stays ready, so changing never waits */
  let views = {}; const FRESH = 3e5, NAMES = { p: 'نرخەکان', o: 'ئۆفەر', v: 'ڤیدیۆکان', m: 'زیاتر' };
  const bones = n => Array.from({ length: n }, () => tag('i', 'bone'));
  function make(k) {
    const v = tag('div', 'view'), o = { v, t: Date.now() }; v.append(...bones(3));
    ['input', 'click'].forEach(e => v.addEventListener(e, () => { o.used = true; }));
    o.done = ({ p: prices, o: offers, v: videos, m: more })[k](v).then(() => { o.ok = true; }).catch(e => { if (e.message && e.c !== 'out') v.replaceChildren(tag('p', 'hint', e.message), btn('sec', 'دووبارە', () => { const n = views[k] = make(k); v.replaceWith(n.v); })); });
    return o;
  }
  function draw() {
    if (!box) return; shutAll(); note.classList.remove('on'); body.replaceChildren(); nav.replaceChildren(); nav.hidden = !ses || room; home.hidden = !ses || !ses.dev || room; if (!ses) { room = false; views = {}; title.textContent = ''; return login(); }
    if (room) return studio();
    const place = tag('div', 'view'), T = Object.keys(NAMES), old = o => !o || !o.ok || Date.now() - o.t > FRESH;
    const open = k => {
      if (views[tab]) views[tab].y = main.scrollTop; tab = k; title.textContent = NAMES[k]; [...nav.children].forEach((b, n) => b.setAttribute('aria-pressed', T[n] === k)); const o = views[k]; place.replaceChildren(o.v); main.scrollTop = o.y || 0;
      if (o.ok && old(o) && !o.used) { const n = make(k); n.done.then(() => { if (n.ok && views[k] === o && !o.used && !subs.length) { views[k] = n; if (o.v.isConnected) o.v.replaceWith(n.v); } }); } /* renewed quietly behind the one on screen */
    };
    T.forEach(k => nav.append(iconed('', k, k === 'p' ? 'نرخ' : k === 'v' ? 'ڤیدیۆ' : NAMES[k], () => { if (k !== tab) open(k); else main.scrollTo({ top: 0, behavior: 'smooth' }); })));
    body.append(place); [tab, ...T.filter(k => k !== tab)].forEach(k => { if (old(views[k])) views[k] = make(k); }); open(tab);
  }

  async function studio() {
    title.textContent = 'سایتەکان'; const v = tag('div', 'view', '', bones(3)); body.append(v); main.scrollTop = 0;
    if (!HS.studio) { const s = document.createElement('script'); s.src = HS.root + 'js/studio.js?' + HS.version; await new Promise((ok, no) => { s.onload = ok; s.onerror = no; document.head.append(s); }).catch(() => { s.remove(); }); }
    if (!v.isConnected) return; if (!HS.studio) return v.replaceChildren(tag('p', 'hint', 'ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەوە'), btn('sec', 'دووبارە', draw));
    HS.studio(v, { tag, btn, iconed, icon, ICONS, step, field, fail, toggle, page, shut, say, oops, work, call, sheet, toJpeg, picture, west, plain, Err, waNumber, leave, fresh, newPass, home: toHome, box: () => box, top: () => { main.scrollTop = 0; }, panel: () => { room = false; draw(); } });
  }

  function login() {
    const f = el('form'), u = el('input'), i = el('input'), go = tag('button', 'main', 'چوونە ژوورەوە'), eye = btn('eye', 'پیشاندان', () => { const s = i.type === 'password'; i.type = s ? 'text' : 'password'; eye.textContent = s ? 'شاردنەوە' : 'پیشاندان'; });
    f.className = 'login'; u.type = 'text'; u.value = (HS.app === 'room' ? HS.dev : HS.owner) || ''; u.autocomplete = 'username'; u.hidden = true; u.readOnly = true; i.type = 'password'; i.autocomplete = 'current-password'; i.required = true; i.dir = 'ltr'; i.setAttribute('aria-label', 'پاسۆرد'); i.autocapitalize = 'off'; i.setAttribute('autocorrect', 'off'); i.spellcheck = false;
    f.append(el('h2', 'پاسۆردەکەت بنووسە'), u, tag('div', 'pw', '', [i, eye]), go, ...(HS.alone ? [tag('p', 'hint', 'تەنها ئەم جارە. لەمەودوا ڕاستەوخۆ دەکرێتەوە.')] : []));
    f.onsubmit = e => { e.preventDefault(); work(go, async () => {
      const enter = (email, password) => send('/auth/v1/token?grant_type=password', { method: 'POST', json: { email, password } }), no = e => { if (e.status !== 400) throw e; return null; }; ses = null;
      /* as it was written first, then without what the keyboard may have changed */
      const open = async () => { let last = null; for (const p of new Set([i.value, plain(i.value)])) for (const who of HS.app === 'room' ? [HS.dev] : [HS.owner, HS.dev]) { const r = await enter(who, p).catch(e => { last = e; return no(e); }); if (r) { u.value = who; return r; } } throw last; };
      try { take(await open()); }
      catch (e) { if (e.c === 'net') throw e; throw Err(e.status === 429 ? 'زۆر هەوڵت دا. کەمێکی تر دووبارە هەوڵ بدەوە' : e.status === 400 ? i.type === 'password' ? 'پاسۆردەکە هەڵەیە. «پیشاندان» دابگرە و سەیری بکە' : 'پاسۆردەکە هەڵەیە' : 'نەکرا، دووبارە هەوڵ بدەوە'); }
      let w = null; try { w = await call('/rest/v1/rpc/who', { method: 'POST', json: { s: HS.slug } }); } catch (e) { keep(null); throw e; } if (w !== 'dev' && w !== 'owner') { keep(null); throw Err(w === 'off' ? 'سایتەکە ئێستا ڕاگیراوە' : 'ئەم هەژمارە ڕێگەپێدراو نییە'); }
      keep({ ...ses, dev: w === 'dev', s: HS.slug }); room = w === 'dev';
      draw();
    }); };
    body.append(f); i.focus({ preventScroll: true });
  }

  /* ---------- one page for one thing ---------- */
  let subs = [];
  const shut = () => { const s = subs.pop(); if (s) s.remove(); }, shutAll = () => { while (subs.length) shut(); };
  /* o: foot (buttons that stay in sight), save and changed: leaving with changes asks once whether to keep them */
  const page = (name, nodes, o = {}) => {
    const foot = tag('div', 'a-foot', '', o.foot || []), x = iconed('a-x', 'x', '', () => pg.leave()); x.setAttribute('aria-label', 'داخستن'); foot.hidden = !(o.foot && o.foot.length);
    const pg = tag('div', 'pg', '', [tag('div', 'a-sh', '', [tag('div', 'bar', '', [el('b', name), x]), tag('div', 'scroll', '', [tag('div', 'body form', '', nodes)]), foot])]);
    pg.leave = () => {
      if (!o.changed || !o.changed() || foot.classList.contains('ask2')) return shut();
      const kids = [...foot.children], yes = btn('main', 'بەڵێ', () => { foot.classList.remove('ask2'); foot.replaceChildren(...kids); o.save(); }), no = btn('sec', 'نەخێر', shut); foot.classList.add('ask2'); foot.replaceChildren(el('p', 'پاشەکەوتی بکەم؟'), yes, no);
    };
    pg.onclick = e => { if (e.target === pg) pg.leave(); }; subs.push(pg); box.insertBefore(pg, note); return pg;
  };
  /* a number with − and +. Holding a button keeps counting; the number itself can also be typed */
  const step = (label, value, o) => {
    const i = el('input'), by = v => o.by(v), l = tag('div', 'a-num' + (o.big ? ' big' : '')), least = o.min || 1, most = o.max || 100000; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.setAttribute('aria-label', label);
    const size = () => { i.style.width = Math.max(1, i.value.length) * .64 + .25 + 'em'; };
    l.get = () => value; l.set = (v, quiet) => { value = Math.max(least, Math.min(most, v)); i.value = value; size(); if (!quiet && o.on) o.on(value); };
    const go = d => { const b = by(d < 0 ? value - .001 : value); l.set(d > 0 ? Math.floor(value / b + 1e-6) * b + b : Math.ceil(value / b - 1e-6) * b - b); };
    const key = (c, d, t) => {
      const b = iconed('a-key', c, ''); let hold = 0, n = 0; b.setAttribute('aria-label', t); const stop = () => { clearTimeout(hold); hold = 0; };
      const again = () => { go(d); hold = setTimeout(again, ++n > 12 ? 45 : 110); };
      b.onpointerdown = e => { if (e.button) return; stop(); n = 0; b.held = false; hold = setTimeout(() => { b.held = true; again(); }, 420); }; ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop)); b.onclick = () => { stop(); if (!b.held) go(d); b.held = false; }; return b;
    };
    let first = value; i.onfocus = () => { first = value; all(i); }; i.oninput = () => { size(); const n = num(i.value.replace(/[km,\s]/gi, '')); if (n > 0) { value = Math.min(most, o.whole ? Math.round(n) || 1 : n); if (o.on) o.on(value, true); } }; i.onblur = () => l.set(value, value === first); /* only looked at: nothing to save */ i.onkeydown = e => { if (e.key === 'Enter') i.blur(); };
    const row = tag('div', 'a-row', '', [key('less', -1, 'کەمتر'), tag('label', 'a-val', '', [i, el('em', o.unit)]), key('add', 1, 'زیاتر')]); row.dir = 'ltr'; if (o.unit !== 'K') row.children[1].dir = 'rtl'; l.append(el('span', label), row); l.set(value, true); return l;
  };
  const BY5 = v => v < 10 ? 1 : 5, BYK = v => v < 100 ? 5 : v < 1000 ? 10 : 100;
  const toggle = (text, on, fn) => { const b = btn('sw', text, () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); fn(v); }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', !!on); return b; };
  /* the price before the discount is always above the price: it moves by itself when it has to */
  const discount = (p, old, on) => {
    const above = v => Math.floor(v / BY5(v) + 1e-6) * BY5(v) + BY5(v), f = step('پێشتر چەند بوو؟', old || above(p.get()), { unit: 'هەزار', by: BY5, on: v => { if (v <= p.get()) f.set(above(p.get()), true); on(); } }), sw = toggle('داشکاندن', !!old, v => { f.hidden = !v; keepUp(); on(); });
    const keepUp = () => { if (f.get() <= p.get()) f.set(above(p.get()), true); }; f.hidden = !old; return { nodes: [sw, f], keepUp, get: () => f.hidden ? null : f.get() };
  };
  const chips = (list, now, pick) => { const g = tag('div', 'a-chips'); const draw1 = v => g.replaceChildren(...list().map(([t, k]) => { const b = btn('', t, () => { draw1(k); pick(k); }); b.setAttribute('aria-pressed', k === v); return b; })); draw1(now); g.draw = draw1; return g; };
  const field = (label, value, o = {}) => {
    const i = el(o.long ? 'textarea' : 'input'), l = tag('label', 'fl', '', [el('span', label), i]); if (o.long) i.rows = o.long > 1 ? o.long : 2; if (o.max) i.maxLength = o.max; if (o.ltr) i.dir = 'ltr'; i.placeholder = o.ph || ''; i.value = value ?? ''; i.autocomplete = 'off';
    i.addEventListener('input', () => { i.classList.remove('bad'); if (o.on) o.on(); }); l.i = i; return l;
  };
  const fail = (f, m) => { f.i.classList.add('bad'); f.i.focus({ preventScroll: true }); throw Err(m); };
  const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});
  const gone = (foot, fn) => { const b = iconed('a-bin', 'bin', 'سڕینەوە', () => work(b, fn)); return b; };

  /* ---------- prices ---------- */
  let kind = 'video';
  async function prices(view) {
    const all = await call('/rest/v1/prices' + AT + '&select=*&order=sort,id'), L = { video: all.filter(d => d.kind === 'video'), business: all.filter(d => d.kind === 'business') }, MAX = { video: 9, business: 4 };
    const store = async (k, list) => { /* always in order of price, so there is nothing to arrange by hand */
      const r = list.slice().sort((a, b) => a.p - b.p || a.hi - b.hi).map(({ p, old, lo, hi, d, best }) => ({ p, old: old || null, lo, hi, d: d || '', best: !!best })), was = L[k];
      await call('/rest/v1/rpc/save_prices', { method: 'POST', json: { k, r, s: HS.slug } }); L[k] = r; show(); live(); return was;
    };
    function edit(d) {
      const isNew = !d, biz = kind === 'business', k = kind, l = L[k], end = l[l.length - 1]; let touched = isNew; /* a new price continues after the last one */
      const n = d || { p: end.p + 10, lo: end.hi, hi: end.hi + (end.hi < 100 ? 20 : 50), d: end.d || 'یەک ڕۆژ', old: null }, on = () => { touched = true; }; let time = n.d;
      const p = step('نرخ', n.p, { big: 1, unit: 'هەزار', by: BY5, on: () => { on(); off.keepUp(); } }), off = discount(p, n.old, on);
      const lo = step('کەمترین بینەر', n.lo, { unit: 'K', by: BYK, whole: 1, on: (v, typing) => { on(); if (!typing && v > hi.get()) hi.set(v, true); } }), hi = step('زۆرترین بینەر', n.hi, { unit: 'K', by: BYK, whole: 1, on: (v, typing) => { on(); if (!typing && v < lo.get()) lo.set(v, true); } });
      const DAYS = ['یەک ڕۆژ', 'دوو ڕۆژ', 'سێ ڕۆژ', 'یەک هەفتە'], days = tag('div', 'a-num', '', [el('span', 'ماوە'), chips(() => [...new Set([...(time && !DAYS.includes(time) ? [time] : []), ...DAYS])].map(t => [t, t]), time, v => { time = v; on(); })]);
      let best = !isNew && d === top(l); const auto = best && !d.best, mark = toggle('باشترین', best, v => { best = v; on(); }); mark.hidden = auto; /* the one that is best by itself has nothing to switch off */
      const save = btn('main', isNew ? 'زیادکردن' : 'پاشەکەوت', () => work(save, async () => {
        const a = Math.min(lo.get(), hi.get()), b = Math.max(lo.get(), hi.get()), x = { p: p.get(), old: off.get(), lo: a, hi: b, d: biz ? time : '', best: best && !auto }, rest = q => x.best ? { ...q, best: false } : q; await store(k, isNew ? [...L[k].map(rest), x] : L[k].map(q => q === d ? x : rest(q))); shut(); say(isNew ? 'زیادکرا' : 'گۆڕدرا');
      }));
      const foot = [save]; if (!isNew && L[k].length > 1) foot.push(gone(0, async () => { const was = await store(k, L[k].filter(x => x !== d)); shut(); say('نرخەکە سڕایەوە', false, () => store(k, was).then(() => say('گەڕایەوە')).catch(oops)); }));
      page(isNew ? 'نرخی نوێ' : 'گۆڕینی نرخ', [p, tag('div', 'a-pair', '', [lo, hi]), ...(biz ? [days] : []), tag('div', 'a-set', '', [...off.nodes, mark])], { foot, save: () => save.click(), changed: () => touched && !isNew });
    }
    /* the best price carries the mark and is already selected when the website opens. Without a choice it is the one with the most viewers for the money */
    const top = (l = L[kind]) => { const c = d => d.p / (d.lo + d.hi); return l.find(d => d.best) || (l.length > 2 ? l.reduce((a, b) => c(b) < c(a) ? b : a) : null); };
    function show() {
      const seg = tag('div', 'a-seg'); [['video', HS.own('a', 'ku') || 'ڕەسم و ڤیدیۆ'], ['business', HS.own('b', 'ku') || 'ئیش و کار']].forEach(([k, t]) => { const b = btn('', t, () => { kind = k; show(); }); b.setAttribute('aria-pressed', k === kind); seg.append(b); });
      const add = iconed('a-add', 'add', 'نرخی نوێ', () => edit()); add.hidden = L[kind].length >= MAX[kind];
      view.replaceChildren(seg, tag('div', 'a-list', '', L[kind].map(d => {
        const cost = tag('span', 'a-cost', '', [el('b', d.p), el('small', 'هەزار')]); if (d.old) cost.append(el('s', d.old));
        return tag('div', '', '', [(() => { const b = btn('a-line', '', () => edit(d)); b.append(cost, tag('span', 'a-what', '', [el('b', HS.range(d, HS.LANGS.ku)), el('small', kind === 'business' && d.d ? d.d : 'بینەر'), ...(d === top() ? [tag('em', 'a-best', 'باشترین')] : [])]), tag('i', 'a-go', 'گۆڕین')); return b; })()]);
      })), add);
    }
    show();
  }

  /* ---------- offers: each looks the way it looks on the website, with a switch of its own ---------- */
  const READY = [ /* a tap fills in the words, in all three languages */
    ['ئۆفەری جەژن', { ar: 'عرض العيد', en: 'Eid offer' }], ['ئۆفەری هەفتە', { ar: 'عرض الأسبوع', en: 'Offer of the week' }], ['ئۆفەری نەورۆز', { ar: 'عرض نوروز', en: 'Newroz offer' }], ['ئۆفەری تایبەت', { ar: 'عرض خاص', en: 'Special offer' }]
  ], GIFT = ['دوو سپۆنسەر بکە، یەکێک بەخۆڕایی', { ar: 'سوي سبونسرين وخذ واحد بلاش', en: 'Buy two sponsors, get one free' }];
  async function offers(view) {
    let list = await call('/rest/v1/offers' + AT + '&select=*&order=sort,id'); const over = o => o.ends_at && new Date(o.ends_at) < Date.now(), date = t => { const d = new Date(t); return `\u2066${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}\u2069`; };
    const store = async l => { const was = list, r = l.map(({ title, note, p, old, ends_at, active, tr }) => ({ title, note: note || '', p: p || null, old: p && old || null, ends_at: ends_at || null, active: active !== false, tr: tr || {} })); await call('/rest/v1/rpc/save_offers', { method: 'POST', json: { r, s: HS.slug } }); list = r; show(); live(); return was; };
    function edit(d) {
      const isNew = !d; d = d || {}; let touched = false, end = d.ends_at || null; const on = () => { touched = true; }, was = d.tr || {};
      const name = field('ناوی ئۆفەر', d.title, { max: 60, ph: 'ئۆفەری جەژن', on }), text = field('چی دەدەیت؟', d.note, { max: 160, long: 1, ph: GIFT[0], on });
      const p = step('نرخ', d.p || 40, { unit: 'هەزار', by: BY5, on: () => { on(); off.keepUp(); } }), off = discount(p, d.old, on), cost = tag('div', 'a-set', '', [p, ...off.nodes]), has = toggle('نرخی هەیە', isNew || !!d.p, v => { cost.hidden = !v; on(); }); cost.hidden = !(isNew || d.p);
      /* how long it lasts: counted from today, no calendar */
      const until = tag('small', 'a-sub'), tell = () => { until.textContent = end ? 'تا ' + date(end) : ''; }, LAST = [['بێ کۆتایی', 0], ['3 ڕۆژ', 3], ['یەک هەفتە', 7], ['دوو هەفتە', 14], ['یەک مانگ', 30]];
      const time = tag('div', 'a-num', '', [el('span', 'تا کەی؟'), chips(() => [...(d.ends_at && !over(d) ? [['وەک خۆی', -1]] : []), ...LAST], d.ends_at ? over(d) ? null : -1 : 0, v => { on(); if (v < 0) end = d.ends_at; else if (!v) end = null; else { const e = new Date(Date.now() + v * 864e5); e.setHours(23, 59, 59, 0); end = e.toISOString(); } tell(); }), until]); tell();
      const w = (l, k) => (was[l] || {})[k], G = { ar: { title: field('ناو بە عەرەبی', w('ar', 'title'), { max: 60, on }), note: field('دەق بە عەرەبی', w('ar', 'note'), { max: 160, long: 1, on }) }, en: { title: field('ناو بە ئینگلیزی', w('en', 'title'), { max: 60, ltr: 1, on }), note: field('دەق بە ئینگلیزی', w('en', 'note'), { max: 160, long: 1, ltr: 1, on }) } };
      const tongue = tag('div', 'a-set', '', [G.ar.title, G.ar.note, G.en.title, G.en.note]), more1 = btn('a-more', 'عەرەبی و ئینگلیزی', () => { tongue.hidden = !tongue.hidden; }); tongue.hidden = true;
      const put = (f, k, r) => { f.i.value = r[0]; f.i.classList.remove('bad'); for (const l of ['ar', 'en']) G[l][k].i.value = r[1][l]; on(); }, words = () => { const o = {}; for (const l of ['ar', 'en']) for (const k of ['title', 'note']) { const v = G[l][k].i.value.trim(); if (v) (o[l] = o[l] || {})[k] = v; } return o; };
      /* an old translation of new words would mislead, so it goes with the words it belonged to */
      const twin = (f, k) => { const mark = { v: f.i.value }; f.i.addEventListener('input', () => { if (mark.v !== null && !same(f.i.value, mark.v)) { for (const l of ['ar', 'en']) G[l][k].i.value = ''; mark.v = null; } }); return mark; }, m1 = twin(name, 'title'), m2 = twin(text, 'note');
      const ideas = tag('div', 'a-chips', '', READY.map(r => btn('', r[0].replace('ئۆفەری ', ''), () => { put(name, 'title', r); m1.v = r[0]; }))), gift = tag('div', 'a-chips', '', [btn('', GIFT[0], () => { put(text, 'note', GIFT); m2.v = GIFT[0]; })]);
      const save = btn('main', isNew ? 'دانان لە سایتەکە' : 'پاشەکەوت', () => work(save, async () => {
        const t = name.i.value.trim(); if (!t) fail(name, 'ناوێک بۆ ئۆفەرەکە دابنێ'); if (over({ ends_at: end })) end = null; const x = { title: t, note: text.i.value.trim(), p: cost.hidden ? null : p.get(), old: cost.hidden ? null : off.get(), ends_at: end, active: true, tr: words() }; if (!isNew && !over(d)) x.active = d.active;
        await store(isNew ? [x, ...list] : list.map(q => q === d ? x : q)); shut(); say(isNew ? 'ئۆفەرەکە لە سایتەکەیە' : 'گۆڕدرا');
      }));
      const foot = [save]; if (!isNew) foot.push(gone(0, () => remove(d).then(shut)));
      page(isNew ? 'ئۆفەری نوێ' : 'گۆڕینی ئۆفەر', [...(isNew ? [tag('div', 'a-tie', '', [name, ideas]), tag('div', 'a-tie', '', [text, gift])] : [name, text]), has, cost, time, more1, tongue], { foot, save: () => save.click(), changed: () => touched });
    }
    const remove = async d => { const was = await store(list.filter(x => x !== d)); say('ئۆفەرەکە سڕایەوە', false, () => store(was).then(() => say('گەڕایەوە')).catch(oops)); };
    function show() {
      const add = iconed('a-add', 'add', 'ئۆفەری نوێ', () => edit()); add.hidden = list.length >= 12;
      view.replaceChildren(add, ...list.map(d => {
        const dead = over(d), lit = d.active && !dead, face = btn('a-face', '', () => edit(d)), left = d.ends_at ? Math.ceil((new Date(d.ends_at) - Date.now()) / 864e5) : 0; face.append(el('b', d.title)); if (d.note) face.append(el('span', d.note));
        if (d.p) { const c = tag('span', 'a-cost', '', [el('b', d.p), el('small', 'هەزار')]); if (d.old) c.append(el('s', d.old)); face.append(c); }
        const sw = toggle(dead ? 'کاتی تەواو بوو' : lit ? (left ? left + ' ڕۆژ ماوە' : 'لە سایتەکەیە') : 'شاراوەیە', lit, v => { if (dead) { sw.setAttribute('aria-checked', false); return edit(d); } store(list.map(x => x === d ? { ...d, active: v } : x)).then(() => say(v ? 'لە سایتەکە دەردەکەوێت' : 'شاردرایەوە')).catch(e => { show(); oops(e); }); });
        return tag('div', 'a-offer' + (lit ? '' : ' off'), '', [face, tag('div', 'a-under', '', [sw, btn('a-go', 'گۆڕین', () => edit(d))])]);
      }));
    }
    show();
  }

  /* ---------- videos: a wall of pictures. One button takes the link that was copied in TikTok ---------- */
  const picture = src => new Promise((ok, no) => { const g = new Image(); g.onload = () => (g.decode ? g.decode() : Promise.resolve()).then(() => ok(g), () => ok(g)); g.onerror = () => no(Err('ئەم وێنەیە ناکرێتەوە، وێنەیەکی تر هەڵبژێرە')); if (/^http/.test(src)) g.crossOrigin = 'anonymous'; g.src = src; });
  /* every cover becomes one small 9:16 picture, so the page stays fast */
  async function cover(id, src) {
    const g = await picture(src), W = 540, H = 960, c = el('canvas'), k = Math.max(W / g.naturalWidth, H / g.naturalHeight); c.width = W; c.height = H;
    c.getContext('2d').drawImage(g, (W - g.naturalWidth * k) / 2, (H - g.naturalHeight * k) / 2, g.naturalWidth * k, g.naturalHeight * k);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)), name = `${DIR}${id}-${Date.now()}.jpg`;
    await call('/storage/v1/object/covers/' + name, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'cache-control': 'max-age=31536000' }, body: b }); return name;
  }
  const drop = name => name ? call('/storage/v1/object/covers', { method: 'DELETE', json: { prefixes: [name] } }).catch(() => {}) : 0;
  const SAY = { link: 'ئەمە لینکی تیکتۆک نییە', twice: 'ئەم ڤیدیۆیە پێشتر زیادکراوە', tiktok: 'تیکتۆک وەڵامی نەدایەوە' };
  const own = json => call('/functions/v1/owner', { method: 'POST', json: { ...json, site: HS.slug } }).catch(e => { if (e.c === 'net' || e.c === 'out') throw e; throw Err(SAY[e.c] || 'نەکرا، دووبارە هەوڵ بدەوە', e.c); });
  const V = '/rest/v1/videos', patch = (id, d) => call(`${V}?id=eq.${id}`, { method: 'PATCH', json: d });

  async function videos(view) {
    let list = await call(V + AT + '&select=*&order=sort,id.desc'); const wall = tag('div', 'a-wall'), pub = c => `${api}/storage/v1/object/public/covers/${c}`;
    const links = t => [...new Set((t.match(/(?:https?:\/\/)?(?:[a-z]+\.)?tiktok\.com\/[^\s]+/gi) || []).map(u => u.replace(/^(?:https?:\/\/)?/i, 'https://')))];
    const show1 = v => { const n = wall.children[list.indexOf(v)]; if (box && n) n.replaceWith(cell(v)); };
    /* a big or unusual picture is made light in the background, after the post is already on the website */
    const slim = async (v, d) => { if (!d.raw && !(d.size > 190000)) return; const old = v.cover, c = await cover(v.tiktok_id, d.raw || pub(v.cover) + '?s'); await patch(v.id, { cover: c }); v.cover = c; drop(old); show1(v); live(); };
    /* the picture's place appears at once; saving goes on behind it, three posts at a time */
    async function save1(v) {
      v.bad = ''; show1(v);
      try { const d = await own({ add: v.link, sort: v.sort }), k = list.indexOf(v); list[k] = d.row; if (wall.children[k]) wall.children[k].replaceWith(cell(d.row)); live(); slim(d.row, d).catch(() => {}); return true; }
      catch (e) { if (e.c === 'out') return; if (e.c === 'twice') { list = list.filter(q => q !== v); rows(); oops(e); } else { v.bad = e.message || 'نەکرا'; show1(v); oops(e); } }
    }
    async function start(l) {
      const base = Math.min(0, ...list.map(v => v.sort)) - l.length, fresh1 = l.map((link, i) => ({ link, sort: base + i })); list = [...fresh1, ...list]; rows(); main.scrollTo({ top: 0, behavior: 'smooth' });
      const q = fresh1.slice(); let ok = 0; await Promise.all([0, 1, 2].map(async () => { while (q.length) if (await save1(q.shift())) ok++; })); if (ok) say('ڤیدیۆکە زیادکرا');
    }
    /* no link was copied: three small steps show how */
    const how = () => {
      const i = field('یان لینکەکە لێرە دابنێ', '', { ltr: 1, ph: 'https://vt.tiktok.com/...', on: () => { const l = links(i.i.value); if (l.length) { shut(); start(l); } } }); i.i.inputMode = 'url'; i.i.autocapitalize = 'off'; i.i.spellcheck = false;
      const go = btn('main', 'کۆپیم کرد', () => grab(true)); page('چۆن ڤیدیۆ زیاد بکەم؟', [tag('ol', 'a-how', '', [['ڤیدیۆکە لە تیکتۆک بکەرەوە'], ['دەست لە «Share» بدە'], ['دەست لە «Copy link» بدە'], ['بگەڕێوە ئێرە']].map(t => el('li', t[0]))), i], { foot: canRead ? [go] : [] });
    };
    const canRead = !!(navigator.clipboard && navigator.clipboard.readText);
    const grab = async second => { let t = ''; if (canRead) try { t = await navigator.clipboard.readText(); } catch { /* not allowed */ } const l = links(t); if (!l.length) return second ? say('هێشتا لینکی تیکتۆک کۆپی نەکراوە', true) : how(); if (second) shut(); const k = l.filter(u => !list.some(v => v.link === u)); start(k); };

    /* fills in whatever is missing: picture and number of viewers */
    const fresh = async v => { const d = await own({ look: v.url, cover: !v.cover }), n = {}; if (d.views && d.views !== v.views) n.views = d.views; if (!v.cover && d.cover) n.cover = d.cover; if (!v.cover && d.raw) n.cover = await cover(v.tiktok_id, d.raw); if (Object.keys(n).length) { await patch(v.id, n); Object.assign(v, n); } return Object.keys(n).length; };
    /* twice a day the numbers of viewers are renewed by themselves */
    async function heal() {
      let due = true; try { due = !(Date.now() - localStorage.getItem('hs-views' + DIR) < 432e5); if (due) localStorage.setItem('hs-views' + DIR, Date.now()); } catch { /* private mode */ }
      const q = list.filter(v => v.id && (due || !v.cover)); let n = 0; q.forEach(v => { if (!v.cover) { v.busy = true; show1(v); } });
      await Promise.all([0, 1, 2].map(async () => { while (q.length && box) { const v = q.shift(), k = await fresh(v).catch(() => 0); v.busy = false; if (!v.cover) v.tried = true; if (k || v.tried) show1(v); n += k ? 1 : 0; } })); if (n) live();
    }
    const order = async l => { list = l; rows(); await Promise.all(l.filter(q => q.id).map((q, k) => { if (q.sort === k) return 0; q.sort = k; return patch(q.id, { sort: k }); })); live(); };
    /* off the website at once; the record itself goes a little later, so it can still come back */
    function remove(v) {
      const at = list.indexOf(v), was = v.active; let t = 0; list = list.filter(q => q !== v); rows(); patch(v.id, { active: false }).then(live).catch(oops);
      const end = () => { clearTimeout(t); if (!later.delete(end)) return; call(`${V}?id=eq.${v.id}`, { method: 'DELETE' }).then(() => drop(v.cover)).catch(() => {}); }; later.add(end); t = setTimeout(end, 7600);
      say('ڤیدیۆکە سڕایەوە', false, () => { clearTimeout(t); later.delete(end); v.active = was; list.splice(at, 0, v); rows(); patch(v.id, { active: was }).then(() => { live(); say('گەڕایەوە'); }).catch(oops); });
    }
    function open(v) {
      const pic = tag('span', 'a-pic'); if (v.cover) { const g = new Image(); g.src = pub(v.cover); g.alt = ''; pic.append(g); }
      const name = field('ناو (دەتوانیت بەتاڵی بهێڵیت)', v.title, { max: 80, ph: '@' + v.author }); name.i.onchange = () => { const t = name.i.value.trim(); patch(v.id, { title: t }).then(() => { v.title = t; show1(v); live(); say('گۆڕدرا'); }).catch(oops); };
      const file = el('input'), swap = tag('label', 'a-act', '', [icon(ICONS.add), el('span', 'وێنەی بۆ دابنێ'), file]); file.type = 'file'; file.accept = 'image/*'; file.className = 'file'; swap.hidden = !!v.cover;
      file.onchange = () => { const f = file.files[0]; if (!f) return; const u = URL.createObjectURL(f); cover(v.tiktok_id, u).then(async c => { await patch(v.id, { cover: c }); v.cover = c; shut(); show1(v); live(); say('وێنەکە دانرا'); }).catch(oops).finally(() => URL.revokeObjectURL(u)); };
      const first = iconed('a-act', 'top', 'بیکە بە یەکەم', () => { shut(); order([v, ...list.filter(q => q !== v)]).then(() => say('ئێستا یەکەمە')).catch(oops); }); first.hidden = list.indexOf(v) < 1;
      const see = toggle('لە سایتەکە دیار بێت', v.active, on => { v.active = on; show1(v); patch(v.id, { active: on }).then(live).catch(e => { v.active = !on; show1(v); oops(e); }); });
      page('ڤیدیۆ', [tag('div', 'a-top', '', [pic, tag('div', '', '', [el('b', '@' + v.author), el('span', v.views ? big(v.views) + ' بینەر' : '')])]), first, swap, see, name], { foot: [gone(0, async () => { shut(); remove(v); })] });
    }
    function cell(v) {
      if (!v.id) { const b = btn('a-cell' + (v.bad ? ' bad1' : ' wait'), '', () => { if (!v.bad) return; const again = btn('main', 'دووبارە هەوڵ بدەوە', () => { shut(); save1(v); }), no = btn('sec', 'لایبە', () => { shut(); list = list.filter(q => q !== v); rows(); }); page('زیاد نەکرا', [tag('p', 'hint', v.bad)], { foot: [again, no] }); }); b.append(el('span', v.bad ? 'نەکرا' : 'زیاد دەکرێت')); return b; }
      const b = btn('a-cell' + (v.active ? '' : ' off') + (v.busy ? ' wait' : ''), '', () => open(v)); b.setAttribute('aria-label', v.title || v.author); if (v.cover) { const g = new Image(); g.src = pub(v.cover); g.alt = ''; b.append(g); } b.append(tag('span', '', '', [el('b', v.views ? big(v.views) : ''), el('small', v.active ? v.title || '@' + v.author : 'شاراوەیە')])); return b;
    }
    const rows = () => wall.replaceChildren(...list.map(cell));
    rows(); view.replaceChildren(iconed('a-add', 'add', 'ڤیدیۆی نوێ', () => grab()), wall); heal();
  }

  /* deleting asks once more on the same button */
  function sure(b, fn) { let t = 0; const txt = b.textContent; b.onclick = () => { if (t) { clearTimeout(t); t = 0; return work(b, fn); } b.textContent = 'دڵنیایت؟'; b.classList.add('sure'); t = setTimeout(() => { t = 0; b.textContent = txt; b.classList.remove('sure'); }, 3200); }; }

  /* ---------- the picture on each of the three phones ---------- */
  const SW = 720, SH = 1528, sheet = (w, h) => { const c = el('canvas'); c.width = w; c.height = h; return c; };
  const toJpeg = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
  async function screens(view) {
    const S = '/rest/v1/settings', store = p => call(S + AT, { method: 'PATCH', json: { pics: p } }), PLACES = [['hero', 'یەکەم شاشە', 'سەرەوە'], ['video', 'ڤیدیۆ یان ڕەسم', 'بەشی نرخ'], ['business', 'ئیش و کار', 'بەشی نرخ']];
    let pics = (await call(S + AT + '&select=pics'))[0].pics || {}; HS.useScreens(pics); const card = await picture(HS.CARD).catch(() => null), sells = () => (pics.business || {}).sale !== false;

    /* a finished picture replaces the old one on the website at once; files that nobody can still be using are cleared away */
    async function publish(p, k) { await store(p); pics = p; HS.useScreens(p); live(); const n = await call('/storage/v1/object/list/covers', { method: 'POST', json: { prefix: DIR.slice(0, -1), search: `screen-${k}-`, limit: 100 } }).catch(() => []); if (Array.isArray(n)) n.map(f => DIR + f.name).filter(f => f.startsWith(`${DIR}screen-${k}-`) && f !== (p[k] || {}).f && Date.now() - f.slice(-17, -4) > 1728e5).forEach(drop); }

    /* the picture is fitted by itself; a finger can still move it, two fingers or the slider make it larger */
    async function adjust(k, file) {
      const u = URL.createObjectURL(file); let base, bw, bh; try { const g = await picture(u), m = Math.min(1, 2200 / Math.max(g.naturalWidth, g.naturalHeight)); if (!g.naturalWidth) throw Err('ئەم وێنەیە ناکرێتەوە، وێنەیەکی تر هەڵبژێرە'); bw = Math.max(1, Math.round(g.naturalWidth * m)); bh = Math.max(1, Math.round(g.naturalHeight * m)); base = sheet(bw, bh); const x = base.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, bw, bh); x.drawImage(g, 0, 0, bw, bh); } finally { URL.revokeObjectURL(u); }
      if (!box) return; const biz = k === 'business', full = Math.max(SW / bw, SH / bh), least = Math.min(SW / bw, SH / bh), most = full * 3; let z = bw / bh <= .8 ? full : Math.min(full, SW / (bw * .6)), px = 0, py = 0, sell = sells();
      /* behind a wide picture: the same picture, very soft */
      const soft = sheet(9, 19), mid = sheet(72, 152); { const f = Math.max(9 / bw, 19 / bh), a = soft.getContext('2d'), b = mid.getContext('2d'); a.imageSmoothingQuality = b.imageSmoothingQuality = 'high'; a.drawImage(base, (9 - bw * f) / 2, (19 - bh * f) / 2, bw * f, bh * f); b.drawImage(soft, 0, 0, 72, 152); b.fillStyle = '#0003'; b.fillRect(0, 0, 72, 152); }
      const paint = (x, w, h) => { const r = w / SW; x.imageSmoothingQuality = 'high'; if (bw * z < SW - 1 || bh * z < SH - 1) x.drawImage(mid, 0, 0, w, h); x.drawImage(base, ((SW - bw * z) / 2 + px) * r, ((SH - bh * z) / 2 + py) * r, bw * z * r, bh * z * r); };
      const see = sheet(480, 1019), sx = see.getContext('2d'), hold = tag('div', 'crop', '', [see]), zoom = el('input'); let wait = 0;
      const show = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; HS.sketch(sx, 480, 1019, biz, paint, card, sell, true); }); };
      const set = (n, x, y) => { z = Math.min(most, Math.max(least, n)); const a = Math.abs(bw * z - SW) / 2, b = Math.abs(bh * z - SH) / 2; px = Math.max(-a, Math.min(a, x)); py = Math.max(-b, Math.min(b, y)); zoom.value = Math.round(Math.log(z / least) / Math.log(most / least) * 1000); show(); };
      zoom.type = 'range'; zoom.min = 0; zoom.max = 1000; zoom.setAttribute('aria-label', 'گەورەیی وێنە'); zoom.oninput = () => { const n = least * (most / least) ** (zoom.value / 1000); set(n, px * n / z, py * n / z); };
      const on = new Map(), far = () => { const [a, b] = [...on.values()]; return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
      hold.onpointerdown = e => { on.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { hold.setPointerCapture(e.pointerId); } catch { /* already gone */ } };
      hold.onpointermove = e => { const p = on.get(e.pointerId); if (!p) return; const was = far(), r = SW / see.clientWidth / on.size, dx = (e.clientX - p.x) * r, dy = (e.clientY - p.y) * r; p.x = e.clientX; p.y = e.clientY; const n = was > 10 ? z * far() / was : z; set(n, px * n / z + dx, py * n / z + dy); };
      hold.onpointerup = hold.onpointercancel = e => on.delete(e.pointerId); hold.onwheel = e => { e.preventDefault(); const n = z * Math.exp(-e.deltaY / 500); set(n, px * n / z, py * n / z); };
      const save = btn('main', 'دانانی ئەم وێنەیە', () => work(save, async () => {
        const c = sheet(SW, SH), t = sheet(36, 76); paint(c.getContext('2d'), SW, SH); { const h = sheet(144, 304); h.getContext('2d').drawImage(c, 0, 0, 144, 304); t.getContext('2d').drawImage(h, 0, 0, 36, 76); }
        let b = null; for (const q of [.84, .76, .68, .58, .46]) { b = await toJpeg(c, q); if (b && b.size <= 125000) break; } if (!b) throw Err('نەکرا، وێنەیەکی تر هەڵبژێرە');
        const f = `${DIR}screen-${k}-${Date.now()}.jpg`; await call('/storage/v1/object/covers/' + f, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'cache-control': 'max-age=31536000' }, body: b });
        try { await publish({ ...pics, [k]: { f, s: t.toDataURL('image/jpeg', .5), ...(biz ? { sale: sell } : {}) } }, k); } catch (e) { drop(f); throw e; }
        shut(); show3(); say('وێنەکە دانرا');
      }));
      const nodes = [tag('p', 'hint mid0', 'بە پەنجە ڕێکی بخە'), hold, tag('div', 'zoom', '', [tag('i', 'z1'), zoom, tag('i', 'z2')])]; if (biz) nodes.push(sale3(() => sell, v => { sell = v; show(); })); page(PLACES.find(p => p[0] === k)[1], nodes, { foot: [save] }); set(z, 0, 0);
    }
    /* "For Sale" suits a car or a phone, not a restaurant */
    const sale3 = (get, put) => { const sw = btn('sw', 'شتێکە بۆ فرۆشتن (For Sale)', () => { put(!get()); draw1(); }), draw1 = () => sw.setAttribute('aria-checked', get()); sw.setAttribute('role', 'switch'); draw1(); return sw; };

    function show3() {
      const grid = tag('div', 'phones', '', PLACES.map(([k, name, where]) => {
        const c = sheet(300, 637), x = c.getContext('2d'), file = el('input'), card1 = tag('label', 'ph', '', [tag('span', 'fr wait', '', [c]), el('b', name), el('small', where), tag('span', 'chg', 'گۆڕین'), file]), fr = card1.firstChild; file.type = 'file'; file.accept = 'image/*'; file.className = 'file'; file.setAttribute('aria-label', 'گۆڕینی وێنەی ' + name);
        const p = HS.picture(k), draw1 = g => HS.sketch(x, 300, 637, k === 'business', (y, w, h) => y.drawImage(g, 0, 0, w, h), card, sells()); let done = false;
        if (p.small) picture(p.small).then(g => { if (!done) draw1(g); }).catch(() => {}); picture(p.src).then(g => { done = true; draw1(g); }).catch(() => {}).finally(() => fr.classList.remove('wait'));
        file.onchange = () => { const f = file.files[0]; file.value = ''; if (!f) return; fr.classList.add('wait'); adjust(k, f).catch(e => { if (e.message) say(e.message, true); }).finally(() => fr.classList.remove('wait')); };
        const back = btn('undo', 'وێنەی سەرەتا', () => {}); sure(back, async () => { const n = { ...pics }; delete n[k]; await publish(n, k); show3(); say('وێنەی سەرەتا گەڕایەوە'); }); back.hidden = !pics[k];
        return tag('div', 'one', '', [card1, back]);
      }));
      view.replaceChildren(grid);
      if (pics.business) view.append(sale3(sells, v => { const was = pics, n = { ...pics, business: { ...pics.business, sale: v } }; pics = n; store(n).then(() => { HS.useScreens(n); live(); show3(); }).catch(e => { pics = was; show3(); if (e.message) say(e.message, true); }); }));
    }
    show3();
  }

  /* ---------- colour mood of the whole website ---------- */
  async function moods(view, again) {
    let now = (await call('/rest/v1/settings' + AT + '&select=theme'))[0].theme, busy = false; HS.useTheme(now);
    const draw1 = t => { /* a small picture of the website in that mood */
      const s = shape('svg', { viewBox: '0 0 160 112', 'aria-hidden': 'true' }), c = t.css, rgb = v => `rgb(${v.map(x => Math.round(x * 255)).join(',')})`;
      s.append(shape('rect', { width: 160, height: 82, fill: rgb(t.sc.night) })); /* the lights in the stands */
      for (let i = 0; i < 230; i++) { const a = i * 61.8 % 160, k = i % 23, y = (k < 13 ? 46 + k * 2.1 : 14 + (k - 13) * 2) - Math.pow((a - 80) / 80, 2) * 5; s.append(shape('circle', { cx: a, cy: y, r: .45 + (i * 7 % 10) / 14, fill: i % 3 ? '#fff' : rgb(i % 2 ? t.sc.c1 : t.sc.c2), opacity: .35 + (i * 5 % 7) / 11 })); }
      s.append(shape('rect', { x: 63, y: 14, width: 34, height: 66, rx: 8, fill: '#0b0b0e', stroke: '#8b8b93', 'stroke-width': 1.5 }), shape('rect', { x: 66, y: 17, width: 28, height: 60, rx: 5.5, fill: c.a, opacity: .85 }), shape('rect', { x: 12, y: 88, width: 42, height: 18, rx: 6, fill: c.p2 }), shape('rect', { x: 59, y: 88, width: 42, height: 18, rx: 6, fill: c.c2 }), shape('rect', { x: 106, y: 88, width: 42, height: 18, rx: 6, fill: c.a })); return s;
    };
    const grid = tag('div', 'moods'), show = () => grid.replaceChildren(...Object.entries(HS.THEMES).map(([id, t]) => {
      const b = tag('button', 'mood', '', [draw1(t), tag('span', '', '', [el('b', t.n), el('small', t.s)])]); b.type = 'button'; ['i', 'fg', 'mute', 'a', 'on', 'line'].forEach(k => b.style.setProperty('--' + k, t.css[k])); b.setAttribute('aria-pressed', id === now); if (id === now) b.append(tag('em', '', 'ئێستا'));
      b.onclick = async () => { if (busy || id === now) return; busy = true; const was = now; now = id; HS.useTheme(id); show(); try { await call('/rest/v1/settings' + AT, { method: 'PATCH', json: { theme: id } }); live(); say('ڕەنگەکە گۆڕدرا'); again(); } catch (e) { now = was; HS.useTheme(was); if (box) show(); if (e.message) say(e.message, true); } busy = false; };
      return b;
    })); show();
    view.replaceChildren(grid);
  }

  const waNumber = f => { let n = west(f.i.value).replace(/[^\d]/g, '').replace(/^00/, ''); if (/^0?7\d{9}$/.test(n)) n = '964' + n.replace(/^0/, ''); if (!(/^964/.test(n) ? /^9647\d{9}$/ : /^[1-9]\d{9,14}$/).test(n)) fail(f, 'ژمارەکە تەواو نییە'); return n; };
  const leave = () => { [...later].forEach(f => f()); const t = ses && ses.a; keep(null); draw(); if (t) send('/auth/v1/logout?scope=local', { method: 'POST', headers: { authorization: 'Bearer ' + t } }).catch(() => {}); };

  /* ---------- an icon on the phone that opens the panel ---------- */
  const toHome = async () => { const r = HS.app ? '' : ses.dev && room ? '/sponser/room/' : `/${HS.slug}/panel/`; if (!r) return guide(); const ok = await fetch(r, { method: 'HEAD', cache: 'no-store' }).then(x => x.ok).catch(() => false); if (ok) location.href = r + '?add'; else say('هێشتا ئامادە نییە، چەند خولەکێکی تر هەوڵ بدەوە', true); };
  function guide() {
    const bit = (...d) => { const s = icon(d[0]); d.slice(1).forEach(x => s.append(shape('path', { d: x }))); return s; }, line = (n, t, k) => tag('li', '', '', [tag('b', '', n), tag('span', '', t), k]), lat = t => tag('bdi', 'a-tap', t);
    const SHARE = ['M12 15V3.500M8 7l4-4 4 4', 'M8 10.500H5.500v10h13v-10H16'], PLUS = ['M4 4h16v16H4z', 'M12 8.500v7M8.500 12h7'], and = /Android/.test(navigator.userAgent), put = btn('main', 'دایبنێ', async () => { const e = HS.install; HS.install = null; put.hidden = true; if (e) { e.prompt(); const c = await e.userChoice.catch(() => ({})); if (c.outcome === 'accepted') { shut(); say('لەسەر شاشەکەتە'); } else put.hidden = !HS.install; } });
    put.hidden = !HS.install; HS.onInstall = () => { put.hidden = false; };
    const steps = tag('ol', 'a-how', '', and ? [line('1', 'لە سەرەوە ⋮ دابگرە', lat('⋮')), line('2', 'ئەمە هەڵبژێرە', lat('Add to Home screen')), line('3', 'پاشان', lat('Install'))] : [line('1', 'لە خوارەوەی سەفاری ••• دابگرە، پاشان', tag('bdi', 'a-tap', '', [bit(...SHARE), el('span', 'Share')])), line('2', 'ئەمە هەڵبژێرە', tag('bdi', 'a-tap', '', [bit(...PLUS), el('span', 'Add to Home Screen')])), line('3', 'لە سەرەوە', lat('Add'))]);
    page('پەنێڵ لەسەر شاشەکەت', [tag('p', 'hint', 'ئایکۆنێک لەسەر مۆبایلەکەت دادەنرێت کە ڕاستەوخۆ پەنێڵەکە دەکاتەوە.'), steps, tag('p', 'hint', 'یەکەم جار کە لە ئایکۆنەکەوە دەیکەیتەوە، پاسۆردەکەت داوا دەکات. لەوەودوا ئیتر نا.')], { foot: [put] });
  }

  /* ---------- passwords ---------- */
  /* easy to read aloud: no letters that look like each other */
  const fresh = () => { const A = 'abcdefghjkmnpqrstuvwxyz', N = '23456789', r = crypto.getRandomValues(new Uint32Array(12)), t = [...r].map((v, n) => n > 3 && n < 8 ? N[v % N.length] : A[v % A.length]).join(''); return `${t.slice(0, 4)}-${t.slice(4, 8)}-${t.slice(8)}`; };
  /* a new password for whoever is signed in. now: the one that is known, or null and then it is asked for.
     He is first signed in again with the present one, because only a recent sign-in may change it; every other device has to use the new one afterwards */
  const newPass = (now, done) => {
    const was = field('پاسۆردی ئێستا', '', { ltr: 1, max: 72 }), f = field('پاسۆردی نوێ', '', { ltr: 1, max: 72, ph: 'لانی کەم 8 پیت' }), make1 = btn('a-more', 'یەکێکی بەهێزم بۆ دروست بکە', () => { f.i.value = fresh(); f.i.dispatchEvent(new Event('input', { bubbles: true })); }); [was, f].forEach(x => { x.i.autocapitalize = 'off'; x.i.spellcheck = false; x.i.setAttribute('autocorrect', 'off'); });
    const bare = (HS.slug.replace(/spon[sc][aeiou]{0,2}r/i, '') || HS.slug).toLowerCase(), b = btn('main', 'پاشەکەوت', () => work(b, async () => {
      const p = plain(f.i.value); if (p.length < 8) fail(f, 'با لە 8 پیت کەمتر نەبێت'); if (!/[a-z]/i.test(p) || !/\d/.test(p)) fail(f, 'با پیتی ئینگلیزی و ژمارەی تێدا بێت'); if (!/^[\x21-\x7e]+$/.test(p)) fail(f, 'تەنها پیتی ئینگلیزی و ژمارە، بەبێ بۆشایی'); if (p.toLowerCase().includes(bare) || (HS.whatsapp && p.includes(HS.whatsapp.slice(-7)))) fail(f, 'ناو یان ژمارەی خۆتی تێدا نەبێت، ئاسان دەدۆزرێتەوە');
      const email = ses.dev ? HS.dev : HS.owner, tries = now ? [now] : [...new Set([was.i.value, plain(was.i.value)])].filter(Boolean); if (!tries.length) fail(was, 'پاسۆردی ئێستات بنووسە'); let r = null, old = '';
      for (const t of tries) { r = await send('/auth/v1/token?grant_type=password', { method: 'POST', json: { email, password: t } }).catch(e => { if (e.status !== 400) throw e; return null; }); if (r) { old = t; break; } } if (!r) { if (now) throw Err('نەکرا، دووبارە هەوڵ بدەوە'); fail(was, 'پاسۆردی ئێستات هەڵەیە'); }
      if (old === p) fail(f, 'ئەمە هەمان پاسۆردی ئێستایە'); take(r);
      try { await send('/auth/v1/user', { method: 'PUT', json: { password: p, current_password: old }, headers: { authorization: 'Bearer ' + ses.a } }); } catch (e) { if (e.c === 'weak_password' || e.status === 422) fail(f, 'ئەمە ئاسانە، یەکێکی بەهێزتر دابنێ'); throw e; }
      await done(p); }));
    page('گۆڕینی پاسۆرد', [...(now ? [] : [was]), tag('div', 'a-tie', '', [f, make1]), tag('p', 'hint', 'لە مۆبایلەکانی تر دەبێت بە پاسۆردە نوێیەکە بچیتەوە ژوورەوە.')], { foot: [b], save: () => b.click(), changed: () => !!f.i.value });
  };
  /* the owner's own: hidden until he asks for it, because others may be looking */
  const mine = () => {
    const rpc = (f, json) => call('/rest/v1/rpc/' + f, { method: 'POST', json: { s: HS.slug, ...json } }), value = tag('p', 'a-secret', '...'), tell = el('small', ''), eye = btn('', 'پیشاندان', () => { seen = !seen; paint(); }), copy = btn('', 'کۆپی', () => navigator.clipboard.writeText(now.p).then(() => say('کۆپی کرا')).catch(() => say('کۆپی نەکرا', true))), swap = btn('', 'گۆڕین', () => newPass(now.state === 'ok' ? now.p : null, async p => { const kept = await rpc('site_keep', { p }).catch(() => false); now = kept ? { state: 'ok', p } : { state: 'none' }; seen = true; paint(); shut(); say('پاسۆردەکەت گۆڕدرا'); }));
    let now = {}, seen = false; const paint = () => { const ok = now.state === 'ok'; value.hidden = eye.hidden = copy.hidden = !ok; swap.hidden = !now.state || now.state === 'net'; value.textContent = seen ? now.p : '•'.repeat(10); value.classList.toggle('shut', !seen); eye.textContent = seen ? 'شاردنەوە' : 'پیشاندان'; tell.textContent = ok ? '' : now.state === 'net' ? 'نەتوانرا بخوێنرێتەوە، دووبارە هەوڵ بدەوە' : now.state ? 'هێشتا لێرە پاشەکەوت نەکراوە' : '...'; know.hidden = ok || !now.state || now.state === 'net'; };
    const f = field('پاسۆردی ئێستات بنووسە، تا لێرە بیبینیت', '', { ltr: 1, max: 72 }), save = btn('sec', 'پاشەکەوت', () => work(save, async () => { let ok = ''; for (const p of new Set([f.i.value, plain(f.i.value)])) if (!ok && p && await rpc('site_keep', { p })) ok = p; if (!ok) fail(f, 'ئەمە پاسۆردی ئێستات نییە'); now = { state: 'ok', p: ok }; seen = true; paint(); say('پاشەکەوت کرا'); })), know = tag('div', 'a-tie', '', [f, save]); f.i.autocapitalize = 'off'; f.i.spellcheck = false;
    page('پاسۆردەکەم', [tag('div', 'a-pass', '', [tag('div', 'a-what', '', [el('b', 'پاسۆردی پەنێڵ'), tell]), value, tag('div', 'a-acts', '', [eye, copy, swap])]), know]); paint();
    rpc('site_pass').catch(() => ({ state: 'net' })).then(r => { now = r || { state: 'net' }; paint(); });
  };

  /* ---------- the rest: each line shows what it is now, and opens a page with that one thing ---------- */
  async function more(view) {
    const S = '/rest/v1/settings' + AT, d = (await call(S + '&select=*'))[0], put = async n => { await call(S, { method: 'PATCH', json: n }); Object.assign(d, n); show(); live(); shut(); say('گۆڕدرا'); };
    const row = (i, t, now, fn, extra) => { const b = btn('a-line', '', fn); b.append(tag('span', 'a-dot', '', [icon(ICONS[i])]), tag('span', 'a-what', '', [el('b', t), ...(now ? [el('small', now)] : [])]), extra || tag('i', 'a-go', 'گۆڕین')); return b; };
    const load = (name, fn) => { const v = tag('div', 'view', '', bones(2)); page(name, [v]); fn(v, () => { d.theme = HS.theme; show(); }).catch(e => { if (e.c !== 'out') { v.replaceChildren(tag('p', 'hint', e.message)); } }); };
    const one = (name, nodes, fn) => { let hot = false; nodes.forEach(n => n.addEventListener('input', () => { hot = true; })); const save = btn('main', 'پاشەکەوت', () => work(save, fn)); page(name, nodes, { foot: [save], save: () => save.click(), changed: () => hot }); };

    const phone = () => {
      const f = field('ژمارە', /^964/.test(d.phone) ? '0' + d.phone.replace(/^964/, '') : '+' + d.phone, { ltr: 1, ph: '0750 123 4567' }); f.i.type = 'tel'; f.classList.add('a-tel');
      one('ژمارەی واتسئاپ', [f], async () => { await put({ phone: waNumber(f) }); });
    };
    const name = () => { const f = field('ناو', d.name, { max: 24 }); one('ناوی بازرگانی', [f], async () => { const n = f.i.value.trim(); if (n.length < 2) fail(f, 'ناوەکە بنووسە'); await put({ name: n }); }); };
    const tiktok = () => { const f = field('ناوی هەژمار', d.tiktok, { ltr: 1, max: 60, ph: '@name' }); f.i.autocapitalize = 'off'; f.i.spellcheck = false; one('تیکتۆک', [f], () => put({ tiktok: HS.handle(f, fail) })); };
    const address = () => {
      const was = d.tr || {}, f = field('ناونیشان', d.address, { max: 60, ph: 'هەولێر، شەقامی ئارام' }), ar = field('بە عەرەبی', was.ar, { max: 60 }), en = field('بە ئینگلیزی', was.en, { max: 60, ltr: 1 }), map = field('لینکی لۆکەیشن', d.map, { max: 600, ltr: 1, ph: 'https://maps...' }), test = tag('a', 'try', 'لۆکەیشنەکە تاقی بکەرەوە'), box2 = tag('div', 'a-set', '', [ar, en]), more1 = btn('a-more', 'عەرەبی و ئینگلیزی', () => { box2.hidden = !box2.hidden; }); box2.hidden = true;
      map.i.inputMode = 'url'; map.i.autocapitalize = 'off'; test.target = '_blank'; test.rel = 'noopener noreferrer'; const look = () => { const m = map.i.value.trim(); test.hidden = !/^https:\/\//.test(m); if (!test.hidden) test.href = m; }; map.i.addEventListener('input', look); look();
      one('ئۆفیس و لۆکەیشن', [f, tag('div', 'a-tie', '', [map, test]), more1, box2], async () => {
        const n = { address: f.i.value.trim(), map: map.i.value.trim() || null, tr: {} }; for (const [l, x] of [['ar', ar], ['en', en]]) if (x.i.value.trim()) n.tr[l] = x.i.value.trim(); if (n.address !== d.address && same(n.tr, was)) n.tr = {}; /* the old translation belongs to the old address */
        if (n.address && !n.map) fail(map, 'لینکی لۆکەیشنەکەش دابنێ'); if (n.map && !/^https:\/\/(maps\.apple|maps\.apple\.com|maps\.app\.goo\.gl|goo\.gl|(www|maps)?\.?google\.com)\/\S+$/.test(n.map)) fail(map, 'لینکەکە لە Apple Maps یان Google Maps کۆپی بکە');
        if (n.map !== d.map) n.geo = n.map ? await own({ map: n.map }).then(r => r.geo || null).catch(e => { if (e.c === 'out') throw e; return null; }) : null; await put(n);
      });
    };
    /* the words and numbers of the website: one line for each, with a small drawing of where it stands. A tap opens that one alone */
    const PLACE = { k: [[9, 9, 20, 2.5]], h: [[5, 14, 28, 5]], s: [[20, 23, 13, 6]], p: [[5, 23, 13, 6]], c: [[5, 33, 28, 6]], w: [[5, 41, 28, 6]], a: [[20, 8, 13, 6]], b: [[5, 8, 13, 6]], v: [[7, 18, 26, 2.5], [14, 22.5, 19, 2.5]], g: [[7, 18, 26, 2.5], [14, 22.5, 19, 2.5]] }, TOP = ['k', 'h', 's', 'p', 'c', 'w'], LIST = [[5, 29, 28, 5], [5, 36, 28, 5], [5, 43, 28, 5]];
    const where = k => {
      const g = shape('svg', { viewBox: '0 0 38 54', 'aria-hidden': 'true', class: 'a-map' }), put1 = (r, on) => g.append(shape('rect', { x: r[0], y: r[1], width: r[2], height: r[3], rx: Math.min(2, r[3] / 2), class: on ? 'on' : '' })); g.append(shape('rect', { x: 1, y: 1, width: 36, height: 52, rx: 7, class: 'edge' }));
      if (TOP.includes(k)) TOP.forEach(n => put1(PLACE[n][0], n === k)); else { ['a', 'b'].forEach(n => put1(PLACE[n][0], n === k)); PLACE.v.forEach(r => put1(r, k === 'v' || k === 'g')); LIST.forEach(r => put1(r)); } return g;
    };
    const texts = () => {
      const usual = (k, l) => HS.LANGS[l][HS.WORDS[k][0]], now = (k, l) => ((d.tabs || {})[l] || {})[k] || usual(k, l), views1 = () => HS.big(d.reach || HS.most()), cost1 = () => (+d.low || HS.least()) + ' هەزار';
      const TITLE = { k: 'دێڕی بچووک', h: 'دێڕی گەورە', s: 'ژمارەی بینەر', p: 'نرخ', c: 'دوگمەی یەکەم', w: 'دوگمەی دووەم', a: 'ناوی بەشی یەکەم', v: 'ڕوونکردنەوەی بەشی یەکەم', b: 'ناوی بەشی دووەم', g: 'ڕوونکردنەوەی بەشی دووەم' }, GOES = { c: 'ئەم دوگمەیە کڕیار دەباتە نرخەکان.', w: 'ئەم دوگمەیە کڕیار دەباتە فیدباکەکان.', a: 'نرخەکانی ڤیدیۆ و ڕەسم لەم بەشەدان.', b: 'نرخەکانی ئیش و کار لەم بەشەدان.' };
      const all1 = tag('div', 'a-words'), line = k => { const b = btn('a-line', '', () => word(k)), v = el('b', k === 's' ? views1() : k === 'p' ? cost1() : now(k, 'ku')); if (k === 's' || k === 'p') v.append(el('i', now(k, 'ku'))); b.append(where(k), tag('span', 'a-what', '', [el('small', TITLE[k]), v]), tag('i', 'a-go', 'گۆڕین')); return b; };
      const paint = () => all1.replaceChildren(...[['سەرەتای سایتەکە', 'k', 'h'], ['دوو ژمارەکە', 's', 'p'], ['دوگمەکان', 'c', 'w'], ['بەشەکانی نرخ', 'a', 'v', 'b', 'g']].flatMap(([t, ...ks]) => [tag('h3', '', t), tag('div', 'a-list', '', ks.map(line))]));
      const word = k => {
        const most = HS.WORDS[k][1], f = {}, cnt = k === 's' || k === 'p'; let n = null, unit = 1000;
        /* how it will look: the same part of the website, with everything else faint */
        const V = {}, piece = (x, c) => { V[x] = tag('span', c + (x === k ? ' s-me' : '')); return V[x]; }, pair = x => tag('div', x === k ? 's-me' : '', '', [V['n' + x] = el('b', x === 's' ? views1() : cost1()), piece(x, '')]);
        const seen = tag('div', 'a-seen', '', TOP.includes(k) ? [piece('k', 's-k'), piece('h', 's-h'), tag('div', 's-two', '', [pair('s'), pair('p')]), piece('c', 's-c'), piece('w', 's-w')] : [tag('div', 's-two', '', [piece('a', 'bg'.includes(k) ? 's-w' : 's-a'), piece('b', 'bg'.includes(k) ? 's-a' : 's-w')]), piece('bg'.includes(k) ? 'g' : 'v', 's-t')]); for (const x in V) if (x.length === 1) V[x].textContent = now(x, 'ku');
        const value = () => k === 's' ? Math.round(n.get() * unit) : n.get(), auto = () => k === 's' ? HS.most() : HS.least(), show1 = () => { V[k].textContent = f.ku.i.value.trim() || usual(k, 'ku'); if (cnt) V['n' + k].textContent = k === 's' ? HS.big(value()) : value() + ' هەزار'; };
        for (const [l, t] of [['ku', cnt ? 'نووسینی ژێر ژمارەکە' : 'نووسین'], ['ar', 'عەرەبی'], ['en', 'ئینگلیزی']]) { const c = tag('em', 'a-count'), x = f[l] = field(t, now(k, l), { max: most, ltr: l === 'en', long: 'vg'.includes(k) ? 4 : 'hk'.includes(k), on: () => { tell(); show1(); } }), tell = () => { c.textContent = `\u2066${x.i.value.length} / ${most}\u2069`; c.classList.toggle('full', x.i.value.length >= most); }; x.tell = tell; x.firstChild.append(c); tell(); }
        const top = []; if (cnt) { /* the number itself: taken from his prices until he writes another one */
          const was = k === 's' ? d.reach || HS.most() : +d.low || HS.least(), back1 = btn('a-more', k === 's' ? `وەک نرخەکانم: ${HS.big(auto())}` : `وەک لیستی نرخەکانم: ${auto()} هەزار`, () => { if (k === 's') use(auto() >= 1e6 ? 1e6 : 1000); n.set(k === 's' ? auto() / unit : auto()); }), moved = () => { back1.hidden = value() === auto(); show1(); n.dispatchEvent(new Event('input', { bubbles: true })); };
          if (k === 's') unit = was >= 1e6 ? 1e6 : 1000;
          n = step(k === 's' ? 'ژمارەکە' : 'نرخەکە', k === 's' ? was / unit : was, { big: true, unit: k === 's' ? 'K' : 'هەزار', by: v => k === 's' && unit === 1e6 ? 1 : k === 's' ? BYK(v) : BY5(v), on: () => moved() });
          const chips = tag('div', 'a-chips a-half'), use = u => { unit = u; n.querySelector('em').textContent = u === 1e6 ? 'M' : 'K'; [...chips.children].forEach((b, i) => b.setAttribute('aria-pressed', (i === 1) === (u === 1e6))); }; if (k === 's') { chips.append(btn('', 'هەزار (K)', () => { use(1000); moved(); }), btn('', 'ملیۆن (M)', () => { use(1e6); moved(); })); use(unit); }
          back1.hidden = value() === auto(); top.push(tag('div', 'a-tie', '', [n, ...(k === 's' ? [chips] : []), back1]));
        }
        const rest = tag('div', 'a-set', '', [f.ar, f.en]), more1 = btn('a-more', 'عەرەبی و ئینگلیزی', () => { rest.hidden = !rest.hidden; }), back = btn('a-more', 'نووسینە ئاساییەکە', () => { for (const l in f) { f[l].i.value = usual(k, l); f[l].tell(); } f.ku.i.dispatchEvent(new Event('input', { bubbles: true })); }); rest.hidden = true; back.hidden = ['ku', 'ar', 'en'].every(l => now(k, l) === usual(k, l));
        one(TITLE[k], [...top, f.ku, ...(GOES[k] ? [tag('p', 'hint', GOES[k])] : []), seen, tag('div', 'a-side', '', [more1, back]), rest], async () => {
          const r = JSON.parse(JSON.stringify(d.tabs || {})), x = {}; for (const l in f) { const v = f[l].i.value.trim().replace(/\s+/g, ' '); r[l] = r[l] || {}; if (v && v !== usual(k, l)) r[l][k] = v; else delete r[l][k]; if (!Object.keys(r[l]).length) delete r[l]; }
          if (cnt) { const v = value(); if (k === 's' && v < 1000) { say('با لە 1K کەمتر نەبێت', true); return; } x[k === 's' ? 'reach' : 'low'] = v === auto() ? null : v; } await put({ tabs: r, ...x }); HS.tabs = r; views.p = null; paint();
        }); show1();
      };
      page('نووسین و ژمارەکان', [all1]); paint();
    };
    /* how the prices are written; each choice shows his own first price */
    const looks = () => {
      const g = tag('div', 'a-ways'), x = HS.video[0], draw1 = () => g.replaceChildren(...[['table', 'خشتە'], ['text', 'ڕستە']].map(([w, t]) => {
        const b = btn('', '', async () => { if (w === d.look) return; const was = d.look; d.look = w; draw1(); try { await call(S, { method: 'PATCH', json: { look: w } }); HS.look = w; show(); live(); say('گۆڕدرا'); } catch (e) { d.look = was; draw1(); oops(e); } });
        b.setAttribute('aria-pressed', w === d.look); b.append(w === 'text' ? HS.sentence(x, HS.LANGS.ku) : tag('span', 'a-mini', '', [tag('span', 'a-mini1', '', [el('b', HS.range(x, HS.LANGS.ku)), el('small', 'بینەر'), el('i')]), tag('span', 'a-mini2', '', [el('b', x.p), el('small', 'هەزار')])]), tag('span', 'a-way', t)); return b;
      })); draw1(); page('شێوازی نرخەکان', [g]);
    };
    function show() {
      const T = HS.THEMES[d.theme] || HS.THEMES.dark, dots = tag('span', 'a-ink'); [T.css.a, `rgb(${T.css.i.replace(/ /g, ',')})`].forEach(c => { const i = el('i'); i.style.background = c; dots.append(i); });
      view.replaceChildren(...(ses.dev || HS.alone ? [] : [tag('div', 'a-list', '', [row('s', 'پەنێڵ لەسەر شاشەکەم', 'بەبێ پاسۆرد دەکرێتەوە', toHome, tag('i', 'a-go', 'دانان'))])]), tag('div', 'a-list', '', [row('call', 'ژمارەی واتسئاپ', '\u2066' + HS.phone(d.phone) + '\u2069', phone), row('pin', 'ئۆفیس و لۆکەیشن', d.address, address), row('name', 'ناوی بازرگانی', d.name, name), ...(HS.brand.home ? [] : [row('v', 'تیکتۆک', d.tiktok ? '\u2066@' + d.tiktok + '\u2069' : 'دانەنراوە', tiktok)])]),
        tag('div', 'a-list', '', [row('t', 'نووسین و ژمارەکان', '', texts), row('s', 'وێنەی مۆبایلەکان', '', () => load('وێنەی مۆبایلەکان', screens)), row('c', 'ڕەنگی سایت', T.n, () => load('ڕەنگی سایت', moods), dots), row('list', 'شێوازی نرخەکان', d.look === 'text' ? 'ڕستە' : 'خشتە', looks)]),
        ...(ses.dev ? [] : [tag('div', 'a-list', '', [row('lock', 'پاسۆردەکەم', '', mine, tag('i', 'a-go', 'بینین و گۆڕین'))])]), iconed('a-out', 'out', 'چوونە دەرەوە', leave));
    }
    show();
  }

  /* "@name", "name" or the whole link of the profile */
  HS.handle = (f, no) => { const t = f.i.value.trim(), m = t.match(/tiktok\.com\/@?([\w.]{2,24})/i) || t.match(/^@?([\w.]{2,24})$/); if (t && !m) no(f, 'ناوەکە وەک @name بنووسە'); return m ? m[1] : ''; };
  HS.panel();
})();
