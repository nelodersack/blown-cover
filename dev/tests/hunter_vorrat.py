# Test (Manuel 25.12.): Lücke im Hunter-Vorrat. Vorrat voll (hbN=1, Live-Standort) + neuer Bonus wartet (Fang) →
# vorhandene Boni gesperrt (kein Einsetzen, Dock „gesperrt“, Blatt verweist auf den neuen Bonus), bis getauscht oder verfallen.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
with app() as (pg,ev,errs):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();
      __T.games={HV5Q:{host:'u1',status:'running',rn:0,startAt:T-900000,c:{lat:47.07,lng:15.44},s:Object.assign(preOf(30),{mode:'survive',dur:30,head:3,ddN:0,mtN:0,shOn:false,hk:false,bon:true,hbOn:true,hbN:1,hbC:0,hbT:0}),
      hb:{u1:{u2:{k:'live',av:T-60000}}},catches:{u2:{hunter:'u1',status:'done',t:T-300000},u3:{hunter:'u1',status:'done',t:T-20000}},
      players:{u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.07,lng:15.44,ts:T},u2:{name:'Lena',role:'hider',state:'caught',sT:T-300000,j:2,col:1,lat:47.0705,lng:15.4405,ts:T},
        u3:{name:'Max',role:'hider',state:'caught',sT:T-20000,j:3,col:2,lat:47.0712,lng:15.4412,ts:T},u4:{name:'Tom',role:'hider',state:'alive',j:4,col:3,lat:47.0716,lng:15.4416,ts:T}}}};
      uid='u1';pos={lat:47.07,lng:15.44};lastFix=Date.now()})()""")
    ev("join('HV5Q')");pg.wait_for_timeout(1500);ev("try{bfClose()}catch(e){}")
    ev("window.__k=setInterval(()=>{const p=__T.games.HV5Q.players;for(const u in p)p[u].ts=Date.now();lastFix=Date.now()},700)");pg.wait_for_timeout(800)
    assert ev("hbBlk(G,now())"),'sollte gesperrt sein'
    ev("hbUse('u2')");pg.wait_for_timeout(400)
    assert ev("hbLive")is None,'Live-Standort trotz Sperre gestartet'
    d=ev("(()=>{const b=[...document.querySelectorAll('#dock [onclick]')].find(x=>x.getAttribute('onclick').includes(\"hi:u2\"));return b?b.outerHTML:''})()");assert 'cool' in d.split('>')[0],'Dock-Symbol nicht ausgegraut: '+d[:120]
    ev("gdShow('hi:u2')");pg.wait_for_timeout(500);s=ev("document.getElementById('gd').innerText")
    assert 'Entscheide erst' in s and 'Jetzt einsetzen' not in s,s
    pg.screenshot(path='dev/out/hunter_vorrat.png')
    ev("hbForfeit('u3');gdClose()");pg.wait_for_timeout(800)
    assert not ev("hbBlk(G,now())"),'nach Verfallen noch gesperrt'
    ev("gdShow('hi:u2')");pg.wait_for_timeout(400);ev("hbUse('u2')");pg.wait_for_timeout(300)
    assert ev("hbLive")=='u2','Einsetzen nach Entscheidung geht nicht'
    print('errors:',errs)
    assert not errs
