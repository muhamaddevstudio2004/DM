# menu-app: کۆدی هاوبەشی هەموو مینۆکان

هەموو خواردنگەکان ئەم فۆڵدەرە بەکاردەهێنن، بۆیە **مەیسڕەوە**. چاککردنێک لێرە بۆ هەموویانە.

| شوێن | کاری |
|---|---|
| `js/`, `css/`, `img/`, `video/` | خودی مینۆکە. لە هەر گۆڕانکارییەکدا `V` لە `js/boot.js` یەک زیاد بکە |
| `panel/` | پەنێلی خاوەنکار و گەشەپێدەر. لە گۆڕانکاریدا `?v=` لە `panel/index.html` زیاد بکە |
| `folder/` | قاڵبی فۆڵدەری هەر خواردنگەیەک (`index.html`, `manifest`, `sw.js`) |
| `server/` | کۆپی داتابەیس و فەنکشنی Supabase. گۆڕینیان لێرە هیچ ناکات تا لە Supabase دانەنرێن |
| `tools/add-food.py` | دروستکردنی وێنە لە کۆمپیوتەرەوە، ئەگەر پەنێلەکە بەکارنەهات |

هەر خواردنگەیەک فۆڵدەرێکی بچووکی هەیە (وەک `HIPIZZA/`). کاری خۆکاری `.github/workflows/menus.yml` خۆی دروستیان دەکات و دەیانسڕێتەوە، بێ هیچ کلیلێک. تا فۆڵدەرەکە دروست دەبێت، `404.html` لینکەکە دەنێرێت بۆ `menu-app/open/`. فایلی `.menu` دەڵێت فۆڵدەرەکە هی کام خواردنگەیە؛ دەست لە هیچ فۆڵدەرێکی تر نادرێت.

**نرخ و ناو و وێنە** لە Supabase ـن (پڕۆژەی Menu Modern) و تەنها لە پەنێلەوە دەگۆڕدرێن. `menu.json` لە هەر فۆڵدەرێکدا کۆپییەکە بۆ ئەو کاتەی Supabase کار ناکات.

هیچ وشەیەکی نهێنی و کلیلێکی نهێنی لەم ڕیپۆیەدا نییە و نابێت هەبێت. کلیلی `sb_publishable_` گشتییە.

`panel/webp.wasm` لە libwebp ـەوە هاتووە (BSD، بڕوانە `panel/webp.LICENSE.txt`).

## Offers

`offers` in a menu is a list of `{id, kind: 'cut', item, price, until, off?}` (one dish, cheaper) or `{id, kind: 'pack', items: [{id, n, s?}], price, img, color, name, until, own?}` (`own`: the owner put his own photo) (several dishes together). `js/deal.js` reads them for both the menu and the panel: the old price always comes from the menu, a finished offer or one with a missing dish is not shown. `panel/offer.js` makes the picture of a package and the story/post image on the phone. The database refuses an offer that is not cheaper (`app.check_menu`).

## Hearts and the plate

A guest double-taps a dish on the first screen (or taps the heart on a card in the list) and a heart flies to the plate at the bottom. The plate shows the last five dishes and opens a large list to show the waiter: number of each, size, total. Nothing is sent anywhere: `js/picks.js` keeps it on that phone for the same working day only. `options.likes: false` in a menu turns it off (developer part of the panel).

## A restaurant's own films and look

`options.media: '<name>'` uses `media/<name>/`: `intro-tall`/`intro-wide` (mp4 + webp), `frames-<n>/00.webp…` (with `options.frames` = n; a new set needs a new n, phones keep the old files) for the part that moves while scrolling, and `look.css`, loaded after all other styles. `options.film` is that part's title in three languages. `contact.anytime` hides the hours until the owner sets them. Without `media` the shared burger films are used. Logo, icon and share picture can be `lib/<name>`: `img/brand/<name>.svg`, `.png`, `.jpg`.
