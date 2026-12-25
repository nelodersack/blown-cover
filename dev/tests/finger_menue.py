"""Langes Drücken mit echtem Touch (TOUCH=1): Kompass-Menü (seitlich nach unten) und Hunter-Marker-Menü auf /probe/ (Neu).
Prüft: Menü erscheint, bleibt nach dem Loslassen offen, Klick des Loslassens setzt im Testmodus keinen Standort, Auswahl wirkt."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
os.environ['TOUCH']='1'
from harness import app,hold
errors=[]
c="(()=>{let r=document.querySelectorAll('#fgm button')[%d];if(!r)return null;r=r.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"
with app(390,844,page='probe/index.html',init="sessionStorage.pr='u2'") as (pg,ev,errs):
    pg.wait_for_timeout(2500)
    b=ev("(()=>{const r=$('nb').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    hold(pg,b[0]+b[2]/2,b[1]+b[3]/2,800);pg.wait_for_timeout(400)
    m=ev("(()=>{const m=$('fgm');if(!m)return null;const r=m.getBoundingClientRect();return [r.right,r.top,m.className]})()")
    if not m:errors.append('Kompass: kein Menü')
    else:
        if m[2]!='col in':errors.append('Kompass: Menü nicht als Liste %s'%m[2])
        if abs(m[0]-(b[0]-6))>2 or abs(m[1]-b[1])>2:errors.append('Kompass: Menü nicht seitlich oben angesetzt %s %s'%(m,b))
        pg.touchscreen.tap(*ev(c%1));pg.wait_for_timeout(400)
        if ev("FM")!=1 or ev("!!$('fgm')"):errors.append('Kompass: Mitlaufen nicht gewählt')
    # Manuel 25.12.: wie zu Anfang – Tipp stellt einen unterbrochenen Modus wieder her, ist er aktiv, wechselt er
    ev("fmPause()");pg.touchscreen.tap(b[0]+b[2]/2,b[1]+b[3]/2);pg.wait_for_timeout(500)
    if ev("[FM,FA]")!=[1,True]:errors.append('Kompass: Tippen holt den Modus nicht zurück')
    pg.touchscreen.tap(b[0]+b[2]/2,b[1]+b[3]/2);pg.wait_for_timeout(500)
    if ev("FM")!=2:errors.append('Kompass: zweiter Tipp wechselt nicht')
with app(390,844,page='probe/index.html',init="sessionStorage.pr='u1'") as (pg,ev,errs):
    pg.wait_for_timeout(2500);p0=ev("JSON.stringify(pos)")
    hold(pg,200,500,800);pg.wait_for_timeout(500)
    if not ev("!!$('fgm')"):errors.append('Marker: Menü schließt nach dem Loslassen / fehlt')
    if p0!=ev("JSON.stringify(pos)"):errors.append('Marker: Loslassen hat den Standort versetzt')
    r=ev(c%0)
    if r:
        if r[1]>500-40:errors.append('Marker: Menü nicht über dem Finger')
        pg.touchscreen.tap(*r);pg.wait_for_timeout(800)
        if not ev("Object.keys(MK).length"):errors.append('Marker: „Unterwegs“ nicht gesetzt')
    hold(pg,200,500,200);pg.wait_for_timeout(500)
    if ev("!!$('fgm')"):errors.append('Marker: kurzes Tippen öffnet Menü')
    errors+=[e for e in errs if 'vibrate' not in e]
print('errors:',errors);sys.exit(1 if errors else 0)
