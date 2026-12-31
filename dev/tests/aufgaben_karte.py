# Test: neue Aufgaben mit lila Karte „Neue Aufgabe“ statt „Neuer Bonus“ (31.12., nkOn); Boni bleiben blau
import sys,os,json;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[D]
from harness import app
errors=[];OUT=os.path.join(D,'out')
ok=lambda c,t:None if c else errors.append(t)
def view(i,nk,warte,bild=None):
    with app(390,844,page='probe/index.html',init=f"sessionStorage.nk='{nk}';sessionStorage.pa='{i}'") as (pg,ev,errs):
        shot=False
        for _ in range(warte*4):
            if bild and not shot and ev("!!document.querySelector('.rwcd.in')"):
                pg.wait_for_timeout(650);pg.screenshot(path=os.path.join(OUT,bild));shot=True
            pg.wait_for_timeout(250)
        k=json.loads(ev("JSON.stringify(window.__RWK||[])"));f=ev("(()=>{const e=document.createElement('div');e.className='rwcd tk';e.innerHTML='<div class=rwcf></div>';document.body.appendChild(e);const c=getComputedStyle(e.firstChild).borderTopColor;e.remove();return c})()")
        errors.extend(f'Ansicht {i}: '+e for e in errs if 'vibrate' not in e);return k,f
A=17
k,f=view(A,'1',22,'karte_hider.png');ok(k==[['aufgabe','Dead Drop abholen'],['aufgabe','Meeting mit Max']],'Hider neu: '+str(k));ok(f=='rgb(124, 108, 255)','Farbe: '+f)
k,_=view(A,'0',22);ok(['bonus','Aufgaben'] in k and all(x[0]=='bonus' for x in k),'Hider heute (alter Fehler): '+str(k))
k,_=view(A+1,'1',12,'karte_hunter.png');ok(['aufgabe','Terminal'] in k and not any(x==['bonus','Terminal'] for x in k),'Hunter neu: '+str(k))
print('errors:',errors);sys.exit(1 if errors else 0)
