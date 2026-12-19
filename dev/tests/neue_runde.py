# Test (19.12., Hotfix): Nach Spielende → neue Runde lässt sich das Spiel wieder starten. Vorher überschrieb die Runden-Statistik
# (`stEnd`) das gleichnamige Ende des Spielstarts, `stBusy` blieb hängen und `st()` tat nichts mehr.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
with app() as (pg,ev,errs):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();
      __T.games={NR4T:{host:'u1',status:'lobby',rn:0,c:{lat:47.07,lng:15.44},s:Object.assign(preOf(30),{mode:'survive',dur:30,ddN:0,mtN:0,shOn:false,hk:false}),
      players:{u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.0700,lng:15.4400,ts:T},u2:{name:'Lena',role:'hider',state:'alive',j:2,col:1,lat:47.0705,lng:15.4405,ts:T}}}};
      uid='u1';pos={lat:47.0700,lng:15.4400};lastFix=Date.now()})()""")
    ev("join('NR4T')");pg.wait_for_timeout(800)
    ev("window.mkPts=async(c,R,n)=>({pts:randPts(c,R,n,30,[])});window.chkGps=async()=>[]")
    ev("void st()");pg.wait_for_timeout(2500);assert ev("G.status")=='running','erste Runde startet nicht'
    ev("__T.games.NR4T.status='over';__T.games.NR4T.winner='hider';notify()");pg.wait_for_timeout(1200)
    assert ev("typeof statEnd")=='function' and ev("stBusy")==False
    ev("newRound()");pg.wait_for_timeout(1000);assert ev("G.status")=='lobby'
    ev("const p=__T.games.NR4T.players;for(const k in p){delete p[k].w;p[k].ts=Date.now()};notify()");pg.wait_for_timeout(600)
    ev("void st()");pg.wait_for_timeout(2500);assert ev("G.status")=='running','zweite Runde startet nicht'
    print('errors:',errs);assert not errs
