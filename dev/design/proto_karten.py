"""Kartenbilder für den Design-Prototyp (Phase 3, 18.12.): echte Vektorkarte der App ohne jede Bedienoberfläche.
Aufruf: MAP=1 DSF=2 python3 dev/design/proto_karten.py  → dev/design/prototyp/karte_<name>.jpg + karten.json (Mitte, Zoom)
Der Prototyp rechnet Spielerpositionen selbst aus Mitte und Zoom (Web-Mercator, 256er Kacheln wie Leaflet).
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('MAP', '1'); os.environ.setdefault('DSF', '2')
from harness import app
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prototyp')
W, H = 390, 844
VIEWS = {'lobby': (47.0712, 15.4425, 15.0, 390, 844), 'spiel': (47.0712, 15.4425, 15.7, 390, 844), 'breit': (47.0714, 15.4473, 15.9, 1280, 720), 'replay': (47.0714, 15.4427, 15.35, 390, 844)}
meta = {}
with app(W, H) as (pg, ev, errs):
    ev("__T['.info']={connected:true};notify();panel()"); pg.wait_for_timeout(2500)
    pg.add_style_tag(content="body>*:not(#map){display:none!important}.leaflet-marker-pane,.leaflet-overlay-pane,.leaflet-shadow-pane,.leaflet-tooltip-pane,.leaflet-popup-pane,.leaflet-control-container{display:none!important}")
    for n, (la, lo, z, w, h) in VIEWS.items():
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(500)
        ev("map.setView([%f,%f],%f,{animate:false})" % (la, lo, z)); pg.wait_for_timeout(5000)
        pg.screenshot(path=os.path.join(D, 'karte_%s.jpg' % n), type='jpeg', quality=78)
        meta[n] = {'lat': la, 'lng': lo, 'z': z, 'w': w, 'h': h}
    print('errors:', [e for e in errs if 'tile' not in e.lower()][:5])
json.dump(meta, open(os.path.join(D, 'karten.json'), 'w'), indent=1)
print(meta)
