#!/usr/bin/env python3
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agent import figur, spur
RED, INK, BG, FG = '#e5484d', '#000', '#16191c', '#e4e2dd'
O = os.path.dirname(os.path.abspath(__file__))
def save(n, body, w=256, h=256, png=400):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><title>{n}</title>{body}</svg>\n'
    open(os.path.join(O, n + '.svg'), 'w').write(s)
    subprocess.run(['rsvg-convert', '-w', str(png), '-o', f'/tmp/f1/{n}.png', os.path.join(O, n + '.svg')])
# E3 Scherenschnitt: schief geschnittene rote Fläche, schwarze Figur, helle Akte und Spur
bass = f'<path fill="{RED}" d="M24 26 L236 14 L242 210 L18 234 Z"/>' + figur(INK, FG) + spur(FG)
save('f3-symbol', bass)
# E4 Film noir: dunkle Kachel, Lichtkegel von oben, dunkle Figur, rote Akte, Schatten unter den Füßen
noir = (f'<rect width="256" height="256" rx="40" fill="{BG}"/><path fill="{FG}" d="M110 0 L150 0 L246 244 L14 244 Z"/>'
        f'<ellipse cx="130" cy="228" rx="40" ry="4" fill="{BG}" opacity=".25"/>' + figur(BG, RED) + spur(BG))
save('f4-symbol', noir)

# Schriftzüge
sys.path.insert(0, os.path.join(O, '..', '..'))
from schrift import text_path
import math, random
def lock(n, sym, word, w, bg=None):
    save(n, (bg or '') + f'<g>{sym}</g>' + word, w, 256, png=900)
# E3: Buchstaben wie ausgeschnitten, je leicht gedreht und versetzt (Vorspann-Look), BLOWN schwarz, COVER auf rotem Streifen hell
def bass_word(x, y, size, txt, col, seed):
    random.seed(seed); out = ''; cx = x
    from schrift import font
    for ch in txt:
        if ch == ' ': cx += size * .25; continue
        d, wd, _ = text_path(ch, 'bc700', size, 0, 0)
        r = random.uniform(-3, 3); dy = random.uniform(-3, 3)
        out += f'<path fill="{col}" transform="translate({cx:.1f} {y+dy:.1f}) rotate({r:.1f})" d="{d}"/>'; cx += wd + size * .04
    return out, cx - x
w1, l1 = bass_word(282, 122, 118, 'BLOWN', INK, 3)
w2, l2 = bass_word(292, 228, 118, 'COVER', FG, 7)
strip = f'<path fill="{RED}" d="M276 138 L{300+l2} 132 L{304+l2} 238 L272 244 Z"/>'
lock('f3-lockup', bass, w1 + strip + w2, int(310 + max(l1, l2)))
# E4: gestapelt, weit gesperrt, hell auf dunkel; dünne rote Linie wie der Rand des Lichtkegels
d1, a, _ = text_path('BLOWN', 'bc600', 104, 286, 118, 18)
d2, b, _ = text_path('COVER', 'bc600', 104, 286, 226, 18)
W = int(296 + max(a, b))
word = f'<path fill="{FG}" d="{d1} {d2}"/><rect fill="{RED}" x="288" y="138" width="{max(a,b)}" height="5"/>'
lock('f4-lockup', noir, word, W, bg=f'<rect width="{W}" height="256" fill="{BG}"/>')

# Kleine Fassung fürs App-Symbol/Tab: Ausschnitt Oberkörper (Hut, Profil, Kragen, Akte)
def klein(n, body, bg):
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><clipPath id="k"><rect width="256" height="256" rx="56"/></clipPath></defs>'
         f'<g clip-path="url(#k)"><rect width="256" height="256" fill="{bg}"/><g transform="translate(-118 -40) scale(2)">{body}</g></g></svg>')
    open(os.path.join(O, n + '.svg'), 'w').write(s)
klein('f3-klein', bass, RED)
klein('f4-klein', noir, BG)
