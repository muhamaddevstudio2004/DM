/* بۆ هەموو وێبەکانی سپۆنسەر هاوبەشە. زانیاری هەر وێبێک (ناو، ژمارە، نرخ، ڕەنگ...) لە داتابەیسەکەوە دێت:
   سەرەتا لە site.js ی بوخچەی خۆیەوە، پاشان ڕاستەوخۆ. */
window.HS = {
  /* شوێنی ئەم بزوێنەرە */
  root: '/sponser/',

  /* داتابەیس. ئەم کلیلە گشتییە و نهێنی نییە: مافەکان لەناو داتابەیسەکە خۆیدا پارێزراون */
  api: 'https://tlhtayxofgytqjpufoje.supabase.co',
  key: 'sb_publishable_x-WOYXWyUFDn0rlAf58mRw_cwdR-mk7',
  dev: 'dev@devmuhamad.com',

  /* لەم سایتانەدا کڕیار پێش واتسئاپ کۆدی ڤیدیۆکەی دادەنێت (code.js) */
  codes: ['HamaSponser'],

  name: '', whatsapp: '', address: '', brand: {},

  /* تەنها یەدەگ، تا زانیارییەکان دەگەن. p: نرخ بە هەزار | lo و hi: بینەر بە K | d: ماوە */
  video: [{ p: 15, lo: 35, hi: 40 }, { p: 25, lo: 70, hi: 80 }, { p: 45, lo: 150, hi: 200 }],
  business: [{ p: 30, lo: 40, hi: 100, d: 'یەک ڕۆژ' }]
};
