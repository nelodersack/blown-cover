#!/usr/bin/env python3
# Android-App-Symbol (adaptives Icon, 108 dp) aus der Agenten-Silhouette: Vordergrund schwarz mit heller Akte auf rotem Grund,
# Monochrom weiß. Koordinaten werden vorab umgerechnet (Vektor-Drawables kennen nur einfache Gruppen-Transformationen).
# Aufruf: python3 dev/logo/android_icon.py <ausgabeordner res/>
import os, re, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'konzepte', 'i'))
import bau as B
out = sys.argv[1]
# Wie symbol-rot.svg (256er Kachel): translate(118 150) scale(k) rotate(5) translate(-cx -cy); dann auf 108 dp, 0,8 um die Mitte (sichere Zone)
k = 580 / B.AH; cx, cy = B.AX + B.AW * .6, B.AY + B.AH * .24; a = math.radians(5); ca, sa = math.cos(a), math.sin(a)
S = 108 / 256 * .74; off = 108 * .13 + 2
def T(x, y):
    x, y = x - cx, y - cy; x, y = x * ca - y * sa, x * sa + y * ca; x, y = x * k + 118, y * k + 150
    return x * S + off, y * S + off
def conv(d):
    toks = re.findall(r'[MLCZ]|-?\d+\.?\d*', d); o = []; i = 0
    while i < len(toks):
        t = toks[i]
        if t == 'Z': o.append('Z'); i += 1; continue
        n = {'M': 1, 'L': 1, 'C': 3}[t]; pts = []
        for j in range(n):
            x, y = T(float(toks[i + 1 + 2 * j]), float(toks[i + 2 + 2 * j])); pts.append(f'{x:.2f},{y:.2f}')
        o.append(t + ' '.join(pts)); i += 1 + 2 * n
    return ''.join(o)
SIL, AK = conv(B.AD), conv(B.AKTE)
hdr = '<?xml version="1.0" encoding="utf-8"?>\n<!-- Blown-Cover-Logo (Agent, 20.12.2026), erzeugt von dev/logo/android_icon.py -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n'
fg = hdr + f'  <path android:pathData="{SIL}" android:fillColor="#000000" android:fillType="evenOdd"/>\n  <group>\n    <clip-path android:pathData="{SIL}"/>\n    <path android:pathData="{AK}" android:fillColor="#E4E2DD"/>\n  </group>\n</vector>\n'
mono = hdr + f'  <path android:pathData="{SIL}" android:fillColor="#FFFFFF" android:fillType="evenOdd"/>\n</vector>\n'
os.makedirs(os.path.join(out, 'drawable'), exist_ok=True)
open(os.path.join(out, 'drawable', 'ic_launcher_fg.xml'), 'w').write(fg)
open(os.path.join(out, 'drawable', 'ic_launcher_mono.xml'), 'w').write(mono)
# zur Kontrolle als SVG
open('/tmp/android_fg.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><rect width="108" height="108" fill="#E5484D"/><circle cx="54" cy="54" r="36" fill="none" stroke="#fff" stroke-width=".5"/><path fill-rule="evenodd" d="{SIL.replace(",", " ")}"/><path fill="#E4E2DD" d="{AK.replace(",", " ")}"/></svg>')
print('ok', len(SIL))
