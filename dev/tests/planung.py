# Test: Planung in der Lobby (17.12.) – Host allein rechnet Balancing/Eckdaten für eine geplante Besetzung (nur lokal),
# Übernehmen schreibt die Werte, Zonenverlauf mit Schieber und Vorschau-Kreis auf der Karte
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,shot
with app() as (pg,ev,errs):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();
      __T.games={PL4N:{host:'u1',status:'lobby',c:{lat:47.07,lng:15.44},s:Object.assign(preOf(60),{mode:'survive',dur:60,shOn:true,bon:true,hbOn:true}),
      players:{u1:{name:'Manuel',role:'hunter',state:'alive',j:1,col:0,lat:47.0690,lng:15.4385,ts:T}}}};
      uid='u1';pos={lat:47.069,lng:15.4385};lastFix=Date.now()})()""")
    ev("join('PL4N')");pg.wait_for_timeout(600)
    ev("window.__k=setInterval(()=>{const p=__T.games.PL4N.players;for(const u in p)p[u].ts=Date.now();lastFix=Date.now()},500)")
    ev("tabGo('lt','set')");ev("subGo('bal')");pg.wait_for_timeout(300)
    pb=ev("$('pb').innerText");assert 'Besetzung aus der Lobby' in pb and 'Sobald es' in pb, pb[:600]
    # Planen: 3 Hunter, 10 Hider
    ev("plStep('H',1);plStep('H',1);for(let i=0;i<9;i++)plStep('X',1)");pg.wait_for_timeout(300)
    assert ev("JSON.stringify(balRoster())")=='{"H":3,"X":10}', ev("JSON.stringify(balRoster())")
    pb=ev("$('pb').innerText");print(pb[:900])
    assert 'Geplante Besetzung' in pb and 'in der Lobby 1 · 0' in pb and 'Eckdaten' in pb and 'Pings' in pb and 'Platz je Hider' in pb
    assert ev("LS.getItem('plan_PL4N')")=='{"H":3,"X":10}'
    ev("$('panel').classList.remove('m')");shot(pg,'planung_balancing.png')
    exp=ev("JSON.stringify(balCalc(G.s,3,10,2,1).o)")
    ev("balGo()");pg.wait_for_timeout(500)
    s=ev("JSON.stringify(__T.games.PL4N.s)");import json;s=json.loads(s);o=json.loads(exp)
    assert all(s[k]==v for k,v in o.items()), (s,o)
    assert '✓ Übernommen für 3 · 10' in ev("$('pb').innerText")
    # Plan überlebt Neuladen des Zustands, „Lobby verwenden“ setzt zurück
    ev("ui.planC=null");assert ev("JSON.stringify(balRoster())")=='{"H":3,"X":10}'
    # Aufgaben-Seite rechnet mit den geplanten Hidern
    ev("subGo('tasks')");pg.wait_for_timeout(200);pt=ev("$('pb').innerText");print(pt[-300:])
    # Zonenverlauf
    ev("subGo('zone')");pg.wait_for_timeout(300)
    assert ev("!!document.querySelector('.mzzp input[type=range]')")
    ev("zpv(-1)");assert 'Headstart' in ev("$('zpm').textContent")
    ev("zpv(40)");ev("document.querySelector('.mzzp input').value=40");m=ev("$('zpm').textContent");r=ev("$('zpr').textContent");print(m,r)
    exp_r=ev("RadS(G.s,40*6e4)");assert m=='Min 40' and r.startswith(str(exp_r)+' m'), (m,r,exp_r)
    radii=ev("(()=>{const a=[];lay.eachLayer(l=>{if(l.getRadius)a.push(Math.round(l.getRadius()))});return a})()");print('Kreise',radii)
    assert exp_r in radii and G_r0 in radii if (G_r0:=ev("G.s.r0")) else False
    ev("$('panel').classList.remove('m')");shot(pg,'planung_zone.png')
    ev("zpMap()");pg.wait_for_timeout(500);assert ev("$('panel').classList.contains('m')") and 'Startradius' not in ev("$('pb').innerText")
    shot(pg,'planung_zone_karte.png');ev("zpMap()");pg.wait_for_timeout(300);assert 'Startradius' in ev("$('pb').innerText")
    ev("subGo(null)");pg.wait_for_timeout(200)
    radii=ev("(()=>{const a=[];lay.eachLayer(l=>{if(l.getRadius)a.push(Math.round(l.getRadius()))});return a})()");assert exp_r not in radii or exp_r==G_r0
    ev("subGo('bal')");ev("plOff()");pg.wait_for_timeout(200)
    assert ev("LS.getItem('plan_PL4N')") is None and 'Besetzung aus der Lobby' in ev("$('pb').innerText")
    # Kopfgeld: Teams (echte Einstellung) × Hunter je Team, Hinweis bei ungleichen Teams
    ev("__T.games.PL4N.s.mode='bounty';__T.games.PL4N.s.tN=3;notify()");pg.wait_for_timeout(300)
    ev("subGo('bal')");ev("plStep('t',1)");pg.wait_for_timeout(200)
    r=ev("JSON.stringify(balRoster())");print('Kopfgeld',r);assert r=='{"H":6,"X":1}', r
    pb=ev("$('pb').innerText");assert 'Hunter je Team' in pb and 'Teams' in pb and 'in der Lobby Teams' in pb, pb[:500]
    ev("stp('tN',1)");pg.wait_for_timeout(300);assert ev("JSON.stringify(balRoster())")=='{"H":8,"X":1}'
    ev("$('panel').classList.remove('m')");shot(pg,'planung_kopfgeld.png')
    # Kopfgeld-Balancing größer als Untertauchen (Ziel ~30 % freie Hider)
    a=ev("balCalc(Object.assign({},G.s,{mode:'bounty',tN:3,dur:60}),6,7,2,1).o.r0");b=ev("(()=>{const s=Object.assign({},G.s,{mode:'bounty',tN:3,dur:60});const H=6/3*(1+2/2);return balCalc(Object.assign({},s,{mode:'survive'}),H,7,2,1).o.r0})()")
    print('r0 Kopfgeld',a,'ohne Faktor',b);assert a>b
    ev("__T.games.PL4N.players.u2={name:'A',role:'hunter',tm:1,tj:2,state:'alive',j:2,col:1};__T.games.PL4N.players.u3={name:'B',role:'hunter',tm:1,tj:3,state:'alive',j:3,col:2};__T.games.PL4N.players.u1.tm=1;__T.games.PL4N.players.u4={name:'C',role:'hider',state:'alive',j:4,col:3};notify()");pg.wait_for_timeout(300)
    ev("tabGo('lt','players')");pg.wait_for_timeout(300);pb=ev("$('pb').innerText");assert 'ungleich groß' in pb, pb[:800]
    print('errors:',errs[:5]);assert not [e for e in errs if 'PE:' in e]
