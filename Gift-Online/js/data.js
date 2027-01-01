'use strict';
// EDIT HERE. Each text is [Kurdish, English, Arabic].
const branches=[
  {id:'erbil',city:['هەولێر','Erbil','أربيل'],tel:'07501616566',at:['قوشتەپە، تەنیشت بەنزینخانەی کەیوان','Qushtapa, next to Kaywan petrol station','قوشتبة، يم بنزينخانة كيوان']},
  {id:'sulaymaniyah',city:['سلێمانی','Sulaymaniyah','السليمانية'],tel:'07503450705',at:['ژاڵەی سەروو، تەنیشت ژاڵە پلاستیک','Upper Zhala, next to Zhala Plastic','زالة العليا، يم زالة بلاستيك']},
  {id:'ranya',city:['ڕانیە','Ranya','رانية'],tel:'07511714154',at:['چوارقورنە، ناوچەی پیشەسازی','Chwarqurna, industrial area','جوارقورنة، المنطقة الصناعية']},
  {id:'soran',city:['سۆران','Soran','سوران'],tel:'07517416280',at:['خوار پارکی گوڵان، تەنیشت مطعم روپەسند','Below Gulan Park, next to Rupasand restaurant','جوّه بارك كولان، يم مطعم روبسند']}
];
const F=['فروتلاند','Fruitland','فروتلاند'],M=['مۆرنینگ','Morning','مورنينغ'],K=['میلکاش گۆڵد','Milkaş Gold','ميلكاش غولد'];
// A product with img:'' shows the drawn cookies until you add a photo.
const types=[
  {id:'cakes',pic:'s-morning',n:['کێک و کولیچە','Cakes and cookies','كيك وكليجة'],b:['مۆرنینگ و ئستەرەم','Morning and Estarem','مورنينغ وأسترم'],items:[
    {img:'',n:['کولیچەی ئستەرەم','Estarem kulicha','كليجة أسترم'],b:['چەند تامێکی جیاواز','Several flavours','بنكهات مختلفة'],top:1},
    {img:'coffee',n:['کێکی قاوە','Coffee cake','كيك قهوة'],b:M},{img:'raisin',n:['کێکی کشمیش','Raisin cake','كيك كشمش'],b:M},{img:'cocoa',n:['کێکی کاکاو','Cocoa cake','كيك كاكاو'],b:M},{img:'apple',n:['کێکی سێو و دارچین','Apple cinnamon cake','كيك تفاح ودارسين'],b:M},{img:'vanilla',n:['کێکی ڤانێلا و کاکاو','Vanilla cocoa cake','كيك فانيلا وكاكاو'],b:M}]},
  {id:'drinks',pic:'s-lemon',n:['خواردنەوە','Drinks','مشروبات'],b:F,items:[
    {img:'lemon',n:['لیمۆناد','Lemonade','ليمونادة'],b:F},{img:'orange',n:['نێکتاری پرتەقاڵ','Orange nectar','نكتار برتقال'],b:F},{img:'peach',n:['خواردنەوەی قۆخ','Peach drink','مشروب خوخ'],b:F},{img:'mango',n:['خواردنەوەی مانگۆ','Mango drink','مشروب مانگو'],b:F},{img:'syrup',n:['شەربەتی گێلاسی ترش','Sour cherry syrup','شربت كرز حامض'],b:F}]},
  {id:'cheese',pic:'s-milkas',n:['پەنیر','Cheese','أجبان'],b:K,items:[
    {img:'orgu',n:['پەنیری چنراو','Braided cheese','جبن ضفيرة'],b:K},{img:'cecil',n:['پەنیری ڕیشاڵی','String cheese','جبن خيوط'],b:K},{img:'kunefe',n:['پەنیری کونافە','Künefe cheese','جبن كنافة'],b:K},{img:'yoresel',n:['پەنیری تێکەڵ','Mixed cheese selection','تشكيلة أجبان'],b:K}]}
];

// Pictures in the img folder: name and size in pixels.
const pics={
  's-morning':[300,225],
  's-lemon':[300,225],
  's-milkas':[300,225],
  'coffee':[440,184],
  'raisin':[440,216],
  'cocoa':[440,204],
  'apple':[440,212],
  'vanilla':[440,193],
  'lemon':[210,413],
  'orange':[161,480],
  'peach':[157,480],
  'mango':[196,480],
  'syrup':[210,330],
  'orgu':[210,355],
  'cecil':[210,375],
  'kunefe':[210,433],
  'yoresel':[210,454]
};
