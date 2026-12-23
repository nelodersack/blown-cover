#!/usr/bin/env python3
# Baut die Testseite blowncover.app/probe/ aus der echten index.html (Manuel 23.12.):
# dieselbe App (build/app.css + build/app.js), aber mit der Ersatz-Datenbank aus den Tests (dev/memdb.js) statt Firebase,
# dazu die Probe-Leiste (dev/probe/probe.js/.css) zum Durchschalten der Spielmomente. Es entsteht kein echtes Spiel.
# Aufruf aus der Repo-Wurzel nach jedem buendeln.py: python3 dev/probe/bauen.py   (Test probe_seite prüft, ob probe/ aktuell ist)
import os, re, shutil, hashlib
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(R, 'dev', 'probe'); O = os.path.join(R, 'probe')
os.makedirs(O, exist_ok=True)
def h(p): return hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8]
for f in ('probe.js', 'probe.css'): shutil.copy(os.path.join(D, f), os.path.join(O, f))
shutil.copy(os.path.join(R, 'dev', 'memdb.js'), os.path.join(O, 'memdb.js'))
s = open(os.path.join(R, 'index.html'), encoding='utf-8').read()
# Alle relativen Adressen der App gelten weiter ab der Website-Wurzel
s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">\n<meta name="robots" content="noindex">', 1)
s = s.replace('<title>', '<title>Probe · ', 1) if '<title>' in s else s
# Firebase → Ersatz-Datenbank (memdb.js bringt auch die Anmeldung mit); vor der App: Testmodus erzwingen
s = re.sub(r'<script src="vendor/firebase-app-compat\.js"></script>',
           '<script src="probe/memdb.js?v=%s"></script>' % h(os.path.join(O, 'memdb.js')), s)
s = re.sub(r'<script src="vendor/firebase-(auth|database)-compat\.js"></script>\n?', '', s)
s = re.sub(r'(<script src="build/app\.js[^"]*"></script>)',
           '<script>if(!/test/.test(location.hash))history.replaceState(null,"",location.pathname+"#test")</script>\n\\1\n'
           '<link rel="stylesheet" href="probe/probe.css?v=%s">\n<script src="probe/probe.js?v=%s"></script>' % (h(os.path.join(O, 'probe.css')), h(os.path.join(O, 'probe.js'))), s)
assert 'probe/probe.js' in s and 'firebase-' not in s, 'index.html hat sich verändert: dev/probe/bauen.py anpassen'
open(os.path.join(O, 'index.html'), 'w', encoding='utf-8').write(s)
print('probe/ gebaut')
