# Test: Befunde der Prüfung 22.12. (dev/pruefung/befunde.md)
# R2 Wiedereinstieg ohne Netz versucht es alle 5 s erneut · R3 Hack gleichzeitig gestartet → als Helfer eingetragen
# R4 Aufgaben neu verteilen nur durch den Host (bzw. alle, wenn der Host > 30 s still ist)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
S="{r0:500,rMin:200,shrink:5,step:50,head:0,dur:60,ping:600,pen:2,mode:'survive',taskR:0,imm:120,shOn:false,shT:10,evT:5,ddN:1,ddT:5,mtN:0,mtT:5,bon:true,hbOn:true,hbN:2,hbC:60,hbL:60,hbT:30,gw:20,gd:60,ot:0,hk:true,hkZ:75,hkT:20,hkR:30,hkS:1,hkN:3,ozR:75}"
PL="""u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.0690,lng:15.4385,ts:T},u2:{name:'Lena',role:'hider',state:'caught',j:2,col:1,lat:47.0705,lng:15.4405,ts:T},
  u3:{name:'Max',role:'hider',state:'alive',j:3,col:2,lat:47.0705,lng:15.4405,ts:T},u5:{name:'Ben',role:'hider',state:'alive',j:5,col:4,lat:47.0682,lng:15.4378,ts:T}"""
def spiel(ev,hostTs):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();
      __T.games={K7QF:{host:'u1',status:'running',startAt:T-600000,c:{lat:47.07,lng:15.44},s:%s,
      tasks:{hk:{t0:T-1000,loc:{lat:47.0705,lng:15.4405},rr:0},d1:{t0:T-1000,loc:{lat:47.071,lng:15.441},rr:0,a:'u2',b:'u3'}},
      players:{%s}}};__T.games.K7QF.players.u1.ts=%s;
      uid='u3';pos={lat:47.0705,lng:15.4405};lastFix=Date.now()})()"""%(S,PL,hostTs))
    ev("join('K7QF')")
with app() as (pg,ev,errs):
    # R4 a) Host frisch: Max (kein Host) verteilt nicht um
    spiel(ev,"T")
    ev("window.__k=setInterval(()=>{const p=__T.games.K7QF.players;['u1','u3','u5'].forEach(u=>p[u].ts=Date.now());lastFix=Date.now()},500)")
    pg.wait_for_timeout(4000)
    a=ev("__T.games.K7QF.tasks.d1.a");print('Host frisch, d1.a =',a);assert a=='u2',a
    # R4 b) Host (und Lena, sonst wäre sie als erste uid die Vertretung) 40 s still: Max übernimmt, freier Hider Ben rückt nach
    ev("clearInterval(window.__k);window.__k=setInterval(()=>{const p=__T.games.K7QF.players;['u3','u5'].forEach(u=>p[u].ts=Date.now());p.u1.ts=p.u2.ts=Date.now()-40000;lastFix=Date.now();notify()},500)")
    pg.wait_for_timeout(4000)
    a=ev("__T.games.K7QF.tasks.d1.a");print('Host still, d1.a =',a);assert a=='u5',a
    # R3: eigener Start scheitert, weil Ben gleichzeitig startete → Max wird Helfer
    ev("""(()=>{const o=db.ref.bind(db);db.ref=p=>{const r=o(p);if(/tasks\\/hk$/.test(p)){const oc=r.child.bind(r);r.child=q=>{const c=oc(q);
      if(q==='at/1'&&!window.__x){window.__x=1;c.set=()=>{__T.games.K7QF.tasks.hk.at={1:{s:Date.now(),u:'u5',p:{u5:{t:Date.now()}}}};notify();return Promise.reject(new Error('permission_denied'))}}return c}}return r}})()""")
    ev("hkJoin()");pg.wait_for_timeout(2000)
    p=ev("JSON.stringify(__T.games.K7QF.tasks.hk.at[1].p)");print('Hack-Teilnehmer:',p);assert '"u3"' in p and '"u5"' in p,p
    # R2: Wiedereinstieg mit gespeichertem Code, die ersten beiden Abfragen scheitern
    ev("""(()=>{code=null;LS.c='K7QF';let n=2;const o=db.ref.bind(db);db.ref=p=>{const r=o(p);if(/\\/status$/.test(p)&&n>0){n--;r.get=()=>Promise.reject(new Error('Client is offline'))}return r}})()""")
    ev("join('K7QF')");pg.wait_for_timeout(1000)
    assert ev("code")is None,'sollte noch warten'
    pg.wait_for_timeout(11000)
    c=ev("code");print('nach Wiederholung: code =',c,'Meldungen:',ev("JSON.stringify((window.__MS||[]).slice(-3))"));assert c=='K7QF',c
    print('errors:',errs)
    assert not errs
