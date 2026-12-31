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
  const shut = () => { const b = box; if (!b || b.classList.contains('bye')) return; b.classList.add('bye'); setTimeout(() => { b.close(); b.remove(); box = null; if (HS.wake) HS.wake(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 200); };
  function ask(a) {
    const [title, text] = about(new URL(a.href)), born = performance.now(), yes = tag('a', 'yes', HS.t.ask.yes), no = tag('button', 'no', HS.t.ask.no), h = tag('h2', '', title);
    yes.href = a.href; yes.target = '_blank'; yes.rel = 'noopener noreferrer'; no.type = 'button'; h.id = 'ask';
    box = tag('dialog', 'ask', '', [tag('div', 'card', '', [h, ...(text ? [tag('p', '', text)] : []), tag('div', 'two', '', [yes, no])])]); box.setAttribute('aria-labelledby', 'ask');
    const early = e => { if (performance.now() - born < 350) { e.preventDefault(); return true; } }; /* the second half of a double tap */
    yes.onclick = e => { if (!early(e)) setTimeout(shut, 60); }; no.onclick = e => { if (!early(e)) shut(); };
    box.onclick = e => { if (e.target === box && !early(e)) shut(); }; box.oncancel = e => { e.preventDefault(); shut(); };
    box.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    document.body.append(box); box.showModal();
  }
  /* ---------- language ---------- */
  const TICK = 'M5 12.500l4.600 4.600L19 7.500';
  HS.choose = () => {
    if (box) return; const first = HS.asks, born = performance.now(), card = tag('div', 'card pick1', '');
    const rows = Object.entries(HS.LANGS).map(([id, t]) => {
      const b = tag('button', 'lg', '', [tag('i', '', t.mark), tag('span', '', '', [el('b', t.name), el('small', t.sub)])]); b.type = 'button'; b.lang = t.html; b.dir = t.dir;
      if (!first && id === HS.lang) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', TICK); s.append(p); b.append(s); b.setAttribute('aria-current', 'true'); }
      b.onclick = () => { b.classList.add('on'); setTimeout(() => { HS.useLang(id); shut(); }, 130); }; return b;
    });
    const h = tag('h2', '', 'زمانەکەت هەڵبژێرە'), more = tag('p', '', '', [tag('span', '', 'اختار لغتك'), ' · ', tag('span', '', 'Choose your language')]); h.id = 'ask'; h.lang = 'ckb'; more.dir = 'ltr';
    card.append(h, more, tag('div', 'lgs', '', rows)); card.tabIndex = -1; card.autofocus = true;
    box = tag('dialog', 'ask', '', [card]); box.dir = 'rtl'; box.setAttribute('aria-labelledby', 'ask');
    box.onclick = e => { if (e.target === box && !first && performance.now() - born > 350) shut(); }; box.oncancel = e => { e.preventDefault(); if (!first) shut(); };
    box.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    document.body.append(box); box.showModal();
  };
  const top = document.getElementById('lang'); top.setAttribute('aria-label', HS.t.langs); top.onclick = HS.choose;
  if (HS.asks) HS.choose();

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.origin === location.origin || a.closest('.ask,.adm') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (!box) ask(a);
  });
})();
