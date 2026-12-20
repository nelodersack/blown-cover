#!/usr/bin/env python3
# Erzeugt die fertigen Logo-Dateien für Website/App (Manuels Wahl 20.12.):
#   logo/gestapelt-dunkel.svg, logo/gestapelt-hell.svg (BLOWN / COVER, Agent exakt in Schriftzughöhe, Spur unter COVER)
#   logo/kopfleiste.svg (K2a: Schriftzug, Kopf mit Augenschlitz dahinter, Schatten läuft unter die Knöpfe; Manuel 20.12.)
#   logo/symbol-rot.svg (App), logo/symbol-dunkel.svg (Browser-Tab)
#   PNG: favicon.png (dunkel), apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png (rot)
# Aufruf aus der Repo-Wurzel: python3 dev/logo/assets.py
import os, re, sys, subprocess
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(R, 'dev', 'logo', 'konzepte', 'i')); sys.path.insert(0, os.path.join(R, 'dev', 'logo', 'konzepte', 'j'))
import bau as B, kopf as K
RED, BG, FG = B.RED, B.BG, B.FG
O = os.path.join(R, 'logo'); os.makedirs(O, exist_ok=True)
def nobg(s):   # Hintergrundfläche entfernen (transparent)
    return re.sub(r'<rect width="[^"]*" height="[^"]*" fill="[^"]*"/>', '', s, count=1)
def w(n, s): open(os.path.join(O, n), 'w').write(s); return os.path.join(O, n)
w('gestapelt-dunkel.svg', nobg(B.stacked(0, True, exakt=True)))
w('gestapelt-hell.svg', nobg(B.stacked(0, False, exakt=True)))
# Kopfleiste: Leiste weglassen, Schatten etwas heller als die Leiste (#1e2125), Ausblendung zum Schriftzug hin bleibt
k = K.leiste('k2a')
k = k.replace('<rect width="370" height="52" rx="14" fill="#1e2125"/>', '')
m = re.search(r'<g clip-path="url\(#bar\)">(.*)</g></svg>', k, re.S)
body = m.group(1)
# Breite: Ende des Schattens bestimmen (Schriftzug + Kopf), Höhe 52
k2 = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 52" width="330" height="52">{body}</svg>\n'
w('kopfleiste.svg', k2)
def sym(bg, col, akte, rx):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">' + (f'<defs><clipPath id="k"><rect width="256" height="256" rx="{rx}"/></clipPath></defs><g clip-path="url(#k)">' if rx else '<g>') +
            f'<rect width="256" height="256" fill="{bg}"/><g transform="translate(118 150) scale({580/B.AH:.4f}) rotate(5) translate({-(B.AX+B.AW*.6):.1f} {-(B.AY+B.AH*.24):.1f})">{B.figur(col, akte)}</g></g></svg>\n')
w('symbol-rot.svg', sym(RED, '#000', FG, 56)); w('symbol-dunkel.svg', sym(BG, FG, RED, 56))
# Vollflächig (ohne Rundung) für Systeme, die selbst runden/maskieren
w('symbol-rot-voll.svg', sym(RED, '#000', FG, 0))
# Maskierbar: Figur in der sicheren Zone (80 %), Rand rot
mk = sym(RED, '#000', FG, 0).replace('translate(118 150) scale(', 'translate(128 128) scale(.8) translate(-128 -128) translate(118 150) scale(')
w('symbol-rot-maskierbar.svg', mk)
png = lambda src, dst, z: subprocess.run(['rsvg-convert', '-w', str(z), '-h', str(z), '-o', os.path.join(R, dst), os.path.join(O, src)], check=True)
png('symbol-dunkel.svg', 'favicon.png', 64)
png('symbol-rot-voll.svg', 'apple-touch-icon.png', 180)
png('symbol-rot.svg', 'icon-192.png', 192)
png('symbol-rot.svg', 'icon-512.png', 512)
png('symbol-rot-maskierbar.svg', 'icon-maskable-512.png', 512)
print('ok', sorted(os.listdir(O)))
