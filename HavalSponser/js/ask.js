/* Before any link leaves the website, a small sheet asks first. The button in it is a real link,
   so phones open WhatsApp, Maps or TikTok from it exactly as they would from the page itself. */
(() => {
  'use strict';
  const { el } = HS, tag = (t, c, txt, kids) => { const e = el(t, txt, kids || []); e.className = c; return e; };
  const about = u => {
    const h = u.hostname.replace(/^www\./, '');
    if (h === 'wa.me') return ['واتسئاپ بکرێتەوە؟', u.searchParams.get('text') || ''];
    if (/(^|\.)(maps\.apple|maps\.apple\.com|google\.com|goo\.gl)$/.test(h)) return ['نەخشە بکرێتەوە؟', HS.address || ''];
    if (/(^|\.)tiktok\.com$/.test(h)) return ['تیکتۆک بکرێتەوە؟', ''];
    return ['وێبسایت بکرێتەوە؟', h];
  };
  let box = null;
  const shut = () => { const b = box; if (!b || b.classList.contains('bye')) return; b.classList.add('bye'); setTimeout(() => { b.close(); b.remove(); box = null; if (HS.wake) HS.wake(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 200); };
  function ask(a) {
    const [title, text] = about(new URL(a.href)), born = performance.now(), yes = tag('a', 'yes', 'کردنەوە'), no = tag('button', 'no', 'پاشگەزبوونەوە'), h = tag('h2', '', title);
    yes.href = a.href; yes.target = '_blank'; yes.rel = 'noopener noreferrer'; no.type = 'button'; h.id = 'ask';
    box = tag('dialog', 'ask', '', [tag('div', 'card', '', [h, ...(text ? [tag('p', '', text)] : []), tag('div', 'two', '', [yes, no])])]); box.setAttribute('aria-labelledby', 'ask');
    const early = e => { if (performance.now() - born < 350) { e.preventDefault(); return true; } }; /* the second half of a double tap */
    yes.onclick = e => { if (!early(e)) setTimeout(shut, 60); }; no.onclick = e => { if (!early(e)) shut(); };
    box.onclick = e => { if (e.target === box && !early(e)) shut(); }; box.oncancel = e => { e.preventDefault(); shut(); };
    box.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    document.body.append(box); box.showModal();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.origin === location.origin || a.closest('.ask,.adm') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (!box) ask(a);
  });
})();
