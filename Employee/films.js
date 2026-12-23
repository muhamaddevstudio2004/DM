// ڤیدیۆی هەر سیستەمێک (videos/<id>.mp4 و videos/<id>.jpg)
'use strict';
const FILMS = [
  { id: 'order', svc: 'menu', t: 'داواکردنی خواردن بە ئۆنلاین' },
  { id: 'rest', svc: 'rest', t: 'ڕێستۆرانت و کاشێر' },
  { id: 'mobile', svc: 'mobile', t: 'دوکانی مۆبایل' },
  { id: 'shop', svc: 'shop', t: 'دوکان و کۆگا' },
  { id: 'store', svc: 'store', t: 'فرۆشگای ئۆنلاین' },
  { id: 'office', svc: 'office', t: 'وەسڵ و گرێبەستی نووسینگە' },
  { id: 'booking', svc: 'custom', t: 'حەجزی کەپر و هاوینەهەوار' },
  { id: 'custom', svc: 'custom', t: 'سیستەمی تایبەت' },
  { id: 'site', svc: 'site', t: 'وێبسایت' },
  { id: 'app', svc: 'app', t: 'ئەپی مۆبایل' },
  { id: 'bot', svc: 'bot', t: 'بۆتی چات' },
  { id: 'link', svc: 'link', t: 'پەڕەی لینک و کارت' },
  { id: 'contract', svc: 'contract', t: 'گرێبەستی ئەلیکترۆنی' },
];
