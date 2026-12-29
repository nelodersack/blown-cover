# Test: drei Fehler aus der Runde vom 28.12. – Replay-Zeitleiste ziehen, während das Replay zugeht; „wieder verbunden“ nur nach gemeldetem Abbruch; iPhone-Datenbankfehler nicht anzeigen
import sys,os;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[D,D+'/design']
from harness import app
from ansicht import game,go
errors=[]
ok=lambda c,t:None if c else errors.append(t)
with app(390,844) as (pg,ev,errs):
    game(ev,'u2');go(ev,pg)
    # 1 Ziehen (Lupe und Übersicht), dann RV weg: Bewegen/Loslassen ohne Fehler, Listener abgemeldet
    for fn,el in(('rvDrag','rvD'),('rvScrub','rvT')):
        r=pg.evaluate("""([fn,id])=>{const b=document.createElement('div');b.id=id;b.style='position:fixed;left:0;top:0;width:300px;height:40px';document.body.appendChild(b);
          return (0,eval)(`(()=>{const d=rvDraw;let n=0;RV={T0:0,T1:1800000,t:900000,fl:0};rvDraw=()=>{n++};let err=0;const h=()=>err++;addEventListener('error',h);
          const p=(t,x)=>dispatchEvent(new PointerEvent(t,{clientX:x}));${fn}({clientX:100});p('pointermove',140);const a=n;RV=null;p('pointermove',160);p('pointermove',180);p('pointerup',180);
          RV={T0:0,T1:1800000,t:1,fl:0};const c=n;p('pointermove',200);const z=n;RV=null;rvDraw=d;document.getElementById('${id}').remove();removeEventListener('error',h);return[a>0,err,z-c]})()`)}""",[fn,el])
        ok(r==[True,0,0],fn+': '+str(r))
    # 2 „wieder verbunden“: ohne gemeldeten Abbruch keine Meldung, mit Abbruch genau eine
    R="Object.keys((__T.games.K7QF.ev)||{}).filter(k=>k.startsWith('u2_r_')).length"
    ev("lastRcn=0;rcn()");pg.wait_for_timeout(3400);ok(ev(R)==0,'gemeldet ohne Abbruch')
    ev("__T.games.K7QF.ev=Object.assign({},__T.games.K7QF.ev,{u2_w_1:{t:now()-9000,x:'weg',u:'u2'}});notify();lastRcn=0;rcn()");pg.wait_for_timeout(3400);ok(ev(R)==1,'nach Abbruch nicht gemeldet: '+str(ev(R)))
    ev("lastRcn=0;rcn()");pg.wait_for_timeout(3400);ok(ev(R)==1,'doppelt gemeldet')
    # 3 Safari-Datenbankfehler nur ins Protokoll, andere Fehler weiter sichtbar
    ev("window.__MS=[];0");ev("(()=>{Promise.reject(new Error('Attempt to get records from database without an in-progress transaction'))})()");pg.wait_for_timeout(300)
    ok(not ev("(window.__MS||[]).some(x=>/Fehler/.test(JSON.stringify(x)))"),'Safari-Fehler angezeigt')
    ev("(()=>{lastE=0;Promise.reject(new Error('Testfehler'))})()");pg.wait_for_timeout(300)
    ok(ev("(window.__MS||[]).some(x=>/Testfehler/.test(JSON.stringify(x)))"),'echter Fehler nicht mehr angezeigt')
    errors+=[e for e in errs if 'vibrate' not in e and 'in-progress transaction' not in e and 'Testfehler' not in e]
print('errors:',errors);sys.exit(1 if errors else 0)
