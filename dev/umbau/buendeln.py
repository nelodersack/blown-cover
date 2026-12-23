"""Baut aus den Quelldateien css/*.css und js/*.js die zwei Dateien, die die Website wirklich lädt:
build/app.css und build/app.js (in der Reihenfolge aus dev/umbau/reihenfolge.json, mit Trennzeile je Quelldatei),
und trägt sie mit ?v=<Inhalts-Hash> in index.html ein.
Warum gebündelt: 35 Einzeldateien kosteten beim Laden messbar Zeit (21.12., CPU 4× gebremst: Startbildschirm 1,2 s statt 0,9 s);
gebündelt ist es so schnell wie die alte Einzeldatei, die Quellen bleiben aber getrennt und übersichtlich.
Aufruf nach JEDER Änderung an css/ oder js/:   python3 dev/umbau/buendeln.py
Prüfen ohne Schreiben (check.sh, Test umbau_ratsche):  python3 dev/umbau/buendeln.py --pruefen"""
import os, re, sys, json, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REI = json.load(open(os.path.join(ROOT, 'dev', 'umbau', 'reihenfolge.json'), encoding='utf-8'))
KOPF = {'css': '/* ===== {f} ===== */', 'js': '// ===== {f} ====='}

def inhalt(art):
    teile = []
    for f in REI[art]:
        t = open(os.path.join(ROOT, f), encoding='utf-8').read()
        teile.append(KOPF[art].format(f=f) + '\n' + (t if t.endswith('\n') else t + '\n'))
    return ''.join(teile)

def bauen(pruefen=False):
    ok = True; hx = {}
    for art in ('css', 'js'):
        t = inhalt(art); p = os.path.join(ROOT, 'build', 'app.' + art); hx[art] = hashlib.sha1(t.encode()).hexdigest()[:8]
        alt = open(p, encoding='utf-8').read() if os.path.exists(p) else None
        if alt != t:
            ok = False
            if not pruefen: os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(t)
    ip = os.path.join(ROOT, 'index.html'); h = open(ip, encoding='utf-8').read()
    n = re.sub(r'build/app\.(css|js)(?:\?v=[0-9a-f]*)?', lambda m: f'build/app.{m.group(1)}?v={hx[m.group(1)]}', h)
    if n != h:
        ok = False
        if not pruefen: open(ip, 'w', encoding='utf-8').write(n)
    return ok

if __name__ == '__main__':
    if '--pruefen' in sys.argv:
        ok = bauen(True); print('build/ aktuell' if ok else 'build/ veraltet: python3 dev/umbau/buendeln.py'); sys.exit(0 if ok else 1)
    bauen(); print('build/app.css, build/app.js und index.html aktualisiert')
    # Testseite probe/ lädt dasselbe Bündel: mit neuem ?v= nachziehen (dev/probe/bauen.py)
    import subprocess; subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'probe', 'bauen.py')], check=True)
