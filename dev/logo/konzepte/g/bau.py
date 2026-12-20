#!/usr/bin/env python3
# E3-Logo: Schriftzug BLOWN / COVER (Scherenschnitt-Buchstaben), Fußspur unter COVER, Agent am Ende des Schriftzugs.
import os, sys, random, subprocess
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); sys.path.insert(0, os.path.join(H, '..', '..'))
from agent import agent
from schrift import text_path
RED, INK, BG, FG = '#e5484d', '#000', '#16191c', '#e4e2dd'
def letters(x, y, size, txt, col, seed, jit=2.5):
    random.seed(seed); out = ''; cx = x
    for ch in txt:
        d, wd, _ = text_path(ch, 'bc700', size, 0, 0)
        out += f'<path fill="{col}" transform="translate({cx:.1f} {y+random.uniform(-jit,jit):.1f}) rotate({random.uniform(-jit,jit):.1f})" d="{d}"/>'
        cx += wd + size * .045
    return out, cx - x
def print_(x, y, s, flip, col):
    dy = -4 if flip else 4
    return (f'<g fill="{col}" transform="translate({x:.1f} {y+dy:.1f}) scale({s:.2f})">'
            f'<path d="M-1 -4 Q11 -5 12 0 Q11 5 -1 4 Q-3 0 -1 -4 Z"/><path d="M-12 -3.4 Q-6 -4 -5 0 Q-6 4 -12 3.4 Q-14 0 -12 -3.4 Z"/></g>')
def lockup(dark=False):
    ink = FG if dark else INK; paper = INK if dark else FG
    b, lb = letters(0, 104, 128, 'BLOWN', ink, 3)
    c, lc = letters(12, 214, 128, 'COVER', FG, 7)
    w = max(lb, lc) + 24
    strip = f'<path fill="{RED}" d="M-8 124 L{w} 118 L{w+4} 226 L-12 232 Z"/>'
    # Fußspur: von links unter COVER bis zur Ferse des Agenten, ältere Abdrücke kleiner und blasser
    fx = w + 8; n = 9; sp = ''
    for i in range(n):
        t = i / (n - 1); x = 6 + t * (fx + 40 - 6); s = .62 + .5 * t
        sp += f'<g opacity="{.35 + .65 * t:.2f}">' + print_(x, 262, s, i % 2, ink) + '</g>'
    # Agent: 300×420-Feld, auf Höhe 268 skaliert, Füße (y=392) auf der Spurlinie
    sc = 0.70; ax = fx - 60 * sc; ay = 266 - 392 * sc
    fig = f'<g transform="translate({ax:.1f} {ay:.1f}) scale({sc})">{agent(ink=INK if not dark else FG, paper=FG if not dark else INK, red=RED, gap=("#fff" if not dark else BG))}</g>'
    W = int(fx + 240 * sc); Hh = 290
    bg = f'<rect x="-30" y="-20" width="{W+60}" height="{Hh+40}" fill="{BG if dark else "#fff"}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -20 {W+60} {Hh+40}" width="{W+60}" height="{Hh+40}">{bg}{strip}{b}{c}{sp}{fig}</svg>\n'
for n, dk in [('g-lockup', False), ('g-lockup-dunkel', True)]:
    open(os.path.join(H, n + '.svg'), 'w').write(lockup(dk))
    subprocess.run(['rsvg-convert', '-w', '900', '-o', f'/tmp/f1/{n}.png', os.path.join(H, n + '.svg')])
# App-Symbol: rote Kachel, Ausschnitt Oberkörper (Hut, Profil im Licht, Kragen, Akte)
ic = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><clipPath id="k"><rect width="256" height="256" rx="56"/></clipPath></defs>'
      f'<g clip-path="url(#k)"><rect width="256" height="256" fill="{RED}"/><g transform="translate(-170 -20) scale(1.75)">{agent(gap=RED, red=BG)}</g></g></svg>\n')
open(os.path.join(H, 'g-symbol.svg'), 'w').write(ic)
for z in (180, 48, 32, 16):
    subprocess.run(['rsvg-convert', '-w', str(z), '-h', str(z), '-o', f'/tmp/f1/g-sym-{z}.png', os.path.join(H, 'g-symbol.svg')])
