# Test „Ratsche“ (KONZEPT_Umbau.md, Schritt 4; Skill godfile-ratchet-split): verhindert, dass der Code wieder zusammenwächst
# oder Namen sich gegenseitig überschreiben (so passiert mit stEnd am 19.12. und rpSave seit November).
#   - index.html bleibt ein Gerüst: kein eingebettetes Skript/CSS, höchstens GRENZE_HTML Zeilen
#   - jede Quelldatei unter GRENZE_KB; jede Datei in css/ und js/ steht in dev/umbau/reihenfolge.json und umgekehrt
#   - kein globaler Name (function/const/let/var/class) ist zweimal definiert (dev/umbau/analyse.js, acorn)
#   - build/app.css + build/app.js passen zu den Quellen, index.html lädt genau sie mit aktuellem ?v= (dev/umbau/buendeln.py)
import os, re, sys, json, subprocess
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); U = os.path.join(ROOT, 'dev', 'umbau')
sys.path.insert(0, U)
from quelle import dateien
from buendeln import bauen
GRENZE_HTML, GRENZE_KB = 90, 120
h = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
n = len(h.splitlines()); print('index.html', n, 'Zeilen')
assert n <= GRENZE_HTML, f'index.html hat {n} Zeilen (Grenze {GRENZE_HTML}) – neuer Code gehört in css/ bzw. js/'
assert '<style' not in h, 'eingebettetes CSS in index.html'
assert not [s for s in re.findall(r'<script>(.*?)</script>', h, re.S) if s.strip()], 'eingebettetes Skript in index.html'
for art in ('css', 'js'):
    ein = dateien(art); da = sorted(f'{art}/{f}' for f in os.listdir(os.path.join(ROOT, art)))
    assert sorted(ein) == da, f'{art}: in reihenfolge.json {ein} ≠ vorhanden {da}'
    assert f'build/app.{art}?v=' in h, f'index.html lädt build/app.{art} nicht'
    for f in ein:
        kb = os.path.getsize(os.path.join(ROOT, f)) / 1024
        assert kb <= GRENZE_KB, f'{f} hat {kb:.0f} KB (Grenze {GRENZE_KB}) – aufteilen'
assert bauen(True), 'build/ veraltet: python3 dev/umbau/buendeln.py'
assert not re.search(r'(?:src|href)="(?:css|js)/', h), 'index.html lädt Quelldateien statt build/'
if not os.path.isdir(os.path.join(U, 'node_modules', 'acorn-walk')):
    subprocess.run('npm i --no-save --silent acorn acorn-walk', shell=True, cwd=U, capture_output=True)
out = os.path.join(ROOT, 'dev', 'out'); os.makedirs(out, exist_ok=True)
r = subprocess.run(['node', os.path.join(U, 'analyse.js'), '--json', os.path.join(out, 'umbau_analyse.json')], capture_output=True, text=True)
print(r.stdout.split('\n')[0]); assert r.returncode == 0, r.stderr
A = json.load(open(os.path.join(out, 'umbau_analyse.json'), encoding='utf-8'))
assert not A['doppelt'], 'doppelt definierte globale Namen: ' + json.dumps(A['doppelt'], ensure_ascii=False)
assert not A['ladereihenfolge'], 'Code ruft beim Laden eine function aus einer späteren Datei: ' + json.dumps(A['ladereihenfolge'], ensure_ascii=False)
print('errors: []')
