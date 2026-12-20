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
