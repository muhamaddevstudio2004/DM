/* Linkbio admin. Opens from Settings: tap "Made by DevMuhamad.com" three times.
   Every action is checked on the server (your account + the admin password). The password is never stored in this file. */
function openAdmin(pass, first) {
  const old = document.getElementById('adm'); if (old) old.remove();
  const A = { pass, ov: first, users: [], total: 0, q: '', tab: 'home' };
  const I = n => { const i = document.createElement('i'); i.dataset.lucide = n; return i };
  const B = (cls, text, ic) => { const b = el('button', cls); b.type = 'button'; if (ic) b.append(I(ic)); if (text) b.append(el('span', '', text)); return b };
  const N = n => (Number(n) || 0).toLocaleString('en-US');
  const ago = t => { if (!t) return 'Never'; const s = (Date.now() - new Date(t)) / 1000;
    if (s < 60) return 'Just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 2592000) return Math.floor(s / 86400) + ' days ago'; return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) };
  const call = async (fn, args) => {
    try {
      const { data, error } = await sb.rpc(fn, { pass: A.pass, ...args });
      if (error || !data) { toast('No connection. Try again.', 'err'); return null }
      if (data.error === 'denied' || data.error === 'locked') { toast(data.error === 'locked' ? 'Admin is locked for 15 minutes.' : 'Admin session ended. Open it again.', 'err'); close(); return null }
      return data
    } catch { toast('No connection. Try again.', 'err'); return null }
  };

  /* ---------- frame ---------- */
  const root = el('div', 'adm'); root.id = 'adm'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Admin');
  const head = el('header', 'adm-h'), ttl = el('div', 'adm-t'), x = B('adm-x', '', 'x'); x.setAttribute('aria-label', 'Close admin');
  ttl.append(el('span', 'adm-badge'), el('b', '', 'Admin'));
  ttl.firstChild.append(I('shield-check'));
  const tabs = el('nav', 'adm-tabs');
  [['home', 'Overview', 'layout-dashboard'], ['users', 'Users', 'users'], ['err', 'Errors', 'bug'], ['set', 'Settings', 'settings']].forEach(([k, t, ic]) => {
    const b = B('adm-tab', t, ic); b.dataset.k = k; b.onclick = () => show(k); tabs.append(b) });
  head.append(ttl, x); const body = el('main', 'adm-b');
  root.append(head, tabs, body); document.body.append(root);
  requestAnimationFrame(() => root.classList.add('on'));
  const close = () => { root.classList.remove('on'); document.removeEventListener('keydown', kd); setTimeout(() => root.remove(), 250) };
  x.onclick = close;
  const kd = e => { if (e.key !== 'Escape') return; const d = root.querySelector('.adm-det'); if (d) d.remove(); else close() };
  document.addEventListener('keydown', kd);

  const show = k => { A.tab = k; tabs.querySelectorAll('.adm-tab').forEach(b => b.classList.toggle('on', b.dataset.k === k)); body.scrollTop = 0;
    if (k === 'home') home(); else if (k === 'users') users(); else if (k === 'err') errors(); else settings() };

  /* ---------- overview ---------- */
  async function home(refresh) {
    if (refresh) { const d = await call('admin_overview', {}); if (!d) return; A.ov = d }
    const o = A.ov, w = el('div', 'adm-pane');
    const tiles = el('div', 'adm-tiles');
    [['users', 'Users', o.users, '#635bff'], ['globe', 'Pages online', o.online, '#16a34a'], ['eye', 'Total views', o.views, '#0ea5e9'],
     ['sun', 'Views today', o.today, '#f59e0b'], ['calendar-days', 'Last 7 days', o.week, '#8b5cf6'], ['mouse-pointer-click', 'Link clicks', o.clicks, '#ec4899'],
     ['user-plus', 'New users (7 days)', o.new7, '#14b8a6'], ['badge-check', 'Verified', o.verified, '#1d9bf0'], ['ban', 'Blocked', o.banned, '#ef4444']
    ].forEach(([ic, t, v, c]) => { const d = el('div', 'adm-tile'), i = el('span', 'adm-ti'); i.style.background = c; i.append(I(ic)); d.append(i, el('b', '', N(v)), el('span', '', t)); tiles.append(d) });
    /* views of the last 14 days */
    const ch = el('div', 'adm-card'), bars = el('div', 'adm-bars'), s = o.series || [], mx = Math.max(1, ...s.map(x => x.n));
    ch.append(el('div', 'adm-ch', 'Views, last 14 days'));
    s.forEach((x, i) => { const b = el('div', 'adm-bar'), f = el('i'); f.style.height = Math.max(3, Math.round(x.n / mx * 100)) + '%';
      b.title = x.d + ': ' + x.n; b.append(el('em', '', x.n ? N(x.n) : ''), f, el('span', '', i % 2 === 1 ? '' : new Date(x.d).getDate())); bars.append(b) });
    ch.append(bars);
    const top = el('div', 'adm-card'); top.append(el('div', 'adm-ch', 'Most viewed pages'));
    (o.top || []).forEach((p, i) => { const r = B('adm-row'); r.append(el('span', 'adm-n', i + 1), av(p), who(p), el('b', 'adm-v', N(p.view_count)));
      r.onclick = async () => { const d = await call('admin_users', { q: p.username, lim: 5, off: 0 }); const u = d && d.rows.find(z => z.id === p.id); if (u) detail(u) }; top.append(r) });
    if (!(o.top || []).length) top.append(el('p', 'adm-empty', 'No pages yet.'));
    const rf = B('adm-btn', 'Refresh', 'refresh-cw'); rf.onclick = () => home(true);
    w.append(tiles, ch, top, rf); body.replaceChildren(w); lucide.createIcons() }

  const av = p => { const u = p.avatar_url && safeUrl(p.avatar_url); if (u) { const im = el('img', 'adm-av'); im.src = u; im.alt = ''; im.loading = 'lazy'; return im }
    return el('span', 'adm-av ph', ((p.display_name || p.username || '?').trim()[0] || '?').toUpperCase()) };
  const who = p => { const d = el('span', 'adm-who'); d.append(el('b', '', p.display_name || p.username), el('span', '', '@' + p.username)); return d };

  /* ---------- users ---------- */
  let qT = 0;
  async function users(more) {
    if (!more) { A.users = []; }
    const w = el('div', 'adm-pane'), sr = el('label', 'adm-search'), q = el('input');
    q.placeholder = 'Search name or username'; q.value = A.q; q.autocapitalize = 'none'; q.spellcheck = false; q.type = 'search';
    sr.append(I('search'), q);
    q.oninput = () => { clearTimeout(qT); qT = setTimeout(() => { A.q = q.value.trim(); load(false) }, 300) };
    const info = el('p', 'adm-cnt'), list = el('div', 'adm-card adm-list'), mo = B('adm-btn', 'Load more', 'chevron-down');
    w.append(sr, info, list, mo); body.replaceChildren(w); lucide.createIcons();
    const paint = () => {
      info.textContent = A.total === 1 ? '1 user' : N(A.total) + ' users';
      list.replaceChildren(...A.users.map(row)); if (!A.users.length) list.append(el('p', 'adm-empty', A.q ? 'Nobody found.' : 'No users yet.'));
      mo.hidden = A.users.length >= A.total; lucide.createIcons() };
    const load = async add => {
      const d = await call('admin_users', { q: A.q, lim: 50, off: add ? A.users.length : 0 }); if (!d) return;
      A.total = d.total; A.users = add ? A.users.concat(d.rows) : d.rows; paint() };
    mo.onclick = () => load(true);
    paint(); load(false);
    if (!more) setTimeout(() => { if (matchMedia('(hover:hover)').matches) q.focus() }, 100) }
  const chips = u => { const c = el('span', 'adm-chips');
    if (u.banned) c.append(el('span', 'adm-chip bad', 'Blocked')); else c.append(el('span', 'adm-chip ' + (u.is_published ? 'ok' : ''), u.is_published ? 'Online' : 'Offline'));
    if (u.verified) { const v = el('span', 'adm-chip blue'); v.append(I('badge-check'), el('span', '', 'Verified')); c.append(v) } return c };
  const row = u => { const r = B('adm-row'), m = el('span', 'adm-who'); m.append(el('b', '', u.display_name || u.username), el('span', '', '@' + u.username + ' · ' + ago(u.created_at)));
    const right = el('span', 'adm-rt'); right.append(chips(u), el('span', 'adm-sm', N(u.view_count) + ' views'));
    r.append(av(u), m, right); r.onclick = () => detail(u); return r };

  /* ---------- one user ---------- */
  function detail(u) {
    root.querySelectorAll('.adm-det').forEach(d => d.remove());
    const d = el('div', 'adm-det'), pn = el('div', 'adm-dp'), top = el('div', 'adm-dh'), bk = B('adm-x', '', 'arrow-left'); bk.setAttribute('aria-label', 'Back');
    top.append(bk, el('b', '', 'User')); bk.onclick = () => { d.classList.remove('on'); setTimeout(() => d.remove(), 220) };
    const hero = el('div', 'adm-hero'); const a = av(u); a.classList.add('big');
    const nm = el('div', 'adm-hn'); nm.append(el('b', '', u.display_name || u.username), el('span', '', '@' + u.username)); if (u.headline) nm.append(el('em', '', u.headline));
    let ch = chips(u); hero.append(a, nm, ch);
    const grid = el('div', 'adm-grid');
    [['Joined', ago(u.created_at)], ['Last login', ago(u.last_sign_in_at)], ['Total views', N(u.view_count)], ['Last 7 days', N(u.week)], ['Links', N(u.links)], ['Link clicks', N(u.clicks)], ['Layout', u.layout || 'list']]
      .forEach(([k, v]) => { const c = el('div', 'adm-gi'); c.append(el('span', '', k), el('b', '', v)); grid.append(c) });
    const op = el('a', 'adm-btn pri'); op.href = location.origin + '/#' + u.username; op.target = '_blank'; op.rel = 'noopener'; op.append(I('external-link'), el('span', '', 'Open page'));
    /* switches */
    const sw = el('div', 'adm-card adm-sws');
    const mk = (field, label, sub, ic) => { const r = el('label', 'adm-sw'), t = el('span', 'adm-swt'), i = el('input'); i.type = 'checkbox'; i.className = 'lv-sw'; i.checked = !!u[field];
      t.append(el('b', '', label), el('span', '', sub)); const ii = el('span', 'adm-si'); ii.append(I(ic)); r.append(ii, t, i);
      i.onchange = async () => { i.disabled = true; const v = i.checked, res = await call('admin_set', { uid: u.id, field, val: v }); i.disabled = false;
        if (!res) { i.checked = !v; return }
        u[field] = v; if (field === 'banned' && v) u.is_published = false;
        sync(); toast(label + (v ? ' on' : ' off'), 'ok');
        if (typeof S !== 'undefined' && S.p && S.p.id === u.id) { S.p.verified = u.verified; S.p.is_published = u.is_published; S.p.banned = u.banned; try { preview() } catch {} } };
      r._i = i; return r };
    const s1 = mk('verified', 'Verified badge', 'Blue check next to the name', 'badge-check'),
      s2 = mk('is_published', 'Page online', 'Anyone with the link can see it', 'globe'),
      s3 = mk('banned', 'Block page', 'Hides the page and stops it going online', 'ban');
    sw.append(s1, s2, s3);
    const sync = () => { s1._i.checked = !!u.verified; s2._i.checked = !!u.is_published; s3._i.checked = !!u.banned; s2._i.disabled = !!u.banned;
      const nc = chips(u); ch.replaceWith(nc); ch = nc; lucide.createIcons();
      const ix = A.users.findIndex(z => z.id === u.id); if (ix > -1) { A.users[ix] = u; const li = body.querySelector('.adm-list'); if (li && li.children[ix]) li.children[ix].replaceWith(row(u)); lucide.createIcons() } };
    s2._i.disabled = !!u.banned;
    /* new password */
    const pw = el('div', 'adm-card adm-pw'), pi = el('input'), ps = B('adm-btn', 'Set', 'key-round'), pe = el('p', 'adm-msg');
    pi.type = 'text'; pi.placeholder = 'New password (6 or more)'; pi.autocomplete = 'off'; pi.autocapitalize = 'none'; pi.spellcheck = false;
    const pr = el('div', 'adm-in'); pr.append(pi, ps);
    pw.append(el('div', 'adm-ch', 'Set a new password'), el('p', 'adm-note', 'For people who forgot their password. Tell them the new one privately.'), pr, pe);
    ps.onclick = async () => { pe.textContent = ''; if (pi.value.length < 6) return pe.textContent = 'Use 6 or more characters.';
      ps.disabled = true; const r = await call('admin_reset_password', { uid: u.id, newpass: pi.value }); ps.disabled = false;
      if (r && r.ok) { pi.value = ''; toast('Password changed for @' + u.username, 'ok') } else if (r) pe.textContent = 'Could not change it.' };
    /* delete */
    const dz = el('div', 'adm-card adm-dz'), db = B('adm-btn bad', 'Delete account', 'trash-2');
    dz.append(el('div', 'adm-ch', 'Danger zone'), el('p', 'adm-note', 'Deletes the account, the page, links and stats. This cannot be undone.'), db);
    const me = typeof S !== 'undefined' && S.p && S.p.id === u.id;
    if (me) { db.disabled = true; dz.append(el('p', 'adm-note', 'You cannot delete your own admin account.')) }
    db.onclick = () => {
      if (dz.querySelector('.adm-in')) return;
      const ci = el('input'), cb = B('adm-btn bad', 'Delete', ''), r = el('div', 'adm-in'), m = el('p', 'adm-msg');
      ci.placeholder = 'Type ' + u.username + ' to confirm'; ci.autocapitalize = 'none'; ci.spellcheck = false; r.append(ci, cb); dz.append(r, m); ci.focus();
      cb.onclick = async () => { if (ci.value.trim().toLowerCase() !== String(u.username).toLowerCase()) return m.textContent = 'The username does not match.';
        cb.disabled = true; const res = await call('admin_delete_user', { uid: u.id }); cb.disabled = false;
        if (res && res.ok) { toast('@' + u.username + ' deleted', 'ok'); A.users = A.users.filter(z => z.id !== u.id); A.total = Math.max(0, A.total - 1);
          bk.onclick(); if (A.tab === 'users') users(); else home(true) }
        else if (res) m.textContent = 'Could not delete this account.' } };
    if (!me) { const tr = B('adm-x adm-xdel', '', 'trash-2'); tr.setAttribute('aria-label', 'Delete account'); tr.onclick = () => { dz.scrollIntoView({ behavior: 'smooth', block: 'center' }); db.onclick() }; top.append(tr) }
    pn.append(hero, grid, op, sw, pw, dz);
    d.append(top, pn); root.append(d); lucide.createIcons(); requestAnimationFrame(() => d.classList.add('on')) }

  /* ---------- errors from people's phones ---------- */
  const device = ua => { ua = ua || ''; const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : 'Other';
    const br = /Instagram/.test(ua) ? 'Instagram' : /FBAN|FBAV/.test(ua) ? 'Facebook' : /Snapchat/.test(ua) ? 'Snapchat' : /TikTok|musical_ly|BytedanceWebview/.test(ua) ? 'TikTok' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'Browser';
    return os + ' · ' + br };
  async function errors() {
    const w = el('div', 'adm-pane'), info = el('p', 'adm-cnt', 'Loading…'), list = el('div', 'adm-card adm-list'), acts = el('div', 'adm-acts'),
      rf = B('adm-btn', 'Refresh', 'refresh-cw'), clr = B('adm-btn bad', 'Clear all', 'trash-2');
    acts.append(rf, clr); w.append(info, list, acts); body.replaceChildren(w); lucide.createIcons();
    rf.onclick = errors;
    let armed = 0;
    clr.onclick = async () => { if (!armed) { armed = setTimeout(() => { armed = 0; clr.lastChild.textContent = 'Clear all' }, 3000); clr.lastChild.textContent = 'Tap again to clear'; return }
      clearTimeout(armed); armed = 0; const r = await call('admin_clear_errors', {}); if (r && r.ok) { toast('Errors cleared', 'ok'); errors() } };
    const d = await call('admin_errors', {}); if (!d) return; const rows = d.rows || [];
    info.textContent = rows.length ? (rows.length === 1 ? '1 kind of error' : rows.length + ' kinds of errors') + ' in the last 30 days' : '';
    clr.hidden = !rows.length;
    if (!rows.length) { const e = el('div', 'adm-ok'); e.append(I('circle-check'), el('b', '', 'No errors'), el('span', '', 'Nothing has gone wrong on anyone\'s phone.')); list.append(e); lucide.createIcons(); return }
    rows.forEach(e => { const r = B('adm-er'), top = el('span', 'adm-et'), meta = el('span', 'adm-em'), st = el('pre', 'adm-es');
      top.append(el('b', 'adm-en', N(e.n) + '×'), el('span', '', e.msg));
      meta.textContent = [ago(e.last_at), e.people ? e.people + (e.people === 1 ? ' person' : ' people') : '', device(e.ua), e.who ? '@' + e.who : '', e.page || ''].filter(Boolean).join(' · ');
      st.textContent = e.stack || 'No details.'; st.hidden = true;
      r.append(top, meta, st); r.onclick = () => { st.hidden = !st.hidden }; list.append(r) });
    lucide.createIcons() }

  /* ---------- settings ---------- */
  function settings() {
    const w = el('div', 'adm-pane'), c = el('div', 'adm-card adm-pw');
    const a = el('input'), b = el('input'), s = B('adm-btn pri', 'Change password', 'key-round'), m = el('p', 'adm-msg');
    a.type = b.type = 'password'; a.placeholder = 'New admin password (8 or more)'; b.placeholder = 'Type it again'; a.autocomplete = b.autocomplete = 'new-password';
    c.append(el('div', 'adm-ch', 'Admin password'), el('p', 'adm-note', 'Only your account can open Admin, and only with this password. After 5 wrong tries it locks for 15 minutes.'), a, b, s, m);
    s.onclick = async () => { m.textContent = ''; if (a.value.length < 8) return m.textContent = 'Use 8 or more characters.'; if (a.value !== b.value) return m.textContent = 'The two passwords are not the same.';
      s.disabled = true; const r = await call('admin_change_password', { newpass: a.value }); s.disabled = false;
      if (r && r.ok) { A.pass = a.value; a.value = b.value = ''; toast('Admin password changed', 'ok') } else if (r) m.textContent = 'Could not change it.' };
    const nc = el('div', 'adm-card adm-pw'), ta = el('textarea'), nst = el('p', 'adm-note'), nr = el('div', 'adm-acts'),
      send = B('adm-btn pri', 'Send to everyone', 'megaphone'), rm = B('adm-btn', 'Remove', 'x');
    ta.rows = 3; ta.maxLength = 500; ta.dir = 'auto'; ta.placeholder = 'For example: New layouts are here! Open Design to try them.';
    nr.append(send, rm); nc.append(el('div', 'adm-ch', 'Message to all users'), el('p', 'adm-note', 'Shows once at the top of everyone\'s editor.'), ta, nr, nst);
    const ns = n => { nst.textContent = n && n.text ? 'Showing now, sent ' + ago(n.at) + '.' : 'No message right now.'; rm.hidden = !(n && n.text) };
    call('admin_get_notice', {}).then(n => { if (n) { ta.value = n.text || ''; ns(n) } });
    send.onclick = async () => { if (!ta.value.trim()) return toast('Write a message first', 'info');
      send.disabled = true; const r = await call('admin_set_notice', { msg: ta.value }); send.disabled = false;
      if (r && r.ok) { toast('Sent. Everyone sees it next time they open the editor.', 'ok'); ns({ text: ta.value, at: new Date().toISOString() }) } };
    rm.onclick = async () => { const r = await call('admin_set_notice', { msg: '' }); if (r && r.ok) { ta.value = ''; ns(null); toast('Message removed', 'ok') } };
    const out = B('adm-btn', 'Close Admin', 'log-out'); out.onclick = close;
    w.append(nc, c, out); body.replaceChildren(w); lucide.createIcons() }

  show('home');
}
