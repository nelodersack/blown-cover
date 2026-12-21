"""Umbau Schritt 3 (KONZEPT_Umbau.md): teilt index.html in css/*.css und js/*.js nach dev/umbau/gruppen.json.
Einmaliges Werkzeug (danach sind die Dateien die Quelle); bleibt zur Nachvollziehbarkeit im Repo.
- Abschnitte = Zeilen ab einer §-Marke am Zeilenanfang (CSS: /* §NAME, JS: // §NAME); Gruppen müssen zusammenhängend und in
  Dateireihenfolge sein, sonst bricht das Werkzeug ab (Reihenfolge entscheidet über Kaskade bzw. Ausführung).
- Inhalt bleibt zeichengleich; einzige Änderung: relative url(...) im CSS bekommen ../ (die Dateien liegen eine Ebene tiefer).
- Prüft danach: Zusammenfügen ergibt den alten Inhalt, jede JS-Datei ist für sich gültiges JavaScript.
- Schreibt das neue Gerüst index.html mit <link>/<script src> und ?v=<Inhalts-Hash> (siehe versionen.py).
Aufruf: python3 dev/umbau/aufteilen.py"""
import os, re, json, subprocess, sys, tempfile
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
sys.path.insert(0, D)
from versionen import einbinden
G = json.load(open(os.path.join(D, 'gruppen.json'), encoding='utf-8'))
L = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read().split('\n')
i_st = L.index('<style>'); i_ste = next(i for i, l in enumerate(L) if l.startswith('</style></head><body>'))
i_sc = L.index('<script>'); i_sce = next(i for i, l in enumerate(L) if l.startswith('</script></body></html>'))
assert L[i_ste] == '</style></head><body>' and L[i_sce] == '</script></body></html>', 'Gerüst unerwartet'

def teile(lines, pat):
    """[(name, [zeilen])] ab jeder Marke; Text vor der ersten Marke als '(Anfang)'"""
    out = [['(Anfang)', []]]
    for l in lines:
        m = re.match(pat, l)
        if m: out.append([m.group(1), []])
        out[-1][1].append(l)
    return [(n, z) for n, z in out if z or n != '(Anfang)']

def gruppieren(secs, grp, art):
    order = [n for n, _ in secs]; files = {}; pos = 0
    for f, names in grp.items():
        for n in names:
            if n == '(Anfang)' and '(Anfang)' not in order: continue
            assert order[pos] == n, f'{art}: Abschnitt {order[pos]} erwartet, {n} in Gruppe {f} – Gruppen müssen der Dateireihenfolge folgen'
            files.setdefault(f, []).extend(secs[pos][1]); pos += 1
    assert pos == len(order), f'{art}: nicht zugeordnet: {order[pos:]}'
    return files

css = gruppieren(teile(L[i_st + 1:i_ste], r'^/\* §([A-Z0-9][A-Z0-9-]*)'), G['css'], 'CSS')
js = gruppieren(teile(L[i_sc + 1:i_sce], r'^// §([A-Z0-9][A-Z0-9-]*)'), G['js'], 'JS')
# Prüfung: zeichengleich
assert sum(css.values(), []) == L[i_st + 1:i_ste] and sum(js.values(), []) == L[i_sc + 1:i_sce]
url = lambda t: re.sub(r'url\((?![#"\']?(?:data:|https?:|/|#|\.\./))(["\']?)', r'url(\1../', t)
for f, z in list(css.items()) + list(js.items()):
    p = os.path.join(ROOT, f); os.makedirs(os.path.dirname(p), exist_ok=True)
    t = '\n'.join(z) + '\n'
    open(p, 'w', encoding='utf-8').write(url(t) if f.endswith('.css') else t)
# jede JS-Datei für sich gültig
for f in js:
    r = subprocess.run(['node', '--check', os.path.join(ROOT, f)], capture_output=True, text=True)
    assert r.returncode == 0, f + ': ' + r.stderr
head = L[:i_st] + ['<!--CSS-->', '</head><body>'] + L[i_ste + 1:i_sc] + ['<!--JS-->', '</body></html>']
h = '\n'.join(head).replace('<!--CSS-->', '\n'.join(f'<link rel="stylesheet" href="{f}">' for f in css)).replace(
    '<!--JS-->', '\n'.join(f'<script src="{f}"></script>' for f in js))
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(h)
einbinden()
print(f'{len(css)} CSS-Dateien, {len(js)} JS-Dateien; index.html {len(h.splitlines())} Zeilen')
