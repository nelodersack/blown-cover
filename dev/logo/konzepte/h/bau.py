#!/usr/bin/env python3
# Logo E3 mit der vektorisierten Agenten-Silhouette (ChatGPT-Bild von Manuel, rechte Figur), 5° nach vorn gekippt.
import os, sys, random, subprocess
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', '..'))
from schrift import text_path, cut_glyph
RED, INK, BG, FG = '#e5484d', '#000', '#16191c', '#e4e2dd'
L = open(os.path.join(H, 'agent-pfad.txt')).read().split('\n'); AX, AY, AW, AH = map(float, L[0].split()); AD = L[1]
AKTE = 'M411 244 L474 267 L464 309 L455 313 L440 328 L420 326 L400 322 L392 317 L394 300 L403 276 Z'
_n = [0]
def figur(col, akte=RED):
    _n[0] += 1; i = _n[0]
    return (f'<defs><clipPath id="sil{i}"><path clip-rule="evenodd" d="{AD}"/></clipPath></defs>'
            f'<path fill="{col}" fill-rule="evenodd" d="{AD}"/><path clip-path="url(#sil{i})" fill="{akte}" d="{AKTE}"/>')
def agent(col, x, y, h, akte=RED):
    """Agent mit Füßen (Unterkante) auf (x, y), Höhe h."""
    s = h / AH
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.4f}) rotate(5 {AW*.6:.0f} 0) translate({-AX-AW*.4:.1f} {-AY-AH:.1f})">'
            f'{figur(col, akte)}</g>')
def letters(x, y, size, txt, col, seed, jit=2.5):
    random.seed(seed); out = ''; cx = x
    for ch in txt:
        d, wd = cut_glyph(ch, size, seed * 10 + len(out))
        out += f'<path fill="{col}" transform="translate({cx:.1f} {y+random.uniform(-jit,jit):.1f}) rotate({random.uniform(-jit,jit):.1f})" d="{d}"/>'
        cx += wd + size * .045
    return out, cx - x
def sohle(x, y, s, flip, col):
    dy = -5 if flip else 5
    return (f'<g fill="{col}" transform="translate({x:.1f} {y+dy:.1f}) scale({s:.2f})">'
            f'<path d="M-5 -6 Q5 -8 12 -5 Q17 -2 19 0 Q17 2 12 5 Q5 8 -5 6 Q-7 0 -5 -6 Z"/><path d="M-17 -5 Q-12 -5.6 -9 -5 L-9 5 Q-12 5.6 -17 5 Q-18.5 0 -17 -5 Z"/></g>')
def lockup(dark):
    ink = FG if dark else INK
    b, lb = letters(0, 104, 128, 'BLOWN', ink, 3)
    c, lc = letters(12, 214, 128, 'COVER', FG, 7)
    w = max(lb, lc) + 24
    strip = f'<path fill="{RED}" d="M-8 124 L{w} 118 L{w+4} 226 L-12 232 Z"/>'
    fx = w + 34; n = 7; sp = ''
    for i in range(n):
        t = i / (n - 1); x = 14 + t * (fx - 20); s = .75 + .35 * t
        sp += f'<g opacity="{.3 + .7 * t:.2f}">' + sohle(x, 262, s, i % 2, ink) + '</g>'
    fig = agent(ink, fx + 70, 272, 300)
    W = int(fx + 250); Hh = 300
    bg = f'<rect x="-30" y="-40" width="{W+60}" height="{Hh+60}" fill="{BG if dark else "#fff"}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -40 {W+60} {Hh+60}" width="{W+60}" height="{Hh+60}">{bg}{strip}{b}{c}{sp}{fig}</svg>\n'
for n, dk in [('h-lockup', False), ('h-lockup-dunkel', True)]:
    open(os.path.join(H, n + '.svg'), 'w').write(lockup(dk))
    subprocess.run(['rsvg-convert', '-w', '1000', '-o', f'/tmp/f1/{n}.png', os.path.join(H, n + '.svg')])
# App-Symbol: Ausschnitt Hut/Kopf/Kragen/Akte
for n, bg, col, akte in [('h-symbol-rot', RED, INK, FG), ('h-symbol-dunkel', BG, FG, RED)]:
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><clipPath id="k"><rect width="256" height="256" rx="56"/></clipPath></defs>'
         f'<g clip-path="url(#k)"><rect width="256" height="256" fill="{bg}"/><g transform="translate(118 150) scale({580/AH:.4f}) rotate(5) translate({-(AX+AW*.6):.1f} {-(AY+AH*.24):.1f})">{figur(col, akte)}</g></g></svg>\n')
    open(os.path.join(H, n + '.svg'), 'w').write(s)
    for z in (180, 48, 32, 16):
        subprocess.run(['rsvg-convert', '-w', str(z), '-h', str(z), '-o', f'/tmp/f1/{n}-{z}.png', os.path.join(H, n + '.svg')])
