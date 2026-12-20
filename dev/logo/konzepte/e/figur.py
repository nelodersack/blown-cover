#!/usr/bin/env python3
# Szene „Agent mit Akte“ (Manuel 20.12.): geht nach rechts, klammert eine Akte an die Brust, sieht sich verstohlen um,
# hinter ihm eine Fußspur, der Wind reißt den Mantel nach hinten. Eine Geometrie, vier Stile.
import subprocess, os
FIG = [
 # hinteres Bein, vorderes Bein
 'M110 176 L122 182 L102 222 L80 230 L76 222 L94 214 Z',
 'M126 178 L140 176 L162 220 L176 222 L176 230 L154 230 Z',
 # Mantel mit Saum nach hinten
 'M110 92 L142 94 Q152 100 152 116 L150 184 L108 186 Q84 192 56 186 Q80 176 92 158 L96 120 Q98 98 110 92 Z',
 # Kopf (leicht nach hinten versetzt)
 'M132 76 A13 13 0 1 1 106 76 A13 13 0 1 1 132 76 Z',
 # Hut im Profil, Blick nach hinten (links): Krempe vorn lang und nach unten gezogen, hinten kurz
 'M106 62 L109 38 Q118 32 126 36 Q133 32 140 37 L142 62 Z',
 'M82 70 Q94 60 114 60 L150 60 Q157 60 160 56 L160 63 Q155 68 146 68 L114 68 Q99 68 87 76 Z',
 # Arm um die Akte
 'M132 100 L146 106 L162 128 L154 134 L136 116 Z',
]
AKTE = '<g transform="rotate(-14 150 122)"><rect x="136" y="106" width="30" height="36" rx="2"/><rect x="136" y="101" width="12" height="7" rx="1.5"/></g>'
SPUR = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{rx*.54:.1f}"/>' for x, y, rx in [(70,232,6.2),(52,226,5.6),(36,232,5),(22,226,4.4),(10,232,3.8)])
RED, INK, BG, FG = '#e5484d', '#000', '#16191c', '#e4e2dd'
def fig(fill): return f'<path fill="{fill}" d="{" ".join(FIG)}"/>'
STIL = {
 'e1-piktogramm': lambda: fig(INK) + f'<g fill="{RED}">{AKTE}</g><path fill="{INK}" d="{FIG[-1]}"/><g fill="{INK}">{SPUR}</g>',
 'e2-linie': lambda: f'<g fill="none" stroke="{INK}" stroke-width="5" stroke-linejoin="round">' + ''.join(f'<path d="{p}"/>' for p in FIG) + f'<g stroke="{RED}">{AKTE}</g></g><g fill="{INK}">{SPUR}</g>',
 'e3-saulbass': lambda: (f'<path fill="{RED}" d="M20 30 L236 18 L244 214 L14 236 Z"/>' + fig(INK) +
                         f'<g fill="{FG}">{AKTE}</g><path fill="{INK}" d="{FIG[-1]}"/><g fill="{FG}">{SPUR}</g>'),
 'e4-noir': lambda: (f'<rect width="256" height="256" rx="28" fill="{BG}"/><path fill="{FG}" d="M112 0 L148 0 L240 240 L20 240 Z" opacity=".95"/>' + fig(BG) +
                     f'<g fill="{RED}">{AKTE}</g><path fill="{BG}" d="{FIG[-1]}"/><g fill="{BG}">{SPUR}</g>'),
}
O = os.path.dirname(os.path.abspath(__file__))
for k, f in STIL.items():
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><title>{k}</title>{f()}</svg>\n'
    open(os.path.join(O, k + '.svg'), 'w').write(s)
    subprocess.run(['rsvg-convert', '-w', '300', '-h', '300', '-o', f'/tmp/f1/{k}.png', os.path.join(O, k + '.svg')])
