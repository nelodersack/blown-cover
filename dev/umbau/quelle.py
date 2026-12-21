"""App-Quelltext für Werkzeuge: liest die Einbindungen aus index.html in Ladereihenfolge.
  from quelle import js, css, dateien   (sys.path um dev/umbau ergänzen)
  js()  → aller App-JavaScript-Code zusammengefügt, css() → alles CSS, dateien('js') → ['js/01-…', …]
Als Skript: python3 dev/umbau/quelle.py js|css  gibt den Text aus."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def dateien(art):
    h = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    return re.findall(r'(?:src|href)="(%s/[^"?]+)' % art, h)
def _lies(art): return '\n'.join(open(os.path.join(ROOT, f), encoding='utf-8').read() for f in dateien(art))
def js(): return _lies('js')
def css(): return _lies('css')
if __name__ == '__main__':
    sys.stdout.write(js() if sys.argv[1:] == ['js'] else css())
