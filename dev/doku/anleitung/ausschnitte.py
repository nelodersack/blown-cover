# Schneidet die App-Screenshots für die Anleitung zu (img/<name>.jpg, 780 px breit).
# Quellen: 390x844-Screens mit DSF=3, Kartenkacheln nur mit MAP=1 (Domain tiles.openfreemap.org muss erreichbar sein).
#   1) DOKU=1 MAP=1 DSF=3 python3 dev/doku/screens.py dev/out/doku   (+ DOKU=1 MAP=1 DSF=3 python3 dev/design/ansicht.py lobby)      (eigene Szenen + Kartensymbole sym_*.png)
#   2) MAP=1 DSF=3 python3 dev/tests/<test>.py                    (landen in dev/out/, siehe QUELLE)
#   3) python3 dev/doku/anleitung/ausschnitte.py dev/out/doku dev/out
import sys, os, glob, shutil
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(D, 'img')
# Name: (Quelldatei, y von, y bis) in CSS-Pixeln des 390x844-Screens; Kommentar = woher die Datei kommt
CROP = {   # Stand 20.12. (neues Gerüst: Kopfleiste, Dock, Blätter); Screens mit DOKU=1 (ohne Testmodus-Schild)
    'hunter_ping': ('hunter_ping.png', 0, 712),           # screens.py
    'hider_karte': ('hider_karte.png', 0, 712),           # screens.py
    'hider_draussen': ('hider_draussen.png', 0, 775),     # screens.py
    'fang_melden': ('fang_melden.png', 575, 844),         # screens.py (Fang-Raster)
    'hider_panel': ('hider_panel.png', 530, 844),         # screens.py (Blatt Aufgaben)
    'hunter_bonus': ('hunter_bonus.png', 525, 844),       # screens.py (Blatt Neuer Bonus)
    'ux_fang_alarm': ('ux_fang_alarm.png', 150, 520),     # tests/ux_feinschliff.py
    'ux_lobby': ('ansicht_lobby.png', 0, 844),            # dev/design/ansicht.py lobby
    'ux_ende': ('ux_ende.png', 0, 420),                   # tests/ux_feinschliff.py
    'briefing_hider': ('briefing_hider.png', 30, 640),    # tests/briefing.py
    'radar_kontakt': ('radar_kontakt.png', 0, 560),       # tests/radar.py
    'zombie_verwandlung': ('zombie_verwandlung.png', 120, 844),  # tests/zombie.py
    'kopfgeld_lobby': ('kopfgeld_lobby.png', 85, 650),    # tests/kopfgeld.py
    'fs_hider_alarm': ('fs_hider_alarm.png', 160, 520),   # tests/fang_starten.py
}
src = sys.argv[1:] or [os.path.join(D, '..', '..', 'out')]
def find(f):
    for s in src:
        p = os.path.join(s, f)
        if os.path.exists(p): return p
for n, (f, a, b) in CROP.items():
    p = find(f)
    if not p: print('fehlt:', f); continue
    im = Image.open(p).convert('RGB'); k = im.width / 390
    im.crop((0, int(a * k), im.width, int(b * k))).resize((780, int((b - a) * 2)), Image.LANCZOS).save(os.path.join(IMG, n + '.jpg'), quality=86)
for s in src:
    for p in glob.glob(os.path.join(s, 'sym_*.png')):
        im = Image.open(p).convert('RGBA'); im.crop(im.getbbox()).save(os.path.join(IMG, os.path.basename(p)))
print('ok')
