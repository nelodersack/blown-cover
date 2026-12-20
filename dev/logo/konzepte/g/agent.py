#!/usr/bin/env python3
# Agent, Scherenschnitt-Stil (E3, Manuel 20.12.): natürlicher als Piktogramm, Akzente (Schnittkanten in Hintergrundfarbe,
# helles Gesicht im Profil) machen Drehung, Arm und Mantel lesbar. Koordinaten in einem 300 × 420-Feld, Füße auf y=392.
def agent(ink='#000', paper='#e4e2dd', red='#e5484d', gap='#fff'):
    cut = f'stroke="{gap}" stroke-width="4" stroke-linejoin="round"'
    return f'''
<g fill="{ink}">
 <!-- hinteres Bein (zurückgesetzt, Ferse hebt ab) -->
 <path d="M150 272 L176 276 L140 340 L120 384 L134 386 L130 394 L96 392 L100 382 L116 338 Z"/>
 <!-- vorderes Bein -->
 <path d="M170 280 L198 282 L212 336 L214 380 L246 386 L246 395 L200 395 L198 384 L188 334 Z"/>
 <!-- Mantel: gerade Vorderkante, Rückseite vom Wind nach hinten gerissen -->
 <path {cut} d="M146 104 L200 108 Q214 116 214 140 L216 300 L176 306 L148 300 Q112 298 64 286 Q100 272 112 250 L124 160 Q128 116 146 104 Z"/>
 <!-- hochgeschlagener Kragen -->
 <path {cut} d="M170 88 L200 78 L204 114 L168 118 Z"/>
 <!-- Hinterkopf / Nacken -->
 <path d="M150 62 L194 60 Q198 78 190 92 L168 104 Q154 104 150 96 Z"/>
</g>
<!-- Gesicht im Profil, nach hinten (links) gewandt, im Licht -->
<path fill="{paper}" d="M150 64 L160 64 Q158 80 162 92 L166 104 Q154 104 148 96 L145 92 L147 88 L143 86 L145 82 L138 76 L147 72 Z"/>
<g fill="{ink}">
 <!-- Hut: Krone mit Delle, Krempe vorn (links) tief ins Gesicht -->
 <path d="M150 60 L154 32 Q170 23 184 28 Q196 23 206 32 L208 58 Z"/>
 <path {cut} d="M114 74 Q130 62 154 58 L216 54 Q222 54 224 51 L225 60 Q220 63 212 63 L156 66 Q134 70 120 82 Z"/>
</g>
<!-- Akte, an die Brust gepresst -->
<g transform="rotate(-12 196 176)">
 <rect x="168" y="138" width="52" height="66" rx="2" fill="{paper}"/>
 <rect x="168" y="160" width="52" height="10" fill="{red}"/>
</g>
<!-- Arm: Oberarm hängt, Unterarm quer über die Akte; Schnittkante trennt ihn vom Mantel -->
<path fill="{ink}" {cut} d="M190 112 Q214 116 216 142 L222 196 L210 206 L160 184 L166 168 L198 180 L192 136 Z"/>
<!-- Mantelkante vorn und Gürtel als Akzente -->
<path fill="none" stroke="{gap}" stroke-width="3" d="M150 230 L214 236 M206 216 L210 298"/>
'''
