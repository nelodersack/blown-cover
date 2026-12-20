#!/usr/bin/env python3
# Baut die Logo-Konzepte (Symbole und Schriftzüge) als SVG. Farben wie in der App: Rot #e5484d, Weiß #e4e2dd, Schwarz #16191c.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from schrift import text_path
O = os.path.dirname(__file__)
RED, INK = '#e5484d', '#000'
def svg(w, h, body, title):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><title>{title}</title>{body}</svg>\n'
def save(n, s): open(os.path.join(O, n), 'w').write(s)

# C – Der Riss: B aus Barlow Condensed 700, waagerecht geschnitten, obere Hälfte versetzt, roter Spalt
def riss(text, size, x, y, cut, shift, gap, color=INK, red=RED, track=0, w=256, h=256):
    d, tw, _ = text_path(text, 'bc700', size, x, y, track)
    top, bot = y - size * cut, y - size * cut + gap
    b = (f'<defs><clipPath id="o"><rect x="0" y="0" width="{w}" height="{top}"/></clipPath>'
         f'<clipPath id="u"><rect x="0" y="{bot}" width="{w}" height="{h}"/></clipPath></defs>'
         f'<path clip-path="url(#o)" transform="translate({shift} 0)" fill="{color}" d="{d}"/>'
         f'<path clip-path="url(#u)" fill="{color}" d="{d}"/>'
         f'<rect x="{x-6}" y="{top+gap*0.25}" width="{tw+shift+12}" height="{gap*0.5}" fill="{red}"/>')
    return b, tw
b, tw = riss('B', 270, 0, 0, 0, 0, 0)
d, tw, _ = text_path('B', 'bc700', 270, 0, 0)
x0 = (256 - tw) / 2 - 8
body, _ = riss('B', 290, x0, 236, .37, 20, 18)
save('c-symbol-v1.svg', svg(256, 256, body, 'C Der Riss'))
print('ok', tw)

# C2 – B mit Hut: der Buchstabe trägt einen Schlapphut (leicht schräg, tief aufgesetzt)
from fontTools.pens.boundsPen import BoundsPen
def bounds(text, size):
    from schrift import font
    f = font('bc700'); gs = f.getGlyphSet(); g = gs[f.getBestCmap()[ord(text)]]; bp = BoundsPen(gs); g.draw(bp)
    s = size / f['head'].unitsPerEm; xa, ya, xb, yb = bp.bounds; return xa*s, ya*s, xb*s, yb*s, g.width*s
def hut(cx, by, w, rot=-8, color=INK):
    # Krempe: Breite w, Höhe w*.075, leicht gebogen; Krone: Breite w*.6, Höhe w*.36 mit Delle
    hw, kh, cw, ch = w/2, w*.075, w*.3, w*.36
    return (f'<g transform="rotate({rot} {cx} {by})" fill="{color}">'
            f'<path d="M{cx-hw} {by} Q{cx} {by-kh*1.4} {cx+hw} {by} L{cx+hw} {by-kh*.2} Q{cx+hw-kh} {by-kh*1.3} {cx+cw+6} {by-kh*1.25} L{cx-cw-6} {by-kh*1.25} Q{cx-hw+kh} {by-kh*1.3} {cx-hw} {by-kh*.2} Z"/>'
            f'<path d="M{cx-cw} {by-kh} L{cx-cw*.86} {by-ch} Q{cx-cw*.45} {by-ch-10} {cx} {by-ch+8} Q{cx+cw*.45} {by-ch-10} {cx+cw*.86} {by-ch} L{cx+cw} {by-kh} Z"/></g>')
S = 200
xa, ya, xb, yb, adv = bounds('B', S)
bw, bh = xb - xa, yb - ya
x0 = (256 - bw) / 2 - xa; base = 240
d, _, _ = text_path('B', 'bc700', S, x0, base)
body = f'<path fill="{INK}" d="{d}"/>' + hut(128, base - yb - 10, bw * 1.55, rot=-6)
save('c-symbol-v2.svg', svg(256, 256, body, 'C B mit Hut'))

# Schriftzüge/Lockups (Höhe 256): Symbol + zweizeilig BLOWN / COVER in Barlow Condensed 700
import re
def inner(n):
    s = open(os.path.join(O, n)).read(); return re.sub(r'^.*?<title>.*?</title>', '', s, flags=re.S).replace('</svg>', '').strip()
def zweizeilig(x, size=120, track=6):
    d1, w1, _ = text_path('BLOWN', 'bc700', size, x, 122, track)
    d2, w2, _ = text_path('COVER', 'bc700', size, x, 222, track)
    return f'<path fill="{INK}" d="{d1} {d2}"/>', max(w1, w2)
for k in 'ab':
    t, w = zweizeilig(262)
    save(f'{k}-lockup.svg', svg(int(262 + w + 8), 256, f'<g>{inner(k+"-symbol.svg")}</g>' + t, k.upper()+' Lockup'))
# C: Logo ist Teil des Schriftzugs – das B von BLOWN trägt den Hut
size, track = 150, 7
d1, w1, bx = text_path('BLOWN', 'bc700', size, 10, 236, track)
d2, w2, _ = text_path('COVER', 'bc700', size, 10 + w1 + 40, 236, track)
bb = bounds('B', size)
cx = 10 + (bb[0] + bb[2]) / 2
body = f'<path fill="{INK}" d="{d1} {d2}"/>' + hut(cx, 236 - bb[3] - 8, (bb[2]-bb[0]) * 1.55, rot=-6)
save('c-lockup.svg', svg(int(10 + w1 + 40 + w2 + 10), 256, body, 'C Lockup'))
