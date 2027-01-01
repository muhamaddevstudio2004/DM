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

`options.look: 'grill'` gives the restaurant style (`css/grill.css`, its QR card and posters); without it the fast food style is used. The developer chooses it when creating a place and can change it later under «ستایل و ڤیدیۆ».

Own films are uploaded in the panel (`panel/film.js`), which makes them small on the phone first: `options.intro: '<restaurant id>/<film id>'` is the first screen (`films` bucket `.mp4`, poster `p.webp` in the `menu` bucket), `options.scroll` with `options.frames` = n is the part that moves while scrolling (`00.webp…` in the `menu` bucket). Only the developer can add or remove them. `options.film` is that part's title in three languages.

First screen: the film starts from `js/page.js`, before the prices and photos, unless the line is slow (then `js/preload.js` starts it after the dishes). Keep first films light: 540×960, under about 900 kbit/s and 1.3 MB, with `moov` first. iPhones do not start a heavier one until much of it has arrived. `panel/film.js` makes every upload so, whatever its size. The logo shows only when it has fully arrived. The name and the three buttons wait for their own two fonts (preloaded in the folder's `index.html`) and come in together, so letters never change while someone looks. After 3 seconds without fonts the phone's own font is used until the first screen closes.

`options.media: '<name>'` uses films kept in this repo: `media/<name>/` with `intro-tall`/`intro-wide` (mp4 + webp) and `frames-<n>/00.webp…` (a new set needs a new n, phones keep the old files). Without any of these the shared films of the style are used. `contact.anytime` hides the hours until the owner sets them. Logo, icon and share picture can be `lib/<name>`: `img/brand/<name>.svg`, `.png`, `.jpg`.
