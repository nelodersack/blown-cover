# Test: Runden-Statistik (17.12.) – bei Spielende schreibt der Host die Runde (stats/<code>/<startAt>/r) und jeder Spieler seinen
# eigenen Block (p/…), anonym; Schalter s.st=false → nichts; Abruf ?statistik (stPage) lädt alles als Datei
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
with app() as (pg,ev,errs):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();window.__S0=T-20*60000;
      __T.games={ST4T:{host:'u1',status:'running',startAt:__S0,rn:0,c:{lat:47.07,lng:15.44},s:Object.assign(preOf(30),{mode:'survive',dur:30,shOn:true}),
      players:{u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.0700,lng:15.4400,ts:T},u2:{name:'Lena',role:'hider',state:'caught',sT:__S0+(3+10)*60000,j:2,col:1,lat:47.0705,lng:15.4405,ts:T},
               u3:{name:'Max',role:'hider',state:'alive',j:3,col:2,lat:47.0706,lng:15.4406,ts:T}}}};
      uid='u1';pos={lat:47.0700,lng:15.4400};lastFix=Date.now()})()""")
    ev("join('ST4T')");pg.wait_for_timeout(600)
    # 6 s lang je Sekunde ~10 m nach Norden gehen
    ev("window.__k=setInterval(()=>{const p=__T.games.ST4T.players;for(const u in p)p[u].ts=Date.now();pos={lat:pos.lat+0.00009,lng:pos.lng};lastFix=Date.now()},1000)")
    pg.wait_for_timeout(6500)
    m=ev("ST.m");print('Meter',m);assert 30<m<80, m
    ev("stCnt('j');stCnt('j');stCnt('wf')")
    ev("clearInterval(__k);__T.games.ST4T.status='over';__T.games.ST4T.winner='hider';notify()");pg.wait_for_timeout(1200)
    st=ev("JSON.stringify(__T.stats)");print(st[:700]);s=json.loads(st)['ST4T']
    k=str(ev("__S0"));assert list(s.keys())==[k]
    r=s[k]['r'];p=list(s[k]['p'].values())
    assert r['mode']=='survive' and r['H']==1 and r['X']==2 and r['fr']==1 and r['c']==[10.0] and r['w']=='hider' and r['test']==ev("TEST?1:0"), r
    assert r['bal']==-1 and 'r0' in r['s'] and 'name' not in st and 'Anna' not in st and 'u1' not in st and 'lat' not in st
    assert len(p)==1 and p[0]['r']=='h' and p[0]['m']>=30 and p[0]['j']==2 and p[0]['wf']>=1, p
    # zweites Spielende-Ereignis schreibt nicht nochmal
    ev("notify()");pg.wait_for_timeout(500);assert len(json.loads(ev("JSON.stringify(__T.stats.ST4T)"))[k]['p'])==1
    # Schalter aus: neue Runde schreibt nichts
    ev("""(()=>{const g=__T.games.ST4T;g.status='running';g.startAt=Date.now()-60000;g.rn=1;g.s.st=false;notify()})()""");pg.wait_for_timeout(600)
    ev("__T.games.ST4T.status='over';__T.games.ST4T.winner='hunter';notify()");pg.wait_for_timeout(800)
    assert len(json.loads(ev("JSON.stringify(__T.stats.ST4T)")))==1
    # Abruf-Seite
    ev("stPage();0");pg.wait_for_timeout(500);t=ev("document.body.innerText");print([l for l in t.split('\n') if 'Runde' in l][:3])
    assert '1 Runde gespeichert: 1 Untertauchen' in t
    print('errors:',errs[:5]);assert not [e for e in errs if 'PE:' in e]
