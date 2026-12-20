#!/usr/bin/env python3
# Vektorisiert die Agenten-Silhouette (Bild von Manuel, ChatGPT, 20.12.) mit potracer: Ausschnitt, Schwelle, Glättung.
# Aufruf: python3 vektor.py <bild.png> <x0> <x1> > agent.svg-Pfad (viewBox des Ausschnitts)
import sys, numpy as np, potrace
from PIL import Image, ImageFilter
src, x0, x1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
im = Image.open(src).convert('L').crop((x0, 0, x1, Image.open(src).height))
im = im.resize((im.width * 3, im.height * 3), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
a = np.array(im) < 128
bm = potrace.Bitmap(a)
path = bm.trace(turdsize=40, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.4)
d = []
for c in path:
    s = c.start_point; d.append(f'M{s.x/3:.1f} {s.y/3:.1f}')
    for seg in c.segments:
        if seg.is_corner: d.append(f'L{seg.c.x/3:.1f} {seg.c.y/3:.1f} L{seg.end_point.x/3:.1f} {seg.end_point.y/3:.1f}')
        else: d.append(f'C{seg.c1.x/3:.1f} {seg.c1.y/3:.1f} {seg.c2.x/3:.1f} {seg.c2.y/3:.1f} {seg.end_point.x/3:.1f} {seg.end_point.y/3:.1f}')
    d.append('Z')
ys = np.where(a.any(axis=1))[0]; xs = np.where(a.any(axis=0))[0]
print(f'{xs.min()/3:.0f} {ys.min()/3:.0f} {(xs.max()-xs.min())/3:.0f} {(ys.max()-ys.min())/3:.0f}')
print(' '.join(d))
