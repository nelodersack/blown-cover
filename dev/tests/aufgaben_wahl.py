"""Hauptaufgabe im Dock selbst wählen (Stecknadel in der Aufgabenliste, Neu), Erklärung „?“ klappt nur selbst auf,
Symbol im Blattkopf mittig, Hunter-Terminal ohne doppelte Überschrift, Kompass-Tipp holt den gewählten Modus zurück."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
from harness import app
errors=[]
with app(390,844,page='probe/index.html',init="sessionStorage.pa='0';sessionStorage.ent='1'") as (pg,ev,errs):
    pg.wait_for_timeout(2500)
    if not ev("/Meeting/.test($('dock').querySelector('.btn').textContent)"):errors.append('Vorgabe: Meeting nicht oben')
    ev("tkPin('sh')");pg.wait_for_timeout(300)
    if not ev("/Safehouse/.test($('dock').querySelector('.btn').textContent)"):errors.append('Stecknadel: Safehouse nicht im Dock')
    ev("gdShow('tl')");pg.wait_for_timeout(500)
    if ev("document.querySelectorAll('#gd .gpn.on').length")!=1:errors.append('Liste: Stecknadel nicht markiert')
    ev("tkPin('sh')");pg.wait_for_timeout(300)
    if not ev("/Meeting/.test($('dock').querySelector('.btn').textContent)"):errors.append('Stecknadel lösen: zurück zur Vorgabe fehlt')
    ev("gdShow('t:d1')");pg.wait_for_timeout(800)
    c=ev("(()=>{const s=document.querySelector('#gd .hd2 .gci').getBoundingClientRect(),i=document.querySelector('#gd .hd2 .gci svg').getBoundingClientRect();return Math.abs((s.top+s.height/2)-(i.top+i.height/2))})()")
    if c>1.5:errors.append('Blattkopf: Symbol versetzt (%.1f px)'%c)
    y0=ev("document.querySelector('#gd .gdx').getBoundingClientRect().top");ev("hlpT()")
    ys=ev("new Promise(r=>{const o=[];const f=()=>{o.push(document.querySelector('#gd .gdx').getBoundingClientRect().top);o.length<20?requestAnimationFrame(f):r(o)};requestAnimationFrame(f)})")
    if max(abs(y-y0) for y in ys)>1:errors.append('Erklärung: Inhalt darunter bewegt sich %s'%ys[:6])
    pg.wait_for_timeout(500)
    if not ev("document.querySelector('#gd .hlpw.on')&&document.querySelector('#gd .hlpw').offsetHeight>40"):errors.append('Erklärung nicht offen')
    ev("gdClose();FM=1;FA=false;nbN=0;nbTap()")
    if ev("[FM,FA]")!=[1,True]:errors.append('Kompass-Tipp holt Mitlaufen nicht zurück')
    errors+=[e for e in errs if 'vibrate' not in e]
with app(390,844,page='probe/index.html',init="sessionStorage.pa='5';sessionStorage.ent='1'") as (pg,ev,errs):
    pg.wait_for_timeout(2500);ev("gdShow('hh')");pg.wait_for_timeout(600)
    if ev("/Terminal-Zone/.test($('gd').textContent)"):errors.append('Hunter-Terminal: Überschrift doppelt')
print('errors:',errors);sys.exit(1 if errors else 0)
