'use strict';
// EDIT HERE. Each text is [Kurdish, English, Arabic].
// The WhatsApp number that gets the orders, for example '07501234567'. While it is empty, WhatsApp asks the customer whom to send it to.
// delivery: the price of bringing the order, in dinars. 0 means it is not written on the receipt.
const shop={whatsapp:'',delivery:0};
// Places with a label on the map.
const places=[{id:'erbil',city:['هەولێر','Erbil','أربيل']},{id:'sulaymaniyah',city:['سلێمانی','Sulaymaniyah','السليمانية']},{id:'ranya',city:['ڕانیە','Ranya','رانية']},{id:'soran',city:['سۆران','Soran','سوران']}];
const F=['فروتلاند','Fruitland','فروتلاند'],M=['مۆرنینگ','Morning','مورنينغ'],K=['میلکاش گۆڵد','Milkaş Gold','ميلكاش غولد'];
// A product: id is the name of its pictures in img/p, price is in dinars (0 shows "Ask for the price"), tint is the soft light behind it.
// For a product with one photo of your own: put it in img/p/NAME.webp (square, see-through background) and write id:'NAME',own:1
// More words about a product: about:['…','…','…']
// The groups only keep this file tidy; customers see all products together.
const types=[
  {id:'cakes',n:['کێک و کولیچە','Cakes and cookies','كيك وكليجة'],b:['مۆرنینگ و ئستەرەم','Morning and Estarem','مورنينغ وأسترم'],items:[
    {id:'kulicha',price:10000,tint:'#e0a050',n:['کولیچەی ئستەرەم','Estarem kulicha','كليجة أسترم'],b:['چەند تامێکی جیاواز','Several flavours','بنكهات مختلفة'],brand:['ئستەرەم','Estarem','أسترم'],top:1},
    {id:'coffee',price:5000,tint:'#d9924a',n:['کێکی قاوە','Coffee cake','كيك قهوة'],b:M},{id:'raisin',price:5000,tint:'#8a4fb0',n:['کێکی کشمیش','Raisin cake','كيك كشمش'],b:M},{id:'cocoa',price:5000,tint:'#3f5fd0',n:['کێکی کاکاو','Cocoa cake','كيك كاكاو'],b:M},{id:'apple',price:5000,tint:'#6cc23c',n:['کێکی سێو و دارچین','Apple cinnamon cake','كيك تفاح ودارسين'],b:M},{id:'vanilla',price:5000,tint:'#3f5fd0',n:['کێکی ڤانێلا و کاکاو','Vanilla cocoa cake','كيك فانيلا وكاكاو'],b:M}]},
  {id:'drinks',n:['خواردنەوە','Drinks','مشروبات'],b:F,items:[
    {id:'lemon',price:5000,tint:'#7fbf3a',n:['لیمۆناد','Lemonade','ليمونادة'],b:F},{id:'orange',price:5000,tint:'#f0a032',n:['نێکتاری پرتەقاڵ','Orange nectar','نكتار برتقال'],b:F},{id:'peach',price:5000,tint:'#f7a040',n:['خواردنەوەی قۆخ','Peach drink','مشروب خوخ'],b:F},{id:'mango',price:5000,tint:'#f0b040',n:['خواردنەوەی مانگۆ','Mango drink','مشروب مانگو'],b:F},{id:'syrup',price:10000,tint:'#c8283c',n:['شەربەتی گێلاسی ترش','Sour cherry syrup','شربت كرز حامض'],b:F}]},
  {id:'cheese',n:['پەنیر','Cheese','أجبان'],b:K,items:[
    {id:'orgu',price:10000,tint:'#8fc860',n:['پەنیری چنراو','Braided cheese','جبن ضفيرة'],b:K},{id:'cecil',price:10000,tint:'#a8cc58',n:['پەنیری ڕیشاڵی','String cheese','جبن خيوط'],b:K},{id:'kunefe',price:10000,tint:'#dd8a48',n:['پەنیری کونافە','Künefe cheese','جبن كنافة'],b:K},{id:'yoresel',price:15000,tint:'#98c870',n:['پەنیری تێکەڵ','Mixed cheese selection','تشكيلة أجبان'],b:K}]}
];
