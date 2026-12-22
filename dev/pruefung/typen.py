"""Typprüfung des App-Codes ohne Build (KONZEPT_Umbau Schritt 6): tsc --checkJs über build/app.js.
Aufruf: python3 dev/pruefung/typen.py [--alle]   (TypeScript: cd dev/pruefung && npm i --no-save typescript@5)
Gibt je Fehler die Quelldatei (js/…) mit Zeile und den Code-Ausschnitt aus. Ohne --alle werden die häufigen, meist harmlosen
Klassen ausgeblendet (TS2339 Eigenschaft unbekannt – v. a. DOM-Elemente/dynamische Objekte, TS2362/2363 Rechnen mit Datum)."""
import os, re, sys, subprocess, json
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
if not os.path.isdir(os.path.join(D, 'node_modules', 'typescript')):
    subprocess.run('npm i --no-save --silent typescript@5', shell=True, cwd=D)
out = subprocess.run(['npx', 'tsc', '-p', 'tsconfig.json'], cwd=D, capture_output=True, text=True).stdout
app = open(os.path.join(ROOT, 'build', 'app.js'), encoding='utf-8').read().split('\n')
# Bündelzeile -> Quelldatei + Zeile (Trennzeilen „// ===== js/… =====“)
src = {}; f = None; n = 0
for i, l in enumerate(app, 1):
    m = re.match(r'// ===== (js/[^ ]+) =====', l)
    if m: f, n = m.group(1), 0; continue
    n += 1; src[i] = (f, n)
skip = set() if '--alle' in sys.argv else {'TS2339', 'TS2362', 'TS2363'}
errs = re.findall(r'build/app\.js\((\d+),(\d+)\): error (TS\d+): (.*?)(?=\n\S|\Z)', out, re.S)
zahl = {}
for ln, col, code, msg in errs:
    zahl[code] = zahl.get(code, 0) + 1
    if code in skip: continue
    ln, col = int(ln), int(col); f, n = src.get(ln, ('?', ln)); z = app[ln - 1]
    print(f'{f}:{n}  {code}  {" ".join(msg.split())[:200]}\n    …{z[max(0, col - 70):col + 90]}…\n')
print('Anzahl je Fehlerklasse:', json.dumps(dict(sorted(zahl.items(), key=lambda x: -x[1]))))
