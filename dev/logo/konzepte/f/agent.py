#!/usr/bin/env python3
# Agent mit Akte, Blick zurück (Manuel 20.12.) – gemeinsame Figur für E3 (Scherenschnitt) und E4 (Film noir)
FIG = {
 'hut_krone': 'M97 60 L101 38 Q112 31 120 35 Q128 31 135 37 L138 58 Z',
 'hut_krempe': 'M72 72 Q84 61 104 59 L146 57 L147 64 L104 66 Q90 68 77 77 Z',
 'kopf': 'M104 64 L135 62 Q138 74 130 84 L114 88 Q104 86 102 80 L98 78 L101 73 L98 70 Z',
 'kragen': 'M122 70 L138 60 L142 88 L120 94 Z',
 'mantel': 'M100 88 L144 86 Q156 92 156 110 L152 180 L120 182 L108 178 L86 184 L46 172 L74 162 L52 150 L84 140 L92 108 Q94 92 100 88 Z',
 'bein_v': 'M128 178 L142 176 L162 214 L178 216 L180 226 L154 226 Z',
 'bein_h': 'M108 178 L124 182 L104 218 L84 226 L78 218 L94 210 Z',
 'arm': 'M130 92 L148 98 L168 126 L160 134 L138 112 Z',
}
AKTE = 'M136 104 L166 96 L176 134 L146 142 Z M136 104 L142 98 L152 96 L154 101 Z'
def spur(col, n=5, x0=68, step=17, y=226):
    out = []
    for i in range(n):
        x = x0 - i * step; s = 1.1 - i * 0.13; dy = -7 if i % 2 else 0
        out.append(f'<g transform="translate({x} {y+dy}) scale({s:.2f})" fill="{col}"><path d="M-2 -3.6 Q8 -4.4 9 0 Q8 4.4 -2 3.6 Z"/><path d="M-10 -3 Q-5 -3.4 -4.5 0 Q-5 3.4 -10 3 Q-12 0 -10 -3 Z"/></g>')
    return ''.join(out)
def figur(fill, akte, akte_vor_arm=False):
    p = lambda k: f'<path d="{FIG[k]}"/>'
    body = ''.join(p(k) for k in ['bein_h', 'bein_v', 'mantel', 'kragen', 'kopf', 'hut_krone', 'hut_krempe'])
    a = f'<path fill="{akte}" d="{AKTE}"/>'
    return f'<g fill="{fill}">{body}</g>' + (f'<g fill="{fill}">{p("arm")}</g>{a}' if akte_vor_arm else f'{a}<g fill="{fill}">{p("arm")}</g>')
