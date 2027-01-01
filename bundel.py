#!/usr/bin/env python3
"""Maakt één los bestand van het spel: dist/kattenpoten.html

Gebruik:  python3 bundel.py

De CSS, alle js-bestanden en Three.js komen erin, dus het spel werkt ook offline.
Three.js wordt de eerste keer één keer gedownload naar vendor/ (staat niet in git).
Alleen het lettertype komt nog van internet; offline valt het terug op een gewoon lettertype.
"""
import json, os, re, subprocess, sys, time, urllib.request

os.chdir(os.path.dirname(os.path.abspath(__file__)))
THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
THREE_FILE = "vendor/three-r128.min.js"


def lees(pad, check=True):
    with open(pad, encoding="utf-8") as f:
        tekst = f.read()
    if check and "</script" in tekst.lower():
        sys.exit(f"Stop: {pad} bevat '</script', dat breekt de bundel.")
    return tekst


if not os.path.exists(THREE_FILE):
    print("Three.js downloaden (eenmalig)...")
    os.makedirs("vendor", exist_ok=True)
    with urllib.request.urlopen(THREE_URL) as r:
        data = r.read()
    with open(THREE_FILE, "wb") as f:
        f.write(data)

html = lees("index.html", check=False)

# <link rel="stylesheet" href="css/..."> -> <style>...</style>
html = re.sub(
    r'<link rel="stylesheet" href="(css/[^"]+)"\s*/?>',
    lambda m: "<style>\n" + lees(m[1]) + "</style>",
    html,
)
# <script src="js/..."> en Three.js -> <script>...</script>
def script(m):
    pad = THREE_FILE if m[1] == THREE_URL else m[1]
    return "<script>\n" + lees(pad) + "\n</script>"

html = re.sub(
    r'<script src="(js/[^"]+|' + re.escape(THREE_URL) + r')"></script>',
    script,
    html,
)

over = re.findall(r'(?:src|href)="((?:js|css|vendor)/[^"]+)"', html)
if over or THREE_URL in html:
    sys.exit(f"Stop: niet alles is ingevoegd: {over or THREE_URL}")

# versienummer: commit + tijd; de pagina vergelijkt het met dist/version.json (zie js/versie.js)
try:
    sha = os.environ.get("GITHUB_SHA") or subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
except Exception:
    sha = "lokaal"
versie = f"{sha[:7]}-{int(time.time())}"
html = html.replace("<head>", f'<head>\n    <script>window.KAT_VERSIE = "{versie}";</script>', 1)

os.makedirs("dist", exist_ok=True)
with open("dist/version.json", "w") as f:
    json.dump({"v": versie}, f)
with open("dist/kattenpoten.html", "w", encoding="utf-8") as f:
    f.write(html)
print(f"Klaar: dist/kattenpoten.html ({os.path.getsize('dist/kattenpoten.html') // 1024} KB), versie {versie}")
