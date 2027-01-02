/* The three languages of the page. Loaded before anything is drawn, so a returning visitor sees their own language at once.
   Kurdish is what index.html already contains; ?lang=ar or ?lang=en in a link opens the page in that language. */
(() => {
  'use strict';
  const KEEP = 'hs-lang', root = document.documentElement, num = n => (n * 1000).toLocaleString('en-US');
  /* Arabic counts: one, two, a few, many */
  const AR = { day: ['يوم', 'يومين', 'أيام'], week: ['أسبوع', 'أسبوعين', 'أسابيع'], month: ['شهر', 'شهرين', 'أشهر'], hour: ['ساعة', 'ساعتين', 'ساعات'], min: ['دقيقة', 'دقيقتين', 'دقايق'] };
  const KU = { day: 'ڕۆژ', week: 'هەفتە', month: 'مانگ', hour: 'کاتژمێر', min: 'خولەک' };
  const ar = (n, u) => n === 1 ? AR[u][0] : n === 2 ? AR[u][1] : `${n} ${AR[u][n < 11 ? 2 : 0]}`, en = (n, u) => `${n} ${u}${n === 1 ? '' : 's'}`, ku = (n, u) => `${n} ${KU[u]}`;

  const T = HS.LANGS = {
    ku: {
      html: 'ckb', dir: 'rtl', name: 'کوردی', short: 'کوردی', count: ku, and: ' و ', left: s => `${s} ماوە`,
      say: [['', ' هەزاری'], ['', ' بینەری دەبێت'], 'تاکو'], unit: 'هەزار', n: p => String(p), cost: p => `${p} هەزار`, to: 'تا', views: 'بینەر',
      by: 'سپۆنسەر کراوە لەلایەن', title: (n, c) => `${n} | سپۆنسەری تیکتۆک${c ? ' لە ' + c : ''}`,
      tag: 'سپۆنسەری تیکتۆک', h0k: 'سپۆنسەری تیکتۆک بۆ ڤیدیۆ و کارەکەت', h0: 'ڤیدیۆکەت بگەیەنە بە هەزاران کەس', s1: 'زۆرترین بینەر', s2: 'کەمترین نرخ', see: 'نرخەکان ببینە', priceh: 'نرخەکان', pricep: 'چەند بینەرت دەوێت؟ هەڵیبژێرە و داوای بکە.', tabA: 'ڤیدیۆ یان ڕەسمی خۆم', tabB: 'ئیش و کارەکەم', order: 'داوا بکە', best: 'باشترین',
      offer: 'ئۆفەری تایبەت', chat: ['سڵاو، نرخی چەندە؟', 'هێشتا بۆ فرۆشتنە؟', 'دەتوانم بێم بیبینم؟'], chat2: ['سڵاو، نرخی چەندە؟', 'شوێنەکەتان لە کوێیە؟', 'دەتوانم داوای بکەم؟'], move: 'بە پەنجە بیجووڵێنە', yours: 'هەڵبژاردنەکەت', upto: 'تا', vidp: 'ڤیدیۆ یان ڕەسمەکەت وەک سپۆنسەر لە تیکتۆک دەردەکەوێت و دەگاتە خەڵکی زیاتر.', bizp: 'ژمارەی واتسئاپ یان هەرچیت بوێت بۆت دادەنێین، خەڵکیش ڕاستەوخۆ پەیوەندیت پێوە دەکات.',
      tt: 'تیکتۆک', biz: 'ئیش و کار', workh: 'فیدباک و کارەکانمان', workp: 'ئەم ڤیدیۆیانە ئێمە سپۆنسەرمان کردوون. دەستیان لێ بدە و سەیریان بکە.', endh: 'با ڤیدیۆکەت ببینرێت', open: 'واتسئاپ بکەرەوە', office: 'ئۆفیسەکەمان', map: 'لۆکەیشن',
      f1: 'نرخەکان', f2: 'فیدباکەکانمان', f3: 'گەڕانەوە بۆ سەرەوە',
      get: c => c ? `بە ${c} داوای بکە` : 'داوای ئەم ئۆفەرە بکە', time: d => 'ماوە: ' + d,
      hello: 'سڵاو، زانیاریم دەوێت دەربارەی سپۆنسەری تیکتۆک.', wantA: (c, v) => `سڵاو، سپۆنسەری ${c}م دەوێت (${v}) بۆ ڕەسم یاخود ڤیدیۆی خۆم.`, wantB: (c, v) => `سڵاو، سپۆنسەری ${c}م دەوێت (${v}) تایبەت بە ئیش و کارەکەم.`, wantO: (o, c) => `سڵاو، ئۆفەری «${o}»م دەوێت${c ? ' بە ' + c : ''}.`,
      ask: { wa: 'واتسئاپ بکرێتەوە؟', map: 'لۆکەیشن بکرێتەوە؟', tt: 'تیکتۆک بکرێتەوە؟', web: 'وێبسایت بکرێتەوە؟', yes: 'کردنەوە', no: 'پاشگەزبوونەوە' }, watch: 'لە تیکتۆک بیبینە', close: 'داخستن', langs: 'گۆڕینی زمان', inl: 'سایتەکە بە کوردی ببینە'
    },
    ar: {
      html: 'ar-IQ', dir: 'rtl', name: 'عربي', short: 'عربي', count: ar, and: ' و', left: s => `باقي ${s}`,
      say: [['بـ ', ' ألف'], ['توصل لـ ', ' مشاهدة'], 'إلى'], unit: 'ألف', n: p => String(p), cost: p => `${p} ألف`, to: 'إلى', views: 'مشاهدة',
      title: (n, c) => `${n} | سبونسر تيك توك${c ? ' في ' + c : ''}`,
      tag: 'سبونسر تيك توك', h0k: 'سبونسر تيك توك لفيديوك وشغلك', h0: 'وصل فيديوك لآلاف الناس', s1: 'أعلى مشاهدات', s2: 'أقل سعر', see: 'شوف الأسعار', priceh: 'الأسعار', pricep: 'شكد مشاهدة تريد؟ اختار واطلب.', tabA: 'فيديو لو صورة', tabB: 'لشغلي', order: 'اطلب', best: 'الأفضل',
      offer: 'عرض خاص', chat: ['هلو، شكد السعر؟', 'بعدها للبيع؟', 'أگدر أجي أشوفها؟'], chat2: ['هلو، شكد السعر؟', 'وين مكانكم؟', 'أگدر أطلب؟'], tap: 'دوس هنا وتواصل', by: 'سبونسر من', move: 'حركه بإصبعك', yours: 'اختيارك', upto: 'لحد', vidp: 'فيديوك لو صورتك تطلع سبونسر بالتيك توك وتوصل لناس أكثر.', bizp: 'نحطلك رقم الواتساب لو أي شي تريده، والناس تتواصل وياك مباشرة.',
      tt: 'تيك توك', biz: 'لشغلك', workh: 'شغلنا وتقييم الزباين', workp: 'هاي الفيديوهات اللي سوينالها سبونسر. دوس على أي فيديو وشوفه.', endh: 'خلي فيديوك ينشاف', open: 'افتح الواتساب', office: 'مكتبنا', map: 'الخريطة',
      f1: 'الأسعار', f2: 'تقييم الزباين', f3: 'ارجع لفوق',
      get: c => c ? `اطلبه بـ ${c}` : 'اطلب هذا العرض', time: d => 'المدة: ' + d,
      hello: 'هلو، أريد معلومات عن سبونسر التيك توك.', wantA: (c, v) => `هلو، أريد سبونسر بـ ${c} (${v}) لصورتي لو لفيديوي.`, wantB: (c, v) => `هلو، أريد سبونسر بـ ${c} (${v}) لشغلي.`, wantO: (o, c) => `هلو، أريد «${o}»${c ? ' بـ ' + c : ''}.`,
      ask: { wa: 'نفتح الواتساب؟', map: 'نفتح الخريطة؟', tt: 'نفتح التيك توك؟', web: 'نفتح الموقع؟', yes: 'افتح', no: 'لا، ارجع' }, watch: 'شوفه بالتيك توك', close: 'سد', langs: 'غير اللغة', inl: 'شوف الموقع بالعربي'
    },
    en: {
      html: 'en', dir: 'ltr', name: 'English', short: 'English', count: en, and: ' ', left: s => `${s} left`,
      say: [['', ' IQD'], ['gets ', ' views'], 'to'], unit: 'IQD', n: num, cost: p => `${num(p)} IQD`, to: 'to', views: 'views',
      title: (n, c) => `${n} | TikTok sponsor${c ? ' in ' + c : ''}`,
      tag: 'TikTok sponsor', h0k: 'TikTok sponsor for your video and business', h0: 'Get your video seen by thousands', s1: 'Most views', s2: 'Lowest price', see: 'See prices', priceh: 'Prices', pricep: 'How many views do you want? Choose and order.', tabA: 'Video or photo', tabB: 'My business', order: 'Order', best: 'Best',
      offer: 'Special offer', chat: ['Hi, how much is it?', 'Is it still for sale?', 'Can I come see it?'], chat2: ['Hi, how much is it?', 'Where are you?', 'Can I order?'], tap: 'Tap to contact us', by: 'Sponsored by', move: 'Drag to turn', yours: 'Your choice', upto: 'up to', vidp: 'Your video or photo is shown as a sponsored post on TikTok, and more people see it.', bizp: 'We add your WhatsApp number or anything you want. People can contact you directly.',
      tt: 'TikTok', biz: 'Business', workh: 'Our work', workp: 'We sponsored these videos. Tap a video to watch it.', endh: 'Let people see your video', open: 'Open WhatsApp', office: 'Our office', map: 'Map',
      f1: 'Prices', f2: 'Feedback', f3: 'Back to top',
      get: c => c ? `Order for ${c}` : 'Get this offer', time: d => 'Time: ' + d,
      hello: 'Hello, I want to know more about TikTok sponsor.', wantA: (c, v) => `Hello, I want the ${c} sponsor (${v}) for my photo or video.`, wantB: (c, v) => `Hello, I want the ${c} sponsor (${v}) for my business.`, wantO: (o, c) => `Hello, I want this offer: ${o}${c ? ', ' + c : ''}.`,
      ask: { wa: 'Open WhatsApp?', map: 'Open the map?', tt: 'Open TikTok?', web: 'Open this website?', yes: 'Open', no: 'Cancel' }, watch: 'Watch on TikTok', close: 'Close', langs: 'Change language', inl: 'See the website in English'
    }
  };

  /* how long a price lasts is typed in Kurdish by the owner; the usual ways to write it are understood */
  const WORD = ['', 'یەک', 'دوو', 'سێ', 'چوار', 'پێنج', 'شەش', 'حەوت', 'هەشت', 'نۆ', 'دە'];
  HS.lasts = s => {
    const m = String(s).trim().match(/^(\S+)\s*(ڕۆژ|هەفتە|مانگ|کاتژمێر)$/), u = m && Object.keys(KU).find(k => KU[k] === m[2]), n = m && (WORD.indexOf(m[1]) > 0 ? WORD.indexOf(m[1]) : +m[1]);
    if (HS.lang === 'ku' || !(n > 0)) return s; return HS.lang === 'ar' && n === 1 ? `${AR[u][0]} ${u === 'hour' ? 'وحدة' : 'واحد'}` : HS.t.count(n, u);
  };
  /* the owner's own words, when there is a translation of them */
  HS.said = (o, k) => (o.tr && o.tr[HS.lang] && o.tr[HS.lang][k]) || o[k];

  const set = l => { HS.lang = l; HS.t = T[l]; HS.ltr = T[l].dir === 'ltr'; root.lang = T[l].html; root.dir = T[l].dir; };
  const words = () => { const b = document.getElementById('lang'); if (b) b.setAttribute('aria-label', HS.t.langs); document.querySelectorAll('[data-t]').forEach(e => { e.textContent = HS.t[e.dataset.t]; }); };
  /* called by the language sheet: everything on the page changes where it stands */
  HS.useLang = l => { try { localStorage.setItem(KEEP, l); } catch { /* private mode */ } HS.asks = false; if (l === HS.lang) return; HS.refresh(() => { set(l); words(); HS.redo(); }); HS.repaint && HS.repaint(); };

  let l = new URLSearchParams(location.search).get('lang'), kept = null; try { kept = localStorage.getItem(KEEP); if (T[l]) localStorage.setItem(KEEP, l); } catch { /* private mode */ }
  l = T[l] ? l : T[kept] ? kept : null; if (HS.app) l = 'ku'; HS.asks = !l; set(l || 'ku');
  if (HS.lang !== 'ku') { root.classList.add('hush'); document.addEventListener('DOMContentLoaded', () => root.classList.remove('hush')); }
  HS.words = words;

  /* opening the website always begins at the top: not where the last visit stopped, and not at the #part left in the address.
     Once it is open the browser remembers places again, so the back button still works between the parts of the page. */
  let moved = false; const top = () => { if (!moved && scrollY) scrollTo({ top: 0, behavior: 'instant' }); };
  try { history.scrollRestoration = 'manual'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch { /* not allowed inside some apps */ }
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(k => addEventListener(k, () => { moved = true; }, { passive: true, once: true, capture: true }));
  document.addEventListener('DOMContentLoaded', top);
  addEventListener('load', () => { top(); setTimeout(() => { top(); try { history.scrollRestoration = 'auto'; } catch { /* as above */ } }, 350); });
})();
