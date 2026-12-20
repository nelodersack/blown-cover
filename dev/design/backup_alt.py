#!/usr/bin/env python3
# Sicherung der alten Website unter blowncover.app/alt/ (Manuel 20.12.: beim Livegang des neuen Designs die alte Version als Rückfall aufbewahren).
# Nimmt eine index.html (Standard: Stand von main vor dem Livegang, Commit feb0aff) und schreibt alt/index.html:
#  - relative Pfade (vendor/, Icons, Manifest, spielregeln.pdf) zeigen auf die Website-Wurzel;
#  - Einladungslinks zeigen auf …/alt/?c=CODE, damit Mitspieler in derselben alten Version landen;
#  - noindex, Titel mit „alte Version“.
# Die App (WebView) lädt immer die Hauptadresse; die alte Version gibt es nur im Browser. Gleiche Datenbank wie live.
import os, re, subprocess, sys
src = open(sys.argv[1], encoding='utf-8').read() if len(sys.argv) > 1 else \
    subprocess.check_output(['git', 'show', 'feb0aff:index.html']).decode('utf-8')
h = re.sub(r'(["\'])(vendor/|favicon\.png|apple-touch-icon\.png|manifest\.webmanifest|spielregeln\.pdf)', r'\1/\2', src)
a = "LINK=c=>'https://blowncover.app/'+c"
assert h.count(a) == 1, 'LINK nicht gefunden'
h = h.replace(a, "LINK=c=>location.origin+'/alt/?c='+c")
h = h.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
h = re.sub(r'<title>(.*?)</title>', r'<title>\1 – alte Version</title>', h, count=1)
assert '"vendor/' not in h
os.makedirs('alt', exist_ok=True)
open('alt/index.html', 'w', encoding='utf-8').write(h)
print('alt/index.html geschrieben,', len(h), 'Zeichen')
