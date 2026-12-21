"""Zieht Änderungen, die auf `main` noch an der alten Einzeldatei index.html gemacht wurden, in die Quelldateien css/ und js/ nach
(für die Zeit zwischen dem Umbau und seinem Livegang).
Aufruf (im Zweig umbau):  python3 dev/umbau/nachziehen.py [<von> [<bis>]]
  <von> = Stand von main, auf dem der Umbau beruht (Standard BASIS unten), <bis> = Standard origin/main.
Ablauf: holt `git diff <von> <bis> -- index.html`, ordnet jeden Abschnitt (Hunk) über die Zeilennummer der alten Datei der
Quelldatei zu, aus der diese Zeilen beim Aufteilen wurden (dev/umbau/gruppen.json), rechnet die Zeilennummern um und wendet ihn
mit `patch` an (kleine Verschiebungen durch den entfernten toten Code gleicht patch über den Kontext aus).
Danach: python3 dev/umbau/buendeln.py, Tests, CHANGELOG-Einträge von main übernehmen.
Hunks außerhalb von CSS/JS (Kopf, HTML-Gerüst) gibt das Werkzeug nur aus – die von Hand übertragen."""
import os, re, sys, json, subprocess, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASIS = 'e269bf4'   # main unmittelbar vor dem Umbau (21.12.)
von = sys.argv[1] if len(sys.argv) > 1 else BASIS; bis = sys.argv[2] if len(sys.argv) > 2 else 'origin/main'
G = json.load(open(os.path.join(ROOT, 'dev', 'umbau', 'gruppen.json'), encoding='utf-8'))
alt = subprocess.check_output(['git', 'show', f'{von}:index.html'], cwd=ROOT).decode('utf-8').split('\n')
# Zeilenkarte der alten Datei: Zeile (1-basiert) -> (Quelldatei, Zeile in der Quelldatei)
karte = {}
def abschnitte(a, b, pat, grp):
    cur, start = '(Anfang)', a; secs = []
    for i in range(a, b):
        m = re.match(pat, alt[i])
        if m: secs.append((cur, start, i)); cur, start = m.group(1), i
    secs.append((cur, start, b))
    datei = {n: f for f, ns in grp.items() for n in ns}; zeile = {}
    for n, s, e in secs:
        if s == e: continue
        f = datei[n]
        for i in range(s, e): zeile[f] = zeile.get(f, 0) + 1; karte[i + 1] = (f, zeile[f])
i_st = alt.index('<style>'); i_ste = next(i for i, l in enumerate(alt) if l.startswith('</style></head><body>'))
i_sc = alt.index('<script>'); i_sce = next(i for i, l in enumerate(alt) if l.startswith('</script></body></html>'))
abschnitte(i_st + 1, i_ste, r'^/\* §([A-Z0-9][A-Z0-9-]*)', G['css']); abschnitte(i_sc + 1, i_sce, r'^// §([A-Z0-9][A-Z0-9-]*)', G['js'])
diff = subprocess.check_output(['git', 'diff', '-U3', von, bis, '--', 'index.html'], cwd=ROOT).decode('utf-8')
hunks = re.split(r'(?m)^(?=@@ )', diff)[1:]
if not hunks: print('Keine Änderungen an index.html zwischen', von, 'und', bis); sys.exit(0)
ok = 0
for h in hunks:
    m = re.match(r'@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@', h); a = int(m.group(1)); n = int(m.group(2) or 1)
    ziel = {karte.get(z, (None,))[0] for z in range(a, a + max(n, 1))}
    if len(ziel) != 1 or None in ziel:
        print(f'!! Hunk bei alter Zeile {a} liegt außerhalb von CSS/JS oder über eine Dateigrenze – von Hand übertragen:\n{h}'); continue
    f = ziel.pop(); fz = karte[a][1]
    body = re.sub(r'^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@', lambda _: f'@@ -{fz},{n} +{fz},{m.group(4) or 1} @@', h, count=1)
    if f.endswith('.css'): body = body.replace('url(logo/', 'url(../logo/')
    p = tempfile.NamedTemporaryFile('w', suffix='.diff', delete=False, encoding='utf-8'); p.write(f'--- {f}\n+++ {f}\n' + body); p.close()
    r = subprocess.run(['patch', '-p0', '--forward', '-F3', '-i', p.name], cwd=ROOT, capture_output=True, text=True)
    print(('OK ' if r.returncode == 0 else '!! ') + f'{f} (alte Zeile {a}): ' + r.stdout.strip().replace('\n', ' | '))
    ok += r.returncode == 0
print(f'{ok} von {len(hunks)} Hunks übertragen. Danach: python3 dev/umbau/buendeln.py && sh dev/check.sh')
