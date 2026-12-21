"""Setzt in index.html hinter jede eigene Einbindung (css/…, js/…) ?v=<8 Zeichen Inhalts-Hash>, damit Handy und App nach einem
Update nie alte und neue Teile mischen (GitHub Pages lässt Dateien ~10 Min im Zwischenspeicher).
Aufruf nach JEDER Änderung an css/ oder js/:  python3 dev/umbau/versionen.py
sh dev/check.sh bricht ab, wenn ein Hash nicht mehr stimmt (python3 dev/umbau/versionen.py --pruefen)."""
import os, re, sys, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAT = re.compile(r'((?:href|src)=")((?:css|js)/[^"?]+)(?:\?v=[0-9a-f]*)?(")')
h8 = lambda f: hashlib.sha1(open(os.path.join(ROOT, f), 'rb').read()).hexdigest()[:8]

def einbinden(pruefen=False):
    p = os.path.join(ROOT, 'index.html'); t = open(p, encoding='utf-8').read()
    n = PAT.sub(lambda m: f'{m.group(1)}{m.group(2)}?v={h8(m.group(2))}{m.group(3)}', t)
    if pruefen:
        return n == t
    if n != t: open(p, 'w', encoding='utf-8').write(n)
    return True

if __name__ == '__main__':
    if '--pruefen' in sys.argv:
        ok = einbinden(True)
        print('Versionen aktuell' if ok else 'Versionen veraltet: python3 dev/umbau/versionen.py ausführen'); sys.exit(0 if ok else 1)
    einbinden(); print('Versionen gesetzt')
