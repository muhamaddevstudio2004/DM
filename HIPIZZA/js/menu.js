/* ══════════════ مینۆ: خواردن و خواردنەوەکان تەنها لێرە زیاد بکە یان بگۆڕە ══════════════
   ناوەکان بەم ڕیزەن: [کوردی، عربي، English]

   هەر خواردنێک ئەمانەی هەیە:
     img    ناوی وێنەکە بێ .webp لە img/food (و وێنە بچووکەکەی لە img/food/thumb)
     name   سێ ناوەکە
     price  یەک نرخ: 5000   یان چەند قەبارە: [6000, 8500, 11000]

   ئەمانەش ئارەزوومەندانەن:
     sizes  ناوی قەبارەکان ئەگەر بچووک/ناوەند/گەورە نەبوون، نموونە:
            sizes: [['قتوو','قوطية','Can'], ['بتڵ','بطل','Bottle']]
     round  true بۆ خواردنی بازنەیی کە لە سەرەوە وێنە گیراوە، وەک پیتزا
     tall   true بۆ قوتوو و بتڵ، بۆ ئەوەی گەورەتر دەربکەوێت
     color  ڕەنگی باکگراوند (ئەگەر نەینووسیت، ڕەنگی بەشەکە بەکاردێت)
            ڕەنگەکانی های پیتزا: #f58030 و #f7881f پڕتەقاڵی، #18b7b2 شەذری، #3c2213 قاوەیی
     scale  گەورەیی لەسەر شاشە، 1 ئاساییە

   بەشێک کە هیچی تێدا نەبێت خۆی دیار نابێت.                                              */

const MENU = [
  {
    id: 'pizza', name: ['پیتزا', 'بيتزا', 'Pizza'], color: '#f58030',
    items: [
      { img: 'pepperoni', name: ['پیتزای پەپەرۆنی', 'بيتزا بيبروني', 'Pepperoni pizza'], price: 8500, color: '#f58030', round: true },
      { img: 'chicken', name: ['پیتزای مریشک', 'بيتزا دجاج', 'Chicken pizza'], price: 9000, color: '#18b7b2', round: true },
      { img: 'supreme', name: ['پیتزای تێکەڵ', 'بيتزا مشكّلة', 'Mixed pizza'], price: 9500, color: '#3c2213', round: true }
    ]
  },
  {
    id: 'fastfood', name: ['فاست فوود', 'فاست فود', 'Fast food'], color: '#18b7b2',
    items: [
      { img: 'burger', name: ['چیزبەرگر', 'چيز برگر', 'Cheeseburger'], price: 5000, color: '#18b7b2', scale: .86 },
      { img: 'crispy', name: ['ساندویچی کریسپی', 'سندويچ كرسبي', 'Crispy sandwich'], price: 4500, color: '#3c2213', scale: .98 },
      { img: 'shawarma', name: ['شاورمە', 'شاورما', 'Shawarma'], price: 4500, color: '#f7881f', scale: 1.04 },
      { img: 'chicken-strips', name: ['ستریپسی مریشک', 'ستربس دجاج', 'Chicken strips'], price: 6000, color: '#18b7b2', scale: .96 },
      { img: 'bowl', name: ['باوڵی کریسپی', 'بول كرسبي', 'Crispy bowl'], price: 5000, color: '#3c2213', scale: .92 },
      { img: 'fries', name: ['فینگەر', 'فنگر', 'French fries'], price: 2500, color: '#f58030', scale: .9 }
    ]
  },
  {
    id: 'drinks', name: ['خواردنەوە', 'مشروبات', 'Drinks'], color: '#3c2213',
    items: [
      { img: 'pepsi', name: ['پێپسی', 'بيبسي', 'Pepsi'], price: 750, color: '#3c2213', tall: true },
      { img: 'cocacola', name: ['کۆکا کۆلا', 'كوكا كولا', 'Coca-Cola'], price: 750, color: '#18b7b2', tall: true },
      { img: 'sprite', name: ['سپرایت', 'سبرايت', 'Sprite'], price: 750, color: '#f7881f', tall: true },
      { img: 'cocacola-original', name: ['کۆکا کۆلا ئۆریجیناڵ', 'كوكا كولا أوريجينال', 'Coca-Cola Original'], price: 750, color: '#3c2213', tall: true },
      { img: 'water', name: ['ئاو', 'مي', 'Water'], price: 250, color: '#18b7b2', tall: true }
    ]
  },
  { id: 'sides', name: ['لەگەڵی', 'مقبلات', 'Sides'], color: '#18b7b2', items: [] },
  { id: 'sweets', name: ['شیرینی', 'حلويات', 'Sweets'], color: '#f7881f', items: [] }
];
