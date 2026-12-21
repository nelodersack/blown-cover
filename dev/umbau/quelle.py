"""App-Quelltext für Werkzeuge, in Ladereihenfolge (dev/umbau/reihenfolge.json):
  from quelle import js, css, dateien   (sys.path um dev/umbau ergänzen)
  js() → aller App-JavaScript-Code der Quelldateien zusammengefügt, css() → alles CSS, dateien('js') → ['js/01-…', …]
Als Skript: python3 dev/umbau/quelle.py js|css  gibt den Text aus.
(Die Website lädt die gebündelten Dateien build/app.js und build/app.css, siehe buendeln.py.)"""
import os, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def dateien(art): return json.load(open(os.path.join(ROOT, 'dev', 'umbau', 'reihenfolge.json'), encoding='utf-8'))[art]
def _lies(art): return '\n'.join(open(os.path.join(ROOT, f), encoding='utf-8').read() for f in dateien(art))
def js(): return _lies('js')
def css(): return _lies('css')
if __name__ == '__main__':
    sys.stdout.write(js() if sys.argv[1:] == ['js'] else css())
