#!/usr/bin/env python3
# Logo-Runde i (Manuel 20.12. 18:08): feinere Spur, ruhigere Scherenschnitt-Buchstaben, Streifen mit Rand,
# Agent in mehreren Größen; gestapelt und nebeneinander (für die schmale Kopfleiste).
import os, sys, random, subprocess
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', '..')); sys.path.insert(0, os.path.join(H, '..', 'h'))
from schrift import cut_glyph
RED, INK, BG, FG = '#e5484d', '#000', '#16191c', '#e4e2dd'
L = open(os.path.join(H, '..', 'h', 'agent-pfad.txt')).read().split('\n'); AX, AY, AW, AH = map(float, L[0].split()); AD = L[1]
AKTE = 'M411 244 L474 267 L464 309 L455 313 L440 328 L420 326 L400 322 L392 317 L394 300 L403 276 Z'
_n = [0]
def figur(col, akte=RED):
    _n[0] += 1; i = _n[0]
    return (f'<defs><clipPath id="sil{i}"><path clip-rule="evenodd" d="{AD}"/></clipPath></defs>'
            f'<path fill="{col}" fill-rule="evenodd" d="{AD}"/><path clip-path="url(#sil{i})" fill="{akte}" d="{AKTE}"/>')
def agent(col, x, y, h, akte=RED):
    """Agent, hintere Ferse etwa bei x, Füße auf y, Höhe h (inkl. Hut)."""
    s = h / AH
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.4f}) rotate(5 {AW*.6:.0f} 0) translate({-AX-AW*.12:.1f} {-AY-AH:.1f})">{figur(col, akte)}</g>')
AGW = AW * .95   # Breite des Agenten relativ zu AH (für Layout)
def word(x, y, size, txt, col, seed, rot=1.2):
    rnd = random.Random(seed); out = ''; cx = x
    for i, ch in enumerate(txt):
        if ch == ' ': cx += size * .22; continue
        d, wd = cut_glyph(ch, size, seed * 10 + i, segs=6, jit=.0035)
        out += f'<path fill="{col}" transform="translate({cx:.1f} {y+rnd.uniform(-1.5,1.5):.1f}) rotate({rnd.uniform(-rot,rot):.1f})" d="{d}"/>'
        cx += wd + size * .045
    return out, cx - x - size * .045
def sohle(x, y, s, rot, col, op):
    return (f'<g fill="{col}" opacity="{op:.2f}" transform="translate({x:.1f} {y:.1f}) rotate({rot:.0f}) scale({s:.2f})">'
            f'<path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g>')
def spur(x0, x1, y, col, scale=1.0, n=7):
    # Schrittweite wächst zum Agenten hin (er wird schneller), Abdrücke schmal, abwechselnd links/rechts und leicht nach außen gedreht
    xs = [x0 + (x1 - x0) * ((i / (n - 1)) ** 0.8) for i in range(n)]
    return ''.join(sohle(x, y + (-4 if i % 2 else 4) * scale, scale * (.72 + .3 * i / (n - 1)), -8 if i % 2 else 6, col, .25 + .75 * i / (n - 1)) for i, x in enumerate(xs))
def svg(w, h, body, bg):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}"><rect width="{w:.0f}" height="{h:.0f}" fill="{bg}"/>{body}</svg>\n'
def stacked(ah, dark, exakt=False):
    ink = FG if dark else INK; P = 40
    b, lb = word(P + 20, 104 + P, 128, 'BLOWN', ink, 3)
    c, lc = word(P + 30, 214 + P, 128, 'COVER', FG, 7)
    w = max(lb, lc + 10)
    strip = f'<path fill="{RED}" d="M{P} {124+P} L{P+w+52} {118+P} L{P+w+56} {228+P} L{P-4} {234+P} Z"/>'
    gx = P + w + 80; gy = 268 + P
    if exakt:   # Hut oben bündig mit BLOWN, Sohlen bündig mit der Unterkante des Streifens (gemessen: sichtbare Höhe = 0,983·h)
        top, bot = 53, P + 231; ah = (bot - top) / .983; gy = bot + 6 * ah / 300; gx = P + w + 70
        body = strip + b + c + spur(P + 20, gx + 2, bot + 12, ink, .95) + agent(ink, gx, gy, ah)
        return svg(gx + ah * AGW / AH * .9 + P, bot + 12 + P, body, BG if dark else '#fff')
    body = strip + b + c + spur(P + 20, gx + 4, gy - 6, ink, 1.0) + agent(ink, gx, gy, ah)
    return svg(gx + ah * AGW / AH * .9 + P, max(gy, 0) + P, body, BG if dark else '#fff')
def inline(ah, dark, gap=34, prints=True):
    ink = FG if dark else INK; P = 30
    b, lb = word(P, 100 + P, 128, 'BLOWN', ink, 3)
    sx = P + lb + gap; c, lc = word(sx + 22, 100 + P, 128, 'COVER', FG, 7)
    strip = f'<path fill="{RED}" d="M{sx} {P+6} L{sx+lc+46} {P+2} L{sx+lc+50} {P+118} L{sx-4} {P+122} Z"/>'
    gx = sx + lc + 74; gy = P + 150
    gy = P + 146
    body = strip + b + c + (spur(sx + 14, gx + 2, gy - 4, ink, .85) if prints else '') + agent(ink, gx, gy, ah)
    return svg(gx + ah * AGW / AH * .9 + P, gy + P - 10, body, BG if dark else '#fff')
if __name__ == '__main__':
    out = {}
    for k, ah in [('s300', 300), ('s230', 230), ('s170', 170)]:
        for dk in (False, True):
            n = f'gestapelt-{k}' + ('-dunkel' if dk else ''); open(os.path.join(H, n + '.svg'), 'w').write(stacked(ah, dk))
    for dk in (False, True):
        n = 'gestapelt-exakt' + ('-dunkel' if dk else ''); open(os.path.join(H, n + '.svg'), 'w').write(stacked(0, dk, exakt=True))
    for k, ah in [('n170', 170), ('n130', 130), ('n100', 100)]:
        for dk in (False, True):
            n = f'nebeneinander-{k}' + ('-dunkel' if dk else ''); open(os.path.join(H, n + '.svg'), 'w').write(inline(ah, dk))
    open(os.path.join(H, 'nebeneinander-n130-dunkel-ohnespur.svg'), 'w').write(inline(130, True, prints=False))
    for f in os.listdir(H):
        if f.endswith('.svg'): subprocess.run(['rsvg-convert', '-w', '900', '-o', f'/tmp/f1/i_{f[:-4]}.png', os.path.join(H, f)])
