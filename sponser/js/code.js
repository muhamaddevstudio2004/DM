/* A video is sponsored with its TikTok "video code", not with its link (a website that does not want this is named in HS.noCode, config.js).
   So an order opens this sheet first: a short film shows where the code is, the customer pastes it, and it goes to WhatsApp together with the order. */
(() => {
  'use strict';
  const { el } = HS, KEEP = 'hs-code-' + HS.slug.toLowerCase(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tag = (t, c, txt, kids) => { const e = el(t, txt, kids || []); e.className = c; return e; };
  const icon = (c, d) => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); n.setAttribute('viewBox', '0 0 24 24'); n.setAttribute('aria-hidden', 'true'); n.setAttribute('class', c); p.setAttribute('d', d); n.append(p); return n; };
  const ICON = { x: 'M6 6l12 12M18 6L6 18', play: 'M8 5.500v13l11-6.500z', fwd: 'M9.500 5.500 16 12l-6.500 6.500', back: 'M14.500 5.500 8 12l6.500 6.500', on: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', off: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5', ok: 'M5 12.500l4.600 4.600L19 7.500', wa: 'M12 3a9 9 0 0 0-7.700 13.600L3 21l4.600-1.200A9 9 0 1 0 12 3z' };
  const T = {
    ku: { h: 'کۆدی ڤیدیۆکەت دابنێ', film: 'ڤیدیۆی چۆنیەتی وەرگرتنی کۆد', hint: 'کۆدەکە لێرە دابنێ', put: 'دانان', send: 'ناردن بۆ واتسئاپ', none: 'کۆدم بۆ نەهات، یارمەتیم بدە', hear: 'دەنگ', was: 'پێشوو', next: 'دواتر', msg: 'کۆدی ڤیدیۆکەم:', help: 'هێشتا کۆدی ڤیدیۆکەم نییە، یارمەتیم بدە.', empty: 'سەرەتا کۆدەکە لە تیکتۆک کۆپی بکە و لێرە دایبنێ', link: 'ئەمە لینکە. کۆدەکە پێویستە، وەک لە ڤیدیۆکەدایە', bad: 'ئەمە کۆدەکە نییە. \u2068Copy\u00a0code\u2069 دابگرە و دووبارە دایبنێ', hand: 'پەنجەت لەسەر خانەکە ڕابگرە و Paste هەڵبژێرە' },
    ar: { h: 'حط كود فيديوك', film: 'فيديو يشرح شلون تجيب الكود', hint: 'حط الكود هنا', put: 'لصق', send: 'دزه بالواتساب', none: 'ما طلع وياي الكود، ساعدوني', hear: 'الصوت', was: 'السابق', next: 'التالي', msg: 'كود الفيديو:', help: 'بعد ما عندي كود الفيديو، ساعدوني.', empty: 'أول شي انسخ الكود من التيك توك وحطه هنا', link: 'هذا رابط. نحتاج الكود، مثل ما بالفيديو', bad: 'هذا مو الكود. دوس \u2068Copy\u00a0code\u2069 وحطه مرة ثانية', hand: 'دوس مطول على الخانة واختار Paste' },
    en: { h: 'Your video code', film: 'Video: how to get the code', hint: 'Paste the code here', put: 'Paste', send: 'Send on WhatsApp', none: 'I could not get the code, help me', hear: 'Sound', was: 'Back', next: 'Next', msg: 'My video code:', help: 'I do not have the video code yet, please help me.', empty: 'First copy the code in TikTok, then paste it here', link: 'This is a link. We need the code, as shown in the video', bad: 'This is not the code. Tap Copy code and paste it again', hand: 'Press and hold the box, then choose Paste' }
  };
  /* where each step of the film begins */
  const STEPS = [0, 4.98, 9.7, 12.58, 17.22, 21, 29.23, 32.65];
  /* the film is fetched quietly while the prices are being read, so it starts at once when somebody orders */
  const src = () => `${HS.root}how/code-${HS.lang}`, warm = {}; let pull = null;
  const fetchFilm = () => { const s = src(), c = navigator.connection; if (warm[s] || pull || (c && c.saveData)) return; new Image().src = s + '.jpg?v=76'; pull = new AbortController(); fetch(s + '.mp4?v=76', { signal: pull.signal, priority: 'low' }).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { warm[s] = URL.createObjectURL(b); }).catch(() => { /* then it is simply streamed */ }).finally(() => { pull = null; }); };
  if ('IntersectionObserver' in window) new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); setTimeout(fetchFilm, 600); } }).observe(document.getElementById('rows'));
  /* what is pasted can carry spaces, line ends and marks that cannot be seen */
  const clean = s => s.replace(/[\s\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').slice(0, 600);
  const wrong = (c, t) => !c ? t.empty : /tiktok\.com|^https?:/i.test(c) ? t.link : c.length < 12 || !/^[\x21-\x7e]+$/.test(c) ? t.bad : '';
  const store = v => { try { if (v) localStorage.setItem(KEEP, JSON.stringify(v)); else localStorage.removeItem(KEEP); } catch { /* private mode */ } };

  HS.askCode = (href, what, open, shut) => {
    const t = T[HS.lang], u = new URL(href), born = performance.now(), say = m => `https://wa.me${u.pathname}?text=${encodeURIComponent((u.searchParams.get('text') || '') + '\n\n' + m)}`;
    const early = e => { if (performance.now() - born < 350) { e.preventDefault(); return true; } };
    const h = tag('h2', '', t.h), x = tag('button', 'lx', '', [icon('', ICON.x)]); h.id = 'ask'; x.type = 'button'; x.setAttribute('aria-label', HS.t.close);
    /* the film: silent until the customer asks for its voice */
    const v = tag('video', ''), bar = tag('i', 'pb'), play = tag('button', 'py', '', [icon('', ICON.play)]), ear = tag('button', 'ea'), one = tag('button', 'sk'), two = tag('button', 'sk'), film = tag('div', 'vd', '', [v, tag('div', 'ct', '', [one, play, two]), tag('i', 'wt'), bar]), file = src();
    v.muted = v.defaultMuted = true;  v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto'; v.poster = file + '.jpg?v=76'; if (pull) pull.abort(); v.src = warm[file] || file + '.mp4?v=76'; film.classList.add('wait'); v.setAttribute('aria-label', t.film); v.disableRemotePlayback = true;
    play.type = ear.type = 'button'; play.setAttribute('aria-label', t.film);
    const sound = () => { ear.setAttribute('aria-pressed', !v.muted); ear.replaceChildren(icon('', v.muted ? ICON.off : ICON.on), el('span', t.hear)); v.loop = v.muted; /* with the voice on it is played once */ }, go = () => { const p = v.play(); if (p) p.catch(() => film.classList.add('stop')); }; sound();
    v.onplay = () => film.classList.remove('stop'); v.onpause = () => { film.classList.add('stop'); film.classList.remove('wait'); }; v.onplaying = v.oncanplay = () => film.classList.remove('wait'); v.onwaiting = () => film.classList.add('wait'); v.ontimeupdate = () => { if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`; };
    /* stopped, the film offers the step before and the step after, so nobody has to watch it all again for one button */
    const hop = d => { const n = v.currentTime, k = STEPS.filter(s => s <= n + .05).length - 1; v.currentTime = STEPS[Math.max(0, Math.min(STEPS.length - 1, d < 0 && k >= 0 && n - STEPS[k] > 2.5 ? k : k + d))]; go(); };
    [[one, -1, HS.ltr ? ICON.back : ICON.fwd, t.was], [two, 1, HS.ltr ? ICON.fwd : ICON.back, t.next]].forEach(([b, d, i, n]) => { b.type = 'button'; b.append(icon('', i), el('span', n)); b.onclick = e => { e.stopPropagation(); hop(d); }; });
    film.onclick = e => { if (early(e)) return; if (v.paused) go(); else v.pause(); };
    ear.onclick = () => { v.muted = !v.muted; sound(); if (v.paused) go(); };
    /* the code */
    const i = tag('input', ''), put = tag('button', 'pt', t.put), ok = icon('ok', ICON.ok), line = tag('div', 'ln', '', [i, ok, put]), no = tag('p', 'er'), yes = tag('a', 'yes', '', [icon('', ICON.wa), el('span', t.send)]), help = tag('a', 'hp', t.none);
    i.type = 'text'; i.name = 'tiktok'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'off'); i.setAttribute('autocorrect', 'off'); i.enterKeyHint = 'send'; i.placeholder = t.hint; i.setAttribute('aria-label', t.h); i.dir = 'ltr'; put.type = 'button'; no.setAttribute('role', 'alert');
    const card = tag('div', 'card cd', '', [tag('div', 'lh', '', [tag('div', '', '', [h, ...(what ? [tag('p', '', what)] : [])]), ear, x]), film, tag('div', 'fm', '', [line, no, yes, help])]), box = tag('dialog', 'ask', '', [card]); box.dir = HS.t.dir; box.setAttribute('aria-labelledby', 'ask');
    const tell = m => { no.textContent = m; line.classList.toggle('bad', !!m); if (m) { line.classList.remove('sh'); void line.offsetWidth; line.classList.add('sh'); } };
    const look = loud => { const c = clean(i.value), w = wrong(c, t); line.classList.toggle('good', !w); card.classList.toggle('done', !w); yes.href = say(w ? t.help : t.msg + '\n' + c); if (!w) tell(''); else if (loud) tell(w); return w; };
    for (const a of [yes, help]) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } help.href = say(t.help);
    /* The keyboard. Safari makes room for it by pushing the whole window up, and the sheet went with it, out of sight. So while it is open the page is held still,
       the sheet takes exactly the room above the keyboard, and the film only becomes smaller. */
    const vv = window.visualViewport, b = document.body.style; let tall = innerHeight, top = 0, held = false, wait = 0, tries = 0;
    const hold = on => { if (on === held) return; held = on; if (on) { top = scrollY; b.position = 'fixed'; b.width = '100%'; b.insetInline = '0'; b.top = -top + 'px'; } else { b.position = b.width = b.insetInline = b.top = ''; scrollTo({ top, behavior: 'instant' }); } };
    const room = () => {
      const on = !!vv && document.activeElement === i && tall - vv.height > 130 && vv.scale < 1.05; box.classList.toggle('ty', on);
      if (on) { box.style.height = vv.height + 'px'; box.style.top = vv.offsetTop + 'px'; box.style.setProperty('--vh', vv.height + 'px'); } else { box.style.height = box.style.top = ''; box.style.removeProperty('--vh'); tries = 0; if (document.activeElement !== i) { hold(false); tall = innerHeight; } }
      clearTimeout(wait); if (on) wait = setTimeout(rest, 140);
    };
    const rest = () => { if (!box.classList.contains('ty')) return; if (vv.offsetTop > 1 && tries++ < 3) { scrollTo(0, 0); return void (wait = setTimeout(room, 60)); } box.style.top = vv.offsetTop + 'px'; try { const x = i.selectionStart, y = i.selectionEnd; i.setSelectionRange(y, y); i.setSelectionRange(x, y); } catch { /* not ready */ } };
    i.onfocus = () => { if (matchMedia('(pointer:coarse)').matches) hold(true); setTimeout(room, 420); }; i.onblur = () => setTimeout(room, 60); i.oninput = () => { tell(''); look(); };
    if (vv) { vv.addEventListener('resize', room); vv.addEventListener('scroll', room); }
    i.addEventListener('paste', () => setTimeout(() => { i.value = clean(i.value); if (!look(true)) i.blur(); }, 0));
    i.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); if (!look(true)) { i.blur(); yes.click(); } };
    put.onclick = async () => { try { i.value = clean(await navigator.clipboard.readText()); look(true); } catch { i.focus({ preventScroll: true }); if (!i.value) no.textContent = t.hand; } };
    yes.onclick = e => { if (early(e)) return; if (look(true)) return e.preventDefault(); end(); }; help.onclick = e => { if (!early(e)) end(); };
    /* getting the code means leaving for TikTok. If the phone closes this page meanwhile, the sheet is there again on return */
    const gone = () => { if (document.visibilityState === 'hidden') { v.pause(); store({ h: href, w: what, t: Date.now() }); } else if (!calm) go(); };
    document.addEventListener('visibilitychange', gone);
    const close = () => { clearTimeout(wait); if (vv) { vv.removeEventListener('resize', room); vv.removeEventListener('scroll', room); } document.removeEventListener('visibilitychange', gone); store(null); v.pause(); i.blur(); hold(false); HS.hold = false; shut(); }, end = () => setTimeout(close, 60);
    x.onclick = e => { if (!early(e)) close(); }; box.onclick = e => { if (e.target === box && !early(e) && !i.value && document.activeElement !== i) close(); }; box.oncancel = e => { e.preventDefault(); close(); };
    box.addEventListener('touchmove', e => { if (e.cancelable && e.target !== i && card.scrollHeight <= card.clientHeight + 1) e.preventDefault(); }, { passive: false });
    HS.hold = true; look(); open(box); if (calm) film.classList.add('stop'); else go();
  };

  let k = null; try { k = JSON.parse(localStorage.getItem(KEEP)); } catch { /* nothing kept */ }
  if (k && !HS.app) { store(null); if (Date.now() - k.t < 45 * 6e4 && typeof k.h === 'string' && k.h.startsWith('https://wa.me/' + HS.whatsapp + '?') && HS.order) HS.order(k.h, String(k.w || '').slice(0, 90)); }
})();
