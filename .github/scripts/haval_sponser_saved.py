"""Copies the public content of the Haval Sponser database into HavalSponser/js/saved.js.

The website reads that file first, so a first visit starts with the owner's own colours, prices and
videos, and the site stays complete even if the database does not answer. Only public data is read.
"""
import json, re, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "HavalSponser" / "js"
config = (ROOT / "config.js").read_text(encoding="utf-8")
api = re.search(r"api: '(https://[a-z0-9]+\.supabase\.co)'", config)[1]
key = re.search(r"key: '(sb_publishable_[\w-]+)'", config)[1]

data = None
for attempt in range(4):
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

body = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
(ROOT / "saved.js").write_text(
    "/* Written by .github/workflows/haval-sponser.yml: the latest content of the database. Do not edit by hand. */\n"
    f"HS.saved = {body};\n", encoding="utf-8")
print(f"saved: {len(data['video'])} prices, {len(data['offers'])} offers, {len(data['works'])} videos, colour {data['info'].get('theme')}")
