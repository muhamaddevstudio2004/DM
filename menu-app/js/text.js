/* نووسینە نەگۆڕەکان بە سێ زمان: [کوردی، عربي عێراقی، English].
   ناو، دروشم، ناونیشان، ژمارە و کاتی کارکردن لە پەنێلەکەوە دێن. */
const TEXT = {
  sizes: [['بچووک', 'صغير', 'Small'], ['ناوەند', 'وسط', 'Medium'], ['گەورە', 'كبير', 'Large']],
  currency: ['دینار', 'دينار', 'IQD'],
  all: ['هەموو مینۆ ببینە', 'شوف كل المنيو', 'See the full menu'],
  allCount: ['خواردن و خواردنەوە', 'أكلة ومشروب', 'dishes and drinks'],
  burger: ['بەرگرەکەمان', 'برگرنا', 'Our burger'],
  offers: ['ئۆفەر', 'عروض', 'Offers'],
  offer: ['ئۆفەر', 'عرض', 'Offer'],
  pack: ['پاکێج', 'كومبو', 'Combo'],
  like: ['حەزم لێیەتی', 'عجبني', 'I like this'],
  likeHint: ['حەزت لێیە؟ دوو جار لێی بدە', 'عجبك؟ دگ عليه مرتين', 'Like it? Double-tap'],
  picks: ['ئەوانەی هەڵتبژاردوون', 'اختياراتك', 'Your picks'],
  plateHint: ['کە کاپتن هات، ئەمەی پیشان بدە', 'من يجي الكابتن، راويه هذا', 'Show this to your waiter'],
  piece: ['دانە', 'قطعة', 'item'],
  pieces: ['دانە', 'قطع', 'items'],
  show: ['پیشانی کاپتن بدە', 'راوي هذا للكابتن', 'Show your waiter'],
  note: ['هێشتا داوا نەکراوە. کاپتن لێرەوە دەینووسێت.', 'بعده ما انطلب. الكابتن يكتبه من هنا.', 'Not ordered yet. Your waiter takes it from here.'],
  total: ['کۆی گشتی', 'المجموع', 'Total'],
  clear: ['سڕینەوەی هەموو', 'امسح الكل', 'Clear all'],
  undo: ['گەڕاندنەوە', 'رجّعها', 'Undo'],
  more: ['زیاتر', 'أكثر', 'One more'],
  less: ['کەمتر', 'أقل', 'One less'],
  close: ['داخستن', 'سد', 'Close'],
  menu: ['مینۆ', 'المنيو', 'Menu'],
  tiktok: ['لە تیکتۆک لەگەڵمان بن', 'تابعونا على التيك توك', 'Follow us on TikTok'],
  tiktokOpen: ['تیکتۆکەکەمان بکەرەوە', 'افتح التيك توك مالتنا', 'Open our TikTok'],
  facebook: ['لە فەیسبووک لەگەڵمان بن', 'تابعونا على الفيسبوك', 'Follow us on Facebook'],
  facebookOpen: ['فەیسبووکەکەمان بکەرەوە', 'افتح الفيسبوك مالتنا', 'Open our Facebook'],
  phone: ['پەیوەندی', 'اتصل بينا', 'Phone'],
  call: ['زەنگ لێدە', 'خابرنا', 'Call us'],
  address: ['ناونیشان', 'العنوان', 'Address'],
  map: ['نەخشە', 'الخريطة', 'Map'],
  daily: ['هەموو ڕۆژێک', 'كل يوم', 'Every day'],
  open: ['کراوەیە', 'مفتوح', 'Open'],
  closed: ['داخراوە', 'مسدود', 'Closed'],
  top: ['گەڕانەوە بۆ سەرەوە', 'ارجع لفوگ', 'Back to top'],
  language: ['گۆڕینی زمان', 'غيّر اللغة', 'Change language'],
  next: ['دواتر', 'التالي', 'Next'],
  prev: ['پێشوو', 'السابق', 'Back'],
  swipe: ['بە پەنجە بیجووڵێنە بۆ خواردنی تر', 'اسحب حتى تشوف باقي الأكلات', 'Swipe to see more food']
};
/* ئەوانەی خاوەنکار دەیاننووسێت. ئەگەر عەرەبی یان ئینگلیزی بەتاڵ بوو، کوردییەکە بەکاردێت */
const three = a => a && [a[0], a[1] || a[0], a[2] || a[0]];
const place = DATA.contact, withCity = TEXT.address.map((w, i) => { const c = three(place.city)[i]; return c ? w + (i < 2 ? '، ' : ', ') + c : w });
/* کاتژمێر بە شێوەی قسەکردن: 9ی بەیانی، 9 الصبح، 9 am */
function clockText(hm) {
  const [h, m] = hm.split(':').map(Number), n = (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '');
  const ku = h < 4 ? 'شەو' : h < 12 ? 'بەیانی' : h < 13 ? 'نیوەڕۆ' : h < 17 ? 'دوای نیوەڕۆ' : h < 19 ? 'ئێوارە' : 'شەو';
  const ar = h < 4 ? 'بالليل' : h < 12 ? 'الصبح' : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : 'بالليل';
  return [`${n}ی ${ku}`, `${n} ${ar}`, `${n} ${h < 12 ? 'am' : 'pm'}`];
}
function hoursText(open, close) {
  if (open === close) return ['24 کاتژمێر', '24 ساعة', '24 hours'];
  const a = clockText(open), b = clockText(close);
  return [`${a[0]} تا ${b[0]}`, `من ${a[1]} لـ ${b[1]}`, `${a[2]} to ${b[2]}`];
}
if (DATA.options?.film?.[0]) TEXT.burger = three(DATA.options.film); else if (LOOK.look === 'grill') TEXT.burger = ['لەسەر خەڵووز', 'على الفحم', 'Over charcoal'];      // ناونیشانی ئەو بەشەی بە سکرۆڵ دەجووڵێت
Object.assign(TEXT, { slogan1: three(DATA.name), slogan2: three(DATA.slogan), address: withCity, street: three(place.street), hours: hoursText(place.open, place.close) });

