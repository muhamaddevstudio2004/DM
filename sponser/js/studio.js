/* The developer's room: a list of the websites, and everything that is done for a website rather than in it.
   Loaded by the panel only after the developer's own password. Nothing here is secret: each request is checked again by the database. */
(() => {
  'use strict';
  const { el, api, key } = HS, FIRST = 'HavalSponser', HOST = 'devmuhamad.com/', TABLE = '/rest/v1/settings?site=eq.';
  const SAY = { taken: 'ئەم لینکە پێشتر بەکارهاتووە، ناوێکی تر هەڵبژێرە', slug: 'لینکەکە تەنها پیتی ئینگلیزی و ژمارە دەبێت', password: 'پاسۆردەکە ئاسانە، یەکێکی بەهێزتر دابنێ', account: 'هەژماری خاوەنەکە دروست نەکرا، دووبارە هەوڵ بدەوە', active: 'سەرەتا سایتەکە ڕابگرە', same: 'ئەم پاسۆردە لە سایتێکی تر یان بۆ خۆت بەکارهاتووە، یەکێکی جیاواز دابنێ', dev: 'ئەم هەژمارە ڕێگەپێدراو نییە' };
  /* every way the word is written: Sponser, Sponsor, Sponsar, Sponsur, Sponcer... It keeps these folders apart from everything else in the repository. The database and the script that writes the folders have the same rule */
  const WORD = /spon[sc][aeiou]{0,2}r/i, slugOk = s => /^[A-Za-z0-9]{6,30}$/.test(s) && WORD.test(s) && s.replace(WORD, '').length > 1;
  const slugOf = n => { const t = n.normalize('NFKD').replace(/[^A-Za-z0-9 ]/g, '').trim().split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(''); return !t ? '' : WORD.test(t) ? t : t + 'Sponser'; };
  const sum = a => a.reduce((x, y) => x + y, 0), iso = t => `\u2066${t}\u2069`;

  HS.studio = (view, k) => {
    const { tag, btn, iconed, field, fail, page, shut, say, work, call, sheet, fresh } = k;
    const helper = json => call('/functions/v1/studio', { method: 'POST', json }).catch(e => { if (e.c === 'net' || e.c === 'out') throw e; throw k.Err(SAY[e.c] || 'نەکرا، دووبارە هەوڵ بدەوە', e.c); });
    let list = [];
    /* the name and logo beside a shared link are read from the website's own folder. It is asked for at once and is there about two minutes later */
    const publish = () => helper({ publish: true }).then(r => !!(r && r.started)).catch(() => false);
    const there = slug => fetch(`/${slug}/`, { method: 'HEAD', cache: 'no-store' }).then(r => r.ok).catch(() => false);
    const load = async () => { list = await call('/rest/v1/rpc/studio', { method: 'POST', json: {} }); show(); count().catch(() => {}); };
    const copy = async t => { try { await navigator.clipboard.writeText(t); say('کۆپی کرا'); } catch { say('کۆپی نەکرا، دەستی لێ ڕابگرە و هەڵیبژێرە', true); } };

    /* ---------- the pictures of a website, all made from one logo ---------- */
    const square = (g, name, t) => {
      const c = sheet(360, 360), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      if (!g) { const d = x.createLinearGradient(0, 0, 360, 360); d.addColorStop(0, t.a); d.addColorStop(1, t.a2); x.fillStyle = d; x.fillRect(0, 0, 360, 360); x.fillStyle = t.on; x.font = '700 190px NRT,Tahoma,sans-serif'; x.textAlign = 'center'; x.fillText([...name][0].toUpperCase(), 180, 248); return c; }
      /* nearly square fills the circle; a wide or tall logo stays whole, on the colour of its own corner */
      const w = g.naturalWidth || 360, h = g.naturalHeight || 360, r = w / h, one = sheet(1, 1), o = one.getContext('2d'); o.drawImage(g, 0, 0, Math.max(1, w * .02), Math.max(1, h * .02), 0, 0, 1, 1); const p = o.getImageData(0, 0, 1, 1).data;
      x.fillStyle = p[3] < 200 ? '#fff' : `rgb(${p[0]},${p[1]},${p[2]})`; x.fillRect(0, 0, 360, 360); const s = r > .74 && r < 1.35 ? Math.max(360 / w, 360 / h) : Math.min(290 / w, 290 / h); x.drawImage(g, (360 - w * s) / 2, (360 - h * s) / 2, w * s, h * s); return c;
    };
    const poster = (W, H, logo, t, size, cy) => {
      const c = sheet(W, H), x = c.getContext('2d'), d = x.createLinearGradient(0, 0, W * .3, H); d.addColorStop(0, t.a); d.addColorStop(1, t.a2); x.fillStyle = d; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high';
      const g = x.createRadialGradient(W / 2, cy, 0, W / 2, cy, size * 1.9); g.addColorStop(0, '#ffffff66'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, W, H); const b = x.createLinearGradient(0, H * .55, 0, H); b.addColorStop(0, '#0000'); b.addColorStop(1, '#000000a0'); x.fillStyle = b; x.fillRect(0, 0, W, H);
      x.save(); x.shadowColor = '#0007'; x.shadowBlur = size * .22; x.shadowOffsetY = size * .07; x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, cy, size / 2 + size * .035, 0, 7); x.fill(); x.restore(); x.beginPath(); x.arc(W / 2, cy, size / 2, 0, 7); x.clip(); x.drawImage(logo, W / 2 - size / 2, cy - size / 2, size, size); return c;
    };
    async function brand(slug, name, theme, g, old) {
      const t = (HS.THEMES[theme] || HS.THEMES.dark).css, sq = square(g, name, t), ic = sheet(180, 180), ti = sheet(36, 76), now = Date.now(), post = poster(720, 1528, sq, t, 400, 640); ic.getContext('2d').drawImage(sq, 0, 0, 180, 180); { const m = sheet(144, 304); m.getContext('2d').drawImage(post, 0, 0, 144, 304); ti.getContext('2d').drawImage(m, 0, 0, 36, 76); }
      const all = { icon: ic, share: poster(1200, 630, sq, t, 380, 315), post }, b = {}; if (g) all.logo = sq;
      await Promise.all(Object.entries(all).map(async ([n, c]) => { const f = `${slug}/${n}-${now}.jpg`, j = await k.toJpeg(c, .86); await call('/storage/v1/object/covers/' + f, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'cache-control': 'max-age=31536000' }, body: j }); b[n] = f; }));
      b.tiny = ti.toDataURL('image/jpeg', .5); await call(TABLE + slug, { method: 'PATCH', json: { brand: b } });
      const was = ['logo', 'icon', 'share', 'post'].map(n => (old || {})[n]).filter(Boolean); if (was.length) call('/storage/v1/object/covers', { method: 'DELETE', json: { prefixes: was } }).catch(() => {}); return b;
    }
    const face = (w, name, theme, src) => { const g = new Image(); g.alt = ''; g.className = 'a-mark'; const b = (w || {}).brand || {}; g.src = src || (b.home ? b.home + 'face.webp' : b.logo ? HS.file(b.logo) : square(null, name || ' ', (HS.THEMES[theme] || HS.THEMES.dark).css).toDataURL()); return g; };
    const chooser = (now, put) => { const f = el('input'), l = tag('label', 'a-pick', '', [now, el('span', 'لۆگۆ هەڵبژێرە'), f]); f.type = 'file'; f.accept = 'image/*'; f.className = 'file'; f.onchange = async () => { const a = f.files[0]; f.value = ''; if (!a) return; const u = URL.createObjectURL(a); try { const g = await k.picture(u); put(g, l); } catch (e) { k.oops(e); } finally { URL.revokeObjectURL(u); } }; return l; };

    /* ---------- what is sent to the owner ---------- */
    const handover = (slug, password) => `سایتەکەت ئامادەیە:\nhttps://${HOST}${slug}\n\nبۆ گۆڕینی نرخ و ئۆفەر و ڤیدیۆ، ئەمە پەنێڵەکەتە:\nhttps://${HOST}${slug}/panel\n\nپاسۆردەکەت:\n${password}`;
    function ready(title, slug, password, started, kept) {
      const t = handover(slug, password), b = tag('p', 'a-note', t); b.dir = 'rtl'; const share = btn('main', 'بنێرە بۆ خاوەنەکە', () => { navigator.share({ text: t }).catch(() => {}); });
      const wait = tag('p', 'a-wait', 'ناو و لۆگۆی سەر لینکەکە ئامادە دەکرێت، نزیکەی 2 خولەک چاوەڕێ بکە...'); wait.hidden = true;
      const pg = page(title, [b, wait, tag('p', 'hint', kept ? 'هەر کاتێک بتەوێت، لە لاپەڕەی ئەم سایتەدا پاسۆردەکە دەبینیتەوە.' : 'پاسۆردەکە پاشەکەوت نەکرا. ئێستا کۆپی بکە، یان دواتر لە لاپەڕەی سایتەکەدا بینووسەوە.')], { foot: navigator.share ? [share, btn('sec', 'کۆپی', () => copy(t))] : [btn('main', 'کۆپی', () => copy(t))] });
      there(slug).then(async ok => {
        if (ok || !pg.isConnected) return; const foot = [...pg.querySelectorAll('.a-foot button')]; wait.hidden = false;
        if (!await started) { wait.textContent = 'لینکەکە کار دەکات، بەڵام ناو و لۆگۆی سەر لینکەکە دواتر دەردەکەون.'; return; }
        foot.forEach(x => { x.disabled = true; }); const end = Date.now() + 36e4; while (!ok && pg.isConnected && Date.now() < end) { await new Promise(r => setTimeout(r, 6000)); ok = await there(slug); }
        foot.forEach(x => { x.disabled = false; }); wait.classList.toggle('done', ok); wait.textContent = ok ? 'لینکەکە ئامادەیە، ئێستا بینێرە.' : 'لینکەکە کار دەکات، بەڵام ناو و لۆگۆکەی هێشتا دەرنەکەوتوون. کەمێکی تر بینێرە.';
      });
    }
    const secret = () => { const f = field('پاسۆرد بۆ خاوەنەکە', fresh(), { ltr: 1, max: 72 }), b = btn('a-more', 'پاسۆردێکی نوێم بۆ دروست بکە', () => { f.i.value = fresh(); }); f.i.autocapitalize = 'off'; f.i.spellcheck = false; f.ask = () => { const v = k.plain(f.i.value); if (v.length < 8) fail(f, 'پاسۆردەکە با لە 8 پیت کەمتر نەبێت'); return v; }; f.all = tag('div', 'a-tie', '', [f, b]); return f; };

    /* ---------- a new website ---------- */
    function create() {
      let logo = null, theme = 'dark', own = false, src = ''; const name = field('ناو', '', { max: 24, ph: 'Hama Sponser', ltr: 1 }), phone = field('ژمارەی واتسئاپ', '', { ltr: 1, ph: '0750 123 4567' }), link = field('لینک', '', { ltr: 1, max: 30, ph: 'HamaSponser' }), see = tag('p', 'a-url'), pass = secret(); phone.i.type = 'tel'; name.i.autocapitalize = 'words'; link.i.autocapitalize = 'off'; link.i.spellcheck = name.i.spellcheck = false;
      const tell = () => { see.textContent = HOST + (link.i.value || '...'); }, pick = chooser(face(null, ' ', theme), (g, l) => { logo = g; src = square(g, '', HS.THEMES[theme].css).toDataURL('image/jpeg', .8); paint(); }), paint = () => pick.firstChild.replaceWith(face(null, name.i.value.trim() || ' ', theme, src));
      name.i.addEventListener('input', () => { if (!own) link.i.value = slugOf(name.i.value).slice(0, 30); link.i.classList.remove('bad'); tell(); if (!logo) paint(); }); link.i.addEventListener('input', () => { own = !!link.i.value; tell(); }); tell();
      const mood = tag('div', 'a-hues', '', Object.entries(HS.THEMES).map(([id, t]) => { const b = btn('', '', () => { theme = id; [...mood.children].forEach(c => c.setAttribute('aria-pressed', c === b)); if (!logo) paint(); }); b.append(el('i'), el('span', t.n)); b.firstChild.style.background = `linear-gradient(135deg, ${t.css.a} 50%, rgb(${t.css.i.replace(/ /g, ',')}) 50%)`; b.setAttribute('aria-pressed', id === theme); return b; }));
      const tt = field('تیکتۆک (ئەگەر هەیەتی)', '', { ltr: 1, max: 60, ph: '@name' }); tt.i.autocapitalize = 'off'; tt.i.spellcheck = false;
      const go = btn('main', 'دروستکردنی سایتەکە', () => work(go, async () => {
        const n = name.i.value.trim(), slug = link.i.value.trim(); if (n.length < 2) fail(name, 'ناوەکە بنووسە'); const p = k.waNumber(phone); if (!slugOk(slug)) fail(link, /^[A-Za-z0-9]*$/.test(slug) ? 'با ناو و وشەی Sponser یان Sponsor یان Sponsar ی تێدا بێت' : SAY.slug); if (list.some(w => w.slug.toLowerCase() === slug.toLowerCase())) fail(link, SAY.taken);
        const handle = HS.handle(tt, fail), w = pass.ask(); const r = await helper({ make: { slug, name: n, phone: p, address: '', map: null, theme, tiktok: handle }, password: w }).catch(e => { if (e.c === 'taken' || e.c === 'slug') fail(link, e.message); if (e.c === 'same' || e.c === 'password') fail(pass, e.message); throw e; });
        let bare = false; await brand(r.slug, n, theme, logo).catch(() => { bare = true; }); shut(); ready('سایتەکە ئامادەیە', r.slug, w, publish(), r.kept); if (bare) say('سایتەکە دروست بوو، بەڵام لۆگۆکە دانەنرا. لە لاپەڕەی سایتەکەوە دایبنێ', true); else say('سایتەکە دروست بوو'); load().catch(k.oops);
      }));
      page('سایتی نوێ', [pick, name, phone, tag('div', 'a-tie', '', [link, see]), tag('div', 'a-num', '', [el('span', 'ڕەنگ'), mood]), pass.all, tt], { foot: [go], save: () => go.click(), changed: () => false });
    }

    /* ---------- one website ---------- */
    const row = (i, t, now, fn, more) => { const b = typeof fn === 'string' ? tag('a', 'a-line') : btn('a-line', '', fn); if (typeof fn === 'string') { b.href = fn; b.target = '_blank'; b.rel = 'noopener'; } b.append(tag('span', 'a-dot', '', [k.icon(k.ICONS[i])]), tag('span', 'a-what', '', [el('b', t), ...(now ? [el('small', now)] : [])]), ...(more ? [tag('i', 'a-go', more)] : [])); return b; };
    const graph = days => { const top = Math.max(4, ...days), g = tag('div', 'a-bars', '', days.map(n => { const i = el('i'); i.style.height = Math.max(3, n / top * 100) + '%'; if (!n) i.className = 'nil'; return i; })); g.setAttribute('aria-hidden', 'true'); return tag('div', 'a-visits', '', [tag('div', 'a-trio', '', [['ئەمڕۆ', days[29]], ['7 ڕۆژ', sum(days.slice(-7))], ['30 ڕۆژ', sum(days)]].map(([t, n]) => tag('span', '', '', [el('b', n.toLocaleString('en')), el('small', t)]))), g]); };
    function open(w) {
      const url = `https://${HOST}${w.slug}/`, here = w.slug === HS.slug, first = w.slug === FIRST;
      const panel = row('name', 'پەنێڵی خاوەنکار', 'نرخ، ئۆفەر، ڤیدیۆ', () => { if (!w.active) return say('سەرەتا سایتەکە بکەرەوە', true); if (here) { shut(); k.panel(); } else { try { sessionStorage.setItem('hs-go', 1); } catch { /* private mode */ } location.href = `/${w.slug}/`; } }, 'بچۆ ژوورەوە');
      /* the password that opens this panel now: hidden until asked for, because others may be looking */
      const rpc = (f, json) => call('/rest/v1/rpc/' + f, { method: 'POST', json }), value = tag('p', 'a-secret', '...'), tell = el('small', ''), eye = btn('', 'پیشاندان', () => { seen = !seen; draw(); }), take = btn('', 'کۆپی', () => copy(now.p)), swap = btn('', 'گۆڕین', () => change()), word = tag('div', 'a-pass', '', [tag('div', 'a-what', '', [el('b', 'پاسۆردی پەنێڵەکەی'), tell]), value, tag('div', 'a-acts', '', [eye, take, swap])]);
      let now = {}, seen = false; const draw = () => {
        const ok = now.state === 'ok'; value.hidden = eye.hidden = take.hidden = !ok; value.textContent = seen ? now.p : '•'.repeat(10); value.classList.toggle('shut', !seen); eye.textContent = seen ? 'شاردنەوە' : 'پیشاندان'; swap.textContent = ok ? 'گۆڕین' : 'نووسینی پاسۆرد';
        tell.textContent = ok ? '' : !w.ready ? 'هەژماری نییە' : now.state === 'old' ? 'لە شوێنێکی تر گۆڕدراوە، بۆیە لێرە نازانرێت' : now.state === 'none' ? 'هێشتا لێرە پاشەکەوت نەکراوە' : now.state === 'net' ? 'نەتوانرا بخوێنرێتەوە' : '...'; swap.hidden = !w.ready || !now.state;
      }, read = () => rpc('site_pass', { s: w.slug }).catch(() => ({ state: 'net' })).then(r => { now = r || {}; draw(); }); draw(); if (w.ready) read();
      const change = () => {
        const known = now.state === 'ok', f = secret(), b = btn('main', 'پاشەکەوت', () => work(b, async () => {
          if (!f.i.value.trim()) fail(f, 'پاسۆردەکە بنووسە'); let kept = false; for (const p of new Set([f.i.value, f.i.value.trim(), k.plain(f.i.value)])) kept = kept || await rpc('site_keep', { s: w.slug, p }); if (kept) { shut(); read(); return say(known ? 'هەمان پاسۆردە، هیچ نەگۆڕا' : 'پاسۆردەکە پاشەکەوت کرا'); }
          const v = f.ask(), r = await helper({ site: w.slug, password: v }).catch(e => { if (e.c === 'same' || e.c === 'password') fail(f, e.message); throw e; }); seen = false; read(); shut(); ready('پاسۆردی نوێ', w.slug, v, null, r.kept); say('پاسۆردەکە گۆڕدرا');
        })); if (!known) { f.i.value = ''; f.i.placeholder = 'پاسۆردەکە'; }
        page(known ? 'گۆڕینی پاسۆرد' : 'پاسۆردی خاوەنەکە', [tag('p', 'hint', known ? `پاسۆردی کۆنی ${w.name} ئیتر کار ناکات، و مۆبایلەکەی دەبێت بە پاسۆردە نوێیەکە بچێتەوە ژوورەوە.` : 'ئەگەر پاسۆردەکەی ئێستای دەزانیت، هەمان بنووسە: هیچ لای خاوەنەکە ناگۆڕێت و لەمەودوا لێرە دەیبینیت. ئەگەر نایزانیت، یەکێکی نوێ دابنێ.'), f.all], { foot: [b], save: () => b.click() });
      };
      const link = row('copy', 'لینکی سایتەکە', '', () => copy(url.slice(0, -1)), 'کۆپی'); if (w.active) there(w.slug).then(ok => { if (ok) return; link.querySelector('.a-what').append(el('small', 'ناو و لۆگۆکەی ئامادە دەکرێت')); publish(); });
      const pic = chooser(face(w, w.name, w.theme), async (g, l) => { l.classList.add('wait'); try { w.brand = await brand(w.slug, w.name, w.theme, g, w.brand); l.firstChild.replaceWith(face(w)); show(); say('لۆگۆکە دانرا'); publish(); } catch (e) { k.oops(e); } l.classList.remove('wait'); });
      const sw = k.toggle(w.active ? 'سایتەکە کراوەیە' : 'سایتەکە ڕاگیراوە', w.active, v => {
        const put = () => { sw.textContent = w.active ? 'سایتەکە کراوەیە' : 'سایتەکە ڕاگیراوە'; sw.setAttribute('aria-checked', w.active); bin.hidden = w.active || first; }; sw.disabled = true;
        call('/rest/v1/rpc/site_switch', { method: 'POST', json: { s: w.slug, go: v } }).then(() => { w.active = v; publish(); show(); say(v ? 'سایتەکە کرایەوە' : 'سایتەکە ڕاگیرا'); }).catch(k.oops).finally(() => { sw.disabled = false; put(); });
      });
      const bin = iconed('a-bin', 'bin', 'سڕینەوەی سایتەکە', () => {
        const f = field(`بۆ دڵنیایی ${iso(w.slug)} بنووسە`, '', { ltr: 1, max: 30 }), b = btn('main', 'بۆ هەمیشە بیسڕەوە', () => work(b, async () => { if (f.i.value.trim().toLowerCase() !== w.slug.toLowerCase()) fail(f, 'ناوەکە وەک خۆی بنووسە'); await helper({ drop: w.slug }); publish(); list = list.filter(q => q !== w); show(); shut(); shut(); say('سایتەکە سڕایەوە'); })); f.i.autocapitalize = 'off'; f.i.spellcheck = false;
        page('سڕینەوەی سایتەکە', [tag('p', 'hint', 'نرخ و ئۆفەر و ڤیدیۆ و وێنەکانی هەمووی دەسڕێتەوە و ناگەڕێتەوە.'), f], { foot: [b] });
      }); bin.hidden = w.active || first;
      page(w.name, [graph(w.days), tag('div', 'a-list', '', [panel, row('web', 'سایتەکە', iso('/' + w.slug), url, 'کردنەوە'), link]), word, ...((w.brand || {}).home ? [] : [pic]), sw, bin]);
    }

    /* ---------- how full the database is, and who fills it ---------- */
    const MB = 1048576, ROOM = { db: 500 * MB, files: 1024 * MB }; /* what the free plan of Supabase gives; change these two when the plan changes */
    const size = b => iso(b >= 1024 * MB ? (b / MB / 1024).toFixed(1) + ' GB' : b >= 10 * MB ? Math.round(b / MB) + ' MB' : b >= .1 * MB ? (b / MB).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
    const pct = p => iso((p > 0 && p < .1 ? '<0.1' : p < 10 ? p.toFixed(1).replace('.0', '') : Math.round(p)) + '%'), level = p => p >= 90 ? 'bad' : p >= 70 ? 'warn' : '';
    const fill = (p, c) => { const i = el('i'), b = tag('span', 'a-fill ' + c, '', [i]); i.style.width = Math.max(p > 0 ? 1.5 : 0, Math.min(100, p)) + '%'; b.setAttribute('aria-hidden', 'true'); return b; };
    let used = null; const share = k2 => used[k2] / ROOM[k2] * 100, worst = () => Math.max(share('db'), share('files'));
    const space = btn('a-line a-space', '', () => used ? details() : count().catch(k.oops));
    const tellSpace = () => { const p = used ? worst() : 0, c = level(p); space.replaceChildren(tag('span', 'a-dot', '', [k.icon(k.ICONS.disk)]), tag('span', 'a-what', '', [el('b', 'شوێنی داتابەیس'), used ? fill(p, c) : el('small', '...')]), tag('span', 'a-today ' + c, '', [el('b', used ? pct(p) : ''), el('small', used ? 'بەکارهاتووە' : '')])); };
    const count = async () => { used = await call('/rest/v1/rpc/usage', { method: 'POST', json: {} }); tellSpace(); };
    function details() {
      const p = worst(), c = level(p), meter = (t, k2) => { const q = share(k2); return tag('div', 'a-meter ' + level(q), '', [tag('div', 'a-mt', '', [el('b', t), el('b', pct(q))]), fill(q, level(q)), tag('div', 'a-mt', '', [el('small', `بەکارهاتوو ${size(used[k2])}`), el('small', `بەتاڵ ${size(Math.max(0, ROOM[k2] - used[k2]))}`)])]); };
      const all = used.sites.map(x => ({ ...x, b: x.files + x.rows, w: list.find(w => w.slug === x.slug) })).filter(x => x.w), most = Math.max(1, ...all.map(x => x.b)), total = Math.max(1, sum(all.map(x => x.b)));
      const mean = Math.max(MB, total / Math.max(1, all.length)), more = Math.floor((ROOM.files - used.files) / mean); /* at least one MB for each, so that the promise stays careful */
      const state = tag('p', 'a-state ' + c, c === 'bad' ? 'نزیکە پڕ بێت، پلانەکە گەورە بکە' : c === 'warn' ? 'شوێن کەم دەبێتەوە' : 'شوێنی زۆر ماوە');
      const usage = tag('a', 'a-line a-alone'); usage.href = 'https://supabase.com/dashboard/org/hlurecmzrhaftwuwgmmd/usage'; usage.target = '_blank'; usage.rel = 'noopener'; usage.append(tag('span', 'a-dot', '', [k.icon(k.ICONS.web)]), tag('span', 'a-what', '', [el('b', 'هاتووچۆی مانگ'), el('small', 'لە Supabase')]), tag('i', 'a-go', 'کردنەوە'));
      page('شوێنی داتابەیس', [state, meter('زانیاری', 'db'), meter('وێنە', 'files'),
        tag('div', 'a-num', '', [el('span', 'کام سایت زۆرترینی گرتووە؟'), tag('div', 'a-list a-sizes', '', all.map(x => { const b = btn('a-line a-site', '', () => { shut(); open(x.w); }); b.append(face(x.w, x.w.name, x.w.theme), tag('span', 'a-what', '', [el('b', x.w.name), fill(x.b / most * 100, '')]), tag('span', 'a-today', '', [el('b', size(x.b)), el('small', pct(x.b / total * 100))])); return b; }))]),
        ...(used.left > 0 ? [tag('p', 'hint', `پاشماوەی سایتە سڕاوەکان: ${size(used.left)}`)] : []), ...(more > 0 ? [tag('p', 'hint', `جێی ${more > 500 ? 'زیاتر لە 500' : 'نزیکەی ' + more} سایتی تری تێدا دەبێتەوە.`)] : []), usage]);
    }

    function show() {
      tellSpace();
      view.replaceChildren(iconed('a-add', 'add', 'سایتی نوێ', create), tag('div', 'a-list', '', list.map(w => { const b = btn('a-line a-site' + (w.active ? '' : ' off'), '', () => open(w)); b.append(face(w, w.name, w.theme), tag('span', 'a-what', '', [el('b', w.name), el('small', w.active ? iso('/' + w.slug) : 'ڕاگیراوە')]), tag('span', 'a-today', '', [el('b', w.days[29].toLocaleString('en')), el('small', 'ئەمڕۆ')])); return b; })), tag('div', 'a-list', '', [space, ...(HS.alone ? [] : [row('top', 'ژوورەکەم لەسەر شاشەکەم', 'بەبێ پاسۆرد دەکرێتەوە', k.home, 'دانان')]), row('lock', 'پاسۆردی خۆم', '', () => k.newPass(null, async () => { shut(); say('پاسۆردەکەت گۆڕدرا'); }), 'گۆڕین')]), iconed('a-out', 'out', 'چوونە دەرەوە', k.leave));
    }
    load().catch(e => { if (e.c !== 'out') view.replaceChildren(tag('p', 'hint', e.message), btn('sec', 'دووبارە', () => load().catch(k.oops))); });
  };
})();
