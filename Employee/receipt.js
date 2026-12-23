// وەسڵ بە وێنە: لە کانڤاسدا دەکێشرێت تا لە واتساپ وەک وێنە بنێردرێت
'use strict';
const RL = {
  ku: { receipt: 'وەسڵی فرۆشتن', quote: 'پێشنیاری نرخ', to: 'کڕیار', phone: 'مۆبایل', date: 'بەروار', no: 'ژمارە', item: 'بڕگە', qty: 'دانە', sum: 'کۆ', sub: 'کۆی بڕگەکان', disc: 'داشکاندن', total: 'کۆی گشتی', paid: 'پارەی وەرگیراو', left: 'ماوە', full: 'درا بە تەواوی', part: 'بەشێکی دراوە', none: 'نەدراوە', fee: { month: 'نوێکردنەوەی مانگانە', year: 'نوێکردنەوەی ساڵانە' }, next: 'نوێکردنەوەی داهاتوو', note: 'تێبینی', thanks: 'سوپاس بۆ متمانەتان', valid: 'ئەم نرخە بۆ ١٥ ڕۆژ کار پێکراوە' },
  ar: { receipt: 'وصل بيع', quote: 'عرض سعر', to: 'الزبون', phone: 'الموبايل', date: 'التاريخ', no: 'الرقم', item: 'التفاصيل', qty: 'العدد', sum: 'المبلغ', sub: 'المجموع', disc: 'الخصم', total: 'المجموع الكلي', paid: 'المبلغ المستلم', left: 'المتبقي', full: 'مدفوع بالكامل', part: 'مدفوع جزئياً', none: 'غير مدفوع', fee: { month: 'التجديد الشهري', year: 'التجديد السنوي' }, next: 'موعد التجديد', note: 'ملاحظات', thanks: 'شكراً لثقتكم', valid: 'هذا السعر صالح لمدة ١٥ يوماً' },
};
function totals(r) {
  const sub = r.items.reduce((s, i) => s + (i.q || 0) * (i.p || 0), 0), total = Math.max(0, sub - (r.disc || 0));
  const paid = (r.pays || []).reduce((s, p) => s + p.a, 0);
  return { sub, total, paid, left: Math.max(0, Math.round((total - paid) * 100) / 100) };
}
let brandIcon;
const loadIcon = () => brandIcon ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = '/icon-192.png'; });

async function drawReceipt(r, biz) {
  const L = RL[r.lang] || RL.ku, T = totals(r), W = 1080, M = 72, R = W - M;
  await Promise.all(['400', '600', '800'].map(w => document.fonts.load(`${w} 30px Vazirmatn`, 'وەسڵ 123').catch(() => {})));
  const icon = await loadIcon(), cv = document.createElement('canvas'); cv.width = W;
  const NAVY = '#0B1F3A', INK = '#16202E', MUTE = '#5B6778', LINE = '#D5DCE5', GOLD = '#E3B94D';
  let c = cv.getContext('2d');
  const font = (size, w = 400) => { c.font = `${w} ${size}px Vazirmatn, "Noto Sans Arabic", Tahoma, sans-serif`; };
  const isRtl = s => /[\u0600-\u06FF]/.test(s);
  const text = (s, x, y, o = {}) => { font(o.s || 32, o.w); c.fillStyle = o.c || INK; c.direction = isRtl(String(s)) ? 'rtl' : 'ltr'; c.textAlign = o.a || 'right'; c.fillText(s, x, y); };
  const wrap = (s, max, size, w) => {
    font(size, w); const out = [];
    for (const para of String(s).split('\n')) {
      let line = '';
      for (let word of para.split(/\s+/)) {
        while (c.measureText(word).width > max && word.length > 1) { // وشەی زۆر درێژ
          let n = word.length; while (n > 1 && c.measureText(word.slice(0, n)).width > max) n--;
          if (line) { out.push(line); line = ''; } out.push(word.slice(0, n)); word = word.slice(n);
        }
        const t = line ? line + ' ' + word : word;
        if (line && c.measureText(t).width > max) { out.push(line); line = word; } else line = t;
      }
      out.push(line);
    }
    return out;
  };
  const paint = () => {
    let y = 0;
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, cv.height);
    c.fillStyle = NAVY; c.fillRect(0, 0, W, 212);
    if (icon) { c.save(); c.beginPath(); c.roundRect(M, 58, 96, 96, 22); c.clip(); c.drawImage(icon, M, 58, 96, 96); c.restore(); }
    text(biz.biz, M + 120, 102, { s: 38, w: 800, c: '#fff', a: 'left' });
    text(biz.phone, M + 120, 146, { s: 28, c: '#C6D2E2', a: 'left' });
    text(L[r.kind], R, 124, { s: 52, w: 800, c: '#fff' });
    y = 276;
    const pair = (label, val, x) => { text(label, x, y, { s: 26, c: MUTE }); text(val, x, y + 44, { s: 34, w: 600 }); };
    const nameLines = wrap(r.name || '—', 560, 34, 600);
    text(L.to, R, y, { s: 26, c: MUTE }); nameLines.forEach((l, i) => text(l, R, y + 44 + i * 46, { s: 34, w: 600 }));
    pair(L.date, fmtDay(r.date), M + 300);
    y += 60 + nameLines.length * 46;
    if (r.phone) pair(L.phone, latin(r.phone), R);
    if (r.phone) { pair(L.no, r.no, M + 300); y += 100; } else { text(`${L.no}: ${r.no}`, M + 300, y - 6, { s: 26, c: MUTE }); y += 20; }
    c.fillStyle = '#EDF1F5'; c.fillRect(M, y, W - 2 * M, 60);
    text(L.item, R - 20, y + 40, { s: 26, w: 600, c: MUTE }); text(L.qty, 432, y + 40, { s: 26, w: 600, c: MUTE, a: 'center' }); text(L.sum, M + 20, y + 40, { s: 26, w: 600, c: MUTE, a: 'left' });
    y += 60;
    for (const it of r.items) {
      const lines = wrap(it.t || '—', 480, 32, 600), h = lines.length * 46 + 34;
      lines.forEach((l, i) => text(l, R - 20, y + 50 + i * 46, { s: 32, w: 600 }));
      text(nf.format(it.q), 432, y + 50, { s: 32, a: 'center' }); text(cash(it.q * it.p, r.cur), M + 20, y + 50, { s: 32, w: 600, a: 'left' });
      y += h; c.fillStyle = LINE; c.fillRect(M, y, W - 2 * M, 2);
    }
    y += 24;
    const row = (l, v, col) => { y += 46; text(l, R - 20, y, { s: 30, c: MUTE }); text(v, M + 20, y, { s: 32, w: 600, c: col || INK, a: 'left' }); y += 8; };
    if (r.disc) { row(L.sub, cash(T.sub, r.cur)); row(L.disc, '-' + cash(r.disc, r.cur)); }
    y += 26; c.fillStyle = NAVY; c.beginPath(); c.roundRect(M, y, W - 2 * M, 112, 18); c.fill();
    text(L.total, R - 28, y + 70, { s: 36, w: 600, c: '#fff' }); text(cash(T.total, r.cur), M + 28, y + 72, { s: 48, w: 800, c: GOLD, a: 'left' });
    y += 120;
    if (r.kind === 'receipt') {
      row(L.paid, cash(T.paid, r.cur)); if (T.left) row(L.left, cash(T.left, r.cur), '#B4232A');
      y += 28; const st = !T.left ? [L.full, '#1F7A4D'] : T.paid ? [L.part, '#8A5A00'] : [L.none, '#B4232A'];
      font(32, 800); const w = c.measureText(st[0]).width + 64;
      c.strokeStyle = st[1]; c.lineWidth = 4; c.beginPath(); c.roundRect(R - w, y, w, 68, 12); c.stroke(); text(st[0], R - w / 2, y + 46, { s: 32, w: 800, c: st[1], a: 'center' });
      y += 78;
    }
    if (r.fee?.a) { y += 10; row(L.fee[r.fee.every], cash(r.fee.a, r.cur)); if (r.kind === 'receipt' && r.fee.next) row(L.next, fmtDay(r.fee.next)); }
    const note = [r.note, r.kind === 'quote' ? L.valid : ''].filter(Boolean).join('\n');
    if (note) { y += 56; text(L.note, R, y, { s: 26, c: MUTE }); for (const l of wrap(note, W - 2 * M, 30, 400)) { y += 46; text(l, R, y, { s: 30 }); } }
    y += 70; c.fillStyle = LINE; c.fillRect(M, y, W - 2 * M, 2); y += 54; text(L.thanks, W / 2, y, { s: 30, w: 600, c: NAVY, a: 'center' });
    return y + 54;
  };
  cv.height = 10; const H = paint(); cv.height = H; c = cv.getContext('2d'); paint();
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('canvas')), 'image/png'));
}
function receiptText(r, biz) {
  const L = RL[r.lang] || RL.ku, T = totals(r), out = [`*${biz.biz}*`, `${L[r.kind]} ${r.no}`, `${L.date}: ${fmtDay(r.date)}`, `${L.to}: ${r.name}`, ''];
  r.items.forEach(i => out.push(`• ${i.t}${i.q !== 1 ? ` × ${nf.format(i.q)}` : ''}: ${cash(i.q * i.p, r.cur)}`));
  if (r.disc) out.push(`${L.disc}: ${cash(r.disc, r.cur)}`);
  out.push('', `*${L.total}: ${cash(T.total, r.cur)}*`);
  if (r.kind === 'receipt') { out.push(`${L.paid}: ${cash(T.paid, r.cur)}`); if (T.left) out.push(`${L.left}: ${cash(T.left, r.cur)}`); } else out.push(L.valid);
  if (r.fee?.a) out.push(`${L.fee[r.fee.every]}: ${cash(r.fee.a, r.cur)}`);
  if (r.note) out.push('', r.note);
  return out.join('\n') + `\n\n${L.thanks}`;
}
