#!/usr/bin/env python3
# Kopfleiste (Manuel 20.12.): Schriftzug nebeneinander, dahinter nur Augenpartie + Hutkrempe des Agenten, teils transparent.
import os, sys, subprocess
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', '..')); sys.path.insert(0, os.path.join(H, '..', 'i'))
import bau as B
RED, BG, FG, BAR = '#e5484d', '#16191c', '#e4e2dd', '#1e2125'
EYE = 'M395 133 L410 142 Z'   # nur zur Orientierung: Augenschlitz liegt bei x 395–410, y 133–142
def band(x, y, h, col, op, eye_col=None, crop=(345, 96, 495, 162)):
    """Ausschnitt Hutkrempe/Augen (Quellkoordinaten crop) auf Höhe h an (x, y)."""
    x0, y0, x1, y1 = crop; s = h / (y1 - y0)
    subs = [p.strip() + ' Z' for p in B.AD.split('Z') if p.strip()]
    eye = f'<path fill="{eye_col}" d="{subs[2]}"/>' if eye_col else ''   # Augenschlitz (3. Teilpfad) gefüllt
    gid = f'f{abs(hash((x,y,h,op))) % 99999}'
    return (f'<defs><linearGradient id="{gid}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff"/></linearGradient>'
            f'<mask id="{gid}" maskContentUnits="userSpaceOnUse"><rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="url(#{gid}g)"/></mask></defs>'
            f'<svg x="{x:.1f}" y="{y:.1f}" width="{(x1-x0)*s:.1f}" height="{h:.1f}" viewBox="{x0} {y0} {x1-x0} {y1-y0}" overflow="hidden">'
            f'<g mask="url(#{gid})"><path fill="{col}" opacity="{op}" fill-rule="evenodd" d="{B.AD}"/></g>{eye}</svg>')
def wort(x, y, size, dark=True):
    b, lb = B.word(x, y, size, 'BLOWN', FG, 3)
    sx = x + lb + size * .26; c, lc = B.word(sx + size * .17, y, size, 'COVER', FG, 7)
    strip = f'<path fill="{RED}" d="M{sx:.1f} {y-size*.74:.1f} L{sx+lc+size*.36:.1f} {y-size*.77:.1f} L{sx+lc+size*.39:.1f} {y+size*.13:.1f} L{sx-size*.03:.1f} {y+size*.16:.1f} Z"/>'
    return strip + b + c, sx + lc + size * .4
def leiste(variante):
    W, Hh = 370, 52; size = 30; y = 37
    w, end = wort(16, y, size)
    if variante == 'k1':   # dezent hinter COVER und rechts davon, Auge rot
        body = band(end - 66, 0, 52, FG, .13, RED) + w
    elif variante == 'k2':   # Schatten rechts neben dem Schriftzug (etwas heller als die Leiste), Auge rot
        body = w + band(end - 20, 0, 52, '#34393f', 1, RED)
    elif variante == 'nur':  # nur Schriftzug (Manuel 20.12.: Kopfleiste ohne Kopf)
        body = w
    elif variante == 'k2a':  # wie K2, Auge = Aussparung (Leistenfarbe)
        body = band(end - 40, 0, 52, '#3a4047', 1, None) + w
    elif variante == 'k2b':  # wie K2, Auge hell
        body = band(end - 20, 0, 52, '#34393f', 1, FG) + w
    else:                    # k3: rechts, leicht transparent hell, überlappt das R, Auge rot
        body = w + band(end - 40, 0, 52, FG, .26, RED)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {Hh}" width="{W*3}" height="{Hh*3}">'
            f'<defs><clipPath id="bar"><rect width="{W}" height="{Hh}" rx="14"/></clipPath></defs><rect width="{W}" height="{Hh}" rx="14" fill="{BAR}"/><g clip-path="url(#bar)">{body}</g></svg>\n')
for k in ['k1', 'k2', 'k3', 'k2a', 'k2b']:
    open(os.path.join(H, f'kopfleiste-{k}.svg'), 'w').write(leiste(k))
    subprocess.run(['rsvg-convert', '-o', f'/tmp/f1/kopf-{k}.png', os.path.join(H, f'kopfleiste-{k}.svg')])
