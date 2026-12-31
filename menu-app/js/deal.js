/* ئۆفەر: مینۆی کڕیار و پەنێلی خاوەنکار هەردووکیان ئەم فایلە بەکاردەهێنن، بۆیە هەمان ژمارە و هەمان نووسین دەبینن. */
/* تا کەی؟ بە زمانی قسەکردن: تەنها ئەمڕۆ، تا سبەی، تا هەینی، تا 12ی ئازار */
const WEEK = [['یەکشەممە', 'الأحد', 'Sunday'], ['دووشەممە', 'الاثنين', 'Monday'], ['سێشەممە', 'الثلاثاء', 'Tuesday'], ['چوارشەممە', 'الأربعاء', 'Wednesday'], ['پێنجشەممە', 'الخميس', 'Thursday'], ['هەینی', 'الجمعة', 'Friday'], ['شەممە', 'السبت', 'Saturday']];
const MONTHS = [['کانوونی دووەم', 'كانون الثاني', 'January'], ['شوبات', 'شباط', 'February'], ['ئازار', 'آذار', 'March'], ['نیسان', 'نيسان', 'April'], ['ئایار', 'أيار', 'May'], ['حوزەیران', 'حزيران', 'June'], ['تەممووز', 'تموز', 'July'], ['ئاب', 'آب', 'August'], ['ئەیلوول', 'أيلول', 'September'], ['تشرینی یەکەم', 'تشرين الأول', 'October'], ['تشرینی دووەم', 'تشرين الثاني', 'November'], ['کانوونی یەکەم', 'كانون الأول', 'December']];
function untilText(until, today, exact) {
  if (!until) return ['', '', ''];
  const d = new Date(until + 'T12:00:00Z'), n = Math.round((d - new Date(today + 'T12:00:00Z')) / 864e5), w = WEEK[d.getUTCDay()], m = MONTHS[d.getUTCMonth()], k = d.getUTCDate();
  if (exact) return n <= 0 ? [`تەنها ${k}ی ${m[0]}`, `بس ${k} ${m[1]}`, `Only ${k} ${m[2]}`] : [`تا ${k}ی ${m[0]}`, `لحد ${k} ${m[1]}`, `Until ${k} ${m[2]}`];      // بۆ وێنە: لەوانەیە ڕۆژانی دواتریش ببینرێت
  if (n <= 0) return ['تەنها ئەمڕۆ', 'اليوم بس', 'Today only']; if (n === 1) return ['تا سبەی', 'لحد باچر', 'Until tomorrow'];
  if (n < 7) return [`تا ${w[0]}`, `لحد ${w[1]}`, `Until ${w[2]}`]; return [`تا ${k}ی ${m[0]}`, `لحد ${k} ${m[1]}`, `Until ${k} ${m[2]}`];
}

const cheaper = n => { n = Number(n).toLocaleString('en-US'); return [`${n} هەرزانتر`, `أرخص بـ ${n}`, `Save ${n}`] };
/* «1,000 هەرزانتر، تا هەینی» */
const sayDeal = (a, b, L) => [a, a && L === 2 ? b.charAt(0).toLowerCase() + b.slice(1) : b].filter(Boolean).join(L < 2 ? '، ' : ', ');
const SIZE_NAMES = [['بچووک', 'صغير', 'Small'], ['ناوەند', 'وسط', 'Medium'], ['گەورە', 'كبير', 'Large']];
const sizeNames = m => { const n = [].concat(m.price).length; return m.sizes ? m.sizes.map(s => [s[0], s[1] || s[0], s[2] || s[0]]) : n < 4 ? SIZE_NAMES.slice(-n) : Array.from({ length: n }, (_, i) => Array(3).fill(String(i + 1))) };
/* ئۆفەرێک دەخوێنێتەوە. find(id) خواردنەکە دەداتەوە، یان هیچ. نرخی کۆن هەمیشە لە مینۆکەوە دێت.
   why: '' باشە، 'over' کاتەکەی بەسەرچووە، 'gone' خواردنێکی نییە، 'dear' لە نرخی ئاسایی هەرزانتر نییە */
function readOffer(o, find, today) {
  const till = untilText(o.until, today), over = !!o.until && o.until < today, bad = why => ({ o, till, over, why });
  /* ئەگەر خاوەنکار 25% لێدا و نرخەکە بۆ 250 ڕێکخرا (27%)، هەر 25% دەنووسرێت. هەرگیز زیاتر لە ڕاستی نانووسرێت */
  const shown = real => o.off > 0 && o.off <= real ? Math.floor(o.off) : real;
  if (o.kind === 'cut') {
    const m = find(o.item); if (!m) return bad('gone'); const was = [].concat(m.price), now = [].concat(o.price);
    if (now.length !== was.length || now.some((p, i) => !(p > 0 && p < was[i]))) return bad('dear');
    const off = shown(Math.min(...now.map((p, i) => Math.floor((was[i] - p) * 100 / was[i]))));
    return { o, m, till, over, why: over ? 'over' : '', was, now, off, name: [0, 1, 2].map(L => m.name[L] || m.name[0]), save: was.length > 1 ? 0 : was[0] - now[0] };
  }
  const parts = (o.items || []).map(p => ({ m: find(p.id), n: p.n, s: +p.s || 0 })); if (!parts.length || parts.some(p => !p.m || [].concat(p.m.price).length <= p.s)) return bad('gone');
  const usual = parts.reduce((t, p) => t + [].concat(p.m.price)[p.s] * p.n, 0); if (!(o.price > 0 && o.price < usual)) return bad('dear');
  const inside = [0, 1, 2].map(L => parts.map(p => (p.n > 1 ? p.n + '\u00a0' : '') + (p.m.name[L] || p.m.name[0]) + ([].concat(p.m.price).length > 1 ? ` (${sizeNames(p.m)[p.s][L]})` : '')).join(L < 2 ? ' و ' : ' + '));
  const own = o.name && o.name[0] ? [0, 1, 2].map(L => o.name[L] || o.name[0]) : null;
  return { o, parts, till, over, why: over ? 'over' : '', was: [usual], now: [o.price], off: shown(Math.floor((usual - o.price) * 100 / usual)), name: own || inside, inside: own ? inside : null, save: usual - o.price };
}
