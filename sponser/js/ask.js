/* Two small sheets. The first asks for the language, once, and again from the button at the top.
   The second: before any link leaves the website, a small sheet asks first. The button in it is a real link,
   so phones open WhatsApp, Maps or TikTok from it exactly as they would from the page itself. */
(() => {
  'use strict';
  const { el } = HS, tag = (t, c, txt, kids) => { const e = el(t, txt, kids || []); e.className = c; return e; };
  const about = u => {
    const h = u.hostname.replace(/^www\./, '');
    if (h === 'wa.me') return [HS.t.ask.wa, u.searchParams.get('text') || ''];
    if (/(^|\.)(maps\.apple|maps\.apple\.com|google\.com|goo\.gl)$/.test(h)) return [HS.t.ask.map, HS.place || ''];
    if (/(^|\.)tiktok\.com$/.test(h)) return [HS.t.ask.tt, ''];
    return [HS.t.ask.web, h];
  };
  let box = null;
  /* the sheet itself takes the focus and the page is held still: otherwise Safari scrolls to reach the card while it is still moving in */
  const show = () => { const y = scrollY; box.tabIndex = -1; box.autofocus = true; document.body.append(box); box.showModal(); box.focus({ preventScroll: true }); box.scrollTop = 0; if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' }); };
  const shut = () => { const b = box; if (!b || b.classList.contains('bye')) return; b.classList.add('bye'); setTimeout(() => { b.close(); b.remove(); box = null; if (HS.wake) HS.wake(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 200); };
  function ask(a) {
    const [title, text] = about(new URL(a.href)), born = performance.now(), yes = tag('a', 'yes', HS.t.ask.yes), no = tag('button', 'no', HS.t.ask.no), h = tag('h2', '', title);
    yes.href = a.href; yes.target = '_blank'; yes.rel = 'noopener noreferrer'; no.type = 'button'; h.id = 'ask';
    box = tag('dialog', 'ask', '', [tag('div', 'card', '', [h, ...(text ? [tag('p', '', text)] : []), tag('div', 'two', '', [yes, no])])]); box.setAttribute('aria-labelledby', 'ask');
    const early = e => { if (performance.now() - born < 350) { e.preventDefault(); return true; } }; /* the second half of a double tap */
    yes.onclick = e => { if (!early(e)) setTimeout(shut, 60); }; no.onclick = e => { if (!early(e)) shut(); };
    box.onclick = e => { if (e.target === box && !early(e)) shut(); }; box.oncancel = e => { e.preventDefault(); shut(); };
    box.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    show();
  }
  /* ---------- language ---------- */
  const shape = (c, d) => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); n.setAttribute('viewBox', '0 0 24 24'); n.setAttribute('aria-hidden', 'true'); n.setAttribute('class', c); q.setAttribute('d', d); n.append(q); return n; };
  /* every row says in its own language what it does, so no one has to read another language to find theirs */
  HS.choose = () => {
    if (box) return; const first = HS.asks, born = performance.now(), h = tag('h2', '', first ? 'زمانەکەت هەڵبژێرە' : HS.t.langs); h.id = 'ask';
    const rows = Object.entries(HS.LANGS).map(([id, t]) => {
      const b = tag('button', 'lg', '', [tag('b', '', t.name), tag('span', '', t.inl), shape('tick', 'M5 12.500l4.600 4.600L19 7.500')]); b.type = 'button'; b.lang = t.html;
      if (!first && id === HS.lang) b.setAttribute('aria-current', 'true');
      b.onclick = () => { if (performance.now() - born < 250) return; rows.forEach(x => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true'); setTimeout(() => { HS.useLang(id); shut(); }, 220); }; return b;
    });
    const head = tag('div', 'lh', '', [h]); if (!first) { const x = tag('button', 'lx', '', [shape('', 'M6 6l12 12M18 6L6 18')]); x.type = 'button'; x.setAttribute('aria-label', HS.t.close); x.onclick = () => { if (performance.now() - born > 350) shut(); }; head.append(x); }
    box = tag('dialog', 'ask', '', [tag('div', 'card pick1' + (first ? ' new' : ''), '', [head, tag('div', 'lgs', '', rows)])]); box.dir = first ? 'rtl' : HS.t.dir; box.setAttribute('aria-labelledby', 'ask');
    box.onclick = e => { if (e.target === box && !first && performance.now() - born > 350) shut(); }; box.oncancel = e => { e.preventDefault(); if (!first) shut(); };
    box.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    show();
  };
  const top = document.getElementById('lang'); top.setAttribute('aria-label', HS.t.langs); top.onclick = HS.choose;
  if (HS.asks) HS.choose();

  /* some owners need the video's code with every order: code.js asks for it */
  const open = b => { box = b; show(); };
  HS.order = (href, what) => { if (!box) HS.askCode(href, what, open, shut); };
  if (HS.code) { const s = document.createElement('script'); s.src = document.currentScript.src.replace('ask.js', 'code.js'); document.head.append(s); }

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.origin === location.origin || a.closest('.ask,.adm') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (box) return; if (HS.code && HS.askCode && 'order' in a.dataset) HS.order(a.href, a.dataset.order); else ask(a);
  });
})();
