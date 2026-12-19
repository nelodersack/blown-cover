#!/usr/bin/env python3
# Vorschau des Zweigs `design` unter blowncover.app/design/ (Manuel 19.12.: allein mit #test testen, Live-App bleibt unverändert).
# Nimmt index.html aus dem Zweig `design` (oder eine Datei als Argument) und schreibt design/index.html:
#  - relative Pfade (vendor/, Icons, Manifest, spielregeln.pdf) zeigen auf die Website-Wurzel, die Dateien sind dieselben;
#  - Einladungslinks zeigen auf die Vorschau (…/design/?c=CODE), damit Mitspieler nicht in der alten App landen;
#  - noindex, Titel mit „Vorschau“.
# Aufruf auf `main`: python3 dev/design/vorschau.py [datei]  → danach design/index.html committen.
# Die Vorschau nutzt dieselbe Datenbank wie die Live-App: neue DB-Regeln vorher hochladen.
import os, re, subprocess, sys
src = open(sys.argv[1], encoding='utf-8').read() if len(sys.argv) > 1 else \
    subprocess.check_output(['git', 'show', 'origin/design:index.html']).decode('utf-8')
h = src
n0 = h.count('"vendor/')
h = re.sub(r'(["\'])(vendor/(?!qrcode\.js)|favicon\.png|apple-touch-icon\.png|manifest\.webmanifest|spielregeln\.pdf)', r'\1/\2', h)
a = "LINK=c=>'https://blowncover.app/'+c"
assert h.count(a) == 1, 'LINK nicht gefunden'
h = h.replace(a, "LINK=c=>location.origin+'/design/?c='+c")
h = h.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
h = re.sub(r'<title>(.*?)</title>', r'<title>\1 – Vorschau</title>', h, count=1)
assert n0 > 0 and '"vendor/' not in h.replace("'vendor/qrcode.js'",'')
# vendor/qrcode.js gibt es nur auf `design` (Einladen mit QR, 19.12.): bleibt relativ → design/vendor/qrcode.js, wird mitkopiert
os.makedirs('design/vendor', exist_ok=True)
q = subprocess.run(['git', 'show', 'origin/design:vendor/qrcode.js'], capture_output=True).stdout
if q: open('design/vendor/qrcode.js', 'wb').write(q)
os.makedirs('design', exist_ok=True)
open('design/index.html', 'w', encoding='utf-8').write(h)
print('design/index.html geschrieben,', len(h), 'Zeichen')
