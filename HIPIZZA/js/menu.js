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
     color  ڕەنگی باکگراوند (ئەگەر نەینووسیت، ڕەنگی بەشەکە بەکاردێت)
     scale  گەورەیی لەسەر شاشە، 1 ئاساییە
     shadow true ئەگەر وێنەی سێبەری تایبەتی لە img/food/shadow هەبێت

   بەشێک کە هیچی تێدا نەبێت خۆی دیار نابێت.                                              */

const MENU = [
  {
    id: 'pizza', name: ['پیتزا', 'بيتزا', 'Pizza'], color: '#d23614',
    items: [
      { img: 'pepperoni', name: ['پیتزای پەپەرۆنی', 'بيتزا بيبروني', 'Pepperoni pizza'], price: [6000, 8500, 11000], round: true },
      { img: 'chicken', name: ['پیتزای مریشک', 'بيتزا دجاج', 'Chicken pizza'], price: [6500, 9000, 11500], round: true, color: '#0f5a3c' },
      { img: 'supreme', name: ['پیتزای تێکەڵ', 'بيتزا مشكّلة', 'Mixed pizza'], price: [7000, 9500, 12000], round: true, color: '#5b1640' }
    ]
  },
  {
    id: 'fastfood', name: ['فاست فوود', 'فاست فود', 'Fast food'], color: '#2f4a17',
    items: [
      { img: 'burger', name: ['چیزبەرگر', 'چيز برگر', 'Cheeseburger'], price: 5000, color: '#f3a6b4', scale: .86, shadow: true },
      { img: 'crispy', name: ['ساندویچی کریسپی', 'سندويچ كرسبي', 'Crispy sandwich'], price: 4500, scale: .98, shadow: true },
      { img: 'shawarma', name: ['شاورمە', 'شاورما', 'Shawarma'], price: 4500, color: '#0e5361', scale: 1.04, shadow: true },
      { img: 'strips', name: ['ستریپسی مریشک', 'ستربس دجاج', 'Chicken strips'], price: 6000, color: '#a9d6ee', scale: .96 },
      { img: 'bowl', name: ['باوڵی کریسپی', 'بول كرسبي', 'Crispy bowl'], price: 5000, color: '#1c3d8f', scale: .92 },
      { img: 'fries', name: ['فینگەر', 'فنگر', 'French fries'], price: 2500, color: '#ffc21a', scale: .9, shadow: true }
    ]
  },
  {
    id: 'drinks', name: ['خواردنەوە', 'مشروبات', 'Drinks'], color: '#0b3d63',
    items: [
      { img: 'pepsi', name: ['پێپسی', 'بيبسي', 'Pepsi'], price: 750, color: '#bcd7ff', scale: .94 },
      { img: 'cocacola', name: ['کۆکا کۆلا', 'كوكا كولا', 'Coca-Cola'], price: 750, color: '#3b0a0d', scale: .94 },
      { img: 'sprite', name: ['سپرایت', 'سبرايت', 'Sprite'], price: 750, color: '#f2e64b', scale: .94 },
      { img: 'cocacola-original', name: ['کۆکا کۆلا ئۆریجیناڵ', 'كوكا كولا أوريجينال', 'Coca-Cola Original'], price: 750, color: '#f6d3cc', scale: .94 },
      { img: 'water', name: ['ئاو', 'مي', 'Water'], price: 250, color: '#0f6fb8', scale: .94 }
    ]
  },
  { id: 'sides', name: ['لەگەڵی', 'مقبلات', 'Sides'], color: '#7a2e0e', items: [] },
  { id: 'sweets', name: ['شیرینی', 'حلويات', 'Sweets'], color: '#5a2a5e', items: [] }
];
