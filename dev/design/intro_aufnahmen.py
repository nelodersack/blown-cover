# Aufnahmen der Spielerklärung (§INTRO) Schritt für Schritt, zum Prüfen gegen das neue Gerüst.
# Aufruf: MAP=1 python3 dev/design/intro_aufnahmen.py → dev/out/intro_<n>.png
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,OUT
with app(390,844) as (pg,ev,errs):
    pg.wait_for_timeout(1500);ev("inOpen()");pg.wait_for_timeout(2500)
    n=ev("INS.length");shots=[]
    for i in range(n):
        ev(f"inStep({i},1)");pg.wait_for_timeout(1800)
        p=f"{OUT}/intro_{i:02d}.png";pg.screenshot(path=p);shots.append(p)
        k=0
        while k<6 and ev("typeof inNext==='function'&&IN&&IN.i==%d"%i):
            pj=ev("IN.j||0");ev("inNext()");pg.wait_for_timeout(2600)
            if ev("IN.i")!=i:break
            k+=1;p=f"{OUT}/intro_{i:02d}_{k}.png";pg.screenshot(path=p);shots.append(p)
    print(len(shots),'Aufnahmen',errs)
