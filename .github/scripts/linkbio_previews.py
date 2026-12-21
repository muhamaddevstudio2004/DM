"""Makes one small page per Link Bio user (devmuhamad.com/<username>/) so WhatsApp, Telegram,
Instagram and others show the person's photo and name when the link is shared.
The page opens the real Link Bio page straight away. Runs from .github/workflows/linkbio-previews.yml."""
import html, json, os, re, shutil, sys, urllib.request

URL = "https://vvdqshbgngebqwwyuqpj.supabase.co/rest/v1/rpc/preview_profiles"
KEY = "sb_publishable_zGoR1CASdHr0w3FA0ugrsA_3c5EyjGN"  # public key, same one the website uses
SITE = "https://devmuhamad.com"
MANIFEST = "Linkbio/previews.json"
MARK = "<!-- linkbio-preview -->"
NAME_OK = re.compile(r"^[A-Za-z0-9]{3,30}$")


def fetch():
    req = urllib.request.Request(URL, data=b"{}", method="POST",
                                 headers={"apikey": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    if not isinstance(data, list):
        raise SystemExit("unexpected answer, nothing changed")
    return data


def page(p):
    u = p["username"]
    name = (p.get("display_name") or u).strip()
    desc = " · ".join(x.strip() for x in (p.get("headline"), p.get("bio")) if x and x.strip()) or "Links, photos and contact for " + name
    desc = re.sub(r"\s+", " ", desc)[:200]
    img = p.get("avatar_url") or ""
    if not img.startswith("https://"):
        img = SITE + "/icon-512.png"
    e = lambda s: html.escape(s, quote=True)
    go = "/Linkbio/#" + u
    return f"""<!DOCTYPE html>
{MARK}
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(name)} (@{e(u)})</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}/{u}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="DevMuhamad Link Bio">
<meta property="og:title" content="{e(name)} (@{e(u)})">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}/{u}">
<meta property="og:image" content="{e(img)}">
<meta property="og:image:alt" content="{e(name)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="{e(name)} (@{e(u)})">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{e(img)}">
<meta name="theme-color" content="#0a1124">
<meta http-equiv="refresh" content="0;url={go}">
<script>location.replace("{go}"+location.search)</script>
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a1124;color:#e5e7eb;font:16px system-ui,sans-serif}}a{{color:#8ab4ff}}</style>
</head><body><p>Opening <a href="{go}">{e(name)}</a>…</p></body></html>
"""


def main():
    people = [p for p in fetch() if NAME_OK.match(p.get("username") or "")]
    try:
        made = set(json.load(open(MANIFEST)))
    except Exception:
        made = set()
    now = set()
    for p in people:
        u = p["username"]
        own = os.path.join(u, "index.html")
        # never touch a real folder of the website
        if os.path.exists(u) and u not in made and not (os.path.exists(own) and MARK in open(own, encoding="utf-8").read()):
            print("skip (folder exists):", u)
            continue
        os.makedirs(u, exist_ok=True)
        new = page(p)
        old = open(own, encoding="utf-8").read() if os.path.exists(own) else ""
        if new != old:
            open(own, "w", encoding="utf-8").write(new)
            print("updated:", u)
        now.add(u)
    for u in sorted(made - now):
        own = os.path.join(u, "index.html")
        if os.path.isdir(u) and os.path.exists(own) and MARK in open(own, encoding="utf-8").read() and len(os.listdir(u)) == 1:
            shutil.rmtree(u)
            print("removed:", u)
    json.dump(sorted(now), open(MANIFEST, "w"), indent=0)
    print(len(now), "pages")


if __name__ == "__main__":
    sys.exit(main())
