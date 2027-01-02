"""Writes the folder of every sponsor website: /HavalSponser/, /HamaSponser/ and so on.

The websites share one engine in /sponser/. What differs comes from the database, where each owner keeps his own
content, and ends up in two small files here: site.js (the latest content, so that a first visit starts with it and the
page stays complete even if the database does not answer) and index.html (what search engines and WhatsApp read).
A website that the developer made in his room gets its folder on the next run; a stopped one says so; a removed one goes.
Only public data is read.
"""
import datetime, html, io, json, re, shutil, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / "sponser"
PAGE = (Path(__file__).resolve().parent / "sponser" / "page.html").read_text(encoding="utf-8")
HOST, FIRST, MARK = "https://devmuhamad.com/", "HavalSponser", "/* sponser website."
# a name and the word, however its owner writes it: Sponser, Sponsor, Sponsar...
SLUG = re.compile(r"(?i)(?=.{6,30}$)(?:[a-z0-9]{2,}spon[sc][aeiou]{0,2}r[a-z0-9]*|[a-z0-9]spon[sc][aeiou]{0,2}r[a-z0-9]+|spon[sc][aeiou]{0,2}r[a-z0-9]{2,})")
config = (ENGINE / "js" / "config.js").read_text(encoding="utf-8")
api = re.search(r"api: '(https://[a-z0-9]+\.supabase\.co)'", config)[1]
key = re.search(r"key: '(sb_publishable_[\w-]+)'", config)[1]
version = re.search(r"start\.js\?v=(\d+)", PAGE)[1]
now = datetime.datetime.now(datetime.timezone.utc)
changed = []


def ask(name, **values):
    if len(sys.argv) > 1:  # a folder with answers instead of the database, for trying it out
        return json.loads((Path(sys.argv[1]) / f"{values.get('s', name)}.json").read_text(encoding="utf-8"))
    for attempt in range(4):
        try:
            request = urllib.request.Request(f"{api}/rest/v1/rpc/{name}?{urllib.parse.urlencode(values)}", headers={"apikey": key})
            with urllib.request.urlopen(request, timeout=30) as answer:
                return json.load(answer)
        except Exception as error:  # noqa: BLE001 - reported below, the old files stay in place
            print(f"{name} {values} attempt {attempt + 1}: {error}")
            time.sleep(15 * (attempt + 1))
    return None


def write(path, text):
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        changed.append(str(path.relative_to(ROOT)))


def script(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029").replace("<", "\\u003c")


e = lambda text: html.escape(text, quote=True)
number = lambda n: f"{n:g}"
views = lambda k: f"{k / 1000:g}M" if k >= 1000 else f"{k:g}K"
span = lambda d: views(d["hi"]) if d["lo"] == d["hi"] else f"{views(d['lo'])} تا {views(d['hi'])}"
stored = lambda f: f"{api}/storage/v1/object/public/covers/{f}"


def picture(slug, info):
    """The small square picture beside a shared link, and the icon on a phone's home screen: the logo, or else the middle of
    the picture on the first phone. Smaller than 300 pixels on purpose, because WhatsApp then shows it small, next to the title."""
    brand, hero = info.get("brand") or {}, ((info.get("pics") or {}).get("hero") or {}).get("f")
    source = brand.get("logo") or hero or brand.get("icon")
    folder = ROOT / slug / "img"
    if not source or not re.fullmatch(r"[A-Za-z0-9]{6,30}/[a-z-]+-\d{13}\.jpg", source):
        return ""
    name = f"link-{source[-17:-4]}.jpg"
    if not (folder / name).exists():
        try:
            from PIL import Image, ImageOps
            with urllib.request.urlopen(stored(source), timeout=30) as answer:
                shot = Image.open(io.BytesIO(answer.read(8_000_000))).convert("RGB")
            folder.mkdir(parents=True, exist_ok=True)
            ImageOps.fit(shot, (296, 296), Image.LANCZOS).save(folder / name, quality=90)
            changed.append(f"{slug}/img/{name}")
        except Exception as error:  # noqa: BLE001 - the website is complete without it, and the next run tries again
            print(f"{slug}: no link picture, {error}")
            return stored(brand["icon"]) if brand.get("icon") else ""
    for old in folder.glob("link-*.jpg"):
        if old.name != name:
            old.unlink()
    return f"{HOST}{slug}/img/{name}"


def page(**parts):
    out = PAGE
    for k, v in parts.items():
        out = out.replace("{{" + k + "}}", v)
    left = re.search(r"\{\{\w+\}\}", out)
    if left:
        sys.exit(f"nothing was written for {left[0]}")
    return out


def quiet(title, scripts):  # not for search engines: a stopped website, or the door for one that has no folder yet
    return page(search=f'<title>{e(title)}</title>\n<meta name="robots" content="noindex">', icons="", preload="", scripts=scripts, first="", name="", top="", at="", low="", unit="", fw=" hidden", face="/sponser/img/tiktok.webp")


def icons_of(folder, source):
    """Two square PNG pictures for the home screen, from the picture beside the link. Without one: the general icon."""
    if source and source.exists():
        try:
            from PIL import Image
            shot = Image.open(source).convert("RGB")
            made = []
            for size in (192, 512):
                name = f"icon-{size}-{re.sub(r'[^0-9]', '', source.stem) or 1}.png"
                if not (folder / name).exists():
                    folder.mkdir(exist_ok=True)
                    shot.resize((size, size), Image.LANCZOS).save(folder / name, optimize=True)
                    changed.append(str((folder / name).relative_to(ROOT)))
                made.append(name)
            for old in folder.glob("icon-*.png"):
                if old.name not in made:
                    old.unlink()
            return [f"/{folder.relative_to(ROOT).as_posix()}/{name}" for name in made]
        except Exception as error:  # noqa: BLE001 - the panel works without them
            print(f"{folder}: no icons, {error}")
    return ["/icon-192.png", "/icon-512.png"]


def app(slug, data, room=False):
    """The panel's own page, /Name/panel/, and the developer's, /sponser/room/. It is made to be put on the home screen of a phone,
    where it opens straight in the panel. Search engines are told to leave it, and the password is still asked by the database."""
    folder, info = (ENGINE / "room") if room else (ROOT / slug / "panel"), data["info"]
    path = "/" + folder.relative_to(ROOT).as_posix() + "/"
    name = "ژووری گەشەپێدەر" if room else f"پەنێڵی {info['name']}"
    light = info.get("theme") in ("light", "emerald", "pearl") and not room
    small, large = ["/icon-192.png", "/icon-512.png"] if room else icons_of(folder, ROOT / slug / "img" / "icon-180.png" if slug == FIRST else next(iter(sorted((ROOT / slug / "img").glob("link-*.jpg"), reverse=True)), None))
    ground = "#f4f5f9" if light else "#0a0b12"
    write(folder / "app.webmanifest", json.dumps({
        "id": path, "name": name, "short_name": "ژوورەکەم" if room else "پەنێڵ", "start_url": path, "scope": "/" if room else f"/{slug}/", "display": "standalone", "lang": "ckb", "dir": "rtl",
        "background_color": ground, "theme_color": ground, "icons": [{"src": small, "sizes": "192x192", "type": "image/png"}, {"src": large, "sizes": "512x512", "type": "image/png"}]}, ensure_ascii=False, indent=1) + "\n")
    head = (f'<title>{e(name)}</title>\n<meta name="robots" content="noindex">\n<link rel="manifest" href="{path}app.webmanifest">\n'
            f'<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="{"default" if light else "black-translucent"}">')
    icons = f'<link rel="icon" href="{small}" type="image/png">\n<link rel="apple-touch-icon" href="{small}">\n<meta name="apple-mobile-web-app-title" content="{"ژوورەکەم" if room else "پەنێڵ"}">'
    write(folder / "index.html", site(slug, data, head, icons).replace('<html lang="ckb" dir="rtl">', f'<html lang="ckb" dir="rtl" data-app="{"room" if room else "panel"}">'))


def site(slug, data, head="", marks=""):
    """index.html of one website"""
    url, info, brand = HOST + slug + "/", data["info"], data["info"].get("brand") or {}
    home, name = slug == FIRST, info["name"]
    place = [part.strip() for part in re.split("[،,]", info.get("address") or "") if part.strip()]
    city, street = (place[0] if place else ""), "، ".join(place[1:])
    videos, business = data["video"], data["business"]
    low, high, most = min(d["p"] for d in videos + business), max(d["p"] for d in videos + business), max(d["hi"] for d in videos + business)
    title = f"{name} | سپۆنسەری تیکتۆک" + (f" لە {city}" if city else "")
    about = (f"{name}: سپۆنسەری تیکتۆک بۆ ڤیدیۆ، ڕەسم و کارەکەت" + (f" لە {city}" if city else "")
             + f". نرخ لە {number(low)} هەزار دینارەوە، تاکو {views(most)} بینەر بۆ هەر سپۆنسەرێک. لە واتسئاپ داوای بکە.")
    share = url + "img/share.jpg" if home else picture(slug, info)
    icon = url + "img/icon-180.png" if home else share
    wide = 800 if home else 296
    other = ["HavalSponser", "Haval Sponsor", "هەڤاڵ سپۆنسەر"] if home else [slug]

    def offer(title_, price, text="", ends=None):
        out = {"@type": "Offer", "itemOffered": {"@type": "Service", "name": title_, "serviceType": "TikTok sponsorship"}, "url": url}
        if text:
            out["description"] = text
        if price:
            out.update(price=number(price * 1000), priceCurrency="IQD")
        if ends:
            out["validThrough"] = ends
        return out

    firm = {
        "@type": "ProfessionalService", "@id": url + "#business", "name": name, "alternateName": other, "url": url, "description": about,
        **({"image": share} if share else {}), **({"logo": icon} if icon else {}), "telephone": "+" + info["phone"],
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
    if info.get("tiktok"):
        firm["sameAs"] = ["https://www.tiktok.com/@" + info["tiktok"]]
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebSite", "@id": url + "#website", "name": name, "alternateName": ["HavalSponser", "HavalSponser.com"] if home else other, "url": url, "inLanguage": ["ckb", "ar", "en"], "publisher": {"@id": url + "#business"}}, firm]}
    search = "\n".join([
        f"<title>{e(title)}</title>", f'<meta name="description" content="{e(about)}">',
        '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">', f'<link rel="canonical" href="{url}">',
        f'<meta property="og:site_name" content="{e(name)}"><meta property="og:type" content="website"><meta property="og:locale" content="ckb_IQ"><meta property="og:url" content="{url}">'
        f'<meta property="og:title" content="{slug}.Com"><meta property="og:description" content="{e(about)}">'
        + (f'<meta property="og:image" content="{share}"><meta property="og:image:width" content="{wide}"><meta property="og:image:height" content="{wide}">' if share else "")
        + f'<meta name="twitter:card" content="summary">',
        f'<script type="application/ld+json">{script(graph)}</script>'])
    # the first phone's picture is asked for early: the owner's own, if there is one
    hero = ((info.get("pics") or {}).get("hero") or {}).get("f") or (not home and brand.get("post")) or ""
    early = (f'<link rel="preload" href="{stored(hero)}" as="image" type="image/jpeg" crossorigin fetchpriority="high">' if re.fullmatch(r"([A-Za-z0-9]{6,30}/)?[a-z-]+-\d{13}\.jpg", hero)
             else f'<link rel="preload" href="{f"/{slug}/img/post.webp?i=13" if home else "/sponser/img/plain.webp?i=1"}" as="image" type="image/webp" fetchpriority="high">')
    face = f"/{slug}/img/face.webp" if home else share.replace(HOST, "/") if share else "data:,"
    icons = "\n".join(([f'<link rel="icon" href="/{slug}/img/icon.svg" type="image/svg+xml">'] if home else [f'<link rel="icon" href="{icon.replace(HOST, "/")}" type="image/jpeg">'] if icon else [])
                      + ([f'<link rel="apple-touch-icon" href="{icon.replace(HOST, "/")}">'] if icon else []) + [f'<meta name="apple-mobile-web-app-title" content="{e(name)}">'])
    top = info.get("reach") or most * 1000
    out = page(search=head or search, icons=marks or icons, preload=f'<link rel="preload" href="/{slug}/site.js?v={version}" as="script">\n{early}', scripts=f'<script src="/{slug}/site.js?v={version}"></script>\n',
                first=f'<script defer src="/{slug}/first.js?v={version}"></script>\n' if home else "", name=e(name), face=face, at=e("@" + info["tiktok"]) if info.get("tiktok") else "",
                low=number(info.get("low") or low), unit="هەزار", fw="" if data["works"] else " hidden",
                top=f"{top / 1e6:.3g}M" if top >= 1e6 else f"{round(top / 1000)}K")
    # the owner's own words are there from the first moment, not only after the scripts have run
    for k, t in {"k": "h0k", "h": "h0", "s": "s1", "p": "s2", "c": "see", "w": "f2", "a": "tabA", "b": "tabB"}.items():
        mine = ((info.get("tabs") or {}).get("ku") or {}).get(k)
        if mine:
            out = re.sub(f'(data-t="{t}"[^>]*>)[^<]*', lambda m: m[1] + e(mine), out, count=1)
    what = ((info.get("tabs") or {}).get("ku") or {}).get("v")
    if what:
        out = re.sub(r'(id="what">)[^<]*', lambda m: m[1] + e(what), out, count=1)
    return out


def sitemap(urls):
    day = f"{now:%Y-%m-%d}"
    rows = "\n".join(f"  <url><loc>{u}</loc><lastmod>{day}</lastmod>{f'<image:image><image:loc>{i}</image:loc></image:image>' if i else ''}</url>" for u, i in urls)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n{rows}\n</urlset>\n'


every = ask("slugs")
if not isinstance(every, list) or FIRST not in [w.get("slug") for w in every]:
    sys.exit("the database did not answer with the list of websites; everything was left as it is")
write(ENGINE / "index.html", quiet("سپۆنسەری تیکتۆک", ""))
open_ones, failed = [], 0
for w in every:
    slug = w["slug"]
    folder = ROOT / slug
    if not SLUG.fullmatch(slug) or (folder.exists() and not (folder / "site.js").exists() and slug != FIRST):
        print(f"{slug}: this folder belongs to something else, left alone")
        continue
    data = ask("site", s=slug)
    if not isinstance(data, dict):
        failed += 1
        continue
    before = len(changed)
    if data.get("off"):
        write(folder / "site.js", f'{MARK} Stopped for now. */\nHS.slug = {script(slug)};\n')
        write(folder / "index.html", quiet(slug, f'<script src="/{slug}/site.js?v={version}"></script>\n').replace('<html lang="ckb" dir="rtl">', '<html lang="ckb" dir="rtl" class="boot">'))
        (folder / "sitemap.xml").unlink(missing_ok=True)
        print(f"{slug}: stopped")
        continue
    if not data.get("video") or not data.get("business") or not data.get("info"):
        failed += 1
        print(f"{slug}: the answer was not complete, left as it is")
        continue
    write(folder / "site.js", f"{MARK} Written by .github/workflows/haval-sponser.yml from the database. Do not edit by hand. */\nHS.slug = {script(slug)};\nHS.site = {script(HOST + slug + '/')};\nHS.saved = {script(data)};\n")
    write(folder / "index.html", site(slug, data))
    app(slug, data)
    if slug == FIRST:
        app(slug, data, room=True)
    brand = data["info"].get("brand") or {}
    shown = f"{HOST}{slug}/img/share.jpg" if slug == FIRST else stored(brand["share"]) if brand.get("share") else ""
    if len(changed) > before or not (folder / "sitemap.xml").exists():
        write(folder / "sitemap.xml", sitemap([(f"{HOST}{slug}/", shown)]))
    open_ones.append((f"{HOST}{slug}/", shown, slug))
    print(f"{slug}: {len(data['video'])} prices, {len(data['offers'])} offers, {len(data['works'])} videos, colour {data['info'].get('theme')}, changed: {len(changed) > before}")

# a folder that this script made for a website that no longer exists
known = {w["slug"].lower() for w in every}
for f in ROOT.glob("*/site.js"):
    if f.parent.name.lower() not in known and SLUG.fullmatch(f.parent.name) and f.parent.name != FIRST and f.read_text(encoding="utf-8").startswith(MARK):
        shutil.rmtree(f.parent)
        changed.append(f.parent.name + " removed")
if changed or not (ENGINE / "sitemap.xml").exists():
    old = (ENGINE / "sitemap.xml").read_text(encoding="utf-8") if (ENGINE / "sitemap.xml").exists() else ""
    if not failed and (sorted(re.findall(r"<loc>([^<]+)</loc>", old)) != sorted(u for u, _, _ in open_ones) or changed):
        write(ENGINE / "sitemap.xml", sitemap([(u, i) for u, i, _ in open_ones]))
print("changed:", ", ".join(changed) or "nothing")
