"""Copies the public content of the Haval Sponser database into HavalSponser/js/saved.js, and writes what
search engines read: title, description, structured data and sitemap, always with the owner's latest details.

The website reads that file first, so a first visit starts with the owner's own colours, prices and
videos, and the site stays complete even if the database does not answer. Only public data is read.
"""
import datetime, html, json, re, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "HavalSponser" / "js"
config = (ROOT / "config.js").read_text(encoding="utf-8")
api = re.search(r"api: '(https://[a-z0-9]+\.supabase\.co)'", config)[1]
key = re.search(r"key: '(sb_publishable_[\w-]+)'", config)[1]

site = re.search(r"site: '(https://[^']+/)'", config)[1]

data = None
if len(sys.argv) > 1:  # a file instead of the database, for trying it out
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
for attempt in range(0 if data else 4):
    try:
        request = urllib.request.Request(api + "/rest/v1/rpc/site", headers={"apikey": key})
        with urllib.request.urlopen(request, timeout=30) as answer:
            data = json.load(answer)
        break
    except Exception as error:  # noqa: BLE001 - reported below, the old file stays in place
        print(f"attempt {attempt + 1}: {error}")
        time.sleep(15 * (attempt + 1))
if not isinstance(data, dict) or not data.get("video") or not data.get("info"):
    sys.exit("the database did not answer with usable content; saved.js was left as it is")

changed = False


def write(path, text):
    global changed
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        path.write_text(text, encoding="utf-8")
        changed = True


def script(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029").replace("<", "\\u003c")


write(ROOT / "saved.js",
      "/* Written by .github/workflows/haval-sponser.yml: the latest content of the database. Do not edit by hand. */\n"
      f"HS.saved = {script(data)};\n")

# ---------- what Google, Safari and the others read ----------
info, now = data["info"], datetime.datetime.now(datetime.timezone.utc)
name, place = info["name"], [part.strip() for part in re.split("[،,]", info.get("address") or "") if part.strip()]
city, street = (place[0] if place else ""), "، ".join(place[1:])
videos, business = data["video"], data["business"]
number = lambda n: f"{n:g}"
views = lambda k: f"{k / 1000:g}M" if k >= 1000 else f"{k:g}K"
span = lambda d: views(d["hi"]) if d["lo"] == d["hi"] else f"{views(d['lo'])} تا {views(d['hi'])}"
low, high = min(d["p"] for d in videos + business), max(d["p"] for d in videos + business)

title = f"{name} | سپۆنسەری تیکتۆک" + (f" لە {city}" if city else "")
about = (f"{name}: سپۆنسەری تیکتۆک بۆ ڤیدیۆ، ڕەسم و کارەکەت" + (f" لە {city}" if city else "")
         + f". نرخ لە {number(low)} هەزار دینارەوە، تاکو {views(max(d['hi'] for d in videos + business))} بینەر بۆ هەر سپۆنسەرێک. لە واتسئاپ داوای بکە.")


def offer(title_, price, text="", ends=None):
    out = {"@type": "Offer", "itemOffered": {"@type": "Service", "name": title_, "serviceType": "TikTok sponsorship"}, "url": site}
    if text:
        out["description"] = text
    if price:
        out.update(price=number(price * 1000), priceCurrency="IQD")
    if ends:
        out["validThrough"] = ends
    return out


firm = {
    "@type": "ProfessionalService", "@id": site + "#business", "name": name,
    "alternateName": ["HavalSponser", "Haval Sponsor", "هەڤاڵ سپۆنسەر"], "url": site, "description": about,
    "image": site + "img/share.jpg", "logo": site + "img/icon-180.png", "telephone": "+" + info["phone"],
    "priceRange": f"{number(low * 1000)}-{number(high * 1000)} IQD", "currenciesAccepted": "IQD",
    "contactPoint": {"@type": "ContactPoint", "contactType": "customer service", "telephone": "+" + info["phone"], "url": f"https://wa.me/{info['phone']}", "availableLanguage": ["ckb", "ar", "en"]},
    "makesOffer": [offer(f"سپۆنسەری تیکتۆک، {span(d)} بینەر", d["p"]) for d in videos]
    + [offer(f"سپۆنسەری تیکتۆک بۆ ئیش و کار، {span(d)} بینەر", d["p"], d.get("d") or "") for d in business]
    + [offer(o["title"], o["p"], o["note"], o["ends"]) for o in data["offers"] if not o["ends"] or datetime.datetime.fromisoformat(o["ends"]) > now],
}
if city:
    firm["address"] = {"@type": "PostalAddress", "addressLocality": city, "addressCountry": "IQ", **({"streetAddress": street} if street else {})}
if info.get("geo"):
    lat, lng = info["geo"].split(",")
    firm["geo"] = {"@type": "GeoCoordinates", "latitude": lat, "longitude": lng}
if info.get("map"):
    firm["hasMap"] = info["map"]
graph = {"@context": "https://schema.org", "@graph": [
    {"@type": "WebSite", "@id": site + "#website", "name": name, "alternateName": ["HavalSponser", "HavalSponser.com"], "url": site, "inLanguage": ["ckb", "ar", "en"], "publisher": {"@id": site + "#business"}}, firm]}

e = lambda text: html.escape(text, quote=True)
head = "\n".join([
    f"<title>{e(title)}</title>",
    f'<meta name="description" content="{e(about)}">',
    '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">',
    f'<link rel="canonical" href="{site}">',
    f'<meta property="og:site_name" content="{e(name)}"><meta property="og:type" content="website"><meta property="og:locale" content="ckb_IQ"><meta property="og:url" content="{site}">'
    f'<meta property="og:title" content="HavalSponser.Com"><meta property="og:description" content="{e(about)}">'
    f'<meta property="og:image" content="{site}img/share.jpg"><meta property="og:image:width" content="800"><meta property="og:image:height" content="800"><meta name="twitter:card" content="summary">',
    f'<script type="application/ld+json">{script(graph)}</script>',
])
page = ROOT.parent / "index.html"
old = page.read_text(encoding="utf-8")
new = re.sub(r"(<!-- search:[^>]*-->\n).*?(<!-- /search -->)", lambda m: m[1] + head + "\n" + m[2], old, count=1, flags=re.S)
# the first phone's picture is asked for early: the owner's own, if there is one
hero = ((info.get("pics") or {}).get("hero") or {}).get("f") or ""
early = (f'<link rel="preload" href="{api}/storage/v1/object/public/covers/{hero}" as="image" type="image/jpeg" crossorigin fetchpriority="high">' if re.fullmatch(r"screen-hero-\d{13}\.jpg", hero)
         else '<link rel="preload" href="img/post.webp?i=13" as="image" type="image/webp" fetchpriority="high">')
new = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', lambda m: early, new, count=1)
if "<!-- /search -->" not in new:
    sys.exit("index.html has no search block")
write(page, new)

day = f"{now:%Y-%m-%d}"
sitemap = ROOT.parent / "sitemap.xml"
if changed or not sitemap.exists():
    sitemap.write_text(f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>{site}</loc><lastmod>{day}</lastmod><image:image><image:loc>{site}img/share.jpg</image:loc></image:image></url>
</urlset>
""", encoding="utf-8")
print(f"saved: {len(videos)} prices, {len(data['offers'])} offers, {len(data['works'])} videos, colour {info.get('theme')}, changed: {changed}")
