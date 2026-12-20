#!/usr/bin/env python3
# Schriftzug als Pfade (für Logo-Entwürfe): Barlow / Barlow Condensed aus vendor/fonts (SIL OFL, Logo-Nutzung erlaubt).
# text_path(text, font='bc700', size=100, x=0, y=0, track=0) -> (svg_path_d, breite)
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
D = os.path.join(os.path.dirname(__file__), '..', '..', 'vendor', 'fonts')
F = {'bc700': 'barlow-condensed-latin-700-normal.woff2', 'bc600': 'barlow-condensed-latin-600-normal.woff2',
     'b600': 'barlow-latin-600-normal.woff2', 'b500': 'barlow-latin-500-normal.woff2'}
_c = {}
def font(k):
    if k not in _c: _c[k] = TTFont(os.path.join(D, F[k]))
    return _c[k]
def text_path(text, font_key='bc700', size=100, x=0, y=0, track=0, skip=()):
    f = font(font_key); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm; s = size / upm
    pen = SVGPathPen(gs); cx = x; boxes = []
    for i, ch in enumerate(text):
        gn = cmap.get(ord(ch)); g = gs[gn]
        if i not in skip:
            g.draw(TransformPen(pen, (s, 0, 0, -s, cx, y)))
        boxes.append((cx, g.width * s)); cx += g.width * s + track
    return pen.getCommands(), cx - x - track, boxes
if __name__ == '__main__':
    d, w, b = text_path('BLOWN COVER', size=100, track=8); print(w, b[:3])

# Scherenschnitt: Glyphen als Polygone mit wenigen geraden Schnitten pro Kurve und leicht verrückten Ecken
from fontTools.pens.recordingPen import RecordingPen
import random as _r
def _pts(rec, seg_per_curve):
    polys, cur = [], []
    last = None
    for op, args in rec.value:
        if op == 'moveTo': cur = [args[0]]; last = args[0]
        elif op == 'lineTo': cur.append(args[0]); last = args[0]
        elif op in ('qCurveTo', 'curveTo'):
            pts = [last] + list(args)
            if op == 'qCurveTo':   # TrueType: implizite Mittelpunkte auflösen
                segs = []; p0 = pts[0]; offs = pts[1:-1]; end = pts[-1]
                for i, c in enumerate(offs):
                    e = end if i == len(offs) - 1 else ((c[0] + offs[i+1][0]) / 2, (c[1] + offs[i+1][1]) / 2)
                    segs.append((p0, c, e)); p0 = e
                for a, c, e in segs:
                    for k in range(1, seg_per_curve + 1):
                        t = k / seg_per_curve
                        cur.append(((1-t)**2*a[0] + 2*(1-t)*t*c[0] + t*t*e[0], (1-t)**2*a[1] + 2*(1-t)*t*c[1] + t*t*e[1]))
            else:
                a, c1, c2, e = pts
                for k in range(1, seg_per_curve + 1):
                    t = k / seg_per_curve
                    cur.append(tuple((1-t)**3*a[j] + 3*(1-t)**2*t*c1[j] + 3*(1-t)*t*t*c2[j] + t**3*e[j] for j in (0, 1)))
            last = pts[-1]
        elif op in ('closePath', 'endPath'):
            if cur: polys.append(cur); cur = []
    return polys
def cut_glyph(ch, size, seed, font_key='bc700', segs=3, jit=0.007):
    """SVG-Pfad (Ursprung Grundlinie links) eines Buchstabens wie mit der Schere geschnitten; liefert (d, Vorschub)."""
    f = font(font_key); gs = f.getGlyphSet(); g = gs[f.getBestCmap()[ord(ch)]]; rec = RecordingPen(); g.draw(rec)
    s = size / f['head'].unitsPerEm; rnd = _r.Random(seed); out = []
    for poly in _pts(rec, segs):
        pts = [(x * s, -y * s) for x, y in poly]; q0 = []
        for p in pts:   # nahe Punkte zusammenfassen (sonst Zacken)
            if not q0 or abs(p[0]-q0[-1][0]) + abs(p[1]-q0[-1][1]) > size * .05: q0.append(p)
        if len(q0) > 2 and abs(q0[0][0]-q0[-1][0]) + abs(q0[0][1]-q0[-1][1]) < size * .05: q0.pop()
        q = [(x + rnd.uniform(-1, 1) * jit * size, y + rnd.uniform(-1, 1) * jit * size) for x, y in q0]
        out.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in q) + ' Z')
    return ' '.join(out), g.width * s
